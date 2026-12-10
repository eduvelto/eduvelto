// Eduvelto app — AI Art Studio (owner-sent mockup 8, 10 Dec 2026).
//
// FEASIBILITY LIMIT, stated plainly (owner brief + ARCHITECTURE.md):
// text-to-image needs a paid API or a heavy local model; Eduvelto's
// budget is $0. This screen is therefore a coming-soon SHELL in the
// mockup's layout — prompt box, style chips, aspect/steps info — with
// Generate disabled and the reason written on the screen. NO stock
// image is faked as "generated", and NO paid API is wired. When a free
// inference route exists (or the owner approves spend), this screen
// becomes the real generator. The "Use in Edu Studio" button really
// navigates to the Studio screen (owner naming decision 10 Dec 06:49:
// "Edu Studio", not "Canva Studio").

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS } from './appStyles';

const STYLES = ['3D Render', 'Anime', 'Realistic', 'Watercolor', 'Cyberpunk', 'Oil Painting'];

export default function AppAiArtPage() {
  const [style, setStyle] = useState(STYLES[0]);
  const [prompt, setPrompt] = useState('');

  return (
    <div style={{ padding: '14px 16px 0' }}>
      <header>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>AI Art Studio</h1>
        <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '4px 0 0' }}>Text to Image • {APP_SECTION_NAMES.studio}</p>
      </header>

      <div style={{ marginTop: 14, background: '#fffbeb', border: `1px solid #fde68a`, borderRadius: 12, padding: 14, fontSize: 13, lineHeight: 1.55, color: '#92400e' }}>
        <strong>শীঘ্রই আসছে।</strong> AI দিয়ে ছবি বানাতে পেইড API বা ভারী মডেল লাগে — Eduvelto-র বাজেট এখন $0।
        ফ্রি উপায় পেলেই এই স্ক্রিনেই ছবি বানানো চালু হবে। কোনো ছবি এখানে ভুয়া করে দেখানো হয়নি।
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        style={{ marginTop: 14, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12 }}
      >
        <label htmlFor="ai-art-prompt" style={{ fontSize: 13, fontWeight: 800 }}>Describe your image</label>
        <textarea
          id="ai-art-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A beautiful Bangladeshi village at sunset, rickshaw on a mud road..."
          rows={3}
          style={{ width: '100%', marginTop: 8, border: `1px solid ${APP_COLORS.border}`, borderRadius: 10, padding: 10, fontSize: 14, resize: 'vertical', background: APP_COLORS.background, color: APP_COLORS.ink }}
        />
        <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {STYLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStyle(s)}
              style={{
                background: style === s ? APP_COLORS.blue : APP_COLORS.surface,
                color: style === s ? '#ffffff' : APP_COLORS.ink,
                border: `1px solid ${style === s ? APP_COLORS.blue : APP_COLORS.border}`,
                borderRadius: 16,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                minHeight: 36,
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="AI ছবি বানানো এখনো চালু হয়নি"
          style={{ width: '100%', marginTop: 12, background: APP_COLORS.border, color: APP_COLORS.muted, border: 'none', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 800, cursor: 'not-allowed', minHeight: 48 }}
        >
          ✨ Generate
        </button>
        <div style={{ marginTop: 8, fontSize: 12, color: APP_COLORS.muted, textAlign: 'center' }}>
          Aspect Ratio: 3:4 • Steps: 50 • Style: {style}
        </div>
      </form>

      <div
        aria-label="Generated image preview"
        style={{ marginTop: 14, border: `2px dashed ${APP_COLORS.border}`, borderRadius: 16, minHeight: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 20, textAlign: 'center', color: APP_COLORS.muted }}
      >
        <span style={{ fontSize: 32 }} aria-hidden="true">🖼️</span>
        <span style={{ fontSize: 14, fontWeight: 700 }}>এখানে আপনার AI ছবি আসবে</span>
        <span style={{ fontSize: 12 }}>Generate চালু হলে প্রম্পট লিখে ছবি বানাতে পারবেন।</span>
      </div>

      <Link
        to="/app/studio"
        style={{ display: 'block', marginTop: 14, background: 'linear-gradient(135deg, #7c3aed, #2563eb)', color: '#ffffff', fontWeight: 800, fontSize: 14, padding: '12px 18px', borderRadius: 12, textDecoration: 'none', textAlign: 'center' }}
      >
        Use in {APP_SECTION_NAMES.studio}
      </Link>
    </div>
  );
}
