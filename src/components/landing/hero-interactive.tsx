"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Hash,
  Play,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const PREVIEW_OPTIONS = [
  {
    id: "a",
    label: "WebSocket (Socket.IO)",
    shape: "◆",
    color: "bg-indigo-600 hover:bg-indigo-700 border-indigo-700",
    correct: true,
  },
  {
    id: "b",
    label: "Static HTML Polling",
    shape: "■",
    color: "bg-purple-600 hover:bg-purple-700 border-purple-700",
    correct: false,
  },
  {
    id: "c",
    label: "FTP Directory Sync",
    shape: "▲",
    color: "bg-sky-600 hover:bg-sky-700 border-sky-700",
    correct: false,
  },
  {
    id: "d",
    label: "Local CSV Imports",
    shape: "●",
    color: "bg-emerald-600 hover:bg-emerald-700 border-emerald-700",
    correct: false,
  },
] as const;

export function HeroPinJoin() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, "");
    if (cleaned.length !== 6) {
      setError("Enter a 6-digit game PIN to join a room.");
      return;
    }
    setError("");
    router.push(`/join?pin=${cleaned}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-2"
      aria-label="Join a live game by PIN"
    >
      <div className="flex items-center gap-2 rounded-2xl border border-indigo-200/80 bg-white p-1.5 shadow-soft focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/15 transition-all">
        <div className="flex items-center gap-2 pl-3 text-indigo-600">
          <Hash className="h-4 w-4 shrink-0" />
        </div>
        <input
          type="text"
          inputMode="numeric"
          maxLength={7}
          value={pin}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, "").slice(0, 6);
            setPin(raw.length > 3 ? `${raw.slice(0, 3)} ${raw.slice(3)}` : raw);
            if (error) setError("");
          }}
          placeholder="Enter 6-digit PIN"
          aria-label="6-digit game PIN"
          className="h-10 flex-1 bg-transparent font-display text-base font-bold tracking-[0.14em] text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none tabular-nums"
        />
        <Button type="submit" variant="gradient" size="default" className="rounded-xl shrink-0">
          <Play className="h-3.5 w-3.5 fill-current" />
          Join
        </Button>
      </div>
      {error && (
        <p className="pl-2 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

/**
 * Interactive UI preview widget demonstrating the live QuizSpark gameplay screen.
 */
export function InteractiveQuizPreview() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = PREVIEW_OPTIONS.find((o) => o.id === selectedId) ?? null;

  return (
    <div className="relative mx-auto w-full max-w-lg">
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-indigo-500/20 via-purple-500/20 to-sky-400/20 blur-2xl"
        aria-hidden="true"
      />

      {/* Main preview card */}
      <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-soft backdrop-blur">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Interactive Preview
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="default" className="tabular-nums py-0.5 text-[11px]">
              <Users className="h-3 w-3" />
              28 joined
            </Badge>
            <Badge variant="purple" className="tabular-nums py-0.5 text-[11px]">
              <Clock className="h-3 w-3" />
              14s
            </Badge>
          </div>
        </div>

        {/* Question area */}
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Question 3 of 10</span>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-indigo-700 tabular-nums">
              PIN: 482 910
            </span>
          </div>

          <h3 className="font-display text-lg sm:text-xl font-bold leading-snug text-slate-900">
            Which protocol enables instant bidirectional quiz updates across
            every player&apos;s screen?
          </h3>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PREVIEW_OPTIONS.map((opt) => {
              const isPicked = selectedId === opt.id;
              const dimmed = selectedId !== null && !isPicked && !opt.correct;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedId(opt.id)}
                  className={cn(
                    "group relative flex items-center gap-2.5 rounded-xl border-b-4 px-3.5 py-3 text-left text-sm font-semibold text-white transition-all cursor-pointer",
                    opt.color,
                    dimmed && "opacity-45",
                    isPicked && "ring-3 ring-offset-2 ring-indigo-300 scale-[1.01]"
                  )}
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/20 text-xs">
                    {opt.shape}
                  </span>
                  <span className="flex-1 leading-tight">{opt.label}</span>
                  {selectedId && opt.correct && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" />
                  )}
                  {isPicked && !opt.correct && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-200" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback banner */}
          <div
            className={cn(
              "flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition-all",
              selected === null
                ? "bg-slate-50 text-slate-600"
                : selected.correct
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-rose-50 text-rose-800 border border-rose-200"
            )}
          >
            <span className="flex items-center gap-1.5">
              {selected === null ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  Click an answer above to preview live feedback
                </>
              ) : selected.correct ? (
                <>
                  <Flame className="h-3.5 w-3.5 text-emerald-600" />
                  Correct! +920 pts (speed bonus applied)
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5 text-rose-600" />
                  Not quite — WebSocket keeps rooms synced live.
                </>
              )}
            </span>
            {selected !== null && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="underline underline-offset-2 opacity-80 hover:opacity-100 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Floating leaderboard badge */}
      <div className="animate-float-slow hidden sm:flex absolute -bottom-6 -left-6 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-soft">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
          <Crown className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Top Scorer
          </p>
          <p className="font-display text-sm font-bold text-slate-900 tabular-nums">
            Alex M. · 8,450 pts
          </p>
        </div>
      </div>
    </div>
  );
}

