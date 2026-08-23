import type { Metadata } from "next";
import { LearnFlow } from "./LearnFlow";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Ask a doubt in English or हिंदी. SETU finds the misconception behind it, explains the idea with the textbook page it came from, then confirms it with a short practice and an exit ticket.",
};

/**
 * The student page (/learn). This route file stays a server component so it can
 * export metadata; all interactivity lives in the client <LearnFlow>, which
 * orchestrates the learning loop (diagnose → explain → practice → exit ticket)
 * against the shared `setuApi` contracts.
 */
export default function LearnPage() {
  return <LearnFlow />;
}
