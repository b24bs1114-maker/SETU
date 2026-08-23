import type { DiagnoseRequest, DiagnosisResponse } from "@/lib/types/backend";
import { demoDiagnose } from "@/lib/ai/demoResponses";
import { getAIProvider } from "@/lib/ai/provider";

export async function diagnoseQuestion(input: DiagnoseRequest): Promise<DiagnosisResponse> {
  const provider = getAIProvider();

  // Gemini/Groq/Ollama adapters can be added behind this interface.
  // DEMO is deliberately the reliable default for the hackathon.
  if (provider === "demo" || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return demoDiagnose(input.question);
  }

  // Fail safe instead of returning an ungrounded diagnosis.
  return demoDiagnose(input.question);
}
