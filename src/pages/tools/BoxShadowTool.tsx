// Eduvelto — Box Shadow Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: buildBoxShadow() in
// src/lib/tools/boxShadow.ts. Set offset, blur, spread, colour and
// opacity, see the shadow live, and copy the box-shadow CSS.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildBoxShadow, boxShadowCss } from '../../lib/tools/boxShadow';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' };

function SliderRow(props: { id: string; labelBn: string; labelEn: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  const { t } = useLanguage();
  return (
    <div>
      <label style={optionLabelStyle} htmlFor={props.id}>
        {t({ bn: props.labelBn, en: props.labelEn })} — {props.value}
        {props.unit}
      </label>
      <input
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  );
}

export function BoxShadowTool() {
  const { t, lang } = useLanguage();
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(8);
  const [blur, setBlur] = useState(24);
  const [spread, setSpread] = useState(0);
  const [color, setColor] = useState('#000000');
  const [opacity, setOpacity] = useState(0.2);
  const [inset, setInset] = useState(false);
  const [boxColor, setBoxColor] = useState('#ffffff');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  let css = '';
  let libError: string | null = null;
  try {
    css = boxShadowCss({ offsetX, offsetY, blur, spread, color, opacity, inset });
  } catch (err) {
    libError = err instanceof Error ? err.message : '';
  }
  const shadowValue = libError ? 'none' : buildBoxShadow({ offsetX, offsetY, blur, spread, color, opacity, inset });

  function copyCss(): void {
    setError(null);
    setDone(null);
    if (libError || !css) {
      setError(libError ?? t({ bn: 'আগে সঠিক রং দিন।', en: 'Enter a valid colour first.' }));
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(css).then(
        () => setDone(t({ bn: 'box-shadow CSS কপি হয়েছে।', en: 'The box-shadow CSS is copied.' })),
        () => setError(t({ bn: 'কপি করা যায়নি — CSS লাইনটি নিজে বেছে কপি করুন।', en: 'Copy failed — select the CSS line and copy it manually.' })),
      );
    } else {
      setError(t({ bn: 'কপি করা যায়নি — CSS লাইনটি নিজে বেছে কপি করুন।', en: 'Copy failed — select the CSS line and copy it manually.' }));
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="বক্স শ্যাডো জেনারেটর" titleEn="Box Shadow Generator" descBn="অফসেট, ব্লার, স্প্রেড, রং আর স্বচ্ছতা ঠিক করুন, লাইভ প্রিভিউতে ছায়া দেখুন, আর box-shadow CSS কপি করুন।" descEn="Set offset, blur, spread, colour and opacity, see the shadow live, and copy the box-shadow CSS." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={copyCss}
        runDisabled={css.length === 0}
        runLabelBn="CSS কপি করুন"
        runLabelEn="Copy CSS"
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="স্লাইডার নাড়ালেই ছায়া লাইভ বদলায় — স্টাইলশিটে সংখ্যা আন্দাজ করতে হয় না।"
        noteEn="Sliders move the shadow live, so you stop guessing numbers in the stylesheet."
        dropZone={
          <div>
            <div style={{ borderRadius: 16, border: '1px solid var(--line)', background: 'var(--tool-cream, #f4f1e9)', padding: 40, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: 180,
                  height: 120,
                  borderRadius: 12,
                  background: boxColor,
                  boxShadow: shadowValue,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 700,
                  color: 'var(--tool-primary, #0a3d2c)',
                }}
              >
                {t({ bn: 'প্রিভিউ', en: 'Preview' })}
              </div>
            </div>
            <label style={optionLabelStyle} htmlFor="boxshadow-boxcolor">{t({ bn: 'প্রিভিউ বাক্সের রং', en: 'Preview box colour' })}</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                id="boxshadow-boxcolor"
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(boxColor) ? boxColor : '#ffffff'}
                onChange={(e) => setBoxColor(e.target.value)}
                style={{ width: 48, height: 40, padding: 2, borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', cursor: 'pointer' }}
              />
              <span style={{ fontSize: 14, color: 'var(--muted)' }}>{t({ bn: 'আপনার কার্ডের রংয়ে ছায়া কেমন দেখায় তা দেখুন।', en: 'See the shadow against your own card colour.' })}</span>
            </div>
            {libError ? <p style={errorStyle} role="alert">{libError}</p> : null}
            <pre style={preStyle}>{css || t({ bn: 'সঠিক রং দিন।', en: 'Enter a valid colour.' })}</pre>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'ছায়ার নিয়ম', en: 'Shadow options' })}</legend>
            <SliderRow id="boxshadow-x" labelBn="ডানে-বামে অফসেট" labelEn="Horizontal offset" value={offsetX} min={-50} max={50} step={1} unit="px" onChange={setOffsetX} />
            <SliderRow id="boxshadow-y" labelBn="উপরে-নিচে অফসেট" labelEn="Vertical offset" value={offsetY} min={-50} max={50} step={1} unit="px" onChange={setOffsetY} />
            <SliderRow id="boxshadow-blur" labelBn="ব্লার" labelEn="Blur" value={blur} min={0} max={100} step={1} unit="px" onChange={setBlur} />
            <SliderRow id="boxshadow-spread" labelBn="স্প্রেড" labelEn="Spread" value={spread} min={-50} max={50} step={1} unit="px" onChange={setSpread} />
            <SliderRow id="boxshadow-opacity" labelBn="অস্বচ্ছতা" labelEn="Opacity" value={opacity} min={0} max={1} step={0.05} unit="" onChange={setOpacity} />
            <label style={optionLabelStyle} htmlFor="boxshadow-color">{t({ bn: 'ছায়ার রং', en: 'Shadow colour' })}</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                id="boxshadow-color"
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(color) ? color : '#000000'}
                onChange={(e) => { setColor(e.target.value); setError(null); setDone(null); }}
                style={{ width: 48, height: 40, padding: 2, borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', cursor: 'pointer' }}
              />
              <input
                type="text"
                value={color}
                onChange={(e) => { setColor(e.target.value); setError(null); setDone(null); }}
                placeholder="#000000"
                aria-label={t({ bn: 'হেক্স কোড', en: 'Hex code' })}
                style={inputStyle}
              />
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '12px 0 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={inset} onChange={() => setInset(!inset)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'ইনসেট — বাক্সের ভেতরে ছায়া (চাপা দেখায়)', en: 'Inset — shadow inside the box (pressed-in look)' })}</span>
            </label>
            <p style={noteStyle}>{t({ bn: 'হালকা পটভূমিতে ১৫ থেকে ৩০ শতাংশ অস্বচ্ছতার গাঢ় রং স্বাভাবিক দেখায়।', en: 'A dark colour at 15 to 30 percent opacity looks natural on light backgrounds.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{css}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={css} labelBn="CSS কপি করুন" labelEn="Copy CSS" />
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadBlob('box-shadow.css', new Blob([css], { type: 'text/css;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
