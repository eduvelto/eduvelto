// Eduvelto — Question Maker rich-text Editing Mode (14 Dec 2026).
//
// Teachers format part of a question / option / CQ part with a small
// safe markup stored inside the plain text itself, so saved papers,
// drafts, JSON export and the answer key keep working unchanged:
//   **bold**   *italic*   __underline__   ==highlight==
// The parser NEVER produces HTML — it returns plain segments that
// each renderer (React preview, PDF DOM, DOCX) styles itself, so
// teacher text can never inject markup into a paper. A backslash
// before a marker (\**, \*, \__, \==) renders the marker literally.
// Unclosed markers stay literal text (never swallowed).

export type QpgRichKind = 'bold' | 'italic' | 'underline' | 'highlight';

export interface QpgRichSegment {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  highlight: boolean;
}

export const QPG_RICH_MARKERS: Record<QpgRichKind, string> = {
  bold: '**',
  italic: '*',
  underline: '__',
  highlight: '==',
};

// Longest markers first so '**' wins over '*'.
const MARKER_KINDS: Array<{ marker: string; kind: QpgRichKind }> = [
  { marker: '**', kind: 'bold' },
  { marker: '__', kind: 'underline' },
  { marker: '==', kind: 'highlight' },
  { marker: '*', kind: 'italic' },
];

function markerAt(text: string, i: number): { marker: string; kind: QpgRichKind } | null {
  for (const m of MARKER_KINDS) {
    if (text.startsWith(m.marker, i)) return m;
  }
  return null;
}

/** Parse rich markup into styled segments. Plain text (no markers)
 *  returns one unstyled segment; '' returns []. */
export function parseQpgRichText(text: string): QpgRichSegment[] {
  if (!text) return [];
  const segments: QpgRichSegment[] = [];
  const active: Record<QpgRichKind, boolean> = {
    bold: false,
    italic: false,
    underline: false,
    highlight: false,
  };
  let buf = '';
  const flush = () => {
    if (!buf) return;
    segments.push({ text: buf, ...active });
    buf = '';
  };
  let i = 0;
  while (i < text.length) {
    // Escaped marker: \** \* \__ \== render literally.
    if (text[i] === '\\') {
      const m = markerAt(text, i + 1);
      if (m) {
        buf += m.marker;
        i += 1 + m.marker.length;
        continue;
      }
    }
    const m = markerAt(text, i);
    if (m) {
      // A marker only toggles when it can pair up: opening needs a
      // later closing marker with non-empty content between; closing
      // is always honoured. Otherwise the marker is literal text.
      if (active[m.kind]) {
        flush();
        active[m.kind] = false;
        i += m.marker.length;
        continue;
      }
      const close = text.indexOf(m.marker, i + m.marker.length);
      if (close > i + m.marker.length) {
        flush();
        active[m.kind] = true;
        i += m.marker.length;
        continue;
      }
      buf += m.marker;
      i += m.marker.length;
      continue;
    }
    buf += text[i];
    i += 1;
  }
  flush();
  // Merge neighbours with identical styling (keeps renderers simple).
  const merged: QpgRichSegment[] = [];
  for (const seg of segments) {
    const last = merged[merged.length - 1];
    if (
      last &&
      last.bold === seg.bold &&
      last.italic === seg.italic &&
      last.underline === seg.underline &&
      last.highlight === seg.highlight
    ) {
      last.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

/** Plain text with all rich markers removed (search, text export,
 *  share text, picker lists). */
export function stripQpgRichText(text: string): string {
  return parseQpgRichText(text)
    .map((s) => s.text)
    .join('');
}

/** Rich markup is honoured ONLY on teacher-edited / teacher-custom
 *  questions. Bank questions render literally, so a bank text that
 *  happens to contain '*' or '__' (maths, blanks) is never restyled. */
export function qpgRichEnabled(q: { edited?: boolean; source?: string }): boolean {
  return q.edited === true || q.source === 'teacher-custom';
}

export function hasQpgRichText(text: string): boolean {
  return parseQpgRichText(text).some(
    (s) => s.bold || s.italic || s.underline || s.highlight,
  );
}

/**
 * Wrap (or unwrap) the [start, end) selection of `text` in the
 * marker for `kind` — the Editing Mode toolbar action. Toggling:
 * when the selection is already wrapped (markers just outside or
 * just inside the selection) they are removed instead. An empty
 * selection wraps the whole text. Returns the new text.
 */
export function toggleQpgRichSelection(
  text: string,
  start: number,
  end: number,
  kind: QpgRichKind,
): string {
  const marker = QPG_RICH_MARKERS[kind];
  let s = Math.max(0, Math.min(start, text.length));
  let e = Math.max(s, Math.min(end, text.length));
  if (s === e) {
    s = 0;
    e = text.length;
    if (s === e) return text;
  }
  // Already wrapped just outside the selection → unwrap.
  if (
    s >= marker.length &&
    text.slice(s - marker.length, s) === marker &&
    text.slice(e, e + marker.length) === marker
  ) {
    return text.slice(0, s - marker.length) + text.slice(s, e) + text.slice(e + marker.length);
  }
  // Already wrapped just inside the selection → unwrap.
  const inner = text.slice(s, e);
  if (
    inner.length > marker.length * 2 &&
    inner.startsWith(marker) &&
    inner.endsWith(marker)
  ) {
    return text.slice(0, s) + inner.slice(marker.length, -marker.length) + text.slice(e);
  }
  return text.slice(0, s) + marker + inner + marker + text.slice(e);
}
