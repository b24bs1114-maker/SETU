import { NextRequest, NextResponse } from "next/server";
import { submitPracticeAdapter } from "@/lib/server/adapter";
import { fePracticeSubmissionSchema } from "@/lib/server/validation";

/**
 * POST /api/practice/submit — BFF adapter (frontend-required endpoint).
 * Grades the student's answers against the grounded content bank, computes the
 * updated mastery with Dev's real mastery logic, records a real learning event,
 * and returns the frontend PracticeResultResponse. See `lib/server/adapter.ts`.
 */
export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = fePracticeSubmissionSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const data = await submitPracticeAdapter(parsed.data);
    return NextResponse.json(data);
  } catch (error) {
    console.error("POST /api/practice/submit", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to record practice." },
      { status: 500 },
    );
  }
}
