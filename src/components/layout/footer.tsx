import React from "react";
import Link from "next/link";
import { QuizSparkLogo } from "@/components/layout/quizspark-logo";

const footerGroups = [
  {
    title: "Platform",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Join a Game", href: "/join" },
      { label: "Solo Practice", href: "/discover" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "For Educators", href: "/#roles" },
      { label: "For Students", href: "/#roles" },
      { label: "For Administrators", href: "/#roles" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create Account", href: "/register" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <QuizSparkLogo size="md" />
            <p className="max-w-sm text-sm text-slate-600 leading-relaxed">
              An interactive multiplayer quiz platform engineered for classrooms,
              study groups, and live events — with real-time scoring, instant
              leaderboards, and server-verified fairness.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {footerGroups.map((group) => (
              <div key={group.title} className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  {group.title}
                </h3>
                <ul className="space-y-2.5">
                  {group.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-slate-600 hover:text-indigo-600 transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-8 sm:flex-row">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} QuizSpark. Built for fast, engaging learning.
          </p>
          <p className="text-xs text-slate-400">
            Real-time multiplayer · Server-side validation · Accessible design
          </p>
        </div>
      </div>
    </footer>
  );
}

