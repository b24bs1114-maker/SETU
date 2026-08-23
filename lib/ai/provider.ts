export type AIProvider = "demo" | "gemini" | "ollama" | "groq";

export function getAIProvider(): AIProvider {
  const configured = process.env.AI_PROVIDER as AIProvider | undefined;
  if (configured && ["demo", "gemini", "ollama", "groq"].includes(configured)) return configured;
  return "demo";
}
