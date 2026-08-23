import { NextRequest, NextResponse } from "next/server";
import { tutorAdapter } from "@/lib/server/adapter";
import { feTutorRequestSchema } from "@/lib/server/validation";
import { readAiConfig } from "@/lib/server/aiConfig";

/**
 * POST /api/tutor — BFF adapter.
 * Returns the frontend TutorResponse (grounded explanation steps + citations +
 * a single MCQ quick check) for the diagnosed concept. See `lib/server/adapter.ts`.
 */
export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = feTutorRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const data = await tutorAdapter(parsed.data, readAiConfig(request));
    return NextResponse.json(data);
  } catch (error) {
    console.error("POST /api/tutor", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate explanation." },
      { status: 500 },
    );
  }
}
