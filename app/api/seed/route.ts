import { NextResponse } from "next/server";
import { seedDemoData } from "@/lib/db/seed";

export async function POST() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_SEED !== "true") {
    return NextResponse.json({ error: "Seeding is disabled in production." }, { status: 403 });
  }

  try {
    const result = await seedDemoData();
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/seed", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to seed demo data." },
      { status: 500 }
    );
  }
}
