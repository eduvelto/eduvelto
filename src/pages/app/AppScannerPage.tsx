// Eduvelto app — Scanner screen (owner-sent mockup 2, 10 Dec 2026).
//
// "Edu Scanner" header (owner naming decision 10 Dec 06:49) + mode
// strip + the real P11/Phase-1 scanner engine (ScanToPdfTool: camera
// with live quad overlay, auto-capture, crop, rotate, erase, filters,
// multi-page PDF export — no watermark, no login).
//
// v0.2.7 (A3): Document AND ID Card are live (ID Card = the Document
// engine + the 1.586 ID-card crop preset, pre-applied in Edit).
// v0.2.8 (Phase 2): Passport, Business Card, Receipt and Book join
// them — all six presets are live (aspect + filter defaults, by
// size). OCR Text opens the real image-to-text OCR tool and
// QR/Barcode opens the real QR reader tool — both already work
// in-app. The mockup's flash/HD toggles are not faked either:
// auto-capture lives inside the camera view (the tool's own toggle),
// and the header keeps only the title.
//
// Held bundle (11 Dec 2026, owner phone-test feedback): a plain
// visit to /app/scanner goes STRAIGHT to the camera page — the
// files/upload view (mode strip + tool) lives at
// /app/scanner?view=files, and the camera page returns there.

import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ScanToPdfTool } from '../tools/ScanToPdfTool';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS } from './appStyles';
import { scanPresetById, type ScanPresetId } from '../../lib/tools/scanModes';
import './appTool.css';

/** Direct camera entry (held bundle, 11 Dec 2026 — owner phone-test
 *  feedback: "keep this closed; just enter the camera page and take
 *  the picture"). The scanner landing page goes straight to the
 *  camera, UNLESS the URL carries ?view=files — that shows the
 *  files/upload page (mode strip + tool) with no redirect, and it is
 *  where the camera page returns to. Pure. */
export function shouldRedirectToCamera(search: string): boolean {
  try {
    return new URLSearchParams(search).get('view') !== 'files';
  } catch {
    return true;
  }
}

const MODES = ['ID Card', 'Document', 'Passport', 'Business Card', 'Receipt', 'Book', 'OCR Text', 'QR/Barcode'] as const;

type ScanMode = (typeof MODES)[number];

/** Mode-strip label -> scan preset id. */
function presetForMode(mode: ScanMode): ScanPresetId | null {
  switch (mode) {
    case 'ID Card':
      return 'id-card';
    case 'Document':
      return 'document';
    case 'Passport':
      return 'passport';
    case 'Business Card':
      return 'business-card';
    case 'Receipt':
      return 'receipt';
    case 'Book':
      return 'book';
    default:
      return null;
  }
}

export default function AppScannerPage() {
  const [modeNote, setModeNote] = useState('');
  const [mode, setMode] = useState<ScanPresetId>('document');
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const search = searchParams.toString();
  // Only redirect while actually ON the scanner landing page — after
  // a mode tap navigates to a tool route, this page must not yank
  // the user back to the camera.
  const redirectToCamera =
    location.pathname === '/app/scanner' && shouldRedirectToCamera(search);

  // Direct camera entry: land here and the camera opens at once
  // (replace, so Back does not return to this redirect). ?view=files
  // stays on this page — files/upload view, no redirect. Once
  // redirected, the placeholder stays until unmount — no flash of
  // the scanner page behind the camera route.
  const redirectedRef = useRef(false);
  useEffect(() => {
    if (redirectToCamera && !redirectedRef.current) {
      redirectedRef.current = true;
      navigate('/app/scan/camera', { replace: true });
    }
  }, [redirectToCamera, navigate]);

  if (redirectedRef.current || redirectToCamera) {
    return (
      <div style={{ padding: '14px 16px 16px' }}>
        <p style={{ fontSize: 14, color: APP_COLORS.muted }}>Opening camera…</p>
      </div>
    );
  }

  function onModeTap(next: ScanMode): void {
    // OCR / QR are separate real tools — the mode strip navigates to
    // them instead of faking a mode inside the scanner.
    if (next === 'OCR Text') {
      navigate('/app/tools/image-to-text-ocr');
      return;
    }
    if (next === 'QR/Barcode') {
      navigate('/app/tools/qr-code-reader');
      return;
    }
    const preset = presetForMode(next);
    if (!preset) return;
    setMode(preset);
    const note = scanPresetById(preset).noteEn;
    setModeNote(
      preset === 'document'
        ? ''
        : `${next} mode: ${note} (by size — line the edges up yourself)`,
    );
  }

  return (
    <div style={{ padding: '14px 16px 16px' }}>
      <header>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{APP_SECTION_NAMES.scanner}</h1>
        <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '4px 0 0' }}>
          Camera scan • Auto edge detection • PDF export
        </p>
      </header>

      {/* Mode strip — all six scan presets are live (Document, ID
          Card, Passport, Business Card, Receipt, Book); OCR Text /
          QR-Barcode navigate to their real tools. Nothing here is
          coming-soon any more.
          v0.2.4: the row used to cut the last chip mid-word ("Book •
          C..."). A right-edge fade + end padding makes the scroll
          boundary look deliberate instead of broken. */}
      <div
        role="tablist"
        aria-label="Scan modes"
        style={{
          display: 'flex',
          gap: 8,
          marginTop: 14,
          overflowX: 'auto',
          paddingBottom: 4,
          paddingRight: 16,
          scrollbarWidth: 'none',
          WebkitMaskImage: 'linear-gradient(to right, black 85%, transparent 100%)',
          maskImage: 'linear-gradient(to right, black 85%, transparent 100%)',
        }}
      >
        {MODES.map((m) => {
          const preset = presetForMode(m);
          const selected = preset !== null && preset === mode;
          return (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onModeTap(m)}
              style={{
                flexShrink: 0,
                background: selected ? APP_COLORS.blue : APP_COLORS.surface,
                color: selected ? '#ffffff' : APP_COLORS.ink,
                border: `1px solid ${selected ? APP_COLORS.blue : APP_COLORS.border}`,
                borderRadius: 20,
                padding: '8px 14px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                minHeight: 40,
              }}
            >
              {m}
            </button>
          );
        })}
      </div>
      {modeNote ? (
        <div style={{ marginTop: 8, fontSize: 13, color: APP_COLORS.muted }}>{modeNote}</div>
      ) : null}

      {/* The website scanner engine, re-skinned by .app-tool (v0.2.2):
          same camera/quad/PDF pipeline, app purple/blue presentation.
          v0.2.4 compact: no website hero, shorter viewfinder, filmstrip
          + Done on the camera screen — everything fits a 390×844 phone
          above the bottom nav.
          v0.2.6 (owner 10 Dec 16:58): NO embedded viewfinder here any
          more — the camera must open on a SEPARATE page, like the
          native camera. hideCamera shows only the entry panel (native
          ML Kit scanner); captured pages travel back here through the
          shared scan session. Held bundle (11 Dec 2026): this page is
          only reached with ?view=files — a plain visit redirects to
          the camera page, so the entry panel is never a landing page. */}
      <div className="app-tool" style={{ marginTop: 14 }}>
        <ScanToPdfTool
          compact
          hideCamera
          shareSession
          initialPreset={mode}
          initialCropAspect={scanPresetById(mode).aspect ?? undefined}
        />
      </div>
    </div>
  );
}
