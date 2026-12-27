import { NextResponse } from "next/server";
import { deleteQuiz, getQuizById } from "@/lib/store";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const quiz = getQuizById(id);
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  return NextResponse.json({ quiz });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const ok = deleteQuiz(id);
  if (!ok) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
