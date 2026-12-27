"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Loader2,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LeaderboardEntry, SafeQuestion } from "@/lib/types";

interface PlayerRoomView {
  pin: string;
  title: string;
  hostName: string;
  status: "waiting" | "active" | "finished";
  totalQuestions: number;
  currentQuestionIndex: number;
  questionStartedAt: string | null;
  revealAnswer: boolean;
  playerCount: number;
  currentQuestion: SafeQuestion | null;
  correctOptionId: string | null;
  explanation?: string;
}

interface StoredPlayer {
  id: string;
  nickname: string;
  score: number;
}

interface AnswerFeedback {
  questionId: string;
  optionId: string;
  isCorrect: boolean;
  correctOptionId: string | null;
  explanation?: string;
  pointsAwarded: number;
  totalScore: number;
}

const OPTION_STYLES = [
  "bg-indigo-600 hover:bg-indigo-700 border-indigo-700",
  "bg-purple-600 hover:bg-purple-700 border-purple-700",
  "bg-sky-600 hover:bg-sky-700 border-sky-700",
  "bg-emerald-600 hover:bg-emerald-700 border-emerald-700",
];

const OPTION_SHAPES = ["◆", "■", "▲", "●"];

export default function PlayRoomPage() {
  const params = useParams<{ pin: string }>();
  const router = useRouter();
  const pin = params.pin;

  const [player, setPlayer] = useState<StoredPlayer | null>(null);
  const [room, setRoom] = useState<PlayerRoomView | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`quizspark_player_${pin}`);
      if (!raw) {
        router.replace(`/join?pin=${pin}`);
        return;
      }
      setPlayer(JSON.parse(raw) as StoredPlayer);
    } catch {
      router.replace(`/join?pin=${pin}`);
    }
  }, [pin, router]);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${pin}?view=player`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setRoom(data.room);
      setLeaderboard(data.leaderboard ?? []);
    } catch {
      // Ignore transient errors
    }
  }, [pin]);

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 1500);
    return () => clearInterval(interval);
  }, [fetchState]);

  // Reset feedback when moving to a new question
  const currentQuestionId = room?.currentQuestion?.id ?? null;
  useEffect(() => {
    if (feedback && feedback.questionId !== currentQuestionId) {
      setFeedback(null);
    }
  }, [currentQuestionId, feedback]);

  // Update countdown timer
  useEffect(() => {
    if (!room?.currentQuestion || !room.questionStartedAt || room.status !== "active") {
      setTimeLeft(null);
      return;
    }

    const update = () => {
      const started = new Date(room.questionStartedAt!).getTime();
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setTimeLeft(Math.max(0, room.currentQuestion!.timeLimit - elapsed));
    };

    update();
    const timer = setInterval(update, 500);
    return () => clearInterval(timer);
  }, [room?.currentQuestion, room?.questionStartedAt, room?.status]);

  async function handleSelectOption(optionId: string) {
    if (!player || !room?.currentQuestion || feedback || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/rooms/${pin}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerId: player.id,
          questionId: room.currentQuestion.id,
          optionId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not submit answer.");
        return;
      }
      setFeedback({
        questionId: room.currentQuestion.id,
        optionId,
        isCorrect: data.isCorrect,
        correctOptionId: data.correctOptionId,
        explanation: data.explanation,
        pointsAwarded: data.pointsAwarded,
        totalScore: data.totalScore,
      });
      setPlayer((prev) => (prev ? { ...prev, score: data.totalScore } : prev));
    } catch {
      toast.error("Network error submitting answer.");
    } finally {
      setSubmitting(false);
    }
  }

  const myEntry = player ? leaderboard.find((e) => e.id === player.id) : null;

  return (
    <div className="flex min-h-screen flex-col bg-spark-mesh">
      <Navbar />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10">
        {!room ? (
          <div className="flex flex-col items-center gap-3 text-slate-600">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            <p className="text-sm font-medium">Connecting to room {pin}...</p>
          </div>
        ) : room.status === "waiting" ? (
          <Card className="text-center">
            <CardHeader className="space-y-3">
              <Badge variant="purple" className="mx-auto">
                PIN: {room.pin}
              </Badge>
              <CardTitle className="text-3xl">{room.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                <Users className="h-4 w-4" />
                {room.playerCount} player(s) in lobby
              </div>
              <p className="text-sm text-slate-600">
                You&apos;re in as{" "}
                <span className="font-bold text-slate-900">{player?.nickname}</span>! Waiting for{" "}
                <span className="font-semibold">{room.hostName}</span> to start the quiz...
              </p>
            </CardContent>
          </Card>
        ) : room.status === "active" && room.currentQuestion ? (
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-3.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Question {room.currentQuestionIndex + 1} of {room.totalQuestions}
              </span>
              <div className="flex items-center gap-2">
                {timeLeft !== null && (
                  <Badge variant={timeLeft <= 5 ? "destructive" : "purple"} className="tabular-nums">
                    <Clock className="h-3 w-3" />
                    {timeLeft}s
                  </Badge>
                )}
                <Badge variant="default" className="tabular-nums">
                  {myEntry?.score.toLocaleString() ?? player?.score.toLocaleString() ?? 0} pts
                </Badge>
              </div>
            </div>

            <CardContent className="space-y-6 p-6 sm:p-8">
              <h2 className="font-display text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">
                {room.currentQuestion.prompt}
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {room.currentQuestion.options.map((opt, idx) => {
                  const isPicked = feedback?.optionId === opt.id;
                  const knownCorrectId =
                    feedback?.correctOptionId ?? room.correctOptionId;
                  const isCorrect = knownCorrectId === opt.id;
                  const dimmed = Boolean(feedback || room.revealAnswer) && !isPicked && !isCorrect;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(feedback) || submitting || room.revealAnswer}
                      onClick={() => handleSelectOption(opt.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border-b-4 px-4 py-4 text-left text-sm font-bold text-white transition-all cursor-pointer disabled:cursor-default",
                        OPTION_STYLES[idx % OPTION_STYLES.length],
                        dimmed && "opacity-40",
                        isPicked && "ring-4 ring-indigo-300 ring-offset-2"
                      )}
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/20 text-xs">
                        {OPTION_SHAPES[idx % OPTION_SHAPES.length]}
                      </span>
                      <span className="flex-1">{opt.label}</span>
                      {Boolean(feedback || room.revealAnswer) && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-200" />
                      )}
                      {isPicked && !isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-200" />
                      )}
                    </button>
                  );
                })}
              </div>

              {(feedback || room.revealAnswer) && (
                <div
                  className={cn(
                    "space-y-1 rounded-2xl border p-4 text-sm",
                    feedback?.isCorrect
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : feedback
                        ? "border-rose-200 bg-rose-50 text-rose-900"
                        : "border-indigo-200 bg-indigo-50 text-indigo-900"
                  )}
                >
                  <p className="flex items-center gap-2 font-bold">
                    {feedback?.isCorrect ? (
                      <>
                        <Flame className="h-4 w-4 text-emerald-600" />
                        Correct! +{feedback.pointsAwarded} pts
                      </>
                    ) : feedback ? (
                      <>
                        <XCircle className="h-4 w-4 text-rose-600" />
                        Not quite this time — keep going!
                      </>
                    ) : (
                      "Answer revealed by host."
                    )}
                  </p>
                  {(feedback?.explanation ?? room.explanation) && (
                    <p className="text-xs opacity-90">
                      {feedback?.explanation ?? room.explanation}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="text-center">
              <Crown className="mx-auto h-10 w-10 text-amber-500" />
              <CardTitle className="text-3xl">Final Leaderboard</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {leaderboard.map((entry) => (
                <div
                  key={entry.id}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3",
                    entry.id === player?.id
                      ? "border-indigo-300 bg-indigo-50"
                      : "border-slate-200 bg-white"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-spark-gradient font-display text-sm font-extrabold text-white">
                      {entry.rank}
                    </span>
                    <span className="font-bold text-slate-900">
                      {entry.nickname}
                      {entry.id === player?.id ? " (You)" : ""}
                    </span>
                  </div>
                  <span className="font-display font-extrabold text-indigo-700 tabular-nums">
                    {entry.score.toLocaleString()} pts
                  </span>
                </div>
              ))}
              <div className="pt-4 text-center">
                <Button variant="gradient" asChild>
                  <Link href="/join">Join Another Room</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
}
