// Recent tools (12 Dec 2026 audit): the last tools a visitor opened,
// kept only in their own browser (localStorage) — no account, no
// server, nothing personal. ToolsDetailPage records each visit;
// ToolsHubPage shows them at the top when any exist.

const KEY = 'eduvelto-recent-tools';
const MAX = 8;

export function recordRecentTool(slug: string): void {
  try {
    const prev = readRecentTools().filter((s) => s !== slug);
    localStorage.setItem(KEY, JSON.stringify([slug, ...prev].slice(0, MAX)));
  } catch {
    // Private mode / storage disabled — recent tools simply stay off.
  }
}

export function readRecentTools(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((s): s is string => typeof s === 'string').slice(0, MAX);
  } catch {
    return [];
  }
}
