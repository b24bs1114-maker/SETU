"use client";

import * as React from "react";
import { CircleCheck, Eye, Info, Layers, LayoutDashboard, RotateCcw, TriangleAlert, Users, type LucideIcon } from "lucide-react";
import type {
  ClassDashboardSnapshot,
  HeatMap as HeatMapData,
  HeatMapRow,
  InsightSeverity,
  Language,
  LearningEvent,
  LiveActivityItem,
  MasteryState,
  StudentConceptMastery,
  SuggestedAction,
  Subject,
  TeacherInsight,
} from "@/lib/types";
import { setuApi } from "@/lib/api/client";
import { createClassRealtimeSource } from "@/lib/api/realtime";
import { isDemoMode } from "@/lib/config";
import { useLanguage } from "@/lib/hooks/useLanguage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { HeatMap } from "@/components/setu/HeatMap";
import { LanguageToggle } from "@/components/setu/LanguageToggle";
import { LiveActivityFeed } from "@/components/setu/LiveActivityFeed";
import { OutbreakCard } from "@/components/setu/OutbreakCard";
import { StudentDrawer } from "@/components/setu/StudentDrawer";
import { cn } from "@/lib/utils";

/**
 * The teacher dashboard (/class). It hydrates once from the snapshot
 * (`setuApi.getClassDashboard`) and — from 9d — layers a live activity stream on
 * top. Everything it shows (per-student mastery, class outbreaks, teacher
 * insights) is BACKEND-computed; this component only arranges those values for
 * display and never recomputes or fabricates an analytic.
 *
 * FRONTEND BLOCKER: which class /class shows is unresolved. A real app derives it
 * from the route (e.g. /class/[classId]) or the signed-in teacher's default
 * class. There is no auth/routing yet, so the demo targets the fixture class and
 * the mock backend echoes this id back. Swapping to real routing is a one-line
 * change here — the request contract (ClassDashboardRequest) already carries the
 * classId.
 */
const DEMO_CLASS_ID = "class-7b";

/**
 * Page-chrome copy, localized. Only the frontend's own labels live here; every
 * analytic and its supporting text arrives already localized from the backend.
 */
const T = {
  loading: { en: "Loading your class…", hi: "आपकी कक्षा लोड हो रही है…" },
  errorTitle: {
    en: "We couldn't load the class dashboard.",
    hi: "कक्षा डैशबोर्ड लोड नहीं हो सका।",
  },
  retry: { en: "Try again", hi: "पुनः प्रयास करें" },
  eyebrow: { en: "Teacher dashboard", hi: "शिक्षक डैशबोर्ड" },
  titleGeneric: { en: "Your class", hi: "आपकी कक्षा" },
  demo: { en: "Demo", hi: "डेमो" },
  demoNote: {
    en: "Sample class — illustrative data, no real students.",
    hi: "नमूना कक्षा — उदाहरणात्मक डेटा, कोई वास्तविक विद्यार्थी नहीं।",
  },
  pulseEyebrow: { en: "At a glance", hi: "एक नज़र में" },
  pulseCalm: {
    en: "No misconception is clustering right now — the class is broadly on track.",
    hi: "अभी कोई एक भ्रांति पूरी कक्षा में साथ नहीं फैल रही — कक्षा मोटे तौर पर सही राह पर है।",
  },
  pulseConceptFallback: { en: "a key concept", hi: "एक मुख्य अवधारणा" },
  statOverview: { en: "Class overview", hi: "कक्षा अवलोकन" },
  statStudents: { en: "Students", hi: "विद्यार्थी" },
  statConcepts: { en: "Concepts tracked", hi: "अवधारणाएँ" },
  statOutbreaks: { en: "Active outbreaks", hi: "सक्रिय प्रकोप" },
  outbreaksHeading: { en: "Misconception outbreaks", hi: "भ्रांति के प्रकोप" },
  outbreaksEmpty: {
    en: "No outbreaks right now — no single misconception is clustering across the class.",
    hi: "अभी कोई प्रकोप नहीं — कोई एक भ्रांति पूरी कक्षा में नहीं फैल रही।",
  },
  insightsHeading: { en: "What needs your attention", hi: "किस पर ध्यान देना है" },
  insightsEmpty: { en: "No new insights right now.", hi: "अभी कोई नई अंतर्दृष्टि नहीं।" },
  heatmapHeading: { en: "Mastery across the class", hi: "कक्षा भर में महारत" },
  heatmapHint: {
    en: "Each cell is one student on one concept. The bar under each column is the whole-class split — select a name or cell to open that student.",
    hi: "प्रत्येक कोष्ठ एक विद्यार्थी की एक अवधारणा पर स्थिति है। हर स्तंभ के नीचे की पट्टी पूरी कक्षा का वितरण है — किसी विद्यार्थी को खोलने के लिए नाम या कोष्ठ चुनें।",
  },
  activityHeading: { en: "Class activity", hi: "कक्षा गतिविधि" },
  dismiss: { en: "Dismiss", hi: "हटाएँ" },
} satisfies Record<string, Record<Language, string>>;

/**
 * Labels that interpolate a number. Kept out of the string-only `T` (which is
 * typed `Record<string, Record<Language, string>>`) because these are functions.
 */
const COUNT = {
  students: {
    en: (n: number) => `${n} ${n === 1 ? "student" : "students"}`,
    hi: (n: number) => `${n} विद्यार्थी`,
  },
} as const;

/**
 * Acknowledgement copy for a chosen SuggestedAction. It is deliberately honest:
 * the demo only *previews* the step — actually sending it to a class is an
 * auth-sensitive backend operation, so the frontend never claims it happened.
 *
 * FRONTEND BLOCKER (intervention mutation): there is no endpoint yet to perform a
 * SuggestedAction (send an exit ticket / mark a reteach). When Dev defines it
 * (e.g. POST /api/interventions), call it here and reflect the real result.
 */
const ACTION_ACK = {
  en: (label: string) =>
    `Selected: “${label}”. In this demo the step is previewed here — the connected class app performs the actual send.`,
  hi: (label: string) =>
    `चयनित: “${label}”. इस डेमो में यह चरण केवल दिखाया गया है — वास्तविक भेजना कनेक्टेड कक्षा ऐप करता है।`,
} as const;

/** Localized subject names. Backend sends a subject key; we only display it. */
const SUBJECT_LABELS = {
  science: { en: "Science", hi: "विज्ञान" },
  mathematics: { en: "Mathematics", hi: "गणित" },
  "social-science": { en: "Social Science", hi: "सामाजिक विज्ञान" },
  english: { en: "English", hi: "अंग्रेज़ी" },
  hindi: { en: "Hindi", hi: "हिंदी" },
} satisfies Record<Subject, Record<Language, string>>;

function subjectLabel(subject: Subject, language: Language): string {
  return SUBJECT_LABELS[subject][language];
}

/**
 * Loading placeholder that mirrors the dashboard's real layout (overview tiles →
 * outbreak → heat map → activity feed) so the page doesn't reflow on hydrate.
 */
function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-56 w-full" />
    </div>
  );
}

/**
 * A single overview tile. `emphasis` shifts it into the terracotta outbreak
 * palette — but the icon shape and the number always carry the meaning, so it is
 * never colour-only.
 */
function StatTile({
  icon,
  label,
  value,
  emphasis = false,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  emphasis?: boolean;
}) {
  const Icon = icon;
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-4",
        emphasis ? "border-outbreak/40 bg-outbreak-soft" : "border-border bg-surface",
      )}
    >
      <p className="flex items-center gap-2 text-caption uppercase tracking-wide text-muted-foreground">
        <Icon
          aria-hidden="true"
          className={cn("size-4 shrink-0", emphasis ? "text-outbreak" : "text-primary")}
        />
        {label}
      </p>
      <p className={cn("mt-2 type-h2 tabular", emphasis ? "text-outbreak" : "text-foreground")}>
        {value}
      </p>
    </div>
  );
}

/**
 * Function-copy for the class-pulse headline. Kept out of the string-only `T`
 * because these interpolate backend figures. Every value passed in
 * (affected count, class size, concept name, action label) is backend-supplied —
 * the pulse only arranges them into a sentence, it computes no new analytic.
 */
const PULSE = {
  outbreak: {
    en: (n: number, total: number, concept: string) =>
      `${n} of ${total} students share a mix-up on ${concept}.`,
    hi: (n: number, total: number, concept: string) =>
      `${total} में से ${n} विद्यार्थी ${concept} पर एक ही भ्रांति साझा कर रहे हैं।`,
  },
  suggested: {
    en: (label: string) => `Suggested next step: ${label}`,
    hi: (label: string) => `सुझाया गया अगला कदम: ${label}`,
  },
} as const;

const OUTBREAK_RANK: Record<string, number> = { critical: 3, significant: 2, emerging: 1 };
const outbreakRank = (severity?: string): number => (severity ? OUTBREAK_RANK[severity] ?? 0 : 0);

type PulseTone = "urgent" | "watch" | "calm";

/**
 * The single most important thing to know about the class right now, in one
 * sentence — the lead of the "who / what / why / what next" story. It reads the
 * most severe outbreak first, then the top insight, then falls back to a calm
 * "on track" line. It only ever arranges backend-provided text and figures.
 */
function computePulse(
  snapshot: ClassDashboardSnapshot,
  language: Language,
): { tone: PulseTone; text: string; suggested?: string } {
  const topOutbreak = [...snapshot.outbreaks].sort(
    (a, b) => outbreakRank(b.severity) - outbreakRank(a.severity),
  )[0];
  if (topOutbreak) {
    const concept = topOutbreak.conceptName ?? T.pulseConceptFallback[language];
    return {
      tone: "urgent",
      text: PULSE.outbreak[language](
        topOutbreak.affectedCount,
        snapshot.classroom.studentCount,
        concept,
      ),
      ...(topOutbreak.suggestedAction ? { suggested: topOutbreak.suggestedAction.label } : {}),
    };
  }
  const topInsight = [...snapshot.insights].sort(
    (a, b) => insightRank(b.severity) - insightRank(a.severity),
  )[0];
  if (topInsight) {
    return {
      tone: topInsight.severity === "urgent" ? "urgent" : "watch",
      text: topInsight.title,
      ...(topInsight.suggestedAction ? { suggested: topInsight.suggestedAction.label } : {}),
    };
  }
  return { tone: "calm", text: T.pulseCalm[language] };
}

const PULSE_TONE: Record<PulseTone, { border: string; icon: LucideIcon; iconClass: string }> = {
  urgent: { border: "border-l-outbreak", icon: TriangleAlert, iconClass: "text-outbreak" },
  watch: { border: "border-l-primary", icon: Eye, iconClass: "text-primary" },
  calm: { border: "border-l-stable", icon: CircleCheck, iconClass: "text-stable" },
};

/**
 * The dashboard's lead: a one-sentence class pulse (who/what/next) over the three
 * at-a-glance counts. The counts are arrangements of what the backend sent — the
 * enrolled count, the tracked-concept count, and the number of flagged
 * outbreaks — NOT recomputed analytics.
 */
function ClassPulse({
  snapshot,
  language,
}: {
  snapshot: ClassDashboardSnapshot;
  language: Language;
}) {
  const pulse = computePulse(snapshot, language);
  const meta = PULSE_TONE[pulse.tone];
  const Icon = meta.icon;
  const outbreakCount = snapshot.outbreaks.length;
  return (
    <section aria-label={T.statOverview[language]}>
      <div
        className={cn(
          "rounded-2xl border border-l-4 border-border bg-surface-raised p-5 shadow-xs sm:p-6",
          meta.border,
        )}
      >
        <div className="flex items-start gap-3">
          <span className={cn("mt-0.5 shrink-0", meta.iconClass)}>
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-overline uppercase tracking-wide text-muted-foreground">
              {T.pulseEyebrow[language]}
            </p>
            <p className="mt-1 type-h3 text-foreground">{pulse.text}</p>
            {pulse.suggested ? (
              <p className="mt-1 text-body-sm text-muted-foreground">
                {PULSE.suggested[language](pulse.suggested)}
              </p>
            ) : null}
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <StatTile
            icon={Users}
            label={T.statStudents[language]}
            value={snapshot.classroom.studentCount}
          />
          <StatTile
            icon={Layers}
            label={T.statConcepts[language]}
            value={snapshot.concepts.length}
          />
          <StatTile
            icon={TriangleAlert}
            label={T.statOutbreaks[language]}
            value={outbreakCount}
            emphasis={outbreakCount > 0}
          />
        </div>
      </div>
    </section>
  );
}

/**
 * The outbreaks band — SETU's signature teacher signal. Renders one OutbreakCard
 * per backend-flagged cluster (with its suggested action wired through), or a
 * calm empty state when nothing is clustering. Order and figures come straight
 * from the backend; nothing is recomputed here.
 */
function OutbreaksSection({
  snapshot,
  language,
  onAction,
}: {
  snapshot: ClassDashboardSnapshot;
  language: Language;
  onAction: (action: SuggestedAction) => void;
}) {
  const { outbreaks } = snapshot;
  return (
    <section aria-labelledby="outbreaks-heading">
      <h2 id="outbreaks-heading" className="type-h3">
        {T.outbreaksHeading[language]}
      </h2>
      {outbreaks.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-4 py-4 text-body-sm text-muted-foreground">
          <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-primary" />
          {T.outbreaksEmpty[language]}
        </p>
      ) : (
        <div
          className={cn(
            "mt-4 grid gap-4",
            outbreaks.length > 1 && "lg:grid-cols-2",
          )}
        >
          {outbreaks.map((outbreak) => (
            <OutbreakCard
              key={outbreak.id}
              outbreak={outbreak}
              language={language}
              onAction={onAction}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Per-severity presentation for a teacher insight. Colour is never load-bearing:
 * the icon shape and the severity word travel with it. Urgent borrows the
 * terracotta outbreak palette so the most pressing items read consistently.
 */
const INSIGHT_META: Record<
  InsightSeverity,
  { icon: LucideIcon; label: Record<Language, string>; chipClass: string; iconClass: string }
> = {
  info: {
    icon: Info,
    label: { en: "Good to know", hi: "जानने योग्य" },
    chipClass: "border border-border bg-surface-muted text-muted-foreground",
    iconClass: "text-muted-foreground",
  },
  watch: {
    icon: Eye,
    label: { en: "Keep an eye on", hi: "नज़र रखें" },
    chipClass: "border border-primary/30 bg-surface-muted text-foreground",
    iconClass: "text-primary",
  },
  urgent: {
    icon: TriangleAlert,
    label: { en: "Needs attention", hi: "ध्यान देना ज़रूरी" },
    chipClass: "border border-outbreak/40 bg-outbreak-soft text-outbreak",
    iconClass: "text-outbreak",
  },
};

const SEVERITY_RANK: Record<InsightSeverity, number> = { urgent: 3, watch: 2, info: 1 };
const insightRank = (severity?: InsightSeverity): number => (severity ? SEVERITY_RANK[severity] : 0);

/** A single teacher insight, rendered verbatim from backend figures. */
function InsightCard({
  insight,
  language,
  onAction,
}: {
  insight: TeacherInsight;
  language: Language;
  onAction: (action: SuggestedAction) => void;
}) {
  const meta = insight.severity ? INSIGHT_META[insight.severity] : null;
  const SevIcon = meta?.icon;
  const action = insight.suggestedAction;
  return (
    <li className="flex flex-col rounded-xl border border-border bg-surface p-4">
      {meta && SevIcon ? (
        <span
          className={cn(
            "inline-flex w-fit items-center gap-1 rounded-md px-2 py-0.5 text-caption font-medium",
            meta.chipClass,
          )}
        >
          <SevIcon aria-hidden="true" className={cn("size-3.5 shrink-0", meta.iconClass)} />
          {meta.label[language]}
        </span>
      ) : null}

      <h3 className="mt-2 text-body font-semibold text-foreground">{insight.title}</h3>

      {insight.detail ? (
        <p className="mt-1 text-body-sm text-muted-foreground">{insight.detail}</p>
      ) : null}

      {typeof insight.affectedStudentCount === "number" ? (
        <p className="mt-2 flex items-center gap-2 text-body-sm text-foreground">
          <Users aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <span className="tabular">{COUNT.students[language](insight.affectedStudentCount)}</span>
        </p>
      ) : null}

      {action ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => onAction(action)}
          className="mt-3 w-fit"
        >
          {action.label}
        </Button>
      ) : null}
    </li>
  );
}

/**
 * The insights band. Backend-authored observations, sorted by severity for
 * teacher triage (the contract marks severity as "for ordering and emphasis").
 * Sorting is presentation only — no figure is recomputed.
 */
function InsightsSection({
  snapshot,
  language,
  onAction,
}: {
  snapshot: ClassDashboardSnapshot;
  language: Language;
  onAction: (action: SuggestedAction) => void;
}) {
  const insights = [...snapshot.insights].sort((a, b) => insightRank(b.severity) - insightRank(a.severity));
  return (
    <section aria-labelledby="insights-heading">
      <h2 id="insights-heading" className="type-h3">
        {T.insightsHeading[language]}
      </h2>
      {insights.length === 0 ? (
        <p className="mt-3 text-body-sm text-muted-foreground">{T.insightsEmpty[language]}</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {insights.map((insight) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              language={language}
              onAction={onAction}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Builds the heat-map view-model by joining the roster and concept list to the
 * flat mastery array. A missing (student, concept) pair becomes a `null` cell —
 * rendered as "not assessed", never a guessed state. This is arrangement, not
 * analytics: every `state`/`score` is taken verbatim from the backend's mastery.
 */
function buildHeatMap(snapshot: ClassDashboardSnapshot): HeatMapData {
  const byKey = new Map<string, StudentConceptMastery>();
  for (const m of snapshot.mastery) {
    byKey.set(`${m.studentId}::${m.conceptId}`, m);
  }
  const rows: HeatMapRow[] = snapshot.students.map((student) => ({
    student,
    cells: snapshot.concepts.map((concept) => {
      const m = byKey.get(`${student.id}::${concept.id}`);
      return {
        studentId: student.id,
        conceptId: concept.id,
        state: m ? m.state : null,
        ...(m && typeof m.score === "number" ? { score: m.score } : {}),
      };
    }),
  }));
  return { concepts: snapshot.concepts, rows };
}

/**
 * The dashboard centerpiece: the students × concepts mastery grid. Selecting a
 * student name opens their detail drawer (wired from the orchestrator).
 */
function HeatMapSection({
  snapshot,
  language,
  onSelectStudent,
}: {
  snapshot: ClassDashboardSnapshot;
  language: Language;
  onSelectStudent: (studentId: string) => void;
}) {
  const data = React.useMemo(() => buildHeatMap(snapshot), [snapshot]);
  return (
    <section aria-labelledby="heatmap-heading">
      <h2 id="heatmap-heading" className="type-h3">
        {T.heatmapHeading[language]}
      </h2>
      <p className="mt-1 text-body-sm text-muted-foreground">{T.heatmapHint[language]}</p>
      <div className="mt-4">
        <HeatMap data={data} language={language} onSelectStudent={onSelectStudent} />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Live activity — composing display items from raw learning events            */
/* -------------------------------------------------------------------------- */

/**
 * Plain, localized words for a mastery state, used only inside an activity line
 * (e.g. "…is now steady"). The heat map's MasteryBadge owns the canonical badge
 * labels; these are the short prose forms for a sentence. Never load-bearing on
 * their own — the line always names the student and concept too.
 */
const MASTERY_WORD = {
  stable: { en: "steady", hi: "स्थिर" },
  shaky: { en: "shaky", hi: "अस्थिर" },
  unseen: { en: "not yet assessed", hi: "अभी आकलन नहीं" },
} satisfies Record<MasteryState, Record<Language, string>>;

/**
 * Resolve a student's display name for an event. Prefers the roster (the
 * canonical source of names), then falls back to the event's denormalized
 * `studentName`. Returns undefined if neither is available — we never invent a
 * name from an id.
 */
function studentNameFor(
  event: LearningEvent,
  snapshot: ClassDashboardSnapshot,
): string | undefined {
  if (event.studentId) {
    const student = snapshot.students.find((s) => s.id === event.studentId);
    if (student) return student.name;
  }
  return event.studentName;
}

/**
 * Resolve a concept's display name for an event, localized. Prefers the concept
 * catalog (so Hindi uses `nameHi` when present), then the event's denormalized
 * `conceptName`. Returns undefined if the concept is unknown — never fabricated.
 */
function conceptNameFor(
  event: LearningEvent,
  snapshot: ClassDashboardSnapshot,
  language: Language,
): string | undefined {
  if (event.conceptId) {
    const concept = snapshot.concepts.find((c) => c.id === event.conceptId);
    if (concept) return language === "hi" && concept.nameHi ? concept.nameHi : concept.name;
  }
  return event.conceptName;
}

/**
 * Turn one learning event into a localized, human sentence for the feed. This is
 * presentation (arrangement), not analytics: every figure it prints — the
 * quick-check result, the practice score, the new mastery state, the affected
 * count — is taken verbatim from the backend event. Where a name is missing it
 * uses a neutral placeholder ("A student" / "this concept") rather than inventing
 * one. The `default` arm keeps the feed resilient to any event type the backend
 * adds before the frontend maps it. No AI/implementation vocabulary appears here.
 */
function describeEvent(
  event: LearningEvent,
  studentName: string | undefined,
  conceptName: string | undefined,
  language: Language,
): string {
  const who = studentName ?? (language === "hi" ? "एक विद्यार्थी" : "A student");
  const what = conceptName ?? (language === "hi" ? "इस अवधारणा" : "this concept");
  switch (event.type) {
    case "doubt_raised":
      return language === "hi"
        ? `${who} ने ${what} पर एक शंका पूछी।`
        : `${who} raised a doubt on ${what}.`;
    case "misconception_identified":
      return language === "hi"
        ? `${who} के लिए ${what} पर एक भ्रांति सामने आई।`
        : `A misconception surfaced for ${who} on ${what}.`;
    case "explanation_viewed":
      return language === "hi"
        ? `${who} ने ${what} की व्याख्या पढ़ी।`
        : `${who} read the explanation for ${what}.`;
    case "quick_check_answered":
      if (event.correct) {
        return language === "hi"
          ? `${who} ने ${what} की त्वरित जाँच सही की।`
          : `${who} answered the quick check on ${what} correctly.`;
      }
      return language === "hi"
        ? `${who} ${what} की त्वरित जाँच में चूक गए।`
        : `${who} missed the quick check on ${what}.`;
    case "practice_completed":
      return language === "hi"
        ? `${who} ने ${what} का अभ्यास पूरा किया — ${event.correctCount}/${event.total} सही।`
        : `${who} finished practice on ${what} — ${event.correctCount}/${event.total} correct.`;
    case "mastery_changed":
      return language === "hi"
        ? `${who} की ${what} पर पकड़ अब ${MASTERY_WORD[event.to][language]} है।`
        : `${who} is now ${MASTERY_WORD[event.to][language]} on ${what}.`;
    case "outbreak_detected":
      return language === "hi"
        ? `${what} पर एक साझा भ्रांति फैल रही है — ${event.affectedCount} विद्यार्थी प्रभावित।`
        : `A shared misconception is spreading on ${what} — ${event.affectedCount} students affected.`;
    case "exit_ticket_submitted":
      return language === "hi"
        ? `${who} ने निकास टिकट जमा किया।`
        : `${who} submitted an exit ticket.`;
    default:
      return language === "hi" ? "कक्षा गतिविधि अपडेट हुई।" : "Class activity updated.";
  }
}

/**
 * A localized relative-time label ("just now" / "5 min ago" / "2 hr ago" /
 * "1 day ago"). Kept coarse on purpose — the feed is a monitor, not a clock.
 * Returns undefined for an unparseable timestamp so the row simply omits a label.
 */
function relativeTime(iso: string, language: Language): string | undefined {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return undefined;
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 45) return language === "hi" ? "अभी" : "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return language === "hi" ? `${minutes} मिनट पहले` : `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return language === "hi" ? `${hours} घंटे पहले` : `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return language === "hi"
    ? `${days} दिन पहले`
    : `${days} day${days === 1 ? "" : "s"} ago`;
}

/**
 * Compose one LiveActivityItem from a raw event: resolve display names, build the
 * localized sentence, and attach a relative-time label. The feed component owns
 * the per-event icon/tone, so the composer supplies only text + the event itself
 * (which carries the studentId the feed uses for click-through).
 */
function buildActivityItem(
  event: LearningEvent,
  snapshot: ClassDashboardSnapshot,
  language: Language,
): LiveActivityItem {
  const studentName = studentNameFor(event, snapshot);
  const conceptName = conceptNameFor(event, snapshot, language);
  const timeLabel = relativeTime(event.createdAt, language);
  return {
    event,
    ...(studentName ? { studentName } : {}),
    ...(conceptName ? { conceptName } : {}),
    description: describeEvent(event, studentName, conceptName, language),
    ...(timeLabel ? { timeLabel } : {}),
  };
}

export function ClassDashboard() {
  const language = useLanguage((s) => s.language);
  const demo = isDemoMode();

  const [snapshot, setSnapshot] = React.useState<ClassDashboardSnapshot | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  // The last suggested action the teacher chose (from an outbreak or insight).
  // Held here so a single acknowledgement covers every action source.
  const [ackAction, setAckAction] = React.useState<SuggestedAction | null>(null);
  // Which student's detail drawer is open (opened from the heat map). Rendered in 9.7.
  const [selectedStudentId, setSelectedStudentId] = React.useState<string | null>(null);
  // The live activity buffer. Seeded from the snapshot's recentEvents on load; the
  // realtime subscription (9.9) prepends new events onto this same array, so the
  // feed and its composition are already in place before the stream is wired.
  const [liveEvents, setLiveEvents] = React.useState<LearningEvent[]>([]);

  // Hydrate from the snapshot on mount and whenever the language changes — the
  // dashboard is a live monitor, so re-localizing the whole view on toggle is the
  // intended behavior (unlike the /learn reading flow, which keeps prior content
  // in the language it was produced in).
  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    setAckAction(null);
    setSelectedStudentId(null);
    setLiveEvents([]);
    const res = await setuApi.getClassDashboard({ classId: DEMO_CLASS_ID, language });
    if (res.ok) {
      setSnapshot(res.data);
      setLiveEvents(res.data.recentEvents);
    } else {
      setError(res.error.message);
    }
    setLoading(false);
  }, [language]);

  React.useEffect(() => {
    void load();
  }, [load]);

  // Subscribe to the live activity stream once the snapshot is in place — so its
  // seed events are already buffered before the first live event arrives. Keyed on
  // the snapshot object: each (re)load, including a language switch (which yields a
  // fresh snapshot), tears down the previous source and starts one localized to
  // `snapshot.language`. The source owns its own cadence and the
  // prefers-reduced-motion path, so we only start it and stop it on cleanup. New
  // events are de-duplicated by id, which guards React StrictMode's double-mount
  // and any at-most-once redelivery. In real mode this source is inert until the
  // Supabase realtime contract is confirmed (see lib/api/realtime.ts) — the
  // dashboard then simply shows the snapshot with no live updates, never fabricated
  // ones.
  React.useEffect(() => {
    if (!snapshot) return;
    const source = createClassRealtimeSource(snapshot.language);
    const unsubscribe = source.subscribe((event) => {
      setLiveEvents((prev) => (prev.some((e) => e.id === event.id) ? prev : [...prev, event]));
    });
    source.start();
    return () => {
      unsubscribe();
      source.stop();
    };
  }, [snapshot]);

  // A teacher chose a backend-suggested next step. In the demo we only acknowledge
  // the choice — performing it is a backend operation (see ACTION_ACK note).
  const handleAction = React.useCallback((action: SuggestedAction) => {
    setAckAction(action);
  }, []);

  // Open a student's detail drawer from the heat map.
  const handleSelectStudent = React.useCallback((studentId: string) => {
    setSelectedStudentId(studentId);
  }, []);

  // Derive the selected student + their mastery rows for the drawer. The drawer
  // matches rows by conceptId, so it must receive ONLY this student's rows.
  const selectedStudent =
    snapshot && selectedStudentId
      ? snapshot.students.find((s) => s.id === selectedStudentId) ?? null
      : null;
  const selectedMastery =
    snapshot && selectedStudentId
      ? snapshot.mastery.filter((m) => m.studentId === selectedStudentId)
      : [];

  // Compose the feed's view-models: newest first, each turned into a localized
  // line. Recomputed only when the buffer, snapshot, or language changes — never
  // on every render. Depends on the snapshot for name resolution (roster/catalog).
  const activityItems = React.useMemo<LiveActivityItem[]>(() => {
    if (!snapshot) return [];
    return [...liveEvents]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .map((event) => buildActivityItem(event, snapshot, language));
  }, [liveEvents, snapshot, language]);

  return (
    <Section as="div">
      <Container className="max-w-6xl">
        <header>
          <div className="flex items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-overline uppercase tracking-wide text-muted-foreground">
              <LayoutDashboard aria-hidden="true" className="size-4 shrink-0 text-primary" />
              {T.eyebrow[language]}
            </p>
            <LanguageToggle />
          </div>

          <h1 className="mt-3 type-h1">
            {snapshot ? snapshot.classroom.name : T.titleGeneric[language]}
          </h1>

          {snapshot ? (
            <p className="mt-1 text-body text-muted-foreground">
              {subjectLabel(snapshot.classroom.subject, language)} ·{" "}
              {COUNT.students[language](snapshot.classroom.studentCount)}
            </p>
          ) : null}

          {demo ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge>{T.demo[language]}</Badge>
              <span className="text-caption text-muted-foreground">{T.demoNote[language]}</span>
            </div>
          ) : null}
        </header>

        <div className="mt-8">
          {loading ? (
            <DashboardSkeleton />
          ) : error ? (
            <div className="rounded-lg border border-border bg-surface-muted px-4 py-6">
              <p className="flex items-center gap-2 text-body font-medium text-foreground">
                <TriangleAlert aria-hidden="true" className="size-4 shrink-0 text-error" />
                {T.errorTitle[language]}
              </p>
              <p className="mt-1 text-body-sm text-muted-foreground">{error}</p>
              <Button type="button" variant="outline" onClick={() => void load()} className="mt-3">
                <RotateCcw aria-hidden="true" className="size-4" />
                {T.retry[language]}
              </Button>
            </div>
          ) : snapshot ? (
            <>
              <div className="space-y-10">
                {ackAction ? (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-lg border border-primary/30 bg-surface-muted px-4 py-3"
                  >
                    <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p className="text-body-sm text-foreground">
                      {ACTION_ACK[language](ackAction.label)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setAckAction(null)}
                      className="ml-auto shrink-0 text-caption font-medium text-muted-foreground underline-offset-2 hover:underline focus-visible:underline"
                    >
                      {T.dismiss[language]}
                    </button>
                  </div>
                ) : null}
                <ClassPulse snapshot={snapshot} language={language} />
                <OutbreaksSection snapshot={snapshot} language={language} onAction={handleAction} />
                <HeatMapSection
                  snapshot={snapshot}
                  language={language}
                  onSelectStudent={handleSelectStudent}
                />
                <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
                  <InsightsSection snapshot={snapshot} language={language} onAction={handleAction} />
                  <section aria-labelledby="activity-heading">
                    <h2 id="activity-heading" className="type-h3">
                      {T.activityHeading[language]}
                    </h2>
                    <div className="mt-4">
                      <LiveActivityFeed
                        items={activityItems}
                        language={language}
                        onSelectStudent={handleSelectStudent}
                        maxItems={12}
                      />
                    </div>
                  </section>
                </div>
              </div>

              <StudentDrawer
                student={selectedStudent}
                open={selectedStudentId !== null}
                onOpenChange={(next) => {
                  if (!next) setSelectedStudentId(null);
                }}
                concepts={snapshot.concepts}
                mastery={selectedMastery}
                language={language}
              />
            </>
          ) : null}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {loading ? T.loading[language] : ""}
        </p>
      </Container>
    </Section>
  );
}
