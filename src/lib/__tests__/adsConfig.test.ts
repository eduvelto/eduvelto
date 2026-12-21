// Eduvelto — unit tests for the central ad placement config
// (Hybrid Ad Strategy, owner brief 23 Nov 2026 21:52 — supersedes the
// 22 Nov 2026 placement plan and the 22 Nov exam small-banner rule:
// NO ads during exams).
// Pure functions only — no DOM, no Firebase, no network.
import { describe, expect, it } from 'vitest';
import {
  ADS_MASTER_ENABLED,
  BOTTOM_BANNER_SMALL_RESERVE_PX,
  EXAM_BANNER_MAX_HEIGHT_PX,
  adsActive,
  getAdRenderState,
  getBannerPlacementForPath,
  getBannerReservePx,
  getBottomNavOffsetPx,
  getPageAdType,
  isInPageSlotAllowed,
  isPreviewHostname,
} from '../adsConfig';
import { AD_PLACEMENTS, type AdPlacement } from '../ads';

const ALL_PLACEMENTS: AdPlacement[] = [
  'bottom-banner',
  'bottom-banner-small',
  'top-banner',
  'sidebar',
  'in-content',
  'in-content-2',
  'in-feed',
  'in-feed-2',
  'mobile',
];

describe('getPageAdType', () => {
  it('classifies the main routes', () => {
    expect(getPageAdType('/')).toBe('home');
    expect(getPageAdType('/class')).toBe('section-hub');
    expect(getPageAdType('/jobs')).toBe('section-hub');
    expect(getPageAdType('/admissions')).toBe('section-hub');
    expect(getPageAdType('/skills')).toBe('section-hub');
    expect(getPageAdType('/class/6')).toBe('class-dashboard');
    expect(getPageAdType('/class/6/books')).toBe('class-dashboard');
    expect(getPageAdType('/class/6/subjects/bangla')).toBe('class-dashboard');
    expect(getPageAdType('/library')).toBe('library');
    expect(getPageAdType('/library/abc')).toBe('book');
    expect(getPageAdType('/books/b/chapters/c')).toBe('chapter');
    expect(getPageAdType('/lessons/l1')).toBe('lesson');
    expect(getPageAdType('/directory')).toBe('directory');
    expect(getPageAdType('/subjects/math')).toBe('subject');
    expect(getPageAdType('/student')).toBe('dashboard');
    expect(getPageAdType('/teacher')).toBe('dashboard');
    expect(getPageAdType('/guardian')).toBe('dashboard');
    expect(getPageAdType('/dashboard')).toBe('dashboard');
    expect(getPageAdType('/profile')).toBe('profile');
    expect(getPageAdType('/profile/guardian-links')).toBe('profile');
    expect(getPageAdType('/ai-teacher')).toBe('ai-teacher');
    expect(getPageAdType('/ai-assistant')).toBe('ai-assistant');
    expect(getPageAdType('/routine')).toBe('routine');
    expect(getPageAdType('/progress')).toBe('progress');
    expect(getPageAdType('/social')).toBe('social');
    expect(getPageAdType('/health')).toBe('health');
    expect(getPageAdType('/health/medicines')).toBe('health');
    expect(getPageAdType('/about')).toBe('info');
    expect(getPageAdType('/founder')).toBe('info');
    expect(getPageAdType('/contact')).toBe('info');
    expect(getPageAdType('/privacy')).toBe('info');
    expect(getPageAdType('/privacy-policy')).toBe('info');
  });

  it('classifies auth and admin routes', () => {
    expect(getPageAdType('/login')).toBe('auth');
    expect(getPageAdType('/register')).toBe('auth');
    expect(getPageAdType('/register/role')).toBe('auth');
    expect(getPageAdType('/teacher/register')).toBe('auth');
    expect(getPageAdType('/admin')).toBe('admin');
    expect(getPageAdType('/admin/ads')).toBe('admin');
    expect(getPageAdType('/admin/users/xyz')).toBe('admin');
    // 1 Dec 2026 (AdSense rejection audit): /ceo is the owner dashboard —
    // an admin area, not 'unknown'. The certificate page is login-gated.
    expect(getPageAdType('/ceo')).toBe('admin');
    expect(getPageAdType('/ceo/dashboard')).toBe('admin');
    expect(getPageAdType('/bn/ceo')).toBe('admin');
    expect(getPageAdType('/certificate')).toBe('auth');
  });

  it('classifies the exam flow (active quiz, exam page, result)', () => {
    expect(getPageAdType('/quiz/abc')).toBe('exam');
    expect(getPageAdType('/exam')).toBe('exam');
    expect(getPageAdType('/quiz/abc/result/xyz')).toBe('exam-result');
  });

  it('classifies timed job mocks as exams and job results as exam-results', () => {
    expect(getPageAdType('/jobs/mock/m1')).toBe('exam');
    expect(getPageAdType('/jobs/result/a1')).toBe('exam-result');
    // Other /jobs/* routes are NOT exams.
    expect(getPageAdType('/jobs/bcs-english')).toBe('unknown');
  });

  it('Phase 6: syllabus mocks, live exams and practice-answering screens are exams (no ads during tests)', () => {
    // Syllabus section mocks (Phase 2/3 exam engine) — bn + en.
    expect(getPageAdType('/jobs/syllabus-mock')).toBe('exam');
    expect(getPageAdType('/jobs/syllabus-mock/bcs')).toBe('exam');
    expect(getPageAdType('/bn/jobs/syllabus-mock/bcs')).toBe('exam');
    expect(getPageAdType('/en/jobs/syllabus-mock/bank')).toBe('exam');
    // Live exams.
    expect(getPageAdType('/jobs/live-exam/bcs')).toBe('exam');
    expect(getPageAdType('/live-exam')).toBe('exam');
    // Practice-answering screens.
    expect(getPageAdType('/jobs/practice/bcs')).toBe('exam');
    expect(getPageAdType('/jobs/wrong-answers/practice/t1')).toBe('exam');
    expect(getPageAdType('/jobs/bcs/practice/english')).toBe('exam');
    expect(getPageAdType('/bn/jobs/bcs/practice/english')).toBe('exam');
    expect(getPageAdType('/learn/practice')).toBe('exam');
    expect(getPageAdType('/learn/practice/class-6/english')).toBe('exam');
    expect(getPageAdType('/mock-exam')).toBe('exam');
    expect(getPageAdType('/free-quiz')).toBe('exam');
    // No banner on any of them.
    expect(getBannerPlacementForPath('/jobs/syllabus-mock/bcs')).toBeNull();
    expect(getBannerPlacementForPath('/bn/learn/practice/class-6/english')).toBeNull();
    expect(getBannerPlacementForPath('/free-quiz')).toBeNull();
    // Listing-only pages under the same prefixes keep the banner.
    expect(getPageAdType('/jobs/wrong-answers')).not.toBe('exam');
    expect(getPageAdType('/jobs/recent-repeated')).not.toBe('exam');
    expect(getBannerPlacementForPath('/jobs/recent-repeated')).toBe('bottom-banner');
  });

  it('classifies article routes (no article routes exist yet — policy is ready)', () => {
    expect(getPageAdType('/blog')).toBe('article');
    expect(getPageAdType('/blog/hello')).toBe('article');
    expect(getPageAdType('/articles/hello')).toBe('article');
  });

  it('classifies tool pages (owner 27 Nov 2026 — every feature carries ads)', () => {
    expect(getPageAdType('/tools')).toBe('tool');
    expect(getPageAdType('/tools/bmi-calculator')).toBe('tool');
    expect(getPageAdType('/tools/lab-test-result-checker')).toBe('tool');
    expect(getPageAdType('/bn/tools/lab-test-result-checker')).toBe('tool');
    expect(getBannerPlacementForPath('/tools/lab-test-result-checker')).toBe('bottom-banner');
  });

  it('ignores query strings and trailing slashes; unknown paths fall back', () => {
    expect(getPageAdType('/library?search=math')).toBe('library');
    expect(getPageAdType('/library/')).toBe('library');
    expect(getPageAdType('/something-unknown')).toBe('unknown');
  });
});

describe('getBannerPlacementForPath — the no-ads-during-exams enforcement point', () => {
  it('returns null (no banner at all) on auth and admin pages', () => {
    for (const path of ['/login', '/register', '/register/role', '/teacher/register', '/admin', '/admin/ads']) {
      expect(getBannerPlacementForPath(path)).toBeNull();
    }
  });

  it('returns null (NO ads) on exam pages — the 22 Nov small-banner rule is superseded (23 Nov 2026)', () => {
    expect(getBannerPlacementForPath('/quiz/abc')).toBeNull();
    expect(getBannerPlacementForPath('/exam')).toBeNull();
    expect(getBannerPlacementForPath('/jobs/mock/m1')).toBeNull();
  });

  it('returns null on AI Teacher and profile pages (23 Nov 2026)', () => {
    expect(getBannerPlacementForPath('/ai-teacher')).toBeNull();
    expect(getBannerPlacementForPath('/profile')).toBeNull();
    expect(getBannerPlacementForPath('/profile/guardian-links')).toBeNull();
  });

  it('returns null on the AI assistant page (directive §4, 23 Nov 2026)', () => {
    expect(getBannerPlacementForPath('/ai-assistant')).toBeNull();
  });

  it('returns null on the owner dashboard, certificate and login-gated book pages (AdSense audit, 1 Dec 2026)', () => {
    expect(getBannerPlacementForPath('/ceo')).toBeNull();
    expect(getBannerPlacementForPath('/bn/ceo/dashboard')).toBeNull();
    expect(getBannerPlacementForPath('/certificate')).toBeNull();
    expect(getBannerPlacementForPath('/library/abc')).toBeNull();
    expect(getBannerPlacementForPath('/books/b/chapters/c')).toBeNull();
    // The public library listing keeps its banner.
    // 13 Dec 2026 (SEO Phase 6): store = checkout/download, no banner.
    expect(getPageAdType('/store')).toBe('store');
    expect(getPageAdType('/bn/store')).toBe('store');
    expect(getBannerPlacementForPath('/store')).toBeNull();
    expect(getBannerPlacementForPath('/bn/store')).toBeNull();
    expect(getBannerPlacementForPath('/library')).toBe('bottom-banner');
  });

  it('returns the full banner on result pages — ads only AFTER the quiz ends', () => {
    expect(getBannerPlacementForPath('/quiz/abc/result/xyz')).toBe('bottom-banner');
    expect(getBannerPlacementForPath('/jobs/result/a1')).toBe('bottom-banner');
  });

  it('returns the full banner everywhere else', () => {
    for (const path of ['/', '/library', '/lessons/l1', '/about', '/directory', '/class/6']) {
      expect(getBannerPlacementForPath(path)).toBe('bottom-banner');
    }
  });
});

describe('getBannerReservePx', () => {
  it('reserves 112px for the full banner (ad + "বিজ্ঞাপন" label row), 56px for the retained exam small banner, 0 for none', () => {
    expect(getBannerReservePx('bottom-banner')).toBe(112);
    expect(getBannerReservePx('bottom-banner-small')).toBe(BOTTOM_BANNER_SMALL_RESERVE_PX);
    expect(BOTTOM_BANNER_SMALL_RESERVE_PX).toBe(56);
    expect(EXAM_BANNER_MAX_HEIGHT_PX).toBe(50);
    expect(getBannerReservePx(null)).toBe(0);
  });
});

describe('isInPageSlotAllowed', () => {
  it('allows only the planned slots per page type', () => {
    expect(isInPageSlotAllowed('home', 'top-banner')).toBe(true);
    expect(isInPageSlotAllowed('home', 'sidebar')).toBe(false);
    expect(isInPageSlotAllowed('class-dashboard', 'sidebar')).toBe(true);
    expect(isInPageSlotAllowed('class-dashboard', 'in-content')).toBe(true);
    expect(isInPageSlotAllowed('class-dashboard', 'mobile')).toBe(true);
    expect(isInPageSlotAllowed('class-dashboard', 'top-banner')).toBe(false);
    expect(isInPageSlotAllowed('library', 'in-feed')).toBe(true);
    expect(isInPageSlotAllowed('library', 'in-feed-2')).toBe(true);
    expect(isInPageSlotAllowed('library', 'in-content')).toBe(false);
    expect(isInPageSlotAllowed('book', 'in-feed')).toBe(true);
    expect(isInPageSlotAllowed('book', 'in-feed-2')).toBe(true);
    expect(isInPageSlotAllowed('book', 'in-content')).toBe(false);
    expect(isInPageSlotAllowed('chapter', 'in-content')).toBe(true);
    expect(isInPageSlotAllowed('chapter', 'in-content-2')).toBe(true);
    expect(isInPageSlotAllowed('chapter', 'in-feed')).toBe(false);
    expect(isInPageSlotAllowed('lesson', 'in-content')).toBe(true);
    expect(isInPageSlotAllowed('lesson', 'in-content-2')).toBe(true);
    expect(isInPageSlotAllowed('lesson', 'top-banner')).toBe(false);
    expect(isInPageSlotAllowed('directory', 'in-content')).toBe(true);
    expect(isInPageSlotAllowed('directory', 'sidebar')).toBe(false);
    expect(isInPageSlotAllowed('article', 'top-banner')).toBe(true);
    expect(isInPageSlotAllowed('article', 'in-content')).toBe(true);
    expect(isInPageSlotAllowed('article', 'in-content-2')).toBe(true);
    expect(isInPageSlotAllowed('article', 'in-feed')).toBe(false);
    // Tool pages: in-content (below the hero) + in-content-2 (between
    // sections) only — never a top banner, sidebar or mobile slot.
    expect(isInPageSlotAllowed('tool', 'in-content')).toBe(true);
    expect(isInPageSlotAllowed('tool', 'in-content-2')).toBe(true);
    expect(isInPageSlotAllowed('tool', 'top-banner')).toBe(false);
    expect(isInPageSlotAllowed('tool', 'sidebar')).toBe(false);
    expect(isInPageSlotAllowed('tool', 'mobile')).toBe(false);
    expect(isInPageSlotAllowed('tool', 'in-feed')).toBe(false);
  });

  it('never allows an in-page slot on exam pages (any placement)', () => {
    for (const p of ALL_PLACEMENTS) {
      expect(isInPageSlotAllowed('exam', p)).toBe(false);
      expect(isInPageSlotAllowed('exam-result', p)).toBe(false);
    }
  });

  it('never allows an in-page slot on AI Teacher, profile, auth, or admin pages', () => {
    for (const type of ['ai-teacher', 'profile', 'auth', 'admin'] as const) {
      for (const p of ALL_PLACEMENTS) {
        expect(isInPageSlotAllowed(type, p)).toBe(false);
      }
    }
  });

  it('never treats a banner as an in-page slot', () => {
    for (const type of ['home', 'library', 'class-dashboard', 'directory'] as const) {
      expect(isInPageSlotAllowed(type, 'bottom-banner')).toBe(false);
      expect(isInPageSlotAllowed(type, 'bottom-banner-small')).toBe(false);
    }
  });
});

describe('master switch', () => {
  it('is ON — ads render automatically once the site is approved and slot IDs are set (owner order 23 Nov 2026)', () => {
    expect(ADS_MASTER_ENABLED).toBe(false);
  });

  it('adsActive() is false for every placement while the master switch is off — the AdSense script loader relies on this gate (it only runs when a slot state is "ad")', () => {
    for (const p of ALL_PLACEMENTS) {
      expect(adsActive(p)).toBe(false);
    }
  });

  it('every placement has a definition (admin page renders all of them)', () => {
    const ids = AD_PLACEMENTS.map((p) => p.id).sort();
    expect(ids).toEqual([...ALL_PLACEMENTS].sort());
  });
});

describe('isPreviewHostname', () => {
  it('detects Firebase preview channels and localhost only', () => {
    expect(isPreviewHostname('localhost')).toBe(true);
    expect(isPreviewHostname('127.0.0.1')).toBe(true);
    expect(isPreviewHostname('eduvelto--ads-placements-abc123.web.app')).toBe(true);
    expect(isPreviewHostname('eduvelto.web.app')).toBe(false);
    expect(isPreviewHostname('eduvelto.com')).toBe(false);
    expect(isPreviewHostname('www.eduvelto.com')).toBe(false);
    expect(isPreviewHostname('')).toBe(false);
  });
});

describe('getAdRenderState', () => {
  it('renders nothing when the master switch is off and this is not a preview host', () => {
    for (const p of ALL_PLACEMENTS) {
      expect(getAdRenderState(p)).toBe('none');
    }
  });

  it('renders the labelled placeholder (never a fake ad) on a preview host', () => {
    (globalThis as unknown as { window: unknown }).window = {
      location: { hostname: 'eduvelto--ads-placements-abc123.web.app' },
    };
    try {
      for (const p of ALL_PLACEMENTS) {
        expect(getAdRenderState(p)).toBe('placeholder');
      }
    } finally {
      delete (globalThis as unknown as { window?: unknown }).window;
    }
  });
});

describe('getBottomNavOffsetPx', () => {
  it('sits the nav above the banner while the banner is rendered', () => {
    expect(
      getBottomNavOffsetPx({
        bannerVisible: true,
        bannerReservePx: 112,
        bannerCollapsed: false,
      }),
    ).toBe(112);
  });

  it('drops the nav to the viewport bottom when the banner collapses (unfilled)', () => {
    expect(
      getBottomNavOffsetPx({
        bannerVisible: true,
        bannerReservePx: 112,
        bannerCollapsed: true,
      }),
    ).toBe(0);
  });

  it('is 0 when no banner is placed at all', () => {
    expect(
      getBottomNavOffsetPx({
        bannerVisible: false,
        bannerReservePx: 112,
        bannerCollapsed: false,
      }),
    ).toBe(0);
    expect(
      getBottomNavOffsetPx({
        bannerVisible: false,
        bannerReservePx: 0,
        bannerCollapsed: false,
      }),
    ).toBe(0);
  });
});
