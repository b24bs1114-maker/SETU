import { Bricolage_Grotesque, Mukta } from "next/font/google";

/**
 * SETU type system.
 *
 * - `fontDisplay` (Bricolage Grotesque, variable): headings + display. Latin only,
 *   so Devanagari glyphs fall through per-glyph to the sans (Mukta) — see the
 *   `display` font stack in tailwind.config.ts.
 * - `fontSans` (Mukta): body, UI, and Hindi. Mukta covers Latin + Devanagari,
 *   so English and Hindi share one family and stay visually coherent.
 *
 * Both expose CSS variables consumed by Tailwind's fontFamily tokens.
 */

export const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  // Variable font — no fixed weight; use font-weight utilities (600/700/800).
});

export const fontSans = Mukta({
  subsets: ["latin", "devanagari"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

/** Combined font CSS-variable classes for the root <html>/<body>. */
export const fontVariables = `${fontDisplay.variable} ${fontSans.variable}`;
