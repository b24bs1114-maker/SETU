import type { Metadata } from "next";
import { ClassDashboard } from "./ClassDashboard";

export const metadata: Metadata = {
  title: "Class",
  description:
    "A live view of your class: where each student stands concept by concept, which misconceptions are spreading across the room, and what's happening right now — so you can step in exactly where it helps.",
};

/**
 * The teacher page (/class). Like /learn, the route file stays a server component
 * so it can export metadata; all interactivity lives in the client
 * <ClassDashboard>, which hydrates from `setuApi.getClassDashboard` and subscribes
 * to the live activity source. The dashboard renders only backend-supplied
 * analytics (mastery, insights, outbreaks) — it never recomputes or invents them.
 */
export default function ClassPage() {
  return <ClassDashboard />;
}
