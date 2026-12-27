"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Layers,
  Play,
  Plus,
  Radio,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  QuestionForm,
  type QuestionDraft,
} from "@/components/quiz/question-form";
import type { Quiz, Room } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  // Create room form state
  const [roomTitle, setRoomTitle] = useState("");
  const [hostName, setHostName] = useState("Teacher");
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const [creatingRoom, setCreatingRoom] = useState(false);

  // Create quiz form state
  const [quizTitle, setQuizTitle] = useState("");
  const [quizCategory, setQuizCategory] = useState("General");
  const [quizDesc, setQuizDesc] = useState("");
  const [creatingQuiz, setCreatingQuiz] = useState(false);

  // Active quiz editor
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  async function loadData() {
    try {
      const [qRes, rRes] = await Promise.all([
        fetch("/api/quizzes", { cache: "no-store" }),
        fetch("/api/rooms", { cache: "no-store" }),
      ]);
      const qData = await qRes.json();
      const rData = await rRes.json();
      setQuizzes(qData.quizzes ?? []);
      setRooms(rData.rooms ?? []);
    } catch {
      toast.error("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (roomTitle.trim().length < 2) {
      toast.error("Please enter a room title.");
      return;
    }
    setCreatingRoom(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: roomTitle.trim(),
          hostName: hostName.trim() || "Host",
          quizId: selectedQuizId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not create room.");
        return;
      }
      toast.success(`Room created! PIN: ${data.room.pin}`);
      router.push(`/host/${data.room.pin}`);
    } catch {
      toast.error("Network error while creating room.");
    } finally {
      setCreatingRoom(false);
    }
  }

  async function handleQuickLaunchRoom(quiz: Quiz) {
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: quiz.title,
          hostName: hostName.trim() || "Host",
          quizId: quiz.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not launch room.");
        return;
      }
      toast.success(`Room launched with ${quiz.questions.length} question(s)!`);
      router.push(`/host/${data.room.pin}`);
    } catch {
      toast.error("Network error while launching room.");
    }
  }

  async function handleDeleteRoom(pin: string) {
    try {
      const res = await fetch(`/api/rooms/${pin}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Failed to delete room.");
        return;
      }
      setRooms((prev) => prev.filter((r) => r.pin !== pin));
      toast.success(`Room ${pin} deleted.`);
    } catch {
      toast.error("Network error.");
    }
  }

  async function handleCreateQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (quizTitle.trim().length < 2) {
      toast.error("Please enter a quiz title.");
      return;
    }
    setCreatingQuiz(true);
    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: quizTitle.trim(),
          category: quizCategory.trim() || "General",
          description: quizDesc.trim(),
          isPublic: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not create quiz.");
        return;
      }
      setQuizzes((prev) => [data.quiz, ...prev]);
      setActiveQuizId(data.quiz.id);
      setQuizTitle("");
      setQuizDesc("");
      toast.success("Quiz created! Assign questions below.");
    } catch {
      toast.error("Network error while creating quiz.");
    } finally {
      setCreatingQuiz(false);
    }
  }

  async function handleAddQuestionToQuiz(quizId: string, draft: QuestionDraft) {
    const res = await fetch(`/api/quizzes/${quizId}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error ?? "Could not add question.");
    }
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === quizId
          ? { ...q, questions: [...q.questions, data.question] }
          : q
      )
    );
    toast.success("Question added to quiz!");
  }

  async function handleRemoveQuestionFromQuiz(quizId: string, questionId: string) {
    const res = await fetch(
      `/api/quizzes/${quizId}/questions?questionId=${encodeURIComponent(questionId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      toast.error("Could not remove question.");
      return;
    }
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === quizId
          ? { ...q, questions: q.questions.filter((item) => item.id !== questionId) }
          : q
      )
    );
    toast.success("Question removed.");
  }

  const activeQuiz = quizzes.find((q) => q.id === activeQuizId) ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-spark-mesh">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <Badge variant="purple">Host Studio</Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Create Rooms & Assign Questions
            </h1>
            <p className="text-sm text-slate-600 sm:text-base">
              Launch a live 6-digit PIN room immediately or build reusable quiz sets.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/join">
              Join as Player
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Create Room + Active Rooms */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-indigo-600" />
                Create a Live Room
              </CardTitle>
              <CardDescription>
                Generate a unique 6-digit PIN. You can pre-load a quiz now or assign questions inside the room.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="room-title">Room Title</Label>
                  <Input
                    id="room-title"
                    value={roomTitle}
                    onChange={(e) => setRoomTitle(e.target.value)}
                    placeholder="e.g., CS101 Friday Review"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="host-name">Host Name</Label>
                  <Input
                    id="host-name"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="room-quiz">Assign Quiz Template (optional)</Label>
                  <select
                    id="room-quiz"
                    value={selectedQuizId}
                    onChange={(e) => setSelectedQuizId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <option value="">Start empty (assign questions in room)</option>
                    {quizzes.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.title} ({q.questions.length} Qs)
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="submit"
                  variant="gradient"
                  className="w-full"
                  disabled={creatingRoom}
                >
                  <Plus className="h-4 w-4" />
                  {creatingRoom ? "Creating Room..." : "Create Room & Open Host View"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-600" />
                Your Rooms
              </CardTitle>
              <CardDescription>
                Open any room to assign questions, share the PIN, and control live rounds.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-slate-500">Loading rooms...</p>
              ) : rooms.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
                  <p className="text-sm font-semibold text-slate-700">No rooms yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Create a room on the left or click &ldquo;Launch Room&rdquo; on any quiz below.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {rooms.map((room) => (
                    <div
                      key={room.pin}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-slate-900">
                            {room.title}
                          </span>
                          <Badge
                            variant={
                              room.status === "active"
                                ? "emerald"
                                : room.status === "finished"
                                  ? "outline"
                                  : "blue"
                            }
                          >
                            {room.status}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums">
                          <span className="font-mono font-bold text-indigo-700">
                            PIN: {room.pin}
                          </span>
                          <span>{room.questions.length} questions</span>
                          <span>{room.players.length} players</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="default" asChild>
                          <Link href={`/host/${room.pin}`}>
                            <Play className="h-3.5 w-3.5" />
                            Manage
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteRoom(room.pin)}
                          aria-label={`Delete room ${room.pin}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Quiz Library & Question Builder */}
        <section className="space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600" />
              Quiz Library & Question Builder
            </h2>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Create a New Quiz Set</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleCreateQuiz}
                className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
              >
                <div className="space-y-1.5 md:col-span-4">
                  <Label htmlFor="quiz-title">Quiz Title</Label>
                  <Input
                    id="quiz-title"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="e.g., JavaScript Basics"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-3">
                  <Label htmlFor="quiz-category">Category</Label>
                  <Input
                    id="quiz-category"
                    value={quizCategory}
                    onChange={(e) => setQuizCategory(e.target.value)}
                    placeholder="Technology"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-3">
                  <Label htmlFor="quiz-desc">Description</Label>
                  <Input
                    id="quiz-desc"
                    value={quizDesc}
                    onChange={(e) => setQuizDesc(e.target.value)}
                    placeholder="Short summary"
                  />
                </div>
                <div className="md:col-span-2">
                  <Button
                    type="submit"
                    variant="default"
                    className="w-full"
                    disabled={creatingQuiz}
                  >
                    <Plus className="h-4 w-4" />
                    Add Quiz
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <Card key={quiz.id} className="flex flex-col justify-between">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="default">{quiz.category}</Badge>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {quiz.questions.length} Qs
                    </span>
                  </div>
                  <CardTitle className="mt-2 text-lg">{quiz.title}</CardTitle>
                  <CardDescription>
                    {quiz.description || "No description provided."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2 pt-0">
                  <Button
                    size="sm"
                    variant="gradient"
                    onClick={() => handleQuickLaunchRoom(quiz)}
                  >
                    <Play className="h-3.5 w-3.5" />
                    Launch Room
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setActiveQuizId((prev) => (prev === quiz.id ? null : quiz.id))
                    }
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    {activeQuizId === quiz.id ? "Close Editor" : "Edit Questions"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {activeQuiz && (
            <Card className="border-indigo-200">
              <CardHeader>
                <CardTitle>
                  Manage Questions: {activeQuiz.title}
                </CardTitle>
                <CardDescription>
                  Add new questions below or remove existing ones before launching a room.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <QuestionForm
                  onSubmit={(draft) => handleAddQuestionToQuiz(activeQuiz.id, draft)}
                  submitLabel="Add Question to Quiz"
                />

                <div className="space-y-3 border-t border-slate-100 pt-6">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Questions in this quiz ({activeQuiz.questions.length})
                  </h3>
                  {activeQuiz.questions.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No questions yet. Use the form above to add your first question.
                    </p>
                  ) : (
                    activeQuiz.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-start sm:justify-between"
                      >
                        <div className="space-y-1.5">
                          <p className="text-sm font-bold text-slate-900">
                            {idx + 1}. {q.prompt}
                          </p>
                          <div className="flex flex-wrap gap-2 text-xs">
                            {q.options.map((opt) => (
                              <span
                                key={opt.id}
                                className={
                                  opt.isCorrect
                                    ? "rounded-md bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800"
                                    : "rounded-md bg-white px-2 py-0.5 text-slate-600 border border-slate-200"
                                }
                              >
                                {opt.label}
                              </span>
                            ))}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveQuestionFromQuiz(activeQuiz.id, q.id)}
                          aria-label="Remove question"
                        >
                          <Trash2 className="h-4 w-4 text-rose-600" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
