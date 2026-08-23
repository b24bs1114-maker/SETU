import type { Metadata, Viewport } from "next";
import "@/styles/tokens.css";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://setu.example"),
  title: {
    default: "SETU — from a student's confusion to a teacher's insight",
    template: "%s · SETU",
  },
  description:
    "SETU is an AI classroom bridge. It gently diagnoses a student's misconception, explains the concept simply with a textbook citation, runs a short practice, and shows teachers where the whole class is struggling — in real time.",
  applicationName: "SETU",
  keywords: [
    "SETU",
    "classroom",
    "NCERT",
    "learning",
    "misconception",
    "teacher dashboard",
    "India",
  ],
  openGraph: {
    title: "SETU — from confusion to understanding",
    description:
      "Diagnose the misconception, explain it simply with a citation, practise, and give teachers a live view of the class.",
    type: "website",
    siteName: "SETU",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14634e",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground">
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
