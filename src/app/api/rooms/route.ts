import { NextResponse } from "next/server";
import { createRoom, listRooms } from "@/lib/store";
import { createRoomSchema } from "@/lib/validation";

export async function GET() {
  const rooms = listRooms();
  return NextResponse.json({ rooms });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid room data." },
        { status: 400 }
      );
    }

    const room = createRoom(parsed.data);
    return NextResponse.json({ room }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
