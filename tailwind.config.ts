import type { Config } from "tailwindcss";

/**
 * SETU design system — Tailwind configuration.
 *
 * Every visual value is a design token. Colors are resolved from CSS custom
 * properties defined in `styles/tokens.css` (HSL channels, so opacity utilities
 * like `bg-primary/10` keep working). Do NOT hard-code colors, radii, or shadows
 * in components — always reference these tokens.
 */
const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1200px",
      },
    },
    extend: {
      colors: {
        // Core surfaces + neutrals
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        // Warm paper / raised surfaces
        surface: {
          DEFAULT: "hsl(var(--surface))",
          muted: "hsl(var(--surface-muted))",
          raised: "hsl(var(--surface-raised))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          soft: "hsl(var(--primary-soft))",
          strong: "hsl(var(--primary-strong))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          soft: "hsl(var(--accent-soft))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        // Semantic states (always pair with icon + label, never color-only)
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
          soft: "hsl(var(--success-soft))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
          soft: "hsl(var(--warning-soft))",
        },
        error: {
          DEFAULT: "hsl(var(--error))",
          foreground: "hsl(var(--error-foreground))",
          soft: "hsl(var(--error-soft))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
          soft: "hsl(var(--info-soft))",
        },
        // Mastery + outbreak (SETU-specific)
        stable: {
          DEFAULT: "hsl(var(--stable))",
          foreground: "hsl(var(--stable-foreground))",
          soft: "hsl(var(--stable-soft))",
        },
        shaky: {
          DEFAULT: "hsl(var(--shaky))",
          foreground: "hsl(var(--shaky-foreground))",
          soft: "hsl(var(--shaky-soft))",
        },
        unseen: {
          DEFAULT: "hsl(var(--unseen))",
          foreground: "hsl(var(--unseen-foreground))",
          soft: "hsl(var(--unseen-soft))",
        },
        outbreak: {
          DEFAULT: "hsl(var(--outbreak))",
          foreground: "hsl(var(--outbreak-foreground))",
          soft: "hsl(var(--outbreak-soft))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 6px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 10px)",
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        DEFAULT: "var(--shadow)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        focus: "var(--shadow-focus)",
      },
      fontFamily: {
        // Body / UI — Mukta renders Latin + Devanagari, so Hindi and English
        // share one family. Falls back through system Devanagari faces.
        sans: [
          "var(--font-sans)",
          "Mukta",
          "ui-sans-serif",
          "system-ui",
          "Segoe UI",
          "Noto Sans Devanagari",
          "sans-serif",
        ],
        // Display / headings — Bricolage for Latin; Devanagari glyphs fall
        // through to the sans (Mukta) automatically, per-glyph.
        display: [
          "var(--font-display)",
          "var(--font-sans)",
          "Mukta",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      fontSize: {
        // Semantic type scale (see styles/tokens.css + globals.css utilities)
        display: ["clamp(2.5rem, 5vw + 1rem, 4rem)", { lineHeight: "1.02", letterSpacing: "-0.02em", fontWeight: "700" }],
        h1: ["clamp(2rem, 3vw + 0.75rem, 2.75rem)", { lineHeight: "1.08", letterSpacing: "-0.02em", fontWeight: "700" }],
        h2: ["clamp(1.5rem, 2vw + 0.5rem, 2rem)", { lineHeight: "1.15", letterSpacing: "-0.01em", fontWeight: "600" }],
        h3: ["1.25rem", { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "600" }],
        "body-lg": ["1.125rem", { lineHeight: "1.65" }],
        body: ["1rem", { lineHeight: "1.65" }],
        "body-sm": ["0.9375rem", { lineHeight: "1.6" }],
        caption: ["0.8125rem", { lineHeight: "1.45" }],
        label: ["0.875rem", { lineHeight: "1.3", letterSpacing: "0.01em", fontWeight: "500" }],
        overline: ["0.75rem", { lineHeight: "1.3", letterSpacing: "0.08em", fontWeight: "600" }],
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
      },
      maxWidth: {
        prose: "68ch",
        reading: "42rem",
      },
      transitionTimingFunction: {
        setu: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        150: "150ms",
        250: "250ms",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "activity-in": {
          from: { opacity: "0", transform: "translateY(-6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 200ms ease-out",
        "accordion-up": "accordion-up 200ms ease-out",
        "fade-in": "fade-in 250ms var(--ease-setu, ease-out) both",
        "fade-in-up": "fade-in-up 300ms var(--ease-setu, ease-out) both",
        "scale-in": "scale-in 200ms var(--ease-setu, ease-out) both",
        "activity-in": "activity-in 250ms var(--ease-setu, ease-out) both",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
