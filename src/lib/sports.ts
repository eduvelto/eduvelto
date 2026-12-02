// Eduvelto Sports — live cricket + football scores (2 Dec 2026).
//
// FREE tier only (owner approved free-first, 2 Dec 2026): TheSportsDB
// v1 public test key 123 (their free-sports-api quickstart — no
// signup, shared demo key). The API sends
// Access-Control-Allow-Origin: * (verified 2 Dec 2026), so the
// browser fetches it directly — no proxy, no server, no Firestore,
// no paid API, no rules change.
//
// Honest limits of this feed (verified 2 Dec 2026, do not overclaim):
// - Scores only. NO ball-by-ball commentary, NO lineups, NO
//   batting/bowling detail, NO detailed scorecard — the free feed
//   simply does not carry them. A paid feed (CricketData.org,
//   API-Football, Sportmonks) would add ball-by-ball; that is the
//   owner's decision, not this page's.
// - Cricket scores are patchy in the free feed: 1 Dec 2026 the
//   South Africa vs Bangladesh ODI returned no scores at all, and
//   yesterday's ILT20 match likewise. Matches without scores are
//   shown without a score — never invented.
// - The shared demo key can fail or rate-limit. On any failure the
//   page says so honestly ("live scores unavailable right now") and
//   NEVER presents stale/cached scores as live: every payload
//   carries fetchedAt, and the UI marks data stale after 120s
//   without a successful refresh.

export type SportKind = 'cricket' | 'soccer';

export const SPORTS_API_SPORT: Record<SportKind, string> = {
  cricket: 'Cricket',
  soccer: 'Soccer',
};

// TheSportsDB v1 public test key (free quickstart key 123 —
// documented at thesportsdb.com/free_sports_api). Shared demo key:
// treat every call as fallible and degrade gracefully.
const SPORTS_API_BASE = 'https://www.thesportsdb.com/api/v1/json/123';

const FETCH_TIMEOUT_MS = 12_000;

// Data older than this without a successful refresh is stale and
// must be labelled as such — never shown as live.
export const SPORTS_STALE_AFTER_MS = 120_000;

// Live tab polls this often while the page is open.
export const SPORTS_POLL_MS = 45_000;

export interface SportMatch {
  id: string;
  sport: SportKind;
  homeTeam: string;
  awayTeam: string;
  homeBadge: string | null;
  awayBadge: string | null;
  league: string;
  leagueBadge: string | null;
  round: string | null;
  venue: string | null;
  country: string | null;
  // strTimestamp from the API, UTC ("2026-12-02T11:00:00").
  timestampUtc: string;
  // Raw strStatus from the API (FT, NS, PST, 1H, ...).
  status: string;
  homeScore: number | null;
  awayScore: number | null;
}

export interface SportPayload {
  matches: SportMatch[];
  fetchedAt: number; // Date.now() at successful parse
}

export function sportsLivescoreUrl(sport: SportKind): string {
  return `${SPORTS_API_BASE}/livescore.php?s=${SPORTS_API_SPORT[sport]}`;
}

export function sportsEventsDayUrl(sport: SportKind, yyyyMmDd: string): string {
  return `${SPORTS_API_BASE}/eventsday.php?d=${yyyyMmDd}&s=${SPORTS_API_SPORT[sport]}`;
}

export function sportsMatchUrl(eventId: string): string {
  return `${SPORTS_API_BASE}/lookupevent.php?id=${encodeURIComponent(eventId)}`;
}

function asNonEmptyString(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length > 0 ? t : null;
}

function asScore(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
  return null;
}

/** Map one raw TheSportsDB event to a SportMatch. Returns null when
 *  the event has no usable id or no team names (never render a
 *  half-empty card). */
export function normalizeSportEvent(raw: unknown, sport: SportKind): SportMatch | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = asNonEmptyString(r.idEvent);
  const homeTeam = asNonEmptyString(r.strHomeTeam);
  const awayTeam = asNonEmptyString(r.strAwayTeam);
  const timestampUtc = asNonEmptyString(r.strTimestamp) ?? asNonEmptyString(r.dateEvent);
  if (!id || !homeTeam || !awayTeam || !timestampUtc) return null;
  return {
    id,
    sport,
    homeTeam,
    awayTeam,
    homeBadge: asNonEmptyString(r.strHomeTeamBadge),
    awayBadge: asNonEmptyString(r.strAwayTeamBadge),
    league: asNonEmptyString(r.strLeague) ?? (sport === 'cricket' ? 'Cricket' : 'Football'),
    leagueBadge: asNonEmptyString(r.strLeagueBadge),
    round: asNonEmptyString(r.intRound),
    venue: asNonEmptyString(r.strVenue),
    country: asNonEmptyString(r.strCountry),
    timestampUtc,
    status: asNonEmptyString(r.strStatus) ?? '',
    homeScore: asScore(r.intHomeScore),
    awayScore: asScore(r.intAwayScore),
  };
}

function normalizeEventList(raw: unknown, sport: SportKind): SportMatch[] {
  if (!raw || typeof raw !== 'object') return [];
  const r = raw as Record<string, unknown>;
  const list = Array.isArray(r.events) ? r.events : Array.isArray(r.livescore) ? r.livescore : [];
  const out: SportMatch[] = [];
  for (const item of list) {
    const m = normalizeSportEvent(item, sport);
    if (m) out.push(m);
  }
  return out;
}

async function fetchJson(url: string): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as unknown;
  } finally {
    clearTimeout(timer);
  }
}

/** Live matches right now for one sport. Empty list = no live
 *  matches (the API returns livescore: null then) — not an error. */
export async function fetchLiveScores(sport: SportKind): Promise<SportPayload> {
  const json = await fetchJson(sportsLivescoreUrl(sport));
  return { matches: normalizeEventList(json, sport), fetchedAt: Date.now() };
}

/** All events (fixtures + results) for one sport on one UTC date
 *  (YYYY-MM-DD). The caller splits fixtures vs results. */
export async function fetchEventsDay(sport: SportKind, yyyyMmDd: string): Promise<SportPayload> {
  const json = await fetchJson(sportsEventsDayUrl(sport, yyyyMmDd));
  return { matches: normalizeEventList(json, sport), fetchedAt: Date.now() };
}

/** One match by TheSportsDB event id (the scorecard view). Null =
 *  the API has no such event. */
export async function fetchMatchDetail(eventId: string): Promise<SportMatch | null> {
  const json = await fetchJson(sportsMatchUrl(eventId));
  if (!json || typeof json !== 'object') return null;
  const list = (json as Record<string, unknown>).events;
  if (!Array.isArray(list) || list.length === 0) return null;
  const raw = list[0] as Record<string, unknown>;
  const sport: SportKind = asNonEmptyString(raw.strSport) === 'Cricket' ? 'cricket' : 'soccer';
  return normalizeSportEvent(raw, sport);
}

export function hasScore(m: SportMatch): boolean {
  return m.homeScore !== null && m.awayScore !== null;
}

/** Finished matches only: a score exists. (The free feed leaves
 *  scores null on some completed cricket matches — those are
 *  omitted from results rather than mislabelled.) */
export function isResult(m: SportMatch): boolean {
  return hasScore(m);
}

/** Not started yet: no score and status is empty/NS. */
export function isFixture(m: SportMatch): boolean {
  if (hasScore(m)) return false;
  const s = m.status.toUpperCase();
  return s === '' || s === 'NS' || s === 'TBD';
}

const LIVE_STATUSES = new Set([
  'LIVE', '1H', '2H', 'HT', 'ET', 'P', 'BT', 'OT', 'AET',
  '1ST INNINGS', '2ND INNINGS', 'INNINGS BREAK', 'LUNCH', 'TEA', 'DRINKS',
]);

export function isLiveStatus(status: string): boolean {
  return LIVE_STATUSES.has(status.trim().toUpperCase());
}

/** Short human status label. Unknown raw statuses pass through
 *  unchanged (never hide what the feed actually said). */
export function statusLabel(status: string, lang: 'bn' | 'en'): string {
  const s = status.trim().toUpperCase();
  const bn: Record<string, string> = {
    '': 'সময় দেখুন',
    NS: 'শুরু হয়নি',
    FT: 'শেষ',
    AET: 'শেষ (অতিরিক্ত সময়)',
    PEN: 'শেষ (পেনাল্টি)',
    PST: 'স্থগিত',
    CANC: 'বাতিল',
    ABD: 'পরিত্যক্ত',
    WO: 'ওয়াকওভার',
    HT: 'বিরতি',
    '1H': 'প্রথমার্ধ',
    '2H': 'দ্বিতীয়ার্ধ',
    ET: 'অতিরিক্ত সময়',
    LIVE: 'লাইভ',
  };
  const en: Record<string, string> = {
    '': 'See time',
    NS: 'Not started',
    FT: 'Full time',
    AET: 'Full time (extra time)',
    PEN: 'Full time (penalties)',
    PST: 'Postponed',
    CANC: 'Cancelled',
    ABD: 'Abandoned',
    WO: 'Walkover',
    HT: 'Half time',
    '1H': '1st half',
    '2H': '2nd half',
    ET: 'Extra time',
    LIVE: 'Live',
  };
  return (lang === 'bn' ? bn[s] : en[s]) ?? status;
}

/** "2026-12-02" for a day offset from today, in Asia/Dhaka —
 *  the date the reader sees, not the sandbox UTC date. */
export function dhakaDayString(offsetDays: number): string {
  const now = new Date(Date.now() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Parse an API timestamp as UTC milliseconds. The API sends
 *  "2026-12-02T11:00:00" with no zone — it IS UTC. Never parse it
 *  as local time: in a Dhaka browser that shifts every match 6h. */
export function parseEventMs(isoUtc: string): number {
  const d = new Date(isoUtc.endsWith('Z') ? isoUtc : `${isoUtc}Z`);
  return d.getTime();
}

/** Kick-off / start time in Asia/Dhaka, e.g. "২ ডিসে, বিকাল ৪:১৫" /
 *  "2 Dec, 4:15 PM". */
export function formatMatchTime(isoUtc: string, lang: 'bn' | 'en'): string {
  const ms = parseEventMs(isoUtc);
  if (Number.isNaN(ms)) return isoUtc;
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

function toBnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

/** "এইমাত্র" / "৩০ সেকেন্ড আগে" / "২ মিনিট আগে" — the honest
 *  freshness label the page must always show next to live data. */
export function formatUpdatedAgo(fetchedAt: number, now: number, lang: 'bn' | 'en'): string {
  const sec = Math.max(0, Math.floor((now - fetchedAt) / 1000));
  if (sec < 10) return lang === 'bn' ? 'এইমাত্র আপডেট' : 'Updated just now';
  if (sec < 60) {
    return lang === 'bn'
      ? `${toBnDigits(sec)} সেকেন্ড আগে আপডেট`
      : `Updated ${sec} second${sec === 1 ? '' : 's'} ago`;
  }
  const min = Math.floor(sec / 60);
  return lang === 'bn'
    ? `${toBnDigits(min)} মিনিট আগে আপডেট`
    : `Updated ${min} minute${min === 1 ? '' : 's'} ago`;
}

export function isStale(fetchedAt: number, now: number): boolean {
  return now - fetchedAt > SPORTS_STALE_AFTER_MS;
}

export function sportLabel(sport: SportKind, lang: 'bn' | 'en'): string {
  if (sport === 'cricket') return lang === 'bn' ? 'ক্রিকেট' : 'Cricket';
  return lang === 'bn' ? 'ফুটবল' : 'Football';
}
