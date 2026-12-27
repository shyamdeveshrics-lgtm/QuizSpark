import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-spark-mesh">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="max-w-md rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <SearchX className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist yet or may have
            moved. Head back home or join a live game using a 6-digit PIN.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="gradient" asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Back Home
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/join">Join Game</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

