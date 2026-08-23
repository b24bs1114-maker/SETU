import type { TutorRequest, TutorResponse } from "@/lib/types/backend";
import { demoTutor } from "@/lib/ai/demoResponses";
import { getAIProvider } from "@/lib/ai/provider";

export async function tutorQuestion(input: TutorRequest): Promise<TutorResponse> {
  const provider = getAIProvider();

  // Keep live model integration behind this boundary.
  // The deterministic implementation guarantees a working demo.
  if (provider === "demo" || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return demoTutor(input.diagnosis, input.tone);
  }

  return demoTutor(input.diagnosis, input.tone);
}
