import { NextResponse } from "next/server";
import { submitAnswer } from "@/lib/store";
import { submitAnswerSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ pin: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { pin } = await context.params;
    const body = await request.json();
    const parsed = submitAnswerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid answer submission." },
        { status: 400 }
      );
    }

    const result = submitAnswer({
      pin,
      playerId: parsed.data.playerId,
      questionId: parsed.data.questionId,
      optionId: parsed.data.optionId,
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
