"use client";

import * as React from "react";
import {
  Check,
  CircleHelp,
  Lightbulb,
  ListChecks,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Ticket,
  TriangleAlert,
} from "lucide-react";
import type {
  DiagnosisResponse,
  ExitTicket as ExitTicketData,
  Language,
  PracticeAnswer,
  PracticeResponse,
  PracticeResultResponse,
  TutorResponse,
} from "@/lib/types";
import { setuApi } from "@/lib/api/client";
import { isDemoMode } from "@/lib/config";
import { useLanguage } from "@/lib/hooks/useLanguage";
import { configIsLive, useAiSettings } from "@/lib/hooks/useAiSettings";
import { PROVIDER_LABELS } from "@/lib/ai/byok/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { DiagnosisCard } from "@/components/setu/DiagnosisCard";
import { ExitTicket } from "@/components/setu/ExitTicket";
import { ExplanationSteps } from "@/components/setu/ExplanationSteps";
import { LanguageToggle } from "@/components/setu/LanguageToggle";
import { AiSettingsPanel } from "@/components/setu/AiSettingsPanel";
import { PracticeDrill } from "@/components/setu/PracticeDrill";
import { QuickCheck } from "@/components/setu/QuickCheck";

/**
 * The five moments of the student loop. The page is a progressive reveal: earlier
 * stages stay on the page as a "journey across the bridge", and `phase` marks how
 * far the student has travelled. Each API step is owned here; the domain
 * components below only render what the backend returns (never fabricated).
 */
type Phase = "ask" | "diagnosis" | "explanation" | "practice" | "exit";

/**
 * Page-chrome copy, localized. Only the frontend's own labels live here; all
 * learning *content* (explanations, questions, citations) arrives already
 * localized from the backend and is never translated in the UI.
 */
const T = {
  eyebrow: { en: "Learn with SETU", hi: "SETU के साथ सीखें" },
  title: {
    en: "Ask your doubt — in your own words.",
    hi: "अपनी उलझन पूछिए — अपने ही शब्दों में।",
  },
  intro: {
    en: "SETU finds the misconception behind your question, explains it simply with the textbook page it comes from, then a short practice makes it stick.",
    hi: "SETU आपके सवाल के पीछे छिपी ग़लतफ़हमी को पहचानता है, उसे उसी पाठ्यपुस्तक पृष्ठ के साथ सरलता से समझाता है जहाँ से वह आती है, और फिर एक छोटा-सा अभ्यास उसे पक्का कर देता है।",
  },
  demo: { en: "Demo", hi: "डेमो" },
  demoNote: {
    en: "Sample data — no real class needed.",
    hi: "नमूना डेटा — किसी असली कक्षा की ज़रूरत नहीं।",
  },
  aiLive: { en: "Live AI", hi: "लाइव एआई" },
  aiNote: {
    en: "Generated live and grounded in the NCERT textbook.",
    hi: "लाइव तैयार की गई और NCERT पाठ्यपुस्तक पर आधारित।",
  },
  progressLabel: { en: "Learning progress", hi: "सीखने की प्रगति" },
  composerLabel: { en: "What's confusing you?", hi: "आपको किस बात में उलझन है?" },
  placeholder: {
    en: "Type your doubt here — for example, why leaves are green…",
    hi: "अपनी उलझन यहाँ लिखें — जैसे, पत्तियाँ हरी क्यों होती हैं…",
  },
  ask: { en: "Ask SETU", hi: "SETU से पूछें" },
  tryLabel: {
    en: "Not sure where to start? Try one:",
    hi: "कहाँ से शुरू करें पता नहीं? इनमें से कोई आज़माएँ:",
  },
  asking: { en: "Asking…", hi: "पूछ रहे हैं…" },
  youAsked: { en: "You asked", hi: "आपने पूछा" },
  explanationTitle: { en: "Let's understand it", hi: "आइए इसे समझें" },
  explaining: { en: "Working through it…", hi: "इसे समझा रहे हैं…" },
  retry: { en: "Try again", hi: "फिर कोशिश करें" },
  toPractice: { en: "Practice this idea", hi: "इस विचार का अभ्यास करें" },
  practiceTitle: { en: "Let's practice", hi: "आइए अभ्यास करें" },
  practicing: {
    en: "Getting your practice ready…",
    hi: "आपका अभ्यास तैयार कर रहे हैं…",
  },
  toExit: {
    en: "Finish with an exit ticket",
    hi: "एग्ज़िट टिकट के साथ समाप्त करें",
  },
  exitTitle: { en: "Wrap up", hi: "समापन" },
  preparingTicket: {
    en: "Preparing your exit ticket…",
    hi: "आपका एग्ज़िट टिकट तैयार कर रहे हैं…",
  },
  anotherPrompt: {
    en: "Cleared it up? Bring another doubt whenever you're ready.",
    hi: "समझ आ गया? जब तैयार हों, कोई और उलझन लाएँ।",
  },
  another: { en: "Ask another doubt", hi: "एक और उलझन पूछें" },
} satisfies Record<string, Record<Language, string>>;

/**
 * Realistic student doubts offered as one-tap starters in demo mode. These are
 * prompts the student could type themselves — not fabricated analytics — and each
 * maps to a concept the demo content bank can answer.
 */
const SAMPLE_DOUBTS: { en: string; hi: string }[] = [
  { en: "Do plants eat food from the soil?", hi: "क्या पौधे मिट्टी से भोजन खाते हैं?" },
  { en: "Why are leaves green?", hi: "पत्तियाँ हरी क्यों होती हैं?" },
  { en: "How do plants breathe?", hi: "पौधे साँस कैसे लेते हैं?" },
];

/**
 * The four spans of the bridge the student crosses. This is a real sequence, so
 * it renders as an ordered list; the deck/pier lines behind it are decorative.
 * Icons are reused from the loop's own vocabulary (ask → understand → practice →
 * wrap up).
 */
const STAGES = [
  { key: "ask", Icon: CircleHelp, label: { en: "Ask", hi: "पूछें" } },
  { key: "understand", Icon: Lightbulb, label: { en: "Understand", hi: "समझें" } },
  { key: "practice", Icon: ListChecks, label: { en: "Practice", hi: "अभ्यास" } },
  { key: "wrapup", Icon: Ticket, label: { en: "Wrap up", hi: "समापन" } },
] as const;

/** Map the fine-grained flow phase onto the four visible bridge spans. */
function phaseToStage(phase: Phase): number {
  switch (phase) {
    case "ask":
    case "diagnosis":
      return 0;
    case "explanation":
      return 1;
    case "practice":
      return 2;
    case "exit":
      return 3;
  }
}

/**
 * The SIGNATURE bridge progress spine. Nodes are the spans; the line behind is
 * the deck, filled up to how far the student has crossed. State is conveyed by
 * icon + fill + label (and `aria-current` for the active step) — never by colour
 * alone. Completed spans read blackboard-green; the active span is marigold, the
 * student side of SETU's audience palette.
 */
function BridgeSpine({ current, language }: { current: number; language: Language }) {
  const total = STAGES.length;
  const crossed = total > 1 ? `calc((100% - 2.5rem) * ${current} / ${total - 1})` : "0%";
  return (
    <nav aria-label={T.progressLabel[language]} className="mt-10 sm:mt-12">
      <div className="relative">
        {/* Deck (decorative): the full span, then the crossed portion over it. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-5 top-5 h-0.5 -translate-y-1/2 rounded-full bg-border"
        />
        <span
          aria-hidden="true"
          className="absolute left-5 top-5 h-0.5 -translate-y-1/2 rounded-full bg-primary transition-[width] duration-500 ease-setu"
          style={{ width: crossed }}
        />
        <ol className="relative grid grid-cols-4 gap-2">
          {STAGES.map((stage, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li
                key={stage.key}
                aria-current={active ? "step" : undefined}
                className="flex flex-col items-center gap-2 text-center"
              >
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full border-2 bg-surface-raised transition-colors duration-250 ease-setu",
                    done && "border-primary bg-primary text-primary-foreground",
                    active && "border-accent bg-accent text-accent-foreground",
                    !done && !active && "border-border text-muted-foreground",
                  )}
                >
                  {done ? (
                    <Check aria-hidden="true" className="size-5" />
                  ) : (
                    <stage.Icon aria-hidden="true" className="size-5" />
                  )}
                </span>
                <span
                  className={cn(
                    "text-caption",
                    active
                      ? "font-semibold text-foreground"
                      : done
                        ? "text-foreground"
                        : "text-muted-foreground",
                  )}
                >
                  {stage.label[language]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

/**
 * Shaped loading placeholders — one per step, echoing the real content's layout
 * so the reveal doesn't jump. Purely visual (`aria-hidden`): screen readers get
 * the same news from the page's polite live region. The pulse flattens
 * automatically under prefers-reduced-motion.
 */
function ExplanationSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <Skeleton className="h-5 w-2/3" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-7 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function PracticeSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <Skeleton className="h-2 w-full rounded-full" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}

function TicketSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-6 w-1/2" />
      <div className="space-y-3 pt-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

/**
 * LearnFlow — client orchestrator for /learn.
 *
 * Language: the current UI language (from the global store) drives every
 * `setuApi` call and the page's own chrome. Each already-fetched response is
 * rendered in the language it was produced in (responses echo `language`), so a
 * mid-flow toggle never retranslates existing content — it only affects what is
 * fetched next. This keeps the frontend from ever machine-translating.
 */
export function LearnFlow() {
  const language = useLanguage((s) => s.language);
  const demo = isDemoMode();

  // Reactive BYOK status for the header badge (primitive selector outputs only —
  // keeps zustand's Object.is comparison stable). Content is "live" when a usable
  // key is set; otherwise the page stays in its authored/demo mode.
  const aiLive = useAiSettings((s) => configIsLive(s.provider, s.apiKey, s.baseUrl));
  const aiProvider = useAiSettings((s) => s.provider);

  // Where the student is in the loop.
  const [phase, setPhase] = React.useState<Phase>("ask");

  // The student's doubt (controlled composer input) — wired in 8b.
  const [question, setQuestion] = React.useState("");

  // Backend payloads for each step (null until fetched). Never synthesized.
  const [diagnosis, setDiagnosis] = React.useState<DiagnosisResponse | null>(null);
  const [tutorContent, setTutorContent] = React.useState<TutorResponse | null>(null);
  const [practice, setPractice] = React.useState<PracticeResponse | null>(null);
  const [ticket, setTicket] = React.useState<ExitTicketData | null>(null);

  // Per-step async status.
  const [diagnosing, setDiagnosing] = React.useState(false);
  const [loadingTutor, setLoadingTutor] = React.useState(false);
  const [loadingPractice, setLoadingPractice] = React.useState(false);
  const [loadingExit, setLoadingExit] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Whether the student has attempted the quick-check gate (when one was shown).
  // Gates the "practice this idea" CTA so the comprehension check comes first.
  const [quickCheckDone, setQuickCheckDone] = React.useState(false);

  // Whether practice has been graded once — gates the "exit ticket" CTA so the
  // wrap-up follows the drill.
  const [practiceDone, setPracticeDone] = React.useState(false);

  // For focus/scroll management as the loop advances.
  const composerRef = React.useRef<HTMLTextAreaElement>(null);
  const prevPhaseRef = React.useRef<Phase>(phase);

  /**
   * Step 1 — diagnose the doubt. Sends the doubt in the *current* language; the
   * response echoes its own `language`, so it renders correctly even if the
   * student toggles afterward. We never invent a diagnosis: on failure we surface
   * the backend's already-localized message and stay on the ask step.
   */
  async function runDiagnose() {
    const q = question.trim();
    if (!q || diagnosing) return;
    setDiagnosing(true);
    setError(null);
    const res = await setuApi.diagnose({ question: q, language });
    if (res.ok) {
      setDiagnosis(res.data);
      setPhase("diagnosis");
    } else {
      setError(res.error.message);
    }
    setDiagnosing(false);
  }

  function handleAskSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runDiagnose();
  }

  /**
   * Step 2 — advance to the explanation and fetch the grounded, step-by-step
   * tutoring for the diagnosed concept (and misconception, when one was found).
   * Fetched once per diagnosis: a later language toggle won't refetch, so an
   * explanation already produced in one language is never silently retranslated.
   */
  async function handleExplain() {
    if (!diagnosis || loadingTutor) return;
    setPhase("explanation");
    if (tutorContent) return;
    setLoadingTutor(true);
    setError(null);
    const res = await setuApi.tutor({
      conceptId: diagnosis.concept.id,
      misconceptionId: diagnosis.misconception?.id,
      question: question.trim() || undefined,
      language,
    });
    if (res.ok) {
      setTutorContent(res.data);
    } else {
      setError(res.error.message);
    }
    setLoadingTutor(false);
  }

  /** Step 3 — move on to practice and fetch the three-question drill. */
  async function handlePractice() {
    if (!diagnosis || loadingPractice) return;
    setPhase("practice");
    if (practice) return;
    setLoadingPractice(true);
    setError(null);
    const res = await setuApi.getPractice({
      conceptId: diagnosis.concept.id,
      misconceptionId: diagnosis.misconception?.id,
      language,
    });
    if (res.ok) {
      setPractice(res.data);
    } else {
      setError(res.error.message);
    }
    setLoadingPractice(false);
  }

  /**
   * Grade the drill. PracticeDrill needs a resolved `PracticeResultResponse`, so
   * we unwrap the ApiResult here and throw on failure — the drill catches it and
   * shows its own error. Correctness and mastery come only from this backend
   * result; the UI never scores answers itself.
   */
  async function handlePracticeSubmit(
    submitted: PracticeAnswer[],
  ): Promise<PracticeResultResponse> {
    if (!diagnosis) throw new Error("missing-diagnosis");
    const res = await setuApi.submitPractice({
      conceptId: diagnosis.concept.id,
      misconceptionId: diagnosis.misconception?.id,
      answers: submitted,
      language,
    });
    if (!res.ok) throw new Error(res.error.code);
    setPracticeDone(true);
    return res.data;
  }

  /**
   * Step 4 — the wrap-up exit ticket for the concept just practised (and the
   * misconception, when one was found). Fetched once; a later language toggle
   * won't refetch, so a ticket produced in one language is never retranslated.
   */
  async function handleExitTicket() {
    if (!diagnosis || loadingExit) return;
    setPhase("exit");
    if (ticket) return;
    setLoadingExit(true);
    setError(null);
    const res = await setuApi.exitTicket({
      conceptIds: [diagnosis.concept.id],
      misconceptionIds: diagnosis.misconception ? [diagnosis.misconception.id] : undefined,
      language,
    });
    if (res.ok) {
      setTicket(res.data);
    } else {
      setError(res.error.message);
    }
    setLoadingExit(false);
  }

  /** Start over with a fresh doubt — clears the whole loop back to the ask step. */
  function handleReset() {
    setPhase("ask");
    setQuestion("");
    setDiagnosis(null);
    setTutorContent(null);
    setPractice(null);
    setTicket(null);
    setQuickCheckDone(false);
    setPracticeDone(false);
    setError(null);
    setDiagnosing(false);
    setLoadingTutor(false);
    setLoadingPractice(false);
    setLoadingExit(false);
  }

  // The optional comprehension gate and its grounding source, derived from the
  // tutor payload. Capturing the id (not the object) keeps narrowing simple.
  const quickCheck = tutorContent?.quickCheck ?? null;
  const quickCheckCitationId = quickCheck?.citationId;
  const quickCheckCitation = quickCheckCitationId
    ? (tutorContent?.citations ?? []).find((c) => c.id === quickCheckCitationId)
    : undefined;

  // The gate is cleared to reveal practice either when there is no quick check,
  // or once the student has attempted the one that was shown.
  const canPractice = phase === "explanation" && (!quickCheck || quickCheckDone);

  // The exit-ticket contract carries no citations of its own; resolve any
  // question citationId against sources we already hold (same id = same source),
  // so grounding shows only when genuinely known — never fabricated.
  const exitCitations = [
    ...(tutorContent?.citations ?? []),
    ...(practice?.citations ?? []),
  ];

  // Move focus/scroll to the newest step as the loop advances: on reset we return
  // focus to the composer; forward steps scroll their heading into view. The
  // initial mount is skipped (prev === phase), and motion honours
  // prefers-reduced-motion.
  React.useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = phase;
    if (prev === phase) return;

    if (phase === "ask") {
      composerRef.current?.focus();
      return;
    }

    const headingId =
      phase === "explanation"
        ? "explain-heading"
        : phase === "practice"
          ? "practice-heading"
          : phase === "exit"
            ? "exit-heading"
            : null;
    if (!headingId) return;

    const el = document.getElementById(headingId);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [phase]);

  return (
    <Section as="div" className="pb-16 pt-10 sm:pb-20 sm:pt-12 lg:pt-16">
      <Container className="max-w-3xl">
        <header>
          <div className="flex items-start justify-between gap-4">
            <p className="type-overline text-primary">{T.eyebrow[language]}</p>
            <div className="flex items-center gap-2">
              <AiSettingsPanel />
              <LanguageToggle />
            </div>
          </div>

          <h1 className="type-h1 mt-4">{T.title[language]}</h1>

          <p className="reading-measure mt-4 text-body-lg text-muted-foreground">
            {T.intro[language]}
          </p>

          {aiLive ? (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                <Sparkles aria-hidden="true" />
                {T.aiLive[language]}
              </Badge>
              <span className="text-caption text-muted-foreground">
                {PROVIDER_LABELS[aiProvider]} · {T.aiNote[language]}
              </span>
            </div>
          ) : demo ? (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                <Sparkles aria-hidden="true" />
                {T.demo[language]}
              </Badge>
              <span className="text-caption text-muted-foreground">{T.demoNote[language]}</span>
            </div>
          ) : null}
        </header>

        {/* Bridge progress spine — the signature element. */}
        <BridgeSpine current={phaseToStage(phase)} language={language} />

        {/* Loop steps — ask/diagnose (8b), explain (8c), practice + exit (8d). */}
        <div className="mt-10 space-y-8 sm:mt-12">
          {phase === "ask" ? (
            /* Ask a doubt → /api/diagnose. */
            <form onSubmit={handleAskSubmit}>
              <Label htmlFor="doubt" className="text-body font-semibold">
                {T.composerLabel[language]}
              </Label>
              <Textarea
                id="doubt"
                ref={composerRef}
                lang={language}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={T.placeholder[language]}
                rows={3}
                className="mt-2"
              />
              <div className="mt-3">
                <Button
                  type="submit"
                  variant="accent"
                  disabled={!question.trim() || diagnosing}
                >
                  {diagnosing ? (
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  ) : (
                    <Send aria-hidden="true" />
                  )}
                  {diagnosing ? T.asking[language] : T.ask[language]}
                </Button>
              </div>

              {error ? (
                <p
                  role="alert"
                  className="mt-3 flex items-start gap-2 text-body-sm text-error"
                >
                  <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{error}</span>
                </p>
              ) : null}

              {demo ? (
                <div className="mt-5">
                  <p className="text-caption text-muted-foreground">{T.tryLabel[language]}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SAMPLE_DOUBTS.map((d) => (
                      <button
                        key={d.en}
                        type="button"
                        lang={language}
                        onClick={() => setQuestion(d[language])}
                        className="rounded-full border border-border bg-surface-raised px-3 py-1.5 text-body-sm text-foreground transition-colors duration-150 ease-setu hover:bg-surface-muted"
                      >
                        {d[language]}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </form>
          ) : (
            /* The doubt has been diagnosed — recap it, then show the diagnosis. */
            <div className="space-y-6">
              <div className="rounded-lg border border-border bg-surface-muted p-4">
                <p className="text-caption text-muted-foreground">{T.youAsked[language]}</p>
                <p lang={language} className="mt-1 text-body text-foreground">
                  {question}
                </p>
              </div>

              {diagnosis ? (
                <DiagnosisCard
                  diagnosis={diagnosis}
                  language={diagnosis.language}
                  onContinue={phase === "diagnosis" ? handleExplain : undefined}
                />
              ) : null}

              {/* Step 2 — the grounded explanation, revealed once we leave diagnosis. */}
              {phase !== "diagnosis" ? (
                <section aria-labelledby="explain-heading" className="space-y-4">
                  <h2 id="explain-heading" className="type-h3">
                    {T.explanationTitle[language]}
                  </h2>

                  {tutorContent ? (
                    <div className="space-y-6">
                      <ExplanationSteps
                        steps={tutorContent.steps}
                        citations={tutorContent.citations}
                        intro={tutorContent.intro}
                        language={tutorContent.language}
                      />

                      {quickCheck ? (
                        <QuickCheck
                          item={quickCheck}
                          language={tutorContent.language}
                          citation={quickCheckCitation}
                          onResult={() => setQuickCheckDone(true)}
                        />
                      ) : null}

                      {canPractice ? (
                        <div>
                          <Button variant="accent" onClick={handlePractice}>
                            <ListChecks aria-hidden="true" />
                            {T.toPractice[language]}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  ) : loadingTutor ? (
                    <ExplanationSkeleton />
                  ) : error ? (
                    <div className="space-y-3">
                      <p
                        role="alert"
                        className="flex items-start gap-2 text-body-sm text-error"
                      >
                        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                        <span>{error}</span>
                      </p>
                      <Button variant="outline" size="sm" onClick={() => void handleExplain()}>
                        {T.retry[language]}
                      </Button>
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Step 3 — the three-question practice drill. */}
              {phase === "practice" || phase === "exit" ? (
                <section aria-labelledby="practice-heading" className="space-y-4">
                  <h2 id="practice-heading" className="type-h3">
                    {T.practiceTitle[language]}
                  </h2>

                  {practice ? (
                    <div className="space-y-6">
                      <PracticeDrill
                        questions={practice.questions}
                        citations={practice.citations}
                        language={practice.language}
                        onSubmit={handlePracticeSubmit}
                      />

                      {phase === "practice" && practiceDone ? (
                        <div>
                          <Button variant="accent" onClick={handleExitTicket}>
                            <Ticket aria-hidden="true" />
                            {T.toExit[language]}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  ) : loadingPractice ? (
                    <PracticeSkeleton />
                  ) : error ? (
                    <div className="space-y-3">
                      <p
                        role="alert"
                        className="flex items-start gap-2 text-body-sm text-error"
                      >
                        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                        <span>{error}</span>
                      </p>
                      <Button variant="outline" size="sm" onClick={() => void handlePractice()}>
                        {T.retry[language]}
                      </Button>
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Step 4 — the wrap-up exit ticket. */}
              {phase === "exit" ? (
                <section aria-labelledby="exit-heading" className="space-y-4">
                  <h2 id="exit-heading" className="type-h3">
                    {T.exitTitle[language]}
                  </h2>

                  {ticket ? (
                    <div className="space-y-6">
                      <ExitTicket
                        ticket={ticket}
                        language={ticket.language}
                        citations={exitCitations}
                      />

                      <div className="border-t border-border pt-6 no-print">
                        <p className="text-body-sm text-muted-foreground">
                          {T.anotherPrompt[language]}
                        </p>
                        <Button variant="outline" onClick={handleReset} className="mt-3">
                          <RotateCcw aria-hidden="true" />
                          {T.another[language]}
                        </Button>
                      </div>
                    </div>
                  ) : loadingExit ? (
                    <TicketSkeleton />
                  ) : error ? (
                    <div className="space-y-3">
                      <p
                        role="alert"
                        className="flex items-start gap-2 text-body-sm text-error"
                      >
                        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                        <span>{error}</span>
                      </p>
                      <Button variant="outline" size="sm" onClick={() => void handleExitTicket()}>
                        {T.retry[language]}
                      </Button>
                    </div>
                  ) : null}
                </section>
              ) : null}
            </div>
          )}
        </div>

        {/* Screen-reader status for async steps. */}
        <p className="sr-only" role="status" aria-live="polite">
          {diagnosing
            ? T.asking[language]
            : loadingTutor
              ? T.explaining[language]
              : loadingPractice
                ? T.practicing[language]
                : loadingExit
                  ? T.preparingTicket[language]
                  : ""}
        </p>
      </Container>
    </Section>
  );
}
