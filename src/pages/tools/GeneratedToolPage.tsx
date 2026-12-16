// Eduvelto — generic renderer for generated tools (tools-generator, 2 Dec 2026).
//
// ONE component renders every spec-driven tool: fields from the spec,
// compute on every change, headline result + tiles + copy + example.
// No per-tool page file exists — the spec IS the tool. ToolsDetailPage
// renders this component for any slug in the spec loaders registry.
//
// Number fields: blank input shows a neutral "fill in the values"
// prompt (not an error). compute() returning ok:false shows its
// localised error. All labels come from the spec (bn/en via useLanguage).
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { loadGeneratedTool } from '../../lib/tools/specs/loaders';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { toolDisplayName } from './toolPageShell';
import type { SpecField, SpecInputs, GeneratedToolSpec } from '../../lib/tools/specs/types';

function initialState(spec: GeneratedToolSpec): Record<string, string | boolean> {
  const state: Record<string, string | boolean> = {};
  for (const field of spec.fields) {
    if (field.kind === 'number') {
      state[field.key] = field.defaultValue !== undefined ? String(field.defaultValue) : '';
    } else if (field.kind === 'select') {
      state[field.key] = field.options?.[0]?.value ?? '';
    } else if (field.kind === 'checkbox') {
      state[field.key] = field.defaultChecked ?? false;
    } else if (field.kind === 'date') {
      state[field.key] = field.defaultText ?? '';
    } else {
      state[field.key] = field.defaultText ?? '';
    }
  }
  return state;
}

function stateFromExample(spec: GeneratedToolSpec): Record<string, string | boolean> {
  const state = initialState(spec);
  for (const [key, value] of Object.entries(spec.example.inputs)) {
    state[key] = typeof value === 'boolean' ? value : String(value);
  }
  return state;
}

function fieldInput(field: SpecField, value: string | boolean, onChange: (v: string | boolean) => void, t: (x: { bn: string; en: string }) => string) {
  const id = `gen-${field.key}`;
  if (field.kind === 'select') {
    return (
      <select id={id} style={inputStyle} value={String(value)} onChange={(e) => onChange(e.target.value)}>
        {(field.options ?? []).map((opt) => (
          <option key={opt.value} value={opt.value}>
            {t(opt.label)}
          </option>
        ))}
      </select>
    );
  }
  if (field.kind === 'checkbox') {
    return (
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, fontSize: 15, color: 'var(--heading)' }}>
        <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
        {t(field.label)}
      </label>
    );
  }
  if (field.kind === 'textarea') {
    return (
      <textarea
        id={id}
        style={{ ...inputStyle, minHeight: 96, resize: 'vertical' }}
        value={String(value)}
        placeholder={field.placeholder ? t(field.placeholder) : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  if (field.kind === 'text') {
    return (
      <input
        id={id}
        style={inputStyle}
        type="text"
        value={String(value)}
        placeholder={field.placeholder ? t(field.placeholder) : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  if (field.kind === 'date') {
    return (
      <input
        id={id}
        style={inputStyle}
        type="date"
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  // Depth upgrade 17 Dec 2026: type="number" silently rejects
  // Bangla digits (০-৯) in browsers, so numeric fields are text
  // inputs with a decimal keypad hint; parseLocalizedNumber below
  // accepts Bangla digits and thousand-separator commas. Range
  // checks stay in each spec's compute(), as before.
  return (
    <input
      id={id}
      style={inputStyle}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={String(value)}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function GeneratedToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLanguage();
  // Speed split (15 Dec 2026): only this slug's spec chunk downloads
  // (loaders.ts), not all 170 specs. Until it arrives the tool shell
  // above already shows the name/description; this renders nothing.
  const [spec, setSpec] = useState<GeneratedToolSpec | undefined>(undefined);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  useEffect(() => {
    let live = true;
    if (!slug) return;
    loadGeneratedTool(slug)
      .then((loaded) => {
        if (!live || !loaded) return;
        setSpec(loaded);
        setValues(initialState(loaded));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [slug]);

  // The slug never changes while this page is mounted (one tool per
  // route); the spec is resolved once per render from the URL.
  const outcome = useMemo(() => {
    if (!spec) return { kind: 'nospec' as const };
    const numberFields = spec.fields.filter((f) => f.kind === 'number');
    const blank = numberFields.some((f) => String(values[f.key] ?? '').trim() === '');
    if (blank) return { kind: 'prompt' as const };
    const inputs: SpecInputs = {};
    for (const field of spec.fields) {
      const raw = values[field.key];
      inputs[field.key] =
        field.kind === 'number' ? (parseLocalizedNumber(String(raw ?? '')) ?? Number.NaN) : (raw ?? '');
    }
    try {
      const result = spec.compute(inputs);
      return result.ok
        ? { kind: 'ok' as const, result }
        : { kind: 'error' as const, message: t(result.error) };
    } catch {
      return {
        kind: 'error' as const,
        message: t({
          bn: 'হিসাব করা যায়নি — মানগুলো ঠিক আছে কি না দেখুন।',
          en: 'Could not calculate — check the values you entered.',
        }),
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec, values]);

  if (!spec) return null;

  function loadExample() {
    setValues(stateFromExample(spec!));
  }

  const copyText =
    outcome.kind === 'ok'
      ? (outcome.result.copyText ??
        `${t(outcome.result.headlineLabel)}: ${outcome.result.headline}` +
          outcome.result.tiles.map((tile) => `; ${t(tile.label)}: ${tile.value}`).join(''))
      : '';

  return (
    <ToolSection
      id={`${spec.slug}-title`}
      // Display-name rule (5 Dec 2026, unified shell): the tool
      // name is the English name on both /bn and /en. The section
      // hero renders it as the (visually hidden) accessible
      // heading; the visible headline is ToolsDetailPage's
      // ToolPageHeader above.
      titleBn={toolDisplayName(spec)}
      titleEn={toolDisplayName(spec)}
      descBn={spec.descriptionBn}
      descEn={spec.descriptionEn}
    >
      <p style={noteStyle}>{t(spec.sourceNote)}</p>

      <div style={gridStyle}>
        {spec.fields.map((field) => (
          <div key={field.key}>
            {field.kind !== 'checkbox' ? (
              <label style={labelStyle} htmlFor={`gen-${field.key}`}>
                {t(field.label)}
              </label>
            ) : null}
            {fieldInput(field, values[field.key] ?? '', (v) =>
              setValues((prev) => ({ ...prev, [field.key]: v })),
            t)}
            {field.hint ? <p style={noteStyle}>{t(field.hint)}</p> : null}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      {/* Print isolation (batch-3 print recheck, 12 Dec 2026):
          printing a generated tool (receipt, rent receipt, …)
          used to print the whole page — header, nav, guide.
          Only the result card prints now. */}
      <style>{`@media print { body *:not(:has(.ev-gen-result)):not(.ev-gen-result):not(.ev-gen-result *) { display: none !important; } .ev-gen-result { position: static !important; width: 100%; box-shadow: none !important; } .ev-gen-result button { display: none !important; } }`}</style>
      <div style={resultStyle} role="status" className="ev-gen-result">
        {outcome.kind === 'prompt' ? (
          <p style={{ margin: 0, fontSize: 15 }}>
            {t({
              bn: 'উপরে মানগুলো বসান — ফল এখানে দেখাবে।',
              en: 'Enter the values above — the result will show here.',
            })}
          </p>
        ) : outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>{outcome.message}</p>
        ) : outcome.kind === 'ok' ? (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>{t(outcome.result.headlineLabel)}</p>
            <p
              style={{
                margin: '0 0 6px',
                fontSize: 30,
                fontWeight: 700,
                color: 'var(--heading)',
                fontFamily: 'var(--font-head)',
              }}
            >
              {outcome.result.headline}
            </p>
            {outcome.result.tiles.length > 0 ? (
              <Tiles
                items={outcome.result.tiles.map((tile) => ({
                  label: t(tile.label),
                  value: tile.value,
                }))}
              />
            ) : null}
            {outcome.result.note ? <p style={noteStyle}>{t(outcome.result.note)}</p> : null}
            {copyText ? (
              <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <CopyBtn text={copyText} labelBn="ফল কপি করুন" labelEn="Copy result" />
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }}
                >
                  {t({ bn: 'প্রিন্ট করুন', en: 'Print' })}
                </button>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </ToolSection>
  );
}
