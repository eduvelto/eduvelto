// Eduvelto app — Edu Studio screen (owner-sent mockup 3, 10 Dec 2026).
//
// The design editor ("Edu Studio", owner naming decision 10 Dec 06:49)
// starts as a poster/banner maker. The full editor is NOT built in
// this run — so this screen is an HONEST coming-soon screen in the
// mockup's layout: poster canvas preview, the toolbar (Edit Text,
// Font, Color, AI BG Remove, Size, Opacity, Layers) and the bottom
// tabs (Templates, Elements, Text, AI Art, Uploads) all switch a real
// description panel explaining what each will do; AI Art navigates to
// its own coming-soon screen. Export is visibly disabled. Nothing
// here pretends to edit a design.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS, APP_GRADIENT_MAIN } from './appStyles';

const TOOLBAR: { key: string; label: string; icon: string; about: string }[] = [
  { key: 'edit-text', label: 'Edit Text', icon: '✏️', about: 'ক্যানভাসের লেখা বদলান — শিরোনাম, নাম, তারিখ।' },
  { key: 'font', label: 'Font', icon: '🔤', about: 'বাংলা ও ইংরেজি ফন্ট বেছে নিন — যুক্তাক্ষর ঠিক রেখে।' },
  { key: 'color', label: 'Color', icon: '🎨', about: 'লেখা ও ব্যাকগ্রাউন্ডের রং বদলান।' },
  { key: 'bg-remove', label: 'AI BG Remove', icon: '✂️', about: 'ছবির ব্যাকগ্রাউন্ড এক ক্লিকে সরান — ডিভাইসেই।' },
  { key: 'size', label: 'Size', icon: '📐', about: 'পোস্টার, ব্যানার, কভার — সাইজ বেছে নিন।' },
  { key: 'opacity', label: 'Opacity', icon: '◐', about: 'লেখা ও ছবির স্বচ্ছতা ঠিক করুন।' },
  { key: 'layers', label: 'Layers', icon: '🗂️', about: 'লেয়ার সাজান — কোনটা উপরে, কোনটা নিচে।' },
];

const TABS: { key: string; label: string; about: string }[] = [
  { key: 'templates', label: 'Templates', about: 'পরীক্ষার নোটিশ, ফেসবুক কভার, জন্মদিনের পোস্টার — তৈরি টেমপ্লেট।' },
  { key: 'elements', label: 'Elements', about: 'আইকন, আকৃতি, স্টিকার — ডিজাইনে বসান।' },
  { key: 'text', label: 'Text', about: 'শিরোনাম, সাবটাইটেল, বডি — লেখা যোগ করুন।' },
  { key: 'uploads', label: 'Uploads', about: 'নিজের ছবি ও লোগো আপলোড করে ব্যবহার করুন।' },
];

export default function AppStudioPage() {
  const [tool, setTool] = useState(TOOLBAR[0]);
  const [tab, setTab] = useState(TABS[0]);

  return (
    <div style={{ padding: '14px 16px 0' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{APP_SECTION_NAMES.studio}</h1>
          <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '2px 0 0' }}>Untitled Design • Poster</p>
        </div>
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Export আসবে Studio চালু হলে"
          style={{ background: APP_COLORS.border, color: APP_COLORS.muted, border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 800, cursor: 'not-allowed', minHeight: 44 }}
        >
          Export
        </button>
      </header>

      {/* Canvas preview — a real CSS poster mock, not an editable canvas yet */}
      <div
        aria-label="Design preview"
        style={{
          marginTop: 14,
          borderRadius: 16,
          background: 'linear-gradient(160deg, #1e293b 0%, #312e81 55%, #7c3aed 100%)',
          minHeight: 260,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          padding: 20,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: '#fbbf24' }}>EDUVELTO</div>
        <div style={{ fontSize: 34, fontWeight: 900, color: '#ffffff', lineHeight: 1.1 }}>FEST 2027</div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>শিক্ষা উৎসব • পোস্টার ডিজাইন</div>
        <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: '#ffffff', background: 'rgba(255,255,255,0.18)', borderRadius: 16, padding: '5px 12px' }}>
          শীঘ্রই আসছে
        </div>
      </div>

      <p style={{ marginTop: 12, fontSize: 14, lineHeight: 1.55, color: APP_COLORS.muted }}>
        {APP_SECTION_NAMES.studio} দিয়ে পোস্টার ও ব্যানার বানানো যাবে — টেমপ্লেট, লেখা, ছবি, এক্সপোর্ট।
        প্রথমে আসছে পোস্টার/ব্যানার মেকার। নিচের টুলগুলো দেখে নিন কী কী আসছে:
      </p>

      {/* Toolbar — each button shows what it will do */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }} role="toolbar" aria-label="Editor tools">
        {TOOLBAR.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTool(t)}
            style={{
              flexShrink: 0,
              background: tool.key === t.key ? APP_COLORS.blue : APP_COLORS.surface,
              color: tool.key === t.key ? '#ffffff' : APP_COLORS.ink,
              border: `1px solid ${tool.key === t.key ? APP_COLORS.blue : APP_COLORS.border}`,
              borderRadius: 12,
              padding: '10px 12px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 44,
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 8, fontSize: 13, color: APP_COLORS.muted, lineHeight: 1.5 }}>
        <strong style={{ color: APP_COLORS.ink }}>{tool.label}:</strong> {tool.about}
      </div>

      {/* Bottom tabs */}
      <div style={{ display: 'flex', gap: 8, marginTop: 16, overflowX: 'auto', paddingBottom: 4 }} role="tablist" aria-label="Studio panels">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab.key === t.key}
            onClick={() => setTab(t)}
            style={{
              flexShrink: 0,
              background: tab.key === t.key ? APP_COLORS.surface : 'transparent',
              color: APP_COLORS.ink,
              border: `1px solid ${tab.key === t.key ? APP_COLORS.blue : APP_COLORS.border}`,
              borderRadius: 20,
              padding: '8px 14px',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 40,
            }}
          >
            {t.label}
          </button>
        ))}
        <Link
          to="/app/ai-art"
          style={{
            flexShrink: 0,
            background: 'transparent',
            color: APP_COLORS.ink,
            border: `1px solid ${APP_COLORS.border}`,
            borderRadius: 20,
            padding: '8px 14px',
            fontSize: 13,
            fontWeight: 700,
            textDecoration: 'none',
            minHeight: 40,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          AI Art
        </Link>
      </div>
      <div style={{ marginTop: 8, fontSize: 13, color: APP_COLORS.muted, lineHeight: 1.5 }}>
        <strong style={{ color: APP_COLORS.ink }}>{tab.label}:</strong> {tab.about}
      </div>

      <div style={{ marginTop: 16 }}>
        <Link to="/app/ai-art" style={{ display: 'block', background: APP_GRADIENT_MAIN, color: '#ffffff', fontWeight: 800, fontSize: 14, padding: '12px 18px', borderRadius: 12, textDecoration: 'none', textAlign: 'center' }}>
          ✨ AI Art Studio দেখুন
        </Link>
      </div>
    </div>
  );
}
