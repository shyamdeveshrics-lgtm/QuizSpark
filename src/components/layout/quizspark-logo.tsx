import React from "react";
import { cn } from "@/lib/utils";

interface QuizSparkLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

const sizeMap = {
  sm: { box: "h-8 w-8 rounded-lg", icon: "h-4.5 w-4.5", text: "text-lg" },
  md: { box: "h-9 w-9 rounded-xl", icon: "h-5 w-5", text: "text-xl" },
  lg: { box: "h-12 w-12 rounded-2xl", icon: "h-7 w-7", text: "text-2xl" },
};

/**
 * Original QuizSpark brand mark — geometric spark prism emblem.
 */
export function QuizSparkLogo({
  className,
  showWordmark = true,
  size = "md",
  inverted = false,
}: QuizSparkLogoProps) {
  const s = sizeMap[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center bg-spark-gradient shadow-sm shrink-0",
          s.box
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={cn(s.icon, "text-white")}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M13.2 2.4L5.6 13.1a.6.6 0 0 0 .5.95h4.7l-1.1 7.55a.6.6 0 0 0 1.08.44l7.62-10.7a.6.6 0 0 0-.49-.95h-4.71l1.1-7.55a.6.6 0 0 0-1.1-.44Z"
            fill="currentColor"
          />
          <circle cx="19.2" cy="5.2" r="1.7" fill="#A5F3FC" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={cn(
            "font-display font-extrabold tracking-tight leading-none",
            s.text,
            inverted ? "text-white" : "text-slate-900"
          )}
        >
          Quiz
          <span className={inverted ? "text-indigo-200" : "text-spark-gradient"}>
            Spark
          </span>
        </span>
      )}
    </span>
  );
}

