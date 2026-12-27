"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play, Plus } from "lucide-react";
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
import type { Quiz } from "@/lib/types";

export default function DiscoverPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/quizzes", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setQuizzes(d.quizzes ?? []))
      .catch(() => toast.error("Failed to load quizzes."))
      .finally(() => setLoading(false));
  }, []);

  async function handleLaunch(quiz: Quiz) {
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: quiz.title,
          hostName: "Host",
          quizId: quiz.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not launch room.");
        return;
      }
      toast.success(`Launched room ${data.room.pin}!`);
      router.push(`/host/${data.room.pin}`);
    } catch {
      toast.error("Network error.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-spark-mesh">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Badge variant="blue">Public Library</Badge>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Explore Quizzes
            </h1>
            <p className="text-sm text-slate-600 sm:text-base">
              Pick a ready-made quiz to launch a live room immediately, or create your own.
            </p>
          </div>
          <Button variant="gradient" asChild>
            <Link href="/dashboard">
              <Plus className="h-4 w-4" />
              Create Custom Room
            </Link>
          </Button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading quizzes...</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <Card key={quiz.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="default">{quiz.category}</Badge>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {quiz.questions.length} questions
                    </span>
                  </div>
                  <CardTitle className="mt-2">{quiz.title}</CardTitle>
                  <CardDescription>{quiz.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="gradient"
                    className="w-full"
                    onClick={() => handleLaunch(quiz)}
                  >
                    <Play className="h-4 w-4" />
                    Host Live Room
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
