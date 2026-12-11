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

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScanToPdfTool } from '../tools/ScanToPdfTool';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS } from './appStyles';
import { scanPresetById, type ScanPresetId } from '../../lib/tools/scanModes';
import './appTool.css';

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
          ML Kit scanner first, "Open camera" to the dedicated
          full-screen camera route); captured pages travel back here
          through the shared scan session. */}
      <div className="app-tool" style={{ marginTop: 14 }}>
        <ScanToPdfTool
          compact
          hideCamera
          shareSession
          cameraLink="/app/scan/camera"
          initialPreset={mode}
          initialCropAspect={scanPresetById(mode).aspect ?? undefined}
        />
      </div>
    </div>
  );
}
