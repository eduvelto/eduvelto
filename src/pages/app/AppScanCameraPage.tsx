// Eduvelto app — dedicated camera screen (v0.2.6, owner 10 Dec 2026).
//
// Owner order (10 Dec 16:58): "when the camera turns on, the phone's
// camera must open on a SEPARATE page (like the native camera), NOT
// embedded inside the Edu Scanner page." This route IS that separate
// page: a full-screen camera (the same ScanToPdfTool engine — live
// quad overlay, continuous auto-capture, filmstrip with a delete × on
// every photo) with nothing else on it. The native ML Kit scanner
// stays the primary path from the scanner page; this in-app camera is
// the fallback for devices where it cannot start.
//
// Captured pages travel back to the scanner through the shared scan
// session (shareSession): Done — or the back link — returns to
// /app/scanner?view=files (the files/upload view) with the filmstrip
// intact, ready for review/export — never a redirect loop, since
// ?view=files is the one scanner URL that does NOT redirect to the
// camera (held bundle, 11 Dec 2026).

import { useNavigate } from 'react-router-dom';
import { Link } from '../../components/LangLink';
import { ScanToPdfTool } from '../tools/ScanToPdfTool';
import { APP_COLORS } from './appStyles';
import './appTool.css';

export default function AppScanCameraPage() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '14px 16px 16px' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link
          to="/app/scanner?view=files"
          aria-label="Back to scanner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            borderRadius: 12,
            border: `1px solid ${APP_COLORS.border}`,
            background: APP_COLORS.surface,
            color: APP_COLORS.ink,
            textDecoration: 'none',
            fontSize: 20,
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          ←
        </Link>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>Camera</h1>
          <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '4px 0 0' }}>
            Point at a page — it captures automatically when the edges hold still
          </p>
        </div>
      </header>

      <div className="app-tool" style={{ marginTop: 14 }}>
        <ScanToPdfTool
          autoStartCamera
          cameraOnly
          shareSession
          onDoneCapture={() => navigate('/app/scanner?view=files')}
        />
      </div>
    </div>
  );
}
