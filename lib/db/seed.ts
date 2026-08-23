import { getSupabaseAdmin } from "@/lib/db/supabase";
import { concepts, demoClass, students, outbreakStudentIds } from "@/lib/data/seedData";

export async function seedDemoData() {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return {
      ok: true,
      mode: "memory",
      class: demoClass,
      students: students.length,
      message: "Supabase is not configured; demo data remains local.",
    };
  }

  const { error: classError } = await supabase.from("classes").upsert({
    id: demoClass.id,
    name: demoClass.name,
    grade: demoClass.grade,
    subject: demoClass.subject,
    chapter: demoClass.chapter,
  });
  if (classError) throw classError;

  const { error: conceptError } = await supabase.from("concepts").upsert(
    concepts.map((concept) => ({
      id: concept.id,
      label: concept.label,
      chapter: concept.chapter,
      display_order: concept.displayOrder,
    }))
  );
  if (conceptError) throw conceptError;

  const { error: studentError } = await supabase.from("students").upsert(
    students.map((student) => ({
      id: student.id,
      class_id: student.classId,
      name: student.name,
      initials: student.initials,
      language_preference: student.languagePreference,
      grade: student.grade,
    }))
  );
  if (studentError) throw studentError;

  const mastery = students.flatMap((student) =>
    concepts.map((concept) => ({
      student_id: student.id,
      concept_id: concept.id,
      state:
        concept.id === "photosynthesis.matter_inputs" && outbreakStudentIds.includes(student.id)
          ? "shaky"
          : "stable",
      confidence:
        concept.id === "photosynthesis.matter_inputs" && outbreakStudentIds.includes(student.id)
          ? 0.58
          : 0.85,
      correct_targeted_answers: 0,
      last_misconception_id:
        concept.id === "photosynthesis.matter_inputs" && outbreakStudentIds.includes(student.id)
          ? "plants_eat_soil"
          : null,
    }))
  );

  const { error: masteryError } = await supabase
    .from("student_concept_mastery")
    .upsert(mastery);
  if (masteryError) throw masteryError;

  return { ok: true, mode: "supabase", class: demoClass, students: students.length };
}
