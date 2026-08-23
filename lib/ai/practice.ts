import type { PracticeRequest, PracticeResponse } from "@/lib/types/backend";
import { demoPractice } from "@/lib/ai/demoResponses";
import { getAIProvider } from "@/lib/ai/provider";

export async function generatePractice(input: PracticeRequest): Promise<PracticeResponse> {
  const provider = getAIProvider();

  if (provider === "demo" || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return demoPractice(input.diagnosis);
  }

  return demoPractice(input.diagnosis);
}
