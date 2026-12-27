import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Gauge,
  GraduationCap,
  Layers,
  Lock,
  Radio,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  HeroPinJoin,
  InteractiveQuizPreview,
} from "@/components/landing/hero-interactive";

const FEATURES = [
  {
    icon: Radio,
    title: "Real-Time Multiplayer",
    description:
      "Powered by Socket.IO for synchronized countdowns, instant question broadcasts, and automatic reconnection.",
    accent: "bg-indigo-100 text-indigo-700",
  },
  {
    icon: ShieldCheck,
    title: "Server-Verified Scoring",
    description:
      "Answers are validated strictly on the server with duplicate-submission locks and speed + difficulty bonuses.",
    accent: "bg-purple-100 text-purple-700",
  },
  {
    icon: Layers,
    title: "Intuitive Quiz Builder",
    description:
      "Build multiple-choice and true/false quizzes with images, custom time limits, explanations, and live previews.",
    accent: "bg-sky-100 text-sky-700",
  },
  {
    icon: Trophy,
    title: "Live Podium & Rankings",
    description:
      "Dynamic leaderboards after every round and animated top-three podiums keep every participant engaged.",
    accent: "bg-amber-100 text-amber-700",
  },
  {
    icon: BookOpen,
    title: "Solo Practice Mode",
    description:
      "Let students explore public quizzes independently at their own pace with answer reviews and history tracking.",
    accent: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: BarChart3,
    title: "Admin Analytics & RBAC",
    description:
      "Role-based access for Students, Teachers, and Administrators with user, quiz, and session oversight.",
    accent: "bg-rose-100 text-rose-700",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create or Choose a Quiz",
    description:
      "Design your own questions with rich answer choices, timers, and difficulty tiers — or pick from shared public quizzes.",
  },
  {
    step: "02",
    title: "Launch a 6-Digit PIN Room",
    description:
      "Host a live session in one click. Participants join instantly from laptops, tablets, or phones using the unique room PIN.",
  },
  {
    step: "03",
    title: "Play Live & Celebrate Winners",
    description:
      "Track response distributions in real time, watch server-scored rankings update live, and crown the podium finishers.",
  },
];

const ROLES = [
  {
    role: "Teachers & Hosts",
    icon: GraduationCap,
    gradient: "from-indigo-600 to-indigo-700",
    points: [
      "Create, edit, preview, and organize quizzes",
      "Host live sessions with full playback controls",
      "Inspect per-question answer statistics live",
      "Control public or private quiz visibility",
    ],
  },
  {
    role: "Students & Players",
    icon: Users,
    gradient: "from-purple-600 to-violet-700",
    points: [
      "Join live games fast with a 6-digit PIN",
      "Earn speed-weighted points on every answer",
      "Automatic reconnection if Wi-Fi drops",
      "Practice solo with detailed answer explanations",
    ],
  },
  {
    role: "Administrators",
    icon: Lock,
    gradient: "from-sky-600 to-blue-700",
    points: [
      "Manage user accounts and platform roles",
      "Moderate published quizzes and rooms",
      "Monitor live games and activity logs",
      "Track growth and engagement analytics",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-spark-mesh border-b border-slate-200/70">
          <div className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pt-24">
            <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6 space-y-7">
                <Badge variant="purple" className="py-1.5 px-3.5 text-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  Live Multiplayer Quiz Platform
                </Badge>

                <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem]">
                  Ignite every room with{" "}
                  <span className="text-spark-gradient">live interactive</span>{" "}
                  quizzes
                </h1>

                <p className="max-w-xl text-base sm:text-lg text-slate-600 leading-relaxed">
                  Create engaging quizzes, launch real-time sessions with a
                  6-digit PIN, and challenge players on live leaderboards —
                  built for classrooms, study sessions, and teams.
                </p>

                <HeroPinJoin />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button variant="gradient" size="lg" asChild>
                    <Link href="/register">
                      Create Free Account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <Link href="/discover">Explore Public Quizzes</Link>
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-indigo-600" />
                    Real-time Socket.IO sync
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-purple-600" />
                    Server-scored fairness
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Mobile-ready player UI
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 lg:pl-4">
                <InteractiveQuizPreview />
              </div>
            </div>
          </div>
        </section>

        {/* Core Features Grid */}
        <section id="features" className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <Badge variant="default">Platform Capabilities</Badge>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Everything needed for unforgettable quiz sessions
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Designed from the ground up for speed, visual clarity, and
                cheat-resistant multiplayer gameplay.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200"
                  >
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${feature.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-slate-200/70 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <Badge variant="blue">How It Works</Badge>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                From question draft to live podium in minutes
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200/80 bg-slate-50/60 p-7"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-spark-gradient font-display text-sm font-extrabold text-white shadow-sm">
                    {item.step}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Role Showcase */}
        <section id="roles" className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <Badge variant="purple">Built for Every Role</Badge>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Dedicated experiences for hosts, learners, and admins
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {ROLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.role}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft"
                  >
                    <div
                      className={`bg-gradient-to-r ${item.gradient} px-6 py-5 text-white`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-lg font-bold">
                          {item.role}
                        </h3>
                      </div>
                    </div>
                    <ul className="flex-1 space-y-3 p-6">
                      {item.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA Band */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-spark-gradient px-6 py-14 text-center text-white shadow-glow sm:px-12 sm:py-16">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to spark your next live quiz?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-indigo-100 leading-relaxed">
              Sign up to build quizzes, host real-time multiplayer rooms, or
              jump straight into a session with a 6-digit PIN.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button
                size="xl"
                className="bg-white text-indigo-700 hover:bg-indigo-50 shadow-lg"
                asChild
              >
                <Link href="/register">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="xl"
                variant="outline"
                className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:border-white/60"
                asChild
              >
                <Link href="/join">Join With PIN</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

