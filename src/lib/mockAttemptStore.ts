// Eduvelto — general mock attempt persistence (Phase 3.6 batch D–G).
//
// The general mock runner (MockExamPage / mockExam.ts) writes NO
// Firestore docs — there is no session/attempt collection for it and
// creating one needs rules + owner approval. The safe interim is a
// device-local summary in localStorage: score fields only, NEVER the
// answer key, never per-question selections. It lets the hub show
// "your recent attempts on this device" after a reload without any
// server write, and it is labelled device-local in the UI so it is
// never mistaken for a synced record.

export interface StoredMockAttempt {
  bundleId: string;
  titleBn: string;
  titleEn: string;
  submittedAtMillis: number;
  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  percentage: number;
  timeSpentSeconds: number;
}

export const MOCK_ATTEMPT_STORAGE_KEY = 'eduvelto-general-mock-attempts-v1';
export const MOCK_ATTEMPT_LIMIT = 20;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function isStoredAttempt(value: unknown): value is StoredMockAttempt {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.bundleId === 'string' && v.bundleId.length > 0 &&
    typeof v.titleBn === 'string' &&
    typeof v.titleEn === 'string' &&
    Number.isFinite(v.submittedAtMillis) &&
    Number.isFinite(v.score) &&
    Number.isFinite(v.totalMarks) &&
    Number.isFinite(v.correctCount) &&
    Number.isFinite(v.wrongCount) &&
    Number.isFinite(v.unansweredCount) &&
    Number.isFinite(v.percentage) &&
    Number.isFinite(v.timeSpentSeconds)
  );
}

/** Newest first. Corrupt/absent storage reads as no attempts. */
export function loadMockAttempts(storage: StorageLike | null = defaultStorage()): StoredMockAttempt[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(MOCK_ATTEMPT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredAttempt).slice(0, MOCK_ATTEMPT_LIMIT);
  } catch {
    return [];
  }
}

/** Prepend one attempt, cap the list, return the stored list. */
export function saveMockAttempt(
  attempt: StoredMockAttempt,
  storage: StorageLike | null = defaultStorage(),
): StoredMockAttempt[] {
  const next = [attempt, ...loadMockAttempts(storage)].slice(0, MOCK_ATTEMPT_LIMIT);
  if (storage) {
    try {
      storage.setItem(MOCK_ATTEMPT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Quota/private mode — the result view still works in memory.
    }
  }
  return next;
}
