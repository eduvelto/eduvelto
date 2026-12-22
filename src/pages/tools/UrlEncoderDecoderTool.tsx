// Eduvelto — URL Encoder & Decoder tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, Tiles, ButtonRow, ClearButton, ExampleButton, inputStyle, shortInputStyle, labelStyle, cardStyle, buttonStyle, activeButtonStyle } from './toolUi';
import { encodeUrl, decodeUrl, buildUtmUrl, parseUrlParts } from '../../lib/tools/urlTools';
import { downloadBlob } from '../../lib/tools/pdfSample';


const outputStyle: CSSProperties = {
  width: '100%',
  minHeight: 120,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--teal-soft)',
  color: 'var(--heading)',
  fontFamily: 'inherit',
  resize: 'vertical',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 12,
  padding: '10px 12px',
  borderRadius: 8,
  background: '#fef2f2',
  color: '#991b1b',
  fontSize: 14,
};

export function UrlEncoderDecoderTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [scope, setScope] = useState<'component' | 'full'>('full');
  const [plusAsSpace, setPlusAsSpace] = useState(false);
  const [source, setSource] = useState('');
  const [medium, setMedium] = useState('');
  const [campaign, setCampaign] = useState('');
  const [utmResult, setUtmResult] = useState('');
  const [utmError, setUtmError] = useState('');
  const output = useMemo(() => {
    if (input === '') return { text: '', error: '' };
    try {
      return { text: mode === 'encode' ? encodeUrl(input, scope) : decodeUrl(input, plusAsSpace), error: '' };
    } catch (err) {
      return { text: '', error: err instanceof Error ? err.message : 'Could not convert.' };
    }
  }, [input, mode, scope, plusAsSpace]);
  const parts = useMemo(() => parseUrlParts(input), [input]);
  // Any edit makes a previously built UTM link stale — drop it.
  const editInput = (v: string) => { setInput(v); setUtmResult(''); setUtmError(''); };
  const editUtm = (setter: (v: string) => void) => (v: string) => { setter(v); setUtmResult(''); setUtmError(''); };
  const buildUtm = () => {
    try {
      setUtmResult(buildUtmUrl(input, { source, medium, campaign }));
      setUtmError('');
    } catch (err) {
      setUtmError(err instanceof Error ? err.message : '');
      setUtmResult('');
    }
  };
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="ইউআরএল এনকোডার ও ডিকোডার" titleEn="URL Encoder & Decoder" descBn="URL এনকোড করুন, ডিকোড করুন ও UTM প্যারামিটার যোগ করুন।" descEn="Encode or decode a URL and add UTM parameters." />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }} role="group" aria-label={t({ bn: 'ধরন', en: 'Mode' })}>
        <button type="button" style={mode === 'encode' ? activeButtonStyle : buttonStyle} aria-pressed={mode === 'encode'} onClick={() => setMode('encode')}>{t({ bn: 'এনকোড', en: 'Encode' })}</button>
        <button type="button" style={mode === 'decode' ? activeButtonStyle : buttonStyle} aria-pressed={mode === 'decode'} onClick={() => setMode('decode')}>{t({ bn: 'ডিকোড', en: 'Decode' })}</button>
      </div>
      {mode === 'encode' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }} role="group" aria-label={t({ bn: 'এনকোডের ধরন', en: 'Encode scope' })}>
          <button type="button" style={scope === 'full' ? activeButtonStyle : buttonStyle} aria-pressed={scope === 'full'} onClick={() => setScope('full')}>{t({ bn: 'পুরো লিংক', en: 'Whole link' })}</button>
          <button type="button" style={scope === 'component' ? activeButtonStyle : buttonStyle} aria-pressed={scope === 'component'} onClick={() => setScope('component')}>{t({ bn: 'একটি অংশ (কোয়েরি মান)', en: 'One part (query value)' })}</button>
        </div>
      ) : (
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15, marginBottom: 12 }}>
          <input type="checkbox" checked={plusAsSpace} onChange={(e) => setPlusAsSpace(e.target.checked)} />
          {t({ bn: '+ চিহ্নকে ফাঁকা জায়গা ধরুন (ফর্মের তথ্যের জন্য)', en: 'Treat + as a space (for form data)' })}
        </label>
      )}
      <div>
        <label style={labelStyle} htmlFor="url-input">{t({ bn: 'URL বা লেখা', en: 'URL or text' })}</label>
        <textarea id="url-input" style={inputStyle} value={input} onChange={(e) => editInput(e.target.value)} placeholder={t({ bn: 'https://eduvelto.com/tools?search=বাংলা বই', en: 'https://eduvelto.com/tools?search=study notes' })} />
      </div>
      {parts ? (
        <Tiles items={[
          { labelBn: 'হোস্ট', labelEn: 'Host', value: parts.host },
          { labelBn: 'পথ', labelEn: 'Path', value: parts.path || '/' },
          { labelBn: 'কোয়েরি', labelEn: 'Query', value: parts.query || '—' },
        ]} />
      ) : null}
      {output.error ? <div style={errorStyle} role="alert">{t({ bn: 'এটি ঠিকভাবে এনকোড করা লেখা নয় — একা % চিহ্ন আছে কি না দেখুন।', en: output.error })}</div> : null}
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="url-output">{t({ bn: 'ফলাফল', en: 'Result' })}</label>
        <textarea id="url-output" style={{ ...outputStyle, fontFamily: 'monospace' }} value={output.text} readOnly aria-readonly="true" />
      </div>
      <ButtonRow>
        <CopyButton text={output.text} />
        <button type="button" style={buttonStyle} disabled={output.text === ''} onClick={() => { editInput(output.text); setMode(mode === 'encode' ? 'decode' : 'encode'); }}>{t({ bn: 'ফলাফল ইনপুটে নিন', en: 'Use result as input' })}</button>
        <button type="button" style={buttonStyle} disabled={output.text === ''} onClick={() => downloadBlob('url-result.txt', new Blob([output.text], { type: 'text/plain;charset=utf-8' }))}>{t({ bn: 'টেক্সট ফাইল নামান', en: 'Download .txt' })}</button>
        <ExampleButton onLoad={() => { setMode('encode'); setScope('full'); editInput(lang === 'bn' ? 'https://eduvelto.com/tools?search=বাংলা বই' : 'https://eduvelto.com/tools?search=study notes'); }} />
        <ClearButton onClear={() => { editInput(''); setSource(''); setMedium(''); setCampaign(''); }} disabled={input === '' && source === '' && medium === '' && campaign === ''} />
      </ButtonRow>
      <div style={{ marginTop: 20, borderTop: '1px solid var(--line)', paddingTop: 16 }}>
        <h3 style={{ fontSize: 17, margin: '0 0 10px' }}>{t({ bn: 'UTM প্যারামিটার যোগ করুন', en: 'Add UTM parameters' })}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <div><label style={labelStyle} htmlFor="utm-source">utm_source</label><input id="utm-source" style={shortInputStyle} value={source} onChange={(e) => editUtm(setSource)(e.target.value)} placeholder="facebook" /></div>
          <div><label style={labelStyle} htmlFor="utm-medium">utm_medium</label><input id="utm-medium" style={shortInputStyle} value={medium} onChange={(e) => editUtm(setMedium)(e.target.value)} placeholder="social" /></div>
          <div><label style={labelStyle} htmlFor="utm-campaign">utm_campaign</label><input id="utm-campaign" style={shortInputStyle} value={campaign} onChange={(e) => editUtm(setCampaign)(e.target.value)} placeholder="launch" /></div>
        </div>
        <ButtonRow>
          <button type="button" style={buttonStyle} onClick={buildUtm}>{t({ bn: 'UTM লিংক বানান', en: 'Build UTM link' })}</button>
          {utmResult ? <CopyButton text={utmResult} /> : null}
        </ButtonRow>
        {utmError ? <div style={errorStyle} role="alert">{t({ bn: 'আগে http:// বা https:// দিয়ে শুরু হওয়া পুরো লিংকটি ওপরে বসান।', en: utmError })}</div> : null}
        {utmResult ? <div style={{ ...resultStyle, wordBreak: 'break-all' }}>{utmResult}</div> : null}
      </div>
    </section>
  );
}
