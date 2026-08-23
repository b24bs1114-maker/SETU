import type { EventRequest, Insight, StudentConceptMastery } from "@/lib/types/backend";
import { getSupabaseAdmin } from "@/lib/db/supabase";
import { students, concepts } from "@/lib/data/seedData";

const memoryMastery = new Map<string, StudentConceptMastery>();

function masteryKey(studentId: string, conceptId: string) {
  return `${studentId}:${conceptId}`;
}

export async function recordLearningEvent(event: EventRequest) {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { error } = await supabase.from("learning_events").insert({
      student_id: event.studentId,
      class_id: event.classId,
      concept_id: event.conceptId,
      misconception_id: event.misconceptionId ?? null,
      state: event.state,
      source: event.source,
      language: event.language,
      confidence: event.confidence,
      citation: event.citation ?? null,
      student_utterance: event.studentUtterance ?? null,
    });

    if (error) throw error;
  }

  const key = masteryKey(event.studentId, event.conceptId);
  const previous = memoryMastery.get(key);
  const correctTargetedAnswers = previous?.correctTargetedAnswers ?? 0;

  const next: StudentConceptMastery = {
    studentId: event.studentId,
    conceptId: event.conceptId,
    state: event.state,
    confidence: event.confidence,
    correctTargetedAnswers:
      event.state === "stable" ? Math.max(2, correctTargetedAnswers) : correctTargetedAnswers,
    lastMisconceptionId: event.misconceptionId,
    updatedAt: new Date().toISOString(),
  };

  memoryMastery.set(key, next);

  if (supabase) {
    const { error } = await supabase.from("student_concept_mastery").upsert({
      student_id: next.studentId,
      concept_id: next.conceptId,
      state: next.state,
      confidence: next.confidence,
      correct_targeted_answers: next.correctTargetedAnswers,
      last_misconception_id: next.lastMisconceptionId ?? null,
      updated_at: next.updatedAt,
    });
    if (error) throw error;
  }

  return { ok: true, mastery: next };
}

export function calculateDemoInsights(): Insight[] {
  return concepts.map((concept) => {
    const affected = students.slice(0, concept.id === "photosynthesis.matter_inputs" ? 4 : 2);
    return {
      conceptId: concept.id,
      dominantMisconceptionId:
        concept.id === "photosynthesis.matter_inputs" ? "plants_eat_soil" : undefined,
      shakyStudentCount: affected.length,
      affectedStudents: affected.map((student) => student.name),
      suggestedReteach:
        concept.id === "photosynthesis.matter_inputs"
          ? "Use an 8-minute demonstration separating soil nutrients from the plant's food-making process."
          : "Use a short concept comparison and one targeted example.",
    };
  });
}
