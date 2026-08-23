import { NextRequest, NextResponse } from "next/server";
import { classDashboardAdapter } from "@/lib/server/adapter";
import { feClassDashboardRequestSchema } from "@/lib/server/validation";

/**
 * POST /api/class/dashboard — BFF adapter (frontend-required endpoint).
 * Returns the frontend ClassDashboardSnapshot (classroom, roster, concepts,
 * mastery grid, insights, outbreaks, recent events) used to hydrate /class before
 * it subscribes to the realtime source. See `lib/server/adapter.ts`.
 */
export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = feClassDashboardRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const data = await classDashboardAdapter(parsed.data);
    return NextResponse.json(data);
  } catch (error) {
    console.error("POST /api/class/dashboard", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load class dashboard." },
      { status: 500 },
    );
  }
}
