"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/hooks/useLanguage";
import { configIsLive, useAiSettings } from "@/lib/hooks/useAiSettings";
import {
  BYOK_PROVIDERS,
  DEFAULT_MODELS,
  PROVIDER_LABELS,
  type ByokProvider,
} from "@/lib/ai/byok/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/**
 * SETU — compact "Bring Your Own Key" AI settings panel.
 * ------------------------------------------------------------------------
 * A single button that opens a small dialog for choosing an AI provider, model,
 * and API key. When a usable key is set, the app's own same-origin API routes
 * call that provider for real diagnosis/tutor/practice/exit content; with no key
 * (or an unusable config) SETU stays in its deterministic authored mode.
 *
 * SECURITY (non-negotiable, mirrors `useAiSettings`):
 *   • The key lives ONLY in the in-memory zustand store — no persistence.
 *   • It is NEVER logged here (no console/analytics of field values).
 *   • The key field is a password input with autofill/spellcheck disabled.
 *
 * PROVIDER-AGNOSTIC: every provider in `BYOK_PROVIDERS` is offered; nothing is
 * hard-coded to a single vendor. The default selection is just an initial value.
 */

const T = {
  triggerOff: { en: "AI", hi: "एआई" },
  triggerOn: { en: "AI · Live", hi: "एआई · लाइव" },
  triggerAria: {
    en: "Open AI settings (bring your own key)",
    hi: "एआई सेटिंग्स खोलें (अपनी कुंजी लाएँ)",
  },
  title: { en: "AI settings", hi: "एआई सेटिंग्स" },
  description: {
    en: "Bring your own key to generate live, textbook-grounded content. No key means SETU uses its built-in demo content.",
    hi: "लाइव, पाठ्यपुस्तक-आधारित सामग्री बनाने के लिए अपनी कुंजी लाएँ। कुंजी न होने पर SETU अपनी अंतर्निहित डेमो सामग्री का उपयोग करता है।",
  },
  providerLabel: { en: "Provider", hi: "प्रदाता" },
  modelLabel: { en: "Model", hi: "मॉडल" },
  modelHintCustom: {
    en: "Model name as your host expects it.",
    hi: "मॉडल का नाम जैसा आपका होस्ट अपेक्षा करता है।",
  },
  baseUrlLabel: { en: "Base URL", hi: "बेस यूआरएल" },
  baseUrlHint: {
    en: "Required for a custom OpenAI-compatible host.",
    hi: "कस्टम OpenAI-संगत होस्ट के लिए आवश्यक।",
  },
  keyLabel: { en: "API key", hi: "एपीआई कुंजी" },
  keyPlaceholder: { en: "Paste your key", hi: "अपनी कुंजी चिपकाएँ" },
  privacyNote: {
    en: "Your key stays in this browser tab only — never saved, sent elsewhere, or logged.",
    hi: "आपकी कुंजी केवल इसी ब्राउज़र टैब में रहती है — कभी सहेजी, अन्यत्र भेजी या लॉग नहीं की जाती।",
  },
  statusLive: { en: "Live AI is on", hi: "लाइव एआई चालू है" },
  statusCustomIncomplete: {
    en: "Add a base URL to finish setup.",
    hi: "सेटअप पूरा करने के लिए बेस यूआरएल जोड़ें।",
  },
  statusOff: { en: "Using built-in demo content", hi: "अंतर्निहित डेमो सामग्री का उपयोग" },
  turnOff: { en: "Turn off AI", hi: "एआई बंद करें" },
  done: { en: "Done", hi: "हो गया" },
  close: { en: "Close", hi: "बंद करें" },
} satisfies Record<string, Record<"en" | "hi", string>>;

interface AiSettingsPanelProps {
  /** Optional extra classes for the trigger button. */
  className?: string;
}

/** Input-styled classes reused for the native provider `<select>`. */
const SELECT_CLASSES =
  "flex h-10 w-full rounded-md border border-input bg-surface-raised px-3 py-2 text-body-sm text-foreground shadow-xs transition-colors duration-150 ease-setu disabled:cursor-not-allowed disabled:opacity-50";

export function AiSettingsPanel({ className }: AiSettingsPanelProps) {
  const { language } = useLanguage();

  // Bind directly to the in-memory store — inputs are the source of truth, and
  // typing flows straight into the transient (never-persisted) config.
  const provider = useAiSettings((s) => s.provider);
  const apiKey = useAiSettings((s) => s.apiKey);
  const model = useAiSettings((s) => s.model);
  const baseUrl = useAiSettings((s) => s.baseUrl);
  const setProvider = useAiSettings((s) => s.setProvider);
  const setApiKey = useAiSettings((s) => s.setApiKey);
  const setModel = useAiSettings((s) => s.setModel);
  const setBaseUrl = useAiSettings((s) => s.setBaseUrl);
  const clearKey = useAiSettings((s) => s.clearKey);

  const isCustom = provider === "custom";
  const hasKey = apiKey.trim().length > 0;
  // Matches `currentAiConfig`: a custom provider isn't usable without a base URL.
  const live = configIsLive(provider, apiKey, baseUrl);

  const modelPlaceholder = isCustom
    ? "e.g. llama-3.1-8b-instruct"
    : DEFAULT_MODELS[provider] || "";

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={T.triggerAria[language]}
          className={cn("gap-2", className)}
        >
          <Sparkles aria-hidden="true" />
          <span>{live ? T.triggerOn[language] : T.triggerOff[language]}</span>
          {live ? (
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-accent shadow-[0_0_0_3px] shadow-accent/20"
            />
          ) : null}
        </Button>
      </DialogTrigger>

      <DialogContent closeLabel={T.close[language]} className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-accent" aria-hidden="true" />
            {T.title[language]}
          </DialogTitle>
          <DialogDescription>{T.description[language]}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {/* Provider — every supported vendor is offered (never one hard-coded). */}
          <div className="grid gap-1.5">
            <Label htmlFor="ai-provider">{T.providerLabel[language]}</Label>
            <select
              id="ai-provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value as ByokProvider)}
              className={SELECT_CLASSES}
            >
              {BYOK_PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {PROVIDER_LABELS[p]}
                </option>
              ))}
            </select>
          </div>

          {/* Base URL — only meaningful for the OpenAI-compatible custom host. */}
          {isCustom ? (
            <div className="grid gap-1.5">
              <Label htmlFor="ai-base-url">{T.baseUrlLabel[language]}</Label>
              <Input
                id="ai-base-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                placeholder="https://host/v1"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
              />
              <p className="text-caption text-muted-foreground">{T.baseUrlHint[language]}</p>
            </div>
          ) : null}

          {/* Model — optional; placeholder shows the provider default. */}
          <div className="grid gap-1.5">
            <Label htmlFor="ai-model">{T.modelLabel[language]}</Label>
            <Input
              id="ai-model"
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder={modelPlaceholder}
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
            {isCustom ? (
              <p className="text-caption text-muted-foreground">{T.modelHintCustom[language]}</p>
            ) : null}
          </div>

          {/* API key — password field, never persisted or logged. */}
          <div className="grid gap-1.5">
            <Label htmlFor="ai-key">{T.keyLabel[language]}</Label>
            <Input
              id="ai-key"
              type="password"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder={T.keyPlaceholder[language]}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <p className="text-caption text-muted-foreground">{T.privacyNote[language]}</p>
          </div>

          {/* Live/paused status — colour is always paired with text + icon. */}
          <div
            className={cn(
              "flex items-center gap-2 rounded-lg border px-3 py-2 text-body-sm",
              live
                ? "border-accent/30 bg-accent/10 text-foreground"
                : "border-border bg-surface-muted text-muted-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                live ? "bg-accent" : "bg-muted-foreground/50",
              )}
            />
            <span>
              {live
                ? T.statusLive[language]
                : hasKey && isCustom
                  ? T.statusCustomIncomplete[language]
                  : T.statusOff[language]}
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={clearKey}
            disabled={!hasKey}
          >
            {T.turnOff[language]}
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="default">
              {T.done[language]}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
