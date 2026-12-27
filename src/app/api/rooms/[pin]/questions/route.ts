import { NextResponse } from "next/server";
import {
  assignQuestionToRoom,
  assignQuizToRoom,
  removeQuestionFromRoom,
} from "@/lib/store";
import { questionInputSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ pin: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { pin } = await context.params;
    const body = await request.json();

    // Option 1: import all questions from an existing quiz
    if (typeof body?.quizId === "string" && body.quizId.trim()) {
      const room = assignQuizToRoom(pin, body.quizId.trim());
      if (!room) {
        return NextResponse.json(
          { error: "Room or quiz not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ room }, { status: 201 });
    }

    // Option 2: assign a new custom question directly to the room
    const parsed = questionInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid question data." },
        { status: 400 }
      );
    }

    const room = assignQuestionToRoom(pin, {
      ...parsed.data,
      options: parsed.data.options.map((o, idx) => ({
        id: o.id ?? `opt_${idx + 1}`,
        label: o.label,
        isCorrect: o.isCorrect,
      })),
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({ room }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const { pin } = await context.params;
  const { searchParams } = new URL(request.url);
  const questionId = searchParams.get("questionId");
  if (!questionId) {
    return NextResponse.json({ error: "questionId is required." }, { status: 400 });
  }

  const room = removeQuestionFromRoom(pin, questionId);
  if (!room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  return NextResponse.json({ room });
}
