export type Language = "en" | "hi";
export type ConceptState = "unseen" | "shaky" | "stable";
export type LearningEventSource = "chat" | "quick_check" | "practice";
export type Tone = "simple" | "exam";

export type Student = {
  id: string;
  name: string;
  initials: string;
  languagePreference: Language;
  grade: number;
  classId: string;
};

export type Concept = {
  id: string;
  label: string;
  chapter: string;
  displayOrder: number;
};

export type Misconception = {
  id: string;
  conceptId: string;
  label: string;
  studentFriendlyLabel: string;
  explanation: string;
};

export type Citation = {
  book: string;
  chapter: string;
  page: number;
  excerpt: string;
  imageUrl?: string;
  sourceUrl?: string;
};

export type TextbookChunk = Citation & {
  id: string;
  grade: number;
  conceptId: string;
  keywords: string[];
};

export type LearningEvent = {
  id: string;
  studentId: string;
  classId: string;
  conceptId: string;
  misconceptionId?: string;
  state: ConceptState;
  source: LearningEventSource;
  language: Language;
  confidence: number;
  citation?: Citation;
  studentUtterance?: string;
  createdAt: string;
};

export type StudentConceptMastery = {
  studentId: string;
  conceptId: string;
  state: ConceptState;
  confidence: number;
  correctTargetedAnswers: number;
  lastMisconceptionId?: string;
  updatedAt: string;
};

export type DiagnoseRequest = {
  question: string;
  studentId: string;
  classId: string;
  chapter: string;
  previousContext?: string;
};

export type DiagnosisResponse = {
  language: Language;
  conceptId: string;
  conceptLabel: string;
  misconceptionId?: string;
  misconceptionConfidence: number;
  readingLevel: "simple";
  needsClarification: boolean;
  clarificationQuestion?: string;
};

export type TutorRequest = {
  diagnosis: DiagnosisResponse;
  language: Language;
  tone: Tone;
};

export type TutorResponse = {
  explanationSteps: string[];
  analogy?: string;
  checkQuestion: string;
  citation: Citation;
  misconceptionMessage?: string;
};

export type PracticeQuestion = {
  id: string;
  type: "recognition" | "contrast" | "application";
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
  citation: Citation;
};

export type PracticeResponse = {
  questions: [PracticeQuestion, PracticeQuestion, PracticeQuestion];
};

export type PracticeRequest = {
  diagnosis: DiagnosisResponse;
  language: Language;
};

export type EventRequest = Omit<
  LearningEvent,
  "id" | "createdAt"
>;

export type ExitTicketRequest = {
  classId: string;
  conceptId: string;
  misconceptionId?: string;
  language?: Language;
};

export type ExitTicketQuestion = {
  question: string;
  answer: string;
};

export type ExitTicketResponse = {
  title: string;
  misconception: string;
  questions: [ExitTicketQuestion, ExitTicketQuestion, ExitTicketQuestion];
};

export type Insight = {
  conceptId: string;
  dominantMisconceptionId?: string;
  shakyStudentCount: number;
  affectedStudents: string[];
  suggestedReteach: string;
};
