import { NextResponse } from "next/server";
import { joinRoom } from "@/lib/store";
import { joinRoomSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ pin: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { pin } = await context.params;
    const body = await request.json();
    const parsed = joinRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Nickname is required." },
        { status: 400 }
      );
    }

    const result = joinRoom(pin, parsed.data.nickname);
    if (!result) {
      return NextResponse.json(
        { error: "No live room found with that 6-digit PIN." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      player: {
        id: result.player.id,
        nickname: result.player.nickname,
        score: result.player.score,
      },
      room: {
        pin: result.room.pin,
        title: result.room.title,
        status: result.room.status,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
