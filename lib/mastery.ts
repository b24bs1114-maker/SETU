import type { ConceptState } from "@/lib/types/backend";

export function nextMasteryState(
  current: ConceptState,
  result: "correct" | "wrong",
  correctTargetedAnswers: number
): { state: ConceptState; correctTargetedAnswers: number } {
  if (result === "wrong") {
    return { state: "shaky", correctTargetedAnswers: 0 };
  }

  const nextCorrect = correctTargetedAnswers + 1;
  return {
    state: nextCorrect >= 2 ? "stable" : "shaky",
    correctTargetedAnswers: nextCorrect,
  };
}

export function isOutbreak(shakyStudentCount: number) {
  return shakyStudentCount >= 3;
}
