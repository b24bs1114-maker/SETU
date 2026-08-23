import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Logo } from "@/components/setu/Logo";

const YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-muted">
      <Container className="flex flex-col gap-10 py-12 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-body-sm text-muted-foreground">
            SETU is the bridge between a student&rsquo;s confusion and a
            teacher&rsquo;s insight — grounded in the textbook, one doubt at a
            time.
          </p>
          <p className="mt-4 text-caption">Explanations are aligned to the NCERT syllabus.</p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-8 sm:grid-cols-2">
          <div>
            <h2 className="type-overline">Product</h2>
            <ul className="mt-3 space-y-2 text-body-sm">
              <li>
                <Link href="/learn" className="text-muted-foreground transition-colors hover:text-foreground">
                  For students
                </Link>
              </li>
              <li>
                <Link href="/class" className="text-muted-foreground transition-colors hover:text-foreground">
                  For teachers
                </Link>
              </li>
              <li>
                <Link href="/" className="text-muted-foreground transition-colors hover:text-foreground">
                  How it works
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="type-overline">The loop</h2>
            <ul className="mt-3 space-y-2 text-body-sm text-muted-foreground">
              <li>Doubt &rarr; Diagnosis</li>
              <li>Explanation + citation</li>
              <li>Practice &rarr; Mastery</li>
              <li>Teacher insight</li>
            </ul>
          </div>
        </nav>
      </Container>

      <div className="border-t border-border/70">
        <Container className="flex flex-col items-start justify-between gap-2 py-5 text-caption sm:flex-row sm:items-center">
          <p>&copy; {YEAR} SETU. Built for Indian classrooms.</p>
          <p>Student confusion in, understanding out.</p>
        </Container>
      </div>
    </footer>
  );
}
