// Eduvelto Sports — unit tests (2 Dec 2026).
//
// Pure-function tests only: the live fetches hit TheSportsDB over
// the network and are verified by the Playwright live probe, never
// by unit tests. Matcher + SEO parity follows the news.test.ts
// pattern (isKnownRoute + resolveRouteSeo must agree with the
// router, or the page 404s live after a successful deploy).

import { describe, expect, it } from 'vitest';
import { isKnownRoute } from '../../../functions/[[path]].js';
import { resolveRouteSeo } from '../seo';
import {
  dhakaDateOf,
  dhakaDayString,
  formatDayHeading,
  formatUpdatedAgo,
  groupMatchesByDay,
  isFixture,
  isLiveStatus,
  isResult,
  isStale,
  normalizeSportEvent,
  SPORTS_FIXTURE_OFFSETS,
  SPORTS_RESULT_OFFSETS,
  sportsEventsDayUrl,
  sportsLivescoreUrl,
  sportsMatchUrl,
  statusLabel,
} from '../sports';

const SOCCER_EVENT = {
  idEvent: '2426842',
  strSport: 'Soccer',
  strEvent: "Mash'al Mubarek vs Neftchi Fergana",
  strHomeTeam: "Mash'al Mubarek",
  strAwayTeam: 'Neftchi Fergana',
  strHomeTeamBadge: 'https://example.com/home.png',
  strAwayTeamBadge: 'https://example.com/away.png',
  strLeague: 'Uzbekistan Super League',
  strLeagueBadge: 'https://example.com/league.png',
  intRound: '30',
  strVenue: "G'uzor Markaziy stadioni",
  strCountry: 'Uzbekistan',
  strTimestamp: '2026-12-02T11:00:00',
  strStatus: 'NS',
  intHomeScore: null,
  intAwayScore: null,
};

const CRICKET_FINISHED = {
  idEvent: '2627001',
  strSport: 'Cricket',
  strEvent: 'Australia Cricket vs England Cricket',
  strHomeTeam: 'Australia Cricket',
  strAwayTeam: 'England Cricket',
  strHomeTeamBadge: '',
  strAwayTeamBadge: '',
  strLeague: 'Twenty20 International Series',
  strLeagueBadge: '',
  intRound: '0',
  strVenue: 'Melbourne Cricket Ground',
  strCountry: 'Australia',
  strTimestamp: '2026-12-02T08:15:00',
  strStatus: 'FT',
  intHomeScore: 186,
  intAwayScore: 145,
};

describe('normalizeSportEvent', () => {
  it('maps a full soccer fixture', () => {
    const m = normalizeSportEvent(SOCCER_EVENT, 'soccer');
    expect(m).not.toBeNull();
    expect(m!.id).toBe('2426842');
    expect(m!.homeTeam).toBe("Mash'al Mubarek");
    expect(m!.league).toBe('Uzbekistan Super League');
    expect(m!.venue).toBe("G'uzor Markaziy stadioni");
    expect(m!.homeScore).toBeNull();
    expect(m!.status).toBe('NS');
  });

  it('maps a finished cricket match with scores', () => {
    const m = normalizeSportEvent(CRICKET_FINISHED, 'cricket');
    expect(m).not.toBeNull();
    expect(m!.homeScore).toBe(186);
    expect(m!.awayScore).toBe(145);
    expect(isResult(m!)).toBe(true);
    expect(isFixture(m!)).toBe(false);
  });

  it('coerces string scores to numbers', () => {
    const m = normalizeSportEvent({ ...SOCCER_EVENT, strStatus: 'FT', intHomeScore: '2', intAwayScore: '0' }, 'soccer');
    expect(m!.homeScore).toBe(2);
    expect(m!.awayScore).toBe(0);
  });

  it('drops events without an id, teams or timestamp (never a half-empty card)', () => {
    expect(normalizeSportEvent({ ...SOCCER_EVENT, idEvent: '' }, 'soccer')).toBeNull();
    expect(normalizeSportEvent({ ...SOCCER_EVENT, strHomeTeam: ' ' }, 'soccer')).toBeNull();
    expect(normalizeSportEvent({ ...SOCCER_EVENT, strTimestamp: null, dateEvent: null }, 'soccer')).toBeNull();
    expect(normalizeSportEvent(null, 'soccer')).toBeNull();
  });

  it('classifies fixtures vs results by score, not by label', () => {
    expect(isFixture(normalizeSportEvent(SOCCER_EVENT, 'soccer')!)).toBe(true);
    expect(isResult(normalizeSportEvent(SOCCER_EVENT, 'soccer')!)).toBe(false);
    // A completed cricket match whose free feed carries NO scores is
    // neither a fixture nor a result — it is omitted, never mislabelled.
    const noScore = normalizeSportEvent({ ...CRICKET_FINISHED, intHomeScore: null, intAwayScore: null }, 'cricket')!;
    expect(isResult(noScore)).toBe(false);
    expect(isFixture(noScore)).toBe(false);
  });
});

describe('sports API urls', () => {
  it('uses the free v1 test key and the right sport names', () => {
    expect(sportsLivescoreUrl('soccer')).toBe('https://www.thesportsdb.com/api/v1/json/123/livescore.php?s=Soccer');
    expect(sportsLivescoreUrl('cricket')).toBe('https://www.thesportsdb.com/api/v1/json/123/livescore.php?s=Cricket');
    expect(sportsEventsDayUrl('cricket', '2026-12-02')).toBe(
      'https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=2026-12-02&s=Cricket',
    );
    expect(sportsMatchUrl('2426842')).toBe('https://www.thesportsdb.com/api/v1/json/123/lookupevent.php?id=2426842');
  });
});

describe('statusLabel', () => {
  it('translates known statuses, passes unknown ones through unchanged', () => {
    expect(statusLabel('FT', 'bn')).toBe('শেষ');
    expect(statusLabel('FT', 'en')).toBe('Full time');
    expect(statusLabel('NS', 'bn')).toBe('শুরু হয়নি');
    expect(statusLabel('PST', 'en')).toBe('Postponed');
    expect(statusLabel('2H', 'bn')).toBe('দ্বিতীয়ার্ধ');
    expect(statusLabel('WEIRD-STATUS', 'bn')).toBe('WEIRD-STATUS');
  });

  it('recognises live statuses', () => {
    expect(isLiveStatus('1H')).toBe(true);
    expect(isLiveStatus('HT')).toBe(true);
    expect(isLiveStatus('FT')).toBe(false);
    expect(isLiveStatus('NS')).toBe(false);
  });
});

describe('freshness labels', () => {
  it('formatUpdatedAgo: just now, seconds, minutes (bn + en)', () => {
    const now = 1_700_000_000_000;
    expect(formatUpdatedAgo(now, now, 'bn')).toBe('এইমাত্র আপডেট');
    expect(formatUpdatedAgo(now - 30_000, now, 'bn')).toBe('৩০ সেকেন্ড আগে আপডেট');
    expect(formatUpdatedAgo(now - 30_000, now, 'en')).toBe('Updated 30 seconds ago');
    expect(formatUpdatedAgo(now - 120_000, now, 'bn')).toBe('২ মিনিট আগে আপডেট');
    expect(formatUpdatedAgo(now - 60_000, now, 'en')).toBe('Updated 1 minute ago');
  });

  it('isStale flips after 120s without a refresh', () => {
    const now = 1_700_000_000_000;
    expect(isStale(now - 119_000, now)).toBe(false);
    expect(isStale(now - 121_000, now)).toBe(true);
  });

  it('dhakaDayString returns YYYY-MM-DD and honours the offset', () => {
    const today = dhakaDayString(0);
    const tomorrow = dhakaDayString(1);
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(tomorrow).not.toBe(today);
    expect(new Date(`${tomorrow}T00:00:00+06:00`).getTime()).toBe(
      new Date(`${today}T00:00:00+06:00`).getTime() + 86_400_000,
    );
  });
});

describe('7-day windows + day grouping (all-matches expansion, 2 Dec 2026)', () => {
  it('fixture offsets cover today + next 6 days; result offsets cover today + past 7 days', () => {
    expect(SPORTS_FIXTURE_OFFSETS).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(SPORTS_RESULT_OFFSETS).toEqual([0, -1, -2, -3, -4, -5, -6, -7]);
  });

  it('dhakaDateOf shifts a late UTC kick-off to the next Dhaka day', () => {
    expect(dhakaDateOf('2026-12-02T11:00:00')).toBe('2026-12-02');
    expect(dhakaDateOf('2026-12-02T01:00:00')).toBe('2026-12-02');
    // 20:00 UTC = 02:00 Dhaka the next day.
    expect(dhakaDateOf('2026-12-01T20:00:00')).toBe('2026-12-02');
    expect(dhakaDateOf('not-a-date')).toBe('');
  });

  it('groupMatchesByDay groups by Dhaka day, days + times in the given direction', () => {
    const a = normalizeSportEvent({ ...SOCCER_EVENT, idEvent: '1', strTimestamp: '2026-12-02T11:00:00' }, 'soccer')!;
    const b = normalizeSportEvent({ ...SOCCER_EVENT, idEvent: '2', strTimestamp: '2026-12-02T14:00:00' }, 'soccer')!;
    // 20:00 UTC 1 Dec = 02:00 Dhaka 2 Dec — same Dhaka day as a/b.
    const c = normalizeSportEvent({ ...SOCCER_EVENT, idEvent: '3', strTimestamp: '2026-12-01T20:00:00' }, 'soccer')!;
    const d = normalizeSportEvent({ ...SOCCER_EVENT, idEvent: '4', strTimestamp: '2026-12-03T09:00:00' }, 'soccer')!;
    const asc = groupMatchesByDay([d, b, c, a], 'asc');
    expect(asc.map((g) => g.day)).toEqual(['2026-12-02', '2026-12-03']);
    expect(asc[0].matches.map((m) => m.id)).toEqual(['3', '1', '2']);
    const desc = groupMatchesByDay([d, b, c, a], 'desc');
    expect(desc.map((g) => g.day)).toEqual(['2026-12-03', '2026-12-02']);
    expect(desc[1].matches.map((m) => m.id)).toEqual(['2', '1', '3']);
  });

  it('formatDayHeading labels today / tomorrow / yesterday, plain date otherwise', () => {
    expect(formatDayHeading('2026-12-02', 'en', '2026-12-02')).toBe('Today • 2 Dec');
    expect(formatDayHeading('2026-12-03', 'en', '2026-12-02')).toBe('Tomorrow • 3 Dec');
    expect(formatDayHeading('2026-12-01', 'en', '2026-12-02')).toBe('Yesterday • 1 Dec');
    expect(formatDayHeading('2026-12-05', 'en', '2026-12-02')).toBe('5 Dec');
    expect(formatDayHeading('2026-12-02', 'bn', '2026-12-02')).toContain('আজ');
    expect(formatDayHeading('2026-12-03', 'bn', '2026-12-02')).toContain('আগামীকাল');
    expect(formatDayHeading('2026-12-01', 'bn', '2026-12-02')).toContain('গতকাল');
    expect(formatDayHeading('2026-12-05', 'bn', '2026-12-02')).not.toContain('আজ');
  });
});

describe('sports routes: matcher + SEO parity', () => {
  it('hub + match pages are known routes (bn + en)', () => {
    expect(isKnownRoute('/bn/sports')).toBe(true);
    expect(isKnownRoute('/en/sports')).toBe(true);
    expect(isKnownRoute('/bn/sports/match/soccer/2426842')).toBe(true);
    expect(isKnownRoute('/en/sports/match/cricket/2627153')).toBe(true);
  });

  it('unknown sports and malformed match paths are NOT known routes', () => {
    expect(isKnownRoute('/bn/sports/match/tennis/1')).toBe(false);
    expect(isKnownRoute('/bn/sports/match/soccer')).toBe(false);
    expect(isKnownRoute('/bn/sports/a/b')).toBe(false);
    expect(isKnownRoute('/bn/sports/match/soccer/1/extra')).toBe(false);
  });

  it('hub + match pages resolve to real SEO', () => {
    const hub = resolveRouteSeo('/sports', 'bn');
    expect(hub).not.toBeNull();
    expect(hub!.title).toContain('Eduvelto Sports');
    const match = resolveRouteSeo('/sports/match/cricket/2627153', 'bn');
    expect(match).not.toBeNull();
    expect(match!.title).toContain('ম্যাচের স্কোর');
    expect(resolveRouteSeo('/sports/match/tennis/1', 'bn')).toBeNull();
    expect(resolveRouteSeo('/sports/match/soccer', 'bn')).toBeNull();
  });
});
