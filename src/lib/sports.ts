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
// Configurable source: VITE_SPORTS_API_BASE may point at another
// TheSportsDB-compatible free endpoint/key; default is the public
// free test key. Only https bases are honoured.
const configuredBase = (import.meta.env?.VITE_SPORTS_API_BASE as string | undefined)?.trim();
const SPORTS_API_BASE =
  configuredBase && configuredBase.startsWith('https://')
    ? configuredBase.replace(/\/+$/, '')
    : 'https://www.thesportsdb.com/api/v1/json/123';

const FETCH_TIMEOUT_MS = 12_000;

// Data older than this without a successful refresh is stale and
// must be labelled as such — never shown as live.
export const SPORTS_STALE_AFTER_MS = 150_000;

// Live tab polls this often while the page is open.
export const SPORTS_POLL_MS = 60_000;

// Fixture window: today + the next 6 days (7 days total). Result
// window: today + the past 7 days (8 day-fetches). The hub fetches
// one day at a time, in order, so the shared demo key is never
// hit with a burst of parallel calls.
export const SPORTS_FIXTURE_OFFSETS: number[] = [0, 1, 2, 3, 4, 5, 6];
export const SPORTS_RESULT_OFFSETS: number[] = [0, -1, -2, -3, -4, -5, -6, -7];

/** Dhaka calendar date ('YYYY-MM-DD') of an event timestamp. The
 *  API timestamp is UTC; a 01:00 UTC kick-off is 07:00 the same
 *  day in Dhaka, but a 20:00 UTC kick-off is 02:00 the NEXT day. */
export function dhakaDateOf(isoUtc: string): string {
  const ms = parseEventMs(isoUtc);
  if (Number.isNaN(ms)) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export interface SportDayGroup {
  day: string; // Dhaka 'YYYY-MM-DD'
  matches: SportMatch[];
}

/** Group matches by their Dhaka start day. Days run in the given
 *  direction; matches inside a day run by kick-off in the same
 *  direction. */
export function groupMatchesByDay(
  matches: SportMatch[],
  direction: 'asc' | 'desc',
): SportDayGroup[] {
  const byDay = new Map<string, SportMatch[]>();
  for (const m of matches) {
    const day = dhakaDateOf(m.timestampUtc);
    if (!day) continue;
    const list = byDay.get(day);
    if (list) list.push(m);
    else byDay.set(day, [m]);
  }
  const days = [...byDay.keys()].sort((a, b) => (direction === 'asc' ? (a < b ? -1 : 1) : a > b ? -1 : 1));
  return days.map((day) => {
    const list = [...(byDay.get(day) ?? [])].sort((a, b) =>
      direction === 'asc' ? sortTimeAsc(a, b) : sortTimeAsc(b, a),
    );
    return { day, matches: list };
  });
}

function sortTimeAsc(a: SportMatch, b: SportMatch): number {
  return parseEventMs(a.timestampUtc) - parseEventMs(b.timestampUtc);
}

/** Day heading: "আজ • ২ ডিসেম্বর" / "Today • 2 Dec", with
 *  "আগামীকাল/Tomorrow" and "গতকাল/Yesterday" for the neighbouring
 *  days. `today` is the Dhaka 'YYYY-MM-DD' of the reader's today. */
export function formatDayHeading(day: string, lang: 'bn' | 'en', today: string): string {
  const ms = new Date(`${day}T12:00:00+06:00`).getTime();
  const datePart = Number.isNaN(ms)
    ? day
    : new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        timeZone: 'Asia/Dhaka',
        day: 'numeric',
        month: 'short',
      }).format(new Date(ms));
  const todayMs = new Date(`${today}T12:00:00+06:00`).getTime();
  const diffDays = Math.round((ms - todayMs) / 86_400_000);
  const rel =
    diffDays === 0
      ? lang === 'bn'
        ? 'আজ'
        : 'Today'
      : diffDays === 1
        ? lang === 'bn'
          ? 'আগামীকাল'
          : 'Tomorrow'
        : diffDays === -1
          ? lang === 'bn'
            ? 'গতকাল'
            : 'Yesterday'
          : null;
  return rel ? `${rel} • ${datePart}` : datePart;
}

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
  /** True when this payload came from the in-memory day cache. */
  fromCache?: boolean;
}

// In-memory cache for eventsday payloads. One day's fixtures/results
// change slowly, and the shared demo key fails bursts: verified
// 2 Dec 2026, after ~11 rapid calls the next calls failed with
// net::ERR_FAILED / CORS errors, while 25 sequential calls from a
// quiet client all succeeded. The cache keeps tab/sport switches
// from re-fetching days already loaded; the page also spaces day
// fetches out (see SPORTS_DAY_FETCH_GAP_MS in SportsHubPage) and
// retries a failed day once.
const SPORTS_DAY_CACHE_TTL_MS = 5 * 60_000;
const eventsDayCache = new Map<string, SportPayload>();

/** Gap (ms) between successive day fetches in one tab load — keeps
 *  the shared demo key out of burst-failure territory. */
export const SPORTS_DAY_FETCH_GAP_MS = 1_200;

/** One retry after this long (ms) when a day fetch fails — the
 *  failures are transient (the same day usually loads on retry). */
export const SPORTS_DAY_FETCH_RETRY_MS = 3_000;

/** Second-pass delay (ms). If days still fail after the inline
 *  retry, they are retried once more after this pause, once the
 *  rest of the load is done: by then the burst of badge-image
 *  requests from the rendered cards has settled. Refined diagnosis
 *  (2 Dec 2026): 15 sequential urllib calls succeed right after
 *  the browser's calls fail — so the limit is the browser path
 *  (many concurrent connections: API + badge images + Firestore +
 *  ads through one proxy), not a server-side call count. */
export const SPORTS_DAY_FETCH_RETRY2_MS = 10_000;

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
const LIVE_CACHE_KEY = (sport: SportKind) => `eduvelto-sports-live-${sport}`;

function readLiveCache(sport: SportKind): SportPayload | null {
  try {
    const raw = localStorage.getItem(LIVE_CACHE_KEY(sport));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SportPayload;
    if (!Array.isArray(parsed.matches) || typeof parsed.fetchedAt !== 'number') return null;
    return { matches: parsed.matches, fetchedAt: parsed.fetchedAt, fromCache: true };
  } catch {
    return null;
  }
}

export async function fetchLiveScores(sport: SportKind): Promise<SportPayload> {
  try {
    const json = await fetchJson(sportsLivescoreUrl(sport));
    const payload: SportPayload = { matches: normalizeEventList(json, sport), fetchedAt: Date.now() };
    // Never overwrite the last-good cache with an empty payload —
    // a transient empty response must not erase known matches.
    if (payload.matches.length > 0) {
      try {
        localStorage.setItem(LIVE_CACHE_KEY(sport), JSON.stringify(payload));
      } catch {
        /* storage full/blocked — cache is best-effort */
      }
    }
    return payload;
  } catch (err) {
    // API failure/quota: fall back to the last good payload with its
    // ORIGINAL fetchedAt, so the UI marks it stale — never as live.
    const cached = readLiveCache(sport);
    if (cached) return cached;
    throw err;
  }
}

/** All events (fixtures + results) for one sport on one UTC date
 *  (YYYY-MM-DD). The caller splits fixtures vs results. Day payloads
 *  are cached in memory for 5 minutes (see above); `force` skips the
 *  cache (the Refresh button). `fetchedAt` is the time the day was
 *  actually fetched — cached payloads keep their original time, so
 *  the page's freshness label stays honest. */
export async function fetchEventsDay(
  sport: SportKind,
  yyyyMmDd: string,
  force = false,
): Promise<SportPayload> {
  const key = `${sport}:${yyyyMmDd}`;
  if (!force) {
    const hit = eventsDayCache.get(key);
    if (hit && Date.now() - hit.fetchedAt < SPORTS_DAY_CACHE_TTL_MS) {
      return { matches: hit.matches, fetchedAt: hit.fetchedAt, fromCache: true };
    }
  }
  const json = await fetchJson(sportsEventsDayUrl(sport, yyyyMmDd));
  const payload: SportPayload = { matches: normalizeEventList(json, sport), fetchedAt: Date.now() };
  eventsDayCache.set(key, payload);
  return payload;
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
