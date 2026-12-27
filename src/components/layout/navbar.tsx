"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, Hash, ArrowRight } from "lucide-react";
import { QuizSparkLogo } from "@/components/layout/quizspark-logo";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/discover", label: "Discover" },
  { href: "/dashboard", label: "Host Studio" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          aria-label="QuizSpark Home"
        >
          <QuizSparkLogo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Button variant="outline" size="sm" asChild>
            <Link href="/join">
              <Hash className="h-3.5 w-3.5 text-indigo-600" />
              Enter PIN
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <Button variant="gradient" size="sm" asChild>
            <Link href="/dashboard">
              Create Room
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex md:hidden items-center justify-center rounded-xl p-2 text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/80 bg-white px-4 pb-5 pt-3 shadow-lg">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/join" onClick={() => setMobileOpen(false)}>
                <Hash className="h-4 w-4 text-indigo-600" />
                Enter Game PIN
              </Link>
            </Button>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="secondary" className="w-full" asChild>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Log in
                </Link>
              </Button>
              <Button variant="gradient" className="w-full" asChild>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  Create Room
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

