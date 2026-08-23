import { NextRequest, NextResponse } from "next/server";
import { diagnoseAdapter } from "@/lib/server/adapter";
import { feDiagnoseRequestSchema } from "@/lib/server/validation";
import { readAiConfig } from "@/lib/server/aiConfig";

/**
 * POST /api/diagnose — BFF adapter.
 * Accepts the frontend DiagnoseRequest, runs Dev's real diagnosis, and returns
 * the frontend DiagnosisResponse. See `lib/server/adapter.ts` for the translation.
 */
export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = feDiagnoseRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const data = await diagnoseAdapter(parsed.data, readAiConfig(request));
    return NextResponse.json(data);
  } catch (error) {
    console.error("POST /api/diagnose", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to diagnose question." },
      { status: 500 },
    );
  }
}
