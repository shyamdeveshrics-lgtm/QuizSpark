import { NextResponse } from "next/server";
import { createQuiz, listQuizzes } from "@/lib/store";
import { createQuizSchema } from "@/lib/validation";

export async function GET() {
  const quizzes = listQuizzes();
  return NextResponse.json({ quizzes });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createQuizSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid quiz data." },
        { status: 400 }
      );
    }

    const quiz = createQuiz(parsed.data);
    return NextResponse.json({ quiz }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
