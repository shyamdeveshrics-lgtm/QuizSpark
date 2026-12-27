import { NextResponse } from "next/server";
import {
  buildLeaderboard,
  deleteRoom,
  getRoomByPin,
  toSafeQuestion,
  updateRoomAction,
} from "@/lib/store";
import { roomActionSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ pin: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const { pin } = await context.params;
  const room = getRoomByPin(pin);
  if (!room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view");
  const leaderboard = buildLeaderboard(room);

  if (view === "player") {
    const currentQuestion =
      room.currentQuestionIndex >= 0 &&
      room.currentQuestionIndex < room.questions.length
        ? room.questions[room.currentQuestionIndex]
        : null;

    return NextResponse.json({
      room: {
        pin: room.pin,
        title: room.title,
        hostName: room.hostName,
        status: room.status,
        totalQuestions: room.questions.length,
        currentQuestionIndex: room.currentQuestionIndex,
        questionStartedAt: room.questionStartedAt,
        revealAnswer: room.revealAnswer,
        playerCount: room.players.length,
        currentQuestion: toSafeQuestion(currentQuestion),
        correctOptionId:
          room.revealAnswer && currentQuestion
            ? currentQuestion.options.find((o) => o.isCorrect)?.id ?? null
            : null,
        explanation:
          room.revealAnswer && currentQuestion
            ? currentQuestion.explanation
            : undefined,
      },
      leaderboard,
    });
  }

  return NextResponse.json({ room, leaderboard });
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { pin } = await context.params;
    const body = await request.json();
    const parsed = roomActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid room action." }, { status: 400 });
    }

    const result = updateRoomAction(pin, parsed.data.action);
    if (!result) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      room: result,
      leaderboard: buildLeaderboard(result),
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { pin } = await context.params;
  const ok = deleteRoom(pin);
  if (!ok) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
