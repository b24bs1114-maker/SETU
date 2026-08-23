import { NextRequest, NextResponse } from "next/server";
import { practiceAdapter } from "@/lib/server/adapter";
import { fePracticeRequestSchema } from "@/lib/server/validation";
import { readAiConfig } from "@/lib/server/aiConfig";

/**
 * POST /api/practice — BFF adapter.
 * Returns the frontend PracticeResponse: EXACTLY three grounded MCQ questions
 * (Recognition, Contrast, Application) for the concept. See `lib/server/adapter.ts`.
 */
export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = fePracticeRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const data = await practiceAdapter(parsed.data, readAiConfig(request));
    return NextResponse.json(data);
  } catch (error) {
    console.error("POST /api/practice", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate practice." },
      { status: 500 },
    );
  }
}
