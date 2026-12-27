"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Hash, Play, User } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function JoinForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPin = (searchParams.get("pin") ?? "").replace(/\D/g, "").slice(0, 6);

  const [pin, setPin] = useState(initialPin);
  const [nickname, setNickname] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cleanedPin = pin.replace(/\D/g, "");
    if (cleanedPin.length !== 6) {
      setError("Please enter a valid 6-digit game PIN.");
      return;
    }
    if (!nickname.trim()) {
      setError("Please enter your nickname.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/rooms/${cleanedPin}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: nickname.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not join room.");
        return;
      }

      sessionStorage.setItem(
        `quizspark_player_${cleanedPin}`,
        JSON.stringify(data.player)
      );
      toast.success(`Joined ${data.room.title}!`);
      router.push(`/play/${cleanedPin}`);
    } catch {
      setError("Network error while joining room.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Join a Live Quiz Room</CardTitle>
        <CardDescription>
          Enter the 6-digit PIN shared by your host and pick a nickname.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="join-pin">6-Digit Game PIN</Label>
            <div className="relative">
              <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600" />
              <Input
                id="join-pin"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="pl-9 font-mono text-lg font-bold tracking-[0.2em] tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="join-name">Nickname</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="join-name"
                maxLength={32}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g., Alex"
                className="pl-9"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            <Play className="h-4 w-4 fill-current" />
            {submitting ? "Joining..." : "Enter Room"}
          </Button>

          <p className="text-center text-xs text-slate-500">
            Want to host instead?{" "}
            <Link href="/dashboard" className="font-semibold text-indigo-600 hover:underline">
              Create a room
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

export default function JoinPage() {
  return (
    <div className="flex min-h-screen flex-col bg-spark-mesh">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Suspense fallback={<p className="text-sm text-slate-500">Loading...</p>}>
          <JoinForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
