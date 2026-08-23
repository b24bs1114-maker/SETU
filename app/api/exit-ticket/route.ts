import { NextRequest, NextResponse } from "next/server";
import { exitTicketAdapter } from "@/lib/server/adapter";
import { feExitTicketRequestSchema } from "@/lib/server/validation";
import { readAiConfig } from "@/lib/server/aiConfig";

/**
 * POST /api/exit-ticket — BFF adapter.
 * Returns the frontend ExitTicket (a short set of grounded MCQ questions) for the
 * targeted concept(s). See `lib/server/adapter.ts`.
 */
export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = feExitTicketRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const data = await exitTicketAdapter(parsed.data, readAiConfig(request));
    return NextResponse.json(data);
  } catch (error) {
    console.error("POST /api/exit-ticket", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate exit ticket." },
      { status: 500 },
    );
  }
}
