import { NextRequest, NextResponse } from "next/server";
import { recordLearningEvent } from "@/lib/db/queries";
import { eventRequestSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = eventRequestSchema.parse(await request.json());
    const result = await recordLearningEvent(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/events", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to record learning event." },
      { status: 400 }
    );
  }
}
