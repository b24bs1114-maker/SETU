import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  LayoutDashboard,
  BookOpenCheck,
  CircleHelp,
  Lightbulb,
  BookOpen,
  ListChecks,
  Activity,
  LayoutGrid,
  TriangleAlert,
  Target,
  Languages,
  BookMarked,
  ScanSearch,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BridgeMark } from "@/components/setu/Logo";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export const metadata: Metadata = {
  title: { absolute: "SETU — from a student's confusion to a teacher's insight" },
  description:
    "SETU finds the misconception behind a student's doubt, explains the idea simply with the textbook page it came from, and shows teachers where the whole class is stuck. Built for NCERT-aligned classrooms, in English and हिंदी.",
};

/**
 * The student learning loop — a genuine sequence (ask → diagnose → explain →
 * practice), so numbered steps encode real order rather than decoration. Each
 * step maps to a shipping component; copy describes behavior, not outcomes.
 */
const studentSteps = [
  {
    n: 1,
    Icon: CircleHelp,
    title: "Ask",
    body: "Ask in your own words, in English or हिंदी — no hand-raising, no judgment.",
  },
  {
    n: 2,
    Icon: Lightbulb,
    title: "See the real problem",
    body: "SETU finds the misconception behind the doubt — not just that an answer was wrong, but why.",
  },
  {
    n: 3,
    Icon: BookOpen,
    title: "Understand it",
    body: "A short, clear explanation, pinned to the exact textbook page it comes from.",
  },
  {
    n: 4,
    Icon: ListChecks,
    title: "Make it stick",
    body: "Three quick practice questions and a short exit ticket confirm the idea landed.",
  },
] as const;

/**
 * The teacher loop — the same events, rolled up. Also a real sequence (live
 * signals → class view → outbreak → targeted reteach). "Not yet assessed —
 * never a guess" mirrors the HeatMap contract: absent data is shown honestly,
 * never invented.
 */
const teacherSteps = [
  {
    n: 1,
    Icon: Activity,
    title: "Watch it live",
    body: "Doubts and quick checks stream in as they happen — the class thinking out loud.",
  },
  {
    n: 2,
    Icon: LayoutGrid,
    title: "See who's where",
    body: "A concept-by-concept mastery grid: stable, shaky, or not yet assessed — never a guess.",
  },
  {
    n: 3,
    Icon: TriangleAlert,
    title: "Catch shared mix-ups",
    body: "When the same misconception spreads, SETU flags the outbreak before the test does.",
  },
  {
    n: 4,
    Icon: Target,
    title: "Reteach with aim",
    body: "Act on a suggested next step — reteach, regroup, or send an exit ticket — right when it counts.",
  },
] as const;

/**
 * Differentiating capabilities — a set, not a sequence, so these render as an
 * unordered list (contrast with the numbered loops above). Every line describes
 * a real, shipping behavior; none claims a metric or outcome we can't stand behind.
 */
const features = [
  {
    Icon: Languages,
    title: "Learn in your language",
    body: "Ask, read explanations, and practice in English or हिंदी.",
  },
  {
    Icon: BookMarked,
    title: "Grounded in the textbook",
    body: "Every explanation points to the exact page it came from — the source is one tap away.",
  },
  {
    Icon: ScanSearch,
    title: "Finds the misconception",
    body: "SETU names the specific misunderstanding behind a mistake, not just a right-or-wrong score.",
  },
  {
    Icon: Radar,
    title: "Catches outbreaks early",
    body: "When a mix-up spreads across the class, the teacher sees it before the test does.",
  },
  {
    Icon: ShieldCheck,
    title: "Low-stakes by design",
    body: "Practice is private and pressure-free — the point is to understand, never to be graded.",
  },
  {
    Icon: Sparkles,
    title: "Try it with demo mode",
    body: "Walk through the whole loop with realistic sample data — no real class needed.",
  },
] as const;

/**
 * SETU landing page (/). English-primary with Devanagari accents, matching the
 * SiteHeader/SiteFooter chrome. Server component — static marketing content, no
 * client state. Composes the shared layout kit (Section/Container) and the single
 * Button. Copy describes real product behavior (diagnosis, cited explanations,
 * class signals) — no fabricated stats, testimonials, or metrics.
 */
export default function LandingPage() {
  return (
    <>
      {/* ===================== Hero — the thesis ===================== */}
      <Section as="div" className="pt-16 sm:pt-20 lg:pt-24">
        <Container className="max-w-3xl text-center">
          <p className="type-overline text-primary">
            सेतु <span aria-hidden="true">·</span> the bridge
          </p>

          <h1 className="type-display mt-5">
            From a student&rsquo;s{" "}
            <span className="text-muted-foreground">confusion</span> to a
            teacher&rsquo;s <span className="text-primary">insight</span>.
          </h1>

          <p className="reading-measure mx-auto mt-6 text-body-lg text-muted-foreground">
            SETU listens to a doubt, finds the misconception behind it, and
            explains the idea simply — with the textbook page it came from. Every
            doubt also becomes a signal that shows teachers where the class is
            stuck.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/learn">
                <GraduationCap aria-hidden="true" />
                I&rsquo;m a student
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/class">
                <LayoutDashboard aria-hidden="true" />
                I&rsquo;m a teacher
              </Link>
            </Button>
          </div>

          <p className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-caption">
            <BookOpenCheck aria-hidden="true" className="size-4 shrink-0 text-primary" />
            Aligned to the NCERT syllabus
            <span aria-hidden="true">·</span>
            Works in English and <span lang="hi">हिंदी</span>
          </p>
        </Container>

        {/* Signature: the span — one student's doubt on one bank, the whole
            class made visible on the other, the bridge mark carrying between. */}
        <Container className="mt-14 max-w-2xl sm:mt-16">
          <div className="grid grid-cols-2 items-end gap-6 sm:gap-10">
            <div className="text-right">
              <p className="type-overline">One student&rsquo;s doubt</p>
              <p className="mt-1 text-body-sm text-muted-foreground">
                raised the moment it appears
              </p>
            </div>
            <div className="text-left">
              <p className="type-overline text-primary">The whole class</p>
              <p className="mt-1 text-body-sm text-muted-foreground">
                made visible to the teacher
              </p>
            </div>
          </div>

          {/* The deck is decorative — the labels above carry the meaning. */}
          <div aria-hidden="true" className="mt-4 flex items-center">
            <span className="size-2.5 shrink-0 rounded-full border-2 border-muted-foreground/50 bg-background" />
            <span className="h-px flex-1 bg-border" />
            <BridgeMark className="mx-3 size-9 shrink-0 text-primary" />
            <span className="h-px flex-1 bg-border" />
            <span className="size-2.5 shrink-0 rounded-full bg-primary" />
          </div>
        </Container>
      </Section>

      {/* ===================== Problem → bridge narrative ===================== */}
      <Section muted aria-labelledby="bridge-narrative">
        <Container className="max-w-4xl">
          <h2 id="bridge-narrative" className="type-h2 text-center">
            The most lost students are often the quietest.
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 sm:gap-10">
            <div>
              <p className="type-overline">The gap</p>
              <p className="mt-3 text-body text-muted-foreground">
                In a class of forty, the students who are most confused are the
                least likely to raise a hand. Their doubt stays invisible — until
                it surfaces in a test, long after the lesson has moved on.
              </p>
            </div>
            <div className="sm:border-l sm:border-border sm:pl-10">
              <p className="type-overline text-primary">The bridge</p>
              <p className="mt-3 text-body text-foreground">
                SETU gives every student a private place to ask. It finds the
                misconception behind the question, explains the idea with the
                textbook page it came from, and rolls those signals up — so the
                teacher sees a shared mix-up while there&rsquo;s still time to
                reteach.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* ===================== How the loop works ===================== */}
      <Section aria-labelledby="how-it-works">
        <Container>
          <div className="max-w-3xl">
            <p className="type-overline text-primary">How it works</p>
            <h2 id="how-it-works" className="type-h2 mt-2">
              One loop, seen from both sides.
            </h2>
            <p className="mt-4 text-body-lg text-muted-foreground">
              The same moment of learning helps the student directly and shows the
              teacher what the class needs — no extra step for either of them.
            </p>
          </div>

          {/* For students */}
          <div className="mt-12">
            <h3 className="type-h3 flex items-center gap-2">
              <GraduationCap aria-hidden="true" className="size-5 text-accent-foreground" />
              For students
            </h3>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {studentSteps.map((step) => (
                <li key={step.n} className="rounded-xl border border-border bg-surface-raised p-5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-body-sm font-semibold tabular text-accent-foreground">
                      {step.n}
                    </span>
                    <step.Icon aria-hidden="true" className="size-5 text-accent-foreground" />
                  </div>
                  <p className="mt-3 font-display text-base font-semibold text-foreground">
                    {step.title}
                  </p>
                  <p className="mt-1 text-body-sm text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* For teachers */}
          <div className="mt-12">
            <h3 className="type-h3 flex items-center gap-2">
              <LayoutDashboard aria-hidden="true" className="size-5 text-primary" />
              For teachers
            </h3>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {teacherSteps.map((step) => (
                <li key={step.n} className="rounded-xl border border-border bg-surface-raised p-5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-body-sm font-semibold tabular text-primary">
                      {step.n}
                    </span>
                    <step.Icon aria-hidden="true" className="size-5 text-primary" />
                  </div>
                  <p className="mt-3 font-display text-base font-semibold text-foreground">
                    {step.title}
                  </p>
                  <p className="mt-1 text-body-sm text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </Section>

      {/* ===================== Why SETU — feature highlights ===================== */}
      <Section muted aria-labelledby="features">
        <Container>
          <div className="max-w-3xl">
            <p className="type-overline text-primary">Why SETU</p>
            <h2 id="features" className="type-h2 mt-2">
              The parts that earn a teacher&rsquo;s trust.
            </h2>
            <p className="mt-4 text-body-lg text-muted-foreground">
              Every capability closes the distance between a student&rsquo;s
              question and a teacher&rsquo;s response — honestly, with nothing
              invented.
            </p>
          </div>

          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <li key={f.title}>
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <f.Icon aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-4 font-display text-lg font-semibold text-foreground">
                  {f.title}
                </p>
                <p className="mt-1.5 text-body-sm text-muted-foreground">{f.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ===================== Dual-audience CTA + closing ===================== */}
      <Section aria-labelledby="get-started">
        <Container className="max-w-4xl">
          <h2 id="get-started" className="type-h2 text-center">
            Start from your side of the bridge.
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {/* Student bank */}
            <div className="flex flex-col items-start rounded-2xl border border-border bg-surface-raised p-6 sm:p-8">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent-foreground">
                <GraduationCap aria-hidden="true" className="size-5" />
              </span>
              <h3 className="type-h3 mt-4">Students</h3>
              <p className="mt-2 text-body-sm text-muted-foreground">
                Bring a doubt. Leave with the idea — and the page it came from.
              </p>
              <Button asChild size="lg" variant="accent" className="mt-6">
                <Link href="/learn">
                  Start learning
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>

            {/* Teacher bank */}
            <div className="flex flex-col items-start rounded-2xl border border-border bg-surface-raised p-6 sm:p-8">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <LayoutDashboard aria-hidden="true" className="size-5" />
              </span>
              <h3 className="type-h3 mt-4">Teachers</h3>
              <p className="mt-2 text-body-sm text-muted-foreground">
                See where the whole class stands — and what to teach next.
              </p>
              <Button asChild size="lg" className="mt-6">
                <Link href="/class">
                  Open the dashboard
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Closing thesis line */}
          <p className="mt-12 flex flex-wrap items-center justify-center gap-2 text-center text-body-sm text-muted-foreground">
            <BridgeMark className="size-5 shrink-0 text-primary" />
            <span lang="hi">सेतु</span> — a bridge from every doubt to real
            understanding.
          </p>
        </Container>
      </Section>
    </>
  );
}
