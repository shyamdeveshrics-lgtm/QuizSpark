import { NextResponse } from "next/server";
import { addQuestionToQuiz, removeQuestionFromQuiz } from "@/lib/store";
import { questionInputSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = questionInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid question data." },
        { status: 400 }
      );
    }

    const question = addQuestionToQuiz(id, {
      ...parsed.data,
      options: parsed.data.options.map((o, idx) => ({
        id: o.id ?? `opt_${idx + 1}`,
        label: o.label,
        isCorrect: o.isCorrect,
      })),
    });

    if (!question) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }

    return NextResponse.json({ question }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const questionId = searchParams.get("questionId");
  if (!questionId) {
    return NextResponse.json({ error: "questionId is required." }, { status: 400 });
  }

  const ok = removeQuestionFromQuiz(id, questionId);
  if (!ok) {
    return NextResponse.json({ error: "Question or quiz not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
