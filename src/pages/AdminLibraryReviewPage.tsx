// Eduvelto — Admin: Library review queue (staff-only, static snapshot).
//
// /admin/library/review — teacher-review list for the held library
// questions (7 Dec 2026 snapshot). BLOCKED-COLLECTION SKELETON:
// there is no libraryReviewQueue collection and no rules change
// (rules headroom ~198 B; a validated block costs ~262 compiled B),
// so this page reads a generated static snapshot
// (src/lib/libraryReviewQueueData.ts) and stores the reviewer's
// status + note ONLY as a local draft on this device (localStorage).
// It performs NO Firestore read and NO Firestore write.
// There is NO approve button and NO approved state anywhere on
// this page: approval can only be recorded by a teacher through
// the future unblocked collection/rules work. Nothing here changes
// a live lesson. Students never see this page or any queue state.

import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { PageShell } from '../components/PageShell';
import { Card, Chip } from '../components/ui';
import { EmptyAdminBox } from '../components/AdminShared';
import {
  LIBRARY_REVIEW_QUEUE,
  LIBRARY_REVIEW_SNAPSHOT_LABEL,
  type LibraryIssueType,
  type LibraryReviewItem,
} from '../lib/libraryReviewQueueData';

type ReviewStatus = 'pending' | 'in-review' | 'needs-rewrite';

interface LocalDraft {
  status: ReviewStatus;
  note: string;
  updatedAt: string;
}

const DRAFT_KEY = 'eduvelto-library-review-drafts-v1';
const LETTERS = ['ক', 'খ', 'গ', 'ঘ'] as const;

const ISSUE_FILTERS = [
  'all',
  'no-correct-option',
  'no-unique-answer',
  'answer-not-in-options',
  'stem-rewording',
] as const;

function issueLabel(issueType: LibraryIssueType, t: (x: { bn: string; en: string }) => string) {
  switch (issueType) {
    case 'no-correct-option':
      return t({ bn: 'সঠিক উত্তর নেই', en: 'No correct option' });
    case 'no-unique-answer':
      return t({ bn: 'একটিমাত্র উত্তর নেই', en: 'No unique answer' });
    case 'answer-not-in-options':
      return t({ bn: 'সঠিক উত্তর বিকল্পে নেই', en: 'Correct answer not in options' });
    case 'stem-rewording':
      return t({ bn: 'প্রশ্ন পুনর্লিখন প্রয়োজন', en: 'Stem rewording needed' });
  }
}

function statusLabel(status: ReviewStatus, t: (x: { bn: string; en: string }) => string) {
  switch (status) {
    case 'pending':
      return t({ bn: 'অপেক্ষমাণ', en: 'Pending' });
    case 'in-review':
      return t({ bn: 'পর্যালোচনায়', en: 'In review' });
    case 'needs-rewrite':
      return t({ bn: 'পুনর্লিখন প্রয়োজন', en: 'Needs rewrite' });
  }
}

function copyStateLabel(
  state: LibraryReviewItem['copies'][number]['state'],
  t: (x: { bn: string; en: string }) => string,
) {
  switch (state) {
    case 'held-empty':
      return t({ bn: 'আটকে আছে — বিকল্প খালি', en: 'Held — options empty' });
    case 'answered-unverified':
      return t({ bn: 'উত্তর দেওয়া আছে — যাচাই হয়নি', en: 'Answered — unverified' });
    case 'deleted':
      return t({ bn: 'পাঠ মুছে ফেলা হয়েছে', en: 'Lesson deleted' });
  }
}

function loadDrafts(): Record<string, LocalDraft> {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, LocalDraft>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function AdminLibraryReviewPage() {
  const { t } = useLanguage();
  const [issueFilter, setIssueFilter] = useState<(typeof ISSUE_FILTERS)[number]>('all');
  const [bookFilter, setBookFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, LocalDraft>>(() => loadDrafts());
  const [noteText, setNoteText] = useState('');
  const [savedFlash, setSavedFlash] = useState(false);

  const books = useMemo(() => {
    const seen = new Map<string, { bookTitle: string; classLevel: string }>();
    for (const item of LIBRARY_REVIEW_QUEUE) {
      if (!seen.has(item.bookId)) {
        seen.set(item.bookId, { bookTitle: item.bookTitle, classLevel: item.classLevel });
      }
    }
    return [...seen.entries()].sort((a, b) => a[1].bookTitle.localeCompare(b[1].bookTitle, 'bn'));
  }, []);

  const filtered = useMemo(
    () =>
      LIBRARY_REVIEW_QUEUE.filter(
        (item) =>
          (issueFilter === 'all' || item.issueType === issueFilter) &&
          (bookFilter === 'all' || item.bookId === bookFilter),
      ),
    [issueFilter, bookFilter],
  );

  const selected = selectedId
    ? LIBRARY_REVIEW_QUEUE.find((item) => item.id === selectedId) ?? null
    : null;

  const selectedDraft = selected ? drafts[selected.id] : undefined;
  const selectedStatus: ReviewStatus = selectedDraft?.status ?? 'pending';

  useEffect(() => {
    setNoteText(selectedDraft?.note ?? '');
    setSavedFlash(false);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function persistDrafts(next: Record<string, LocalDraft>) {
    setDrafts(next);
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // Local draft storage unavailable on this device — the note is
      // simply not kept. Never fall back to any server write.
    }
  }

  function setStatus(item: LibraryReviewItem, status: ReviewStatus) {
    if (status === 'needs-rewrite' && !(noteText.trim() || selectedDraft?.note?.trim())) {
      return; // needs-rewrite requires a note explaining what is wrong.
    }
    persistDrafts({
      ...drafts,
      [item.id]: {
        status,
        note: noteText.trim() || selectedDraft?.note || '',
        updatedAt: new Date().toISOString(),
      },
    });
  }

  function saveNote(item: LibraryReviewItem) {
    persistDrafts({
      ...drafts,
      [item.id]: {
        status: selectedStatus,
        note: noteText,
        updatedAt: new Date().toISOString(),
      },
    });
    setSavedFlash(true);
  }

  return (
    <PageShell
      titleBn="লাইব্রেরি পর্যালোচনার সারি"
      titleEn="Library review queue"
      wide
    >
      <p className="ev-admin-note">
        {t({
          bn: 'এই সারিটি ৭ ডিসেম্বর ২০২৬-এর স্থির তথ্য থেকে তৈরি — সরাসরি লাইভ তথ্য নয়। প্রতিটি প্রশ্নের অবস্থা এখানেই দেখা যাবে। এই পাতায় কোনো অনুমোদন বোতাম নেই; শিক্ষকের সিদ্ধান্ত ছাড়া কোনো প্রশ্নের অবস্থা বদলায় না, আর এখানে লেখা মন্তব্য শুধু এই ডিভাইসে খসড়া হিসেবে থাকে — সার্ভারে বা লাইভ পাঠে কিছু সংরক্ষিত হয় না।',
          en: 'This queue is built from a fixed snapshot dated 7 December 2026 — not live data. Each question’s status is visible here. There is no approve button on this page; no question’s state changes without a teacher’s decision, and any note written here stays only as a draft on this device — nothing is saved to the server or to a live lesson.',
        })}
      </p>
      <p style={{ fontSize: 13, color: 'var(--muted)' }}>
        {t({ bn: 'তথ্যের তারিখ', en: 'Data date' })}: {LIBRARY_REVIEW_SNAPSHOT_LABEL}
      </p>

      {/* Filters: by issue type (pills) + by book (dropdown). No counts in any label. */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
        {ISSUE_FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setIssueFilter(f)}
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: issueFilter === f ? 'var(--teal-soft)' : 'transparent',
              cursor: 'pointer',
              fontWeight: issueFilter === f ? 700 : 500,
            }}
          >
            {f === 'all'
              ? t({ bn: 'সব ধরন', en: 'All types' })
              : issueLabel(f, t)}
          </button>
        ))}
        <select
          value={bookFilter}
          onChange={(e) => setBookFilter(e.target.value)}
          aria-label={t({ bn: 'বই অনুযায়ী', en: 'By book' })}
          style={{
            padding: '6px 12px',
            borderRadius: 999,
            border: '1px solid var(--line)',
            background: 'transparent',
            cursor: 'pointer',
            maxWidth: '100%',
          }}
        >
          <option value="all">{t({ bn: 'সব বই', en: 'All books' })}</option>
          {books.map(([bookId, info]) => (
            <option key={bookId} value={bookId}>
              {info.bookTitle} ({info.classLevel})
            </option>
          ))}
        </select>
      </div>

      {/* Detail view for the selected item. */}
      {selected ? (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 16 }}>
              {selected.bookTitle} — {selected.label}
            </strong>
            <Chip tone={selectedStatus === 'pending' ? 'outline' : 'blue'}>
              {t({ bn: 'অবস্থা', en: 'Status' })}: {statusLabel(selectedStatus, t)}
            </Chip>
          </div>
          <div style={{ fontSize: 13, marginTop: 4, color: 'var(--muted)' }}>
            {selected.classLevel}
            {' · '}
            {selected.chapterTitle}
            {' · '}
            {selected.lessonId}
          </div>

          <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700 }}>{t({ bn: 'প্রশ্ন', en: 'Question' })}</div>
              <div>{selected.stem}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>{t({ bn: 'বিকল্প', en: 'Options' })}</div>
              {selected.options.map((opt, i) => (
                <div key={LETTERS[i]} style={{ padding: '2px 0' }}>
                  ({LETTERS[i]}) {opt}
                  {selected.markedLetter === LETTERS[i] ? (
                    <span style={{ color: 'var(--muted)' }}>
                      {' — '}
                      {t({ bn: 'যাচাই হয়নি এমন চিহ্ন', en: 'Unverified mark' })}
                    </span>
                  ) : null}
                </div>
              ))}
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                {t({
                  bn: 'চিহ্নিত উত্তরটি যাচাই হয়নি — এটি সঠিক উত্তর নয়।',
                  en: 'The marked option is unverified — it is not the correct answer.',
                })}
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>{t({ bn: 'সংরক্ষিত ব্যাখ্যা', en: 'Stored explanation' })}</div>
              <div>{selected.storedExplanation}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>{t({ bn: 'টপিক', en: 'Topic' })}</div>
              <div>
                {selected.topic || t({ bn: 'টপিক দেওয়া নেই — শিক্ষককে দিতে হবে', en: 'No topic given — the teacher must supply it' })}
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>{t({ bn: 'সমস্যার ধরন', en: 'Issue type' })}</div>
              <div>{issueLabel(selected.issueType, t)}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>
                {t({ bn: 'পূর্ব নিরীক্ষার মতামত (শিক্ষকের সিদ্ধান্ত নয়)', en: 'Earlier audit view (not a teacher decision)' })}
              </div>
              <div>{selected.verdict === 'WRONG' ? t({ bn: 'ভুল', en: 'Wrong' }) : t({ bn: 'অনিশ্চিত', en: 'Uncertain' })}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>{t({ bn: 'কেন আটকে আছে', en: 'Why it is held' })}</div>
              <div>{selected.reason}</div>
            </div>
            {selected.sourceHint ? (
              <div>
                <div style={{ fontWeight: 700 }}>{t({ bn: 'উৎসের ইঙ্গিত', en: 'Source hint' })}</div>
                <div>{selected.sourceHint}</div>
              </div>
            ) : null}
            <div>
              <div style={{ fontWeight: 700 }}>{t({ bn: 'সব কপি', en: 'All copies' })}</div>
              {selected.copies.map((copy) => (
                <div key={copy.lessonId} style={{ padding: '2px 0', fontSize: 14 }}>
                  {copy.lessonId} — {copyStateLabel(copy.state, t)}
                  {copy.answeredText ? ` (${t({ bn: 'দেওয়া উত্তর', en: 'Stored answer' })}: ${copy.answeredText})` : ''}
                </div>
              ))}
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                {t({
                  bn: 'শিক্ষকের সিদ্ধান্ত সব কপিতে প্রযোজ্য হবে — শুধু আটকে থাকা কপিতে নয়।',
                  en: 'The teacher’s decision will apply to every copy — not only the held one.',
                })}
              </div>
            </div>
          </div>

          {/* Local-draft teacher note + status. No approve action exists. */}
          <div style={{ marginTop: 16, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
            <label htmlFor="library-review-note" style={{ fontWeight: 700 }}>
              {t({ bn: 'শিক্ষকের মন্তব্য (খসড়া)', en: 'Teacher note (draft)' })}
            </label>
            <textarea
              id="library-review-note"
              value={noteText}
              onChange={(e) => {
                setNoteText(e.target.value);
                setSavedFlash(false);
              }}
              rows={4}
              style={{
                display: 'block',
                width: '100%',
                marginTop: 6,
                padding: 10,
                borderRadius: 8,
                border: '1px solid var(--line)',
                fontFamily: 'inherit',
              }}
              placeholder={t({ bn: 'এখানে মন্তব্য লিখুন…', en: 'Write a note here…' })}
            />
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 6 }}>
              {t({
                bn: 'এই মন্তব্য শুধু এই ডিভাইসে খসড়া হিসেবে থাকবে — সার্ভারে সংরক্ষিত হয় না, অন্য কেউ দেখতে পাবে না, আর লাইভ পাঠ বদলাবে না।',
                en: 'This note stays only as a draft on this device — it is not saved to the server, nobody else can see it, and it does not change any live lesson.',
              })}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              <button
                type="button"
                onClick={() => saveNote(selected)}
                style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid var(--line)', background: 'var(--teal-soft)', cursor: 'pointer', fontWeight: 700 }}
              >
                {t({ bn: 'খসড়া সংরক্ষণ করুন', en: 'Save draft' })}
              </button>
              <button
                type="button"
                onClick={() => setStatus(selected, 'in-review')}
                disabled={selectedStatus === 'in-review'}
                style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid var(--line)', background: 'transparent', cursor: 'pointer' }}
              >
                {t({ bn: 'পর্যালোচনায় নিন', en: 'Mark in review' })}
              </button>
              <button
                type="button"
                onClick={() => setStatus(selected, 'needs-rewrite')}
                disabled={selectedStatus === 'needs-rewrite' || !(noteText.trim() || selectedDraft?.note?.trim())}
                title={t({ bn: 'পুনর্লিখন চাইতে হলে মন্তব্য লিখতে হবে', en: 'A note is required to request a rewrite' })}
                style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid var(--line)', background: 'transparent', cursor: 'pointer' }}
              >
                {t({ bn: 'পুনর্লিখন প্রয়োজন', en: 'Needs rewrite' })}
              </button>
              <button
                type="button"
                onClick={() => setStatus(selected, 'pending')}
                disabled={selectedStatus === 'pending'}
                style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid var(--line)', background: 'transparent', cursor: 'pointer' }}
              >
                {t({ bn: 'অপেক্ষমাণে ফেরত', en: 'Back to pending' })}
              </button>
            </div>
            {savedFlash ? (
              <div style={{ marginTop: 8, fontSize: 13 }}>
                {t({ bn: 'খসড়া এই ডিভাইসে সংরক্ষিত হয়েছে।', en: 'Draft saved on this device.' })}
              </div>
            ) : null}
          </div>

          <p style={{ marginTop: 16 }}>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              style={{ padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', color: 'inherit', textDecoration: 'underline' }}
            >
              {t({ bn: '← তালিকায় ফেরত', en: '← Back to list' })}
            </button>
          </p>
        </Card>
      ) : null}

      {/* List. No counts anywhere in the rendered strings. */}
      {filtered.length === 0 ? (
        <EmptyAdminBox
          bn="এই ছাঁকনিতে কোনো প্রশ্ন নেই — অন্য ধরন বা বই বেছে দেখুন।"
          en="No questions match this filter — try another type or book."
          nextBn="প্রশ্নের তথ্য ৭ ডিসেম্বর ২০২৬-এর স্থির তালিকা থেকে আসে; নতুন করে যাচাই করতে লাইভ তথ্য আবার দেখতে হবে।"
          nextEn="Question data comes from the fixed 7 December 2026 list; a fresh check needs the live data to be looked at again."
        />
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {filtered.map((item) => {
            const draft = drafts[item.id];
            const status: ReviewStatus = draft?.status ?? 'pending';
            return (
              <Card key={item.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 15 }}>
                    {item.bookTitle} — {item.label}
                  </strong>
                  <Chip tone={status === 'pending' ? 'outline' : 'blue'}>
                    {statusLabel(status, t)}
                  </Chip>
                </div>
                <div style={{ fontSize: 13, marginTop: 4, color: 'var(--muted)' }}>
                  {item.classLevel}
                  {' · '}
                  {issueLabel(item.issueType, t)}
                  {' · '}
                  {item.topic || t({ bn: 'টপিক দেওয়া নেই', en: 'No topic' })}
                </div>
                <div style={{ fontSize: 14, marginTop: 6 }}>{item.stem}</div>
                <p style={{ marginTop: 8, marginBottom: 0 }}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    style={{ padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', color: 'inherit', textDecoration: 'underline' }}
                  >
                    {t({ bn: 'বিস্তারিত দেখুন', en: 'View detail' })}
                  </button>
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
