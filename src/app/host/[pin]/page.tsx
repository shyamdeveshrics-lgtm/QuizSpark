"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Crown,
  Eye,
  Flag,
  Import,
  Play,
  RotateCcw,
  SkipForward,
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
import {
  QuestionForm,
  type QuestionDraft,
} from "@/components/quiz/question-form";
import { cn } from "@/lib/utils";
import type { LeaderboardEntry, Quiz, Room } from "@/lib/types";

export default function HostRoomPage() {
  const params = useParams<{ pin: string }>();
  const pin = params.pin;

  const [room, setRoom] = useState<Room | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [importQuizId, setImportQuizId] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const fetchRoom = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${pin}`, { cache: "no-store" });
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setRoom(data.room);
      setLeaderboard(data.leaderboard ?? []);
    } catch {
      // Keep previous state on transient network errors
    } finally {
      setLoading(false);
    }
  }, [pin]);

  useEffect(() => {
    fetchRoom();
    fetch("/api/quizzes", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setQuizzes(d.quizzes ?? []))
      .catch(() => {});

    const interval = setInterval(fetchRoom, 2000);
    return () => clearInterval(interval);
  }, [fetchRoom]);

  async function handleAction(action: "start" | "next" | "reveal" | "finish" | "reset") {
    try {
      const res = await fetch(`/api/rooms/${pin}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Action failed.");
        return;
      }
      setRoom(data.room);
      setLeaderboard(data.leaderboard ?? []);
      if (action === "start") toast.success("Live game started!");
      if (action === "reveal") toast.info("Answer revealed to players.");
      if (action === "next") toast.success("Moved to next question.");
      if (action === "finish") toast.success("Game finished!");
      if (action === "reset") toast.info("Room reset to lobby.");
    } catch {
      toast.error("Network error.");
    }
  }

  async function handleAssignQuestion(draft: QuestionDraft) {
    const res = await fetch(`/api/rooms/${pin}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error ?? "Could not assign question.");
    }
    setRoom(data.room);
    toast.success("Question assigned to this room!");
  }

  async function handleImportQuiz() {
    if (!importQuizId) {
      toast.error("Choose a quiz to import.");
      return;
    }
    try {
      const res = await fetch(`/api/rooms/${pin}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: importQuizId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not import quiz.");
        return;
      }
      setRoom(data.room);
      setImportQuizId("");
      toast.success("Quiz questions assigned to this room!");
    } catch {
      toast.error("Network error.");
    }
  }

  async function handleRemoveQuestion(questionId: string) {
    try {
      const res = await fetch(
        `/api/rooms/${pin}/questions?questionId=${encodeURIComponent(questionId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to remove question.");
        return;
      }
      setRoom(data.room);
      toast.success("Question removed from room.");
    } catch {
      toast.error("Network error.");
    }
  }

  function copyPin() {
    navigator.clipboard.writeText(pin);
    toast.success(`PIN ${pin} copied!`);
  }

  function copyJoinLink() {
    const url = `${window.location.origin}/join?pin=${pin}`;
    navigator.clipboard.writeText(url);
    toast.success("Player join link copied!");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-spark-mesh">
        <Navbar />
        <main className="flex flex-1 items-center justify-center">
          <p className="text-sm font-medium text-slate-600">Loading room...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !room) {
    return (
      <div className="flex min-h-screen flex-col bg-spark-mesh">
        <Navbar />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Room not found
          </h1>
          <p className="text-sm text-slate-600">
            No room exists with PIN <span className="font-mono font-bold">{pin}</span>.
          </p>
          <Button variant="gradient" asChild>
            <Link href="/dashboard">Back to Host Studio</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const currentQuestion =
    room.currentQuestionIndex >= 0 && room.currentQuestionIndex < room.questions.length
      ? room.questions[room.currentQuestionIndex]
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-spark-mesh">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Header Banner */}
        <div className="rounded-3xl border border-indigo-200/70 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Host Studio
              </Link>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {room.title}
                </h1>
                <Badge
                  variant={
                    room.status === "active"
                      ? "emerald"
                      : room.status === "finished"
                        ? "purple"
                        : "blue"
                  }
                >
                  {room.status.toUpperCase()}
                </Badge>
              </div>
              <p className="text-sm text-slate-600">
                Hosted by <span className="font-semibold text-slate-800">{room.hostName}</span> ·{" "}
                {room.questions.length} assigned question(s) · {room.players.length} player(s) joined
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 px-5 py-3 text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Game PIN
                </p>
                <p className="font-mono text-2xl font-extrabold tracking-[0.18em] text-indigo-900 tabular-nums">
                  {room.pin}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button size="sm" variant="outline" onClick={copyPin}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy PIN
                </Button>
                <Button size="sm" variant="secondary" onClick={copyJoinLink}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Join Link
                </Button>
              </div>
            </div>
          </div>

          {/* Live Playback Controls */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            {room.status === "waiting" && (
              <Button variant="gradient" onClick={() => handleAction("start")}>
                <Play className="h-4 w-4" />
                Start Live Game
              </Button>
            )}
            {room.status === "active" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => handleAction("reveal")}
                  disabled={room.revealAnswer}
                >
                  <Eye className="h-4 w-4" />
                  {room.revealAnswer ? "Answer Revealed" : "Reveal Answer"}
                </Button>
                <Button variant="gradient" onClick={() => handleAction("next")}>
                  <SkipForward className="h-4 w-4" />
                  {room.currentQuestionIndex + 1 < room.questions.length
                    ? "Next Question"
                    : "Show Final Results"}
                </Button>
                <Button variant="secondary" onClick={() => handleAction("finish")}>
                  <Flag className="h-4 w-4" />
                  End Game
                </Button>
              </>
            )}
            {room.status !== "waiting" && (
              <Button variant="outline" onClick={() => handleAction("reset")}>
                <RotateCcw className="h-4 w-4" />
                Reset to Lobby
              </Button>
            )}
          </div>
        </div>

        {/* Active Question Preview + Leaderboard */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {currentQuestion && room.status === "active" && (
              <Card className="border-emerald-200 bg-emerald-50/30">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="emerald">
                      Live Question {room.currentQuestionIndex + 1} of {room.questions.length}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-600">
                      {currentQuestion.timeLimit}s · {currentQuestion.points} pts
                    </span>
                  </div>
                  <CardTitle className="mt-2 text-xl">
                    {currentQuestion.prompt}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentQuestion.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold",
                        opt.isCorrect
                          ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                          : "border-slate-200 bg-white text-slate-700"
                      )}
                    >
                      {opt.isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                      <span>{opt.label}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Assign Questions Directly to Room */}
            <Card>
              <CardHeader>
                <CardTitle>Assign Questions to This Room</CardTitle>
                <CardDescription>
                  Create a custom question below or import all questions from an existing quiz set.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-end">
                  <div className="flex-1 space-y-1.5">
                    <label
                      htmlFor="import-quiz"
                      className="text-xs font-bold uppercase tracking-wider text-slate-600"
                    >
                      Quick Import from Quiz Library
                    </label>
                    <select
                      id="import-quiz"
                      value={importQuizId}
                      onChange={(e) => setImportQuizId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      <option value="">Select a quiz set...</option>
                      {quizzes.map((q) => (
                        <option key={q.id} value={q.id}>
                          {q.title} ({q.questions.length} Qs)
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button type="button" variant="secondary" onClick={handleImportQuiz}>
                    <Import className="h-4 w-4" />
                    Import Questions
                  </Button>
                </div>

                <QuestionForm
                  onSubmit={handleAssignQuestion}
                  submitLabel="Assign Question to Room"
                />
              </CardContent>
            </Card>

            {/* Assigned Questions Queue */}
            <Card>
              <CardHeader>
                <CardTitle>
                  Assigned Questions ({room.questions.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {room.questions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                    No questions assigned yet. Use the form above to add questions or import a quiz set.
                  </div>
                ) : (
                  room.questions.map((q, idx) => {
                    const isCurrent =
                      room.status === "active" && idx === room.currentQuestionIndex;
                    return (
                      <div
                        key={q.id}
                        className={cn(
                          "flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between",
                          isCurrent
                            ? "border-indigo-300 bg-indigo-50/60"
                            : "border-slate-200 bg-white"
                        )}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm font-bold text-slate-900">
                              {idx + 1}. {q.prompt}
                            </span>
                            {isCurrent && <Badge variant="purple">Live</Badge>}
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs">
                            {q.options.map((opt) => (
                              <span
                                key={opt.id}
                                className={
                                  opt.isCorrect
                                    ? "rounded-md bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800"
                                    : "rounded-md bg-slate-100 px-2 py-0.5 text-slate-600"
                                }
                              >
                                {opt.label}
                              </span>
                            ))}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {q.difficulty} · {q.timeLimit}s · {q.points} pts
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveQuestion(q.id)}
                          aria-label="Remove question"
                        >
                          <Trash2 className="h-4 w-4 text-rose-600" />
                        </Button>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>

          {/* Players & Live Leaderboard */}
          <div className="lg:col-span-4">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-amber-500" />
                  Players & Leaderboard
                </CardTitle>
                <CardDescription>
                  Updates automatically every 2 seconds as players join and answer.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {leaderboard.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
                    <Users className="h-6 w-6 text-slate-400" />
                    <p className="text-sm font-semibold text-slate-700">
                      Waiting for players...
                    </p>
                    <p className="text-xs text-slate-500">
                      Share PIN <span className="font-mono font-bold">{room.pin}</span> at{" "}
                      <span className="font-medium">/join</span>
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {leaderboard.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 font-display text-xs font-extrabold text-indigo-700 tabular-nums">
                            {entry.rank}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {entry.nickname}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {entry.correctCount} correct
                              {entry.streak > 1 ? ` · 🔥 ${entry.streak}` : ""}
                            </p>
                          </div>
                        </div>
                        <span className="font-display text-sm font-extrabold text-indigo-700 tabular-nums">
                          {entry.score.toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
