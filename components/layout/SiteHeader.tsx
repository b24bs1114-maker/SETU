"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { Logo } from "@/components/setu/Logo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/**
 * SETU — compact, app-style site header.
 * ------------------------------------------------------------------------
 * A hamburger + logo on the left and a single primary CTA on the right. The
 * hamburger opens a slide-in left drawer holding the full navigation. This shape
 * is used at ALL breakpoints (not just mobile) — it keeps the chrome minimal and
 * premium while preserving every route the old wide nav exposed.
 */

type NavItem = { href: string; label: string; exact?: boolean };

/**
 * The full navigation. Note two pairs of items intentionally share a route
 * ("For students"/"Try the demo" → /learn, "For teachers"/"Teacher dashboard"
 * → /class) because they're distinct entry points to the same page. Active
 * highlighting is FIRST-MATCH only (see `activeIndex`), so a shared route
 * lights up exactly one row rather than both.
 */
const NAV: readonly NavItem[] = [
  { href: "/", label: "Home", exact: true },
  { href: "/learn", label: "For students" },
  { href: "/class", label: "For teachers" },
  { href: "/class", label: "Teacher dashboard" },
  { href: "/learn", label: "Try the demo" },
];

function matches(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = React.useState(false);

  // First-match highlighting: the earliest NAV row whose route matches wins, so
  // routes shared by two rows highlight once (the primary label), never twice.
  const activeIndex = NAV.findIndex((item) => matches(pathname, item.href, item.exact));

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <Container className="flex h-16 items-center justify-between gap-4">
        {/* Left cluster: hamburger + wordmark. */}
        <div className="flex items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" closeLabel="Close menu" className="gap-6">
              <SheetHeader>
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="inline-flex w-fit rounded-md focus-visible:outline-none"
                  aria-label="SETU — home"
                >
                  <Logo />
                </Link>
                <SheetTitle className="sr-only">SETU navigation</SheetTitle>
              </SheetHeader>

              <nav aria-label="Primary">
                <ul className="flex flex-col gap-1">
                  {NAV.map((item, i) => {
                    const active = i === activeIndex;
                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center rounded-md px-3 py-2.5 text-base font-medium transition-colors duration-150 ease-setu",
                            active
                              ? "bg-primary-soft text-primary-strong"
                              : "text-foreground hover:bg-surface-muted",
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>

          <Link
            href="/"
            className="rounded-md focus-visible:outline-none"
            aria-label="SETU — home"
          >
            <Logo />
          </Link>
        </div>

        {/* Right: a single primary call-to-action. */}
        <Button asChild size="sm">
          <Link href="/learn">
            Try the demo
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </Container>
    </header>
  );
}
