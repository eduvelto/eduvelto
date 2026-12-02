// Eduvelto — generated-tools spec types (tools-generator, 2 Dec 2026).
//
// The tool factory: a tool is a DECLARATIVE SPEC, not ~350 lines of
// hand-written engine + page + test. One spec (~50-70 lines, mostly
// Bangla/English strings + a short pure compute function) is all a new
// tool needs. The generator (scripts/generate-tools.mjs) validates every
// spec, runs its example, and emits the wiring artifacts:
//   - ToolMeta entries inside src/lib/toolsMeta.ts (marked block)
//   - icon entries inside src/components/ToolIcon.tsx (marked block)
//   - the parametric vitest file src/lib/__tests__/tools/generatedTools.test.ts
// The interactive UI is ONE shared renderer,
// src/pages/tools/GeneratedToolPage.tsx — no per-tool page file.
// ToolsDetailPage falls back to it for any spec slug.
//
// Rules every spec must follow (enforced by the generator AND by the
// toolsMeta tests):
//   - bn/en titles + descriptions, unique across all tools; titles
//     <= 49 chars (<= 60 with " | Eduvelto"), descriptions > 40 and
//     <= 131 chars bn / <= 136 en (suffixes added by seo.ts).
//   - No forbidden words: no competitor names, no "verified"/"যাচাইকৃত",
//     no "সেরা"/"#1"/"best" claims, no "AI-powered" unless genuinely AI.
//   - Exactly 3 related slugs, all resolving to real tools, never self.
//   - sourceNote is REQUIRED: every rate/fee/table figure carries its
//     source + date on the page (e.g. "BERC জুন ২০২২"), labelled
//     indicative where it can change. User-entered figures need no source.
//   - compute must be PURE (no Date.now, no randomness, no fetch) so the
//     example is deterministic and the generator can verify it.

import type { ToolCategory } from '../../toolsMeta';

export interface LangText {
  bn: string;
  en: string;
}

export type SpecFieldKind = 'number' | 'select' | 'text' | 'textarea' | 'checkbox' | 'date';

export interface SpecSelectOption {
  value: string;
  label: LangText;
}

export interface SpecField {
  key: string;
  kind: SpecFieldKind;
  label: LangText;
  /** Hint shown under the field (optional). */
  hint?: LangText;
  /** number fields */
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  /** text / textarea / date fields */
  defaultText?: string;
  placeholder?: LangText;
  /** select fields */
  options?: SpecSelectOption[];
  /** checkbox fields */
  defaultChecked?: boolean;
}

export interface SpecTile {
  label: LangText;
  value: string;
}

export type SpecComputeResult =
  | {
      ok: true;
      /** The big headline value, e.g. "৳1,150" or "7.0". */
      headline: string;
      headlineLabel: LangText;
      tiles: SpecTile[];
      /** Extra explanation under the tiles (optional). */
      note?: LangText;
      /** Plain-text copy for the copy button (English, like the hand-built tools). */
      copyText?: string;
    }
  | { ok: false; error: LangText };

/** Inputs as the renderer hands them to compute: numbers parsed, selects/text raw, checkboxes boolean. */
export type SpecInputs = Record<string, number | string | boolean>;

export interface GeneratedToolSpec {
  slug: string;
  category: ToolCategory;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  crumbBn: string;
  crumbEn: string;
  relatedSlugs: [string, string, string];
  /** Must be an existing TOOL_ICON_NAMES entry (see src/components/ToolIcon.tsx). */
  icon: string;
  /** EN + BN search phrases for the keyword note (not rendered on the page). */
  keywords: string[];
  /** Verified-facts label shown on the page — source + date, or "user-entered". */
  sourceNote: LangText;
  fields: SpecField[];
  /** One worked example: the generator runs compute(example.inputs) and
      asserts headline === example.headline. Pick inputs that exercise the
      main path (not an edge case). */
  example: { inputs: SpecInputs; headline: string };
  /** Pure function: inputs -> result. Throwing is allowed for invalid
      input; the renderer shows the generic invalid-input message. */
  compute: (inputs: SpecInputs) => SpecComputeResult;
}
