"use client";

import React, { useState } from "react";
import { CheckCircle2, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Difficulty, QuestionType } from "@/lib/types";

export interface QuestionDraft {
  prompt: string;
  type: QuestionType;
  difficulty: Difficulty;
  timeLimit: number;
  points: number;
  explanation?: string;
  options: { id: string; label: string; isCorrect: boolean }[];
}

interface QuestionFormProps {
  onSubmit: (draft: QuestionDraft) => Promise<void>;
  submitLabel?: string;
}

const DEFAULT_MC_OPTIONS = [
  { id: "opt_1", label: "", isCorrect: true },
  { id: "opt_2", label: "", isCorrect: false },
  { id: "opt_3", label: "", isCorrect: false },
  { id: "opt_4", label: "", isCorrect: false },
];

const DEFAULT_TF_OPTIONS = [
  { id: "opt_true", label: "True", isCorrect: true },
  { id: "opt_false", label: "False", isCorrect: false },
];

export function QuestionForm({
  onSubmit,
  submitLabel = "Assign Question",
}: QuestionFormProps) {
  const [prompt, setPrompt] = useState("");
  const [type, setType] = useState<QuestionType>("multiple_choice");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [timeLimit, setTimeLimit] = useState(20);
  const [points, setPoints] = useState(1000);
  const [explanation, setExplanation] = useState("");
  const [options, setOptions] = useState(DEFAULT_MC_OPTIONS);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleTypeChange(nextType: QuestionType) {
    setType(nextType);
    setOptions(nextType === "true_false" ? DEFAULT_TF_OPTIONS : DEFAULT_MC_OPTIONS);
  }

  function handleOptionLabelChange(id: string, label: string) {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, label } : o)));
  }

  function handleSelectCorrect(id: string) {
    setOptions((prev) => prev.map((o) => ({ ...o, isCorrect: o.id === id })));
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const trimmedPrompt = prompt.trim();
    if (trimmedPrompt.length < 3) {
      setError("Please enter a question prompt (at least 3 characters).");
      return;
    }

    const filledOptions = options.filter((o) => o.label.trim().length > 0);
    if (filledOptions.length < 2) {
      setError("Please provide at least 2 answer choices.");
      return;
    }

    if (!filledOptions.some((o) => o.isCorrect)) {
      setError("Please select one correct answer.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        prompt: trimmedPrompt,
        type,
        difficulty,
        timeLimit: Number(timeLimit) || 20,
        points: Number(points) || 1000,
        explanation: explanation.trim() || undefined,
        options: filledOptions.map((o) => ({
          id: o.id,
          label: o.label.trim(),
          isCorrect: o.isCorrect,
        })),
      });

      setPrompt("");
      setExplanation("");
      setOptions(type === "true_false" ? DEFAULT_TF_OPTIONS : DEFAULT_MC_OPTIONS);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save question.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="q-prompt">Question Prompt</Label>
        <textarea
          id="q-prompt"
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Which HTTP method is idempotent and commonly used to retrieve data?"
          className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="q-type">Type</Label>
          <select
            id="q-type"
            value={type}
            onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
            className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <option value="multiple_choice">Multiple Choice</option>
            <option value="true_false">True / False</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="q-difficulty">Difficulty</Label>
          <select
            id="q-difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="q-time">Time Limit (sec)</Label>
          <Input
            id="q-time"
            type="number"
            min={5}
            max={180}
            value={timeLimit}
            onChange={(e) => setTimeLimit(Number(e.target.value))}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="q-points">Points</Label>
          <Input
            id="q-points"
            type="number"
            min={100}
            max={5000}
            step={100}
            value={points}
            onChange={(e) => setPoints(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <Label>Answer Options (click the check badge to mark correct)</Label>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {options.map((opt, idx) => (
            <div
              key={opt.id}
              className={cn(
                "flex items-center gap-2 rounded-xl border p-2 transition-colors",
                opt.isCorrect
                  ? "border-emerald-300 bg-emerald-50/70"
                  : "border-slate-200 bg-white"
              )}
            >
              <button
                type="button"
                onClick={() => handleSelectCorrect(opt.id)}
                title="Mark as correct answer"
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer",
                  opt.isCorrect
                    ? "border-emerald-500 bg-emerald-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-400 hover:text-emerald-600"
                )}
                aria-label={`Mark option ${idx + 1} as correct`}
              >
                <CheckCircle2 className="h-4 w-4" />
              </button>
              <Input
                value={opt.label}
                disabled={type === "true_false"}
                onChange={(e) => handleOptionLabelChange(opt.id, e.target.value)}
                placeholder={`Option ${idx + 1}`}
                className="h-8 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="q-explanation">Explanation (optional)</Label>
        <Input
          id="q-explanation"
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="Shown to players when the answer is revealed"
        />
      </div>

      {error && (
        <p className="text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" variant="gradient" disabled={submitting}>
        <PlusCircle className="h-4 w-4" />
        {submitting ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
