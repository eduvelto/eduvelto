// Eduvelto app — Scanner screen (owner-sent mockup 2, 10 Dec 2026).
//
// "Edu Scanner" header (owner naming decision 10 Dec 06:49) + mode
// strip + the real P11/Phase-1 scanner engine (ScanToPdfTool: camera
// with live quad overlay, auto-capture, crop, rotate, erase, filters,
// multi-page PDF export — no watermark, no login).
//
// Honesty: only the Document mode is live today. ID Card / Book /
// OCR Text / QR-Barcode modes are Phase 5 / Phase 3 work — they are
// shown as coming soon, never as working modes. The mockup's flash/HD
// toggles are not faked either: auto-capture lives inside the camera
// view (the tool's own toggle), and the header keeps only the title.

import { useState } from 'react';
import { ScanToPdfTool } from '../tools/ScanToPdfTool';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS } from './appStyles';
import './appTool.css';

const MODES = ['ID Card', 'Document', 'Book', 'OCR Text', 'QR/Barcode'];

export default function AppScannerPage() {
  const [modeNote, setModeNote] = useState('');

  return (
    <div style={{ padding: '14px 16px 16px' }}>
      <header>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{APP_SECTION_NAMES.scanner}</h1>
        <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '4px 0 0' }}>
          Camera scan • Auto edge detection • PDF export
        </p>
      </header>

      {/* Mode strip — Document is the live mode; the rest are Phase 3/5.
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
        {MODES.map((mode) => {
          const live = mode === 'Document';
          return (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={live}
              onClick={() => {
                if (live) setModeNote('');
                else setModeNote(`${mode} mode is coming soon — scan in Document mode for now.`);
              }}
              style={{
                flexShrink: 0,
                background: live ? APP_COLORS.blue : APP_COLORS.surface,
                color: live ? '#ffffff' : APP_COLORS.ink,
                border: `1px solid ${live ? APP_COLORS.blue : APP_COLORS.border}`,
                borderRadius: 20,
                padding: '8px 14px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                minHeight: 40,
              }}
            >
              {mode}
              {live ? '' : ' • Coming soon'}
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
        <ScanToPdfTool compact hideCamera shareSession cameraLink="/app/scan/camera" />
      </div>
    </div>
  );
}
