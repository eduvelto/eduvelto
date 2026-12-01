// Eduvelto — Dictionary Admin skeleton (Master Spec).
//
// Route (see dictionary-world/INTEGRATION-NOTE.md): /:lang/admin/dictionary
// — owner / admin / moderator only. Everything else sees an honest
// "admin only" state, never the queue.
//
// What this skeleton does:
// - Review the Missing Word Submission queue (pending / approved /
//   rejected) and decide each item, with an admin note. Approving
//   marks the REQUEST approved — it does NOT create a dictionary
//   entry by itself (a deliberate human step: the entry is added
//   through the editor below).
// - Add / edit headwords into `dictionaryCustomEntries` (draft or
//   verified-with-source). Edits never touch the shipped seed file.
// - Verification tracking: live counts (seed 1,000, verified batch,
//   synonyms batch) + the rule that only batch-listed entries are
//   "verified".
// - Sources & licensing: the source registry used by entries.
// - Revision history: the append-only `dictionaryRevisions` log.
//
// Firestore rules for the four collections must be added by the
// integrator (see the integration note). Until then every list/save
// fails with a permission error and the page says so honestly.

import { useEffect, useState } from 'react';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import {
  DICTIONARY_SEED_COUNT,
  VERIFIED_BATCH_01_COUNT,
  VERIFIED_BATCH_02_COUNT,
  VERIFIED_BATCH_03_COUNT,
  VERIFIED_BATCH_04_COUNT,
  VERIFIED_BATCH_05_COUNT,
  VERIFIED_BATCH_06_COUNT,
  VERIFIED_COUNT,
} from '../lib/dictionaryWorld';
import { VERIFIED_SYNONYM_COUNT } from '../lib/dictionarySynonyms';
import {
  listCustomDictionaryEntries,
  listDictionaryRevisions,
  listDictionarySubmissions,
  markSubmissionUnderReview,
  reviewDictionarySubmission,
  saveCustomDictionaryEntry,
  type DictionaryCustomEntry,
  type DictionaryRevision,
  type DictionarySubmission,
  type SubmissionStatus,
} from '../lib/dictionarySubmissions';
import {
  dictButtonGhostStyle,
  dictButtonPrimaryStyle,
  dictCardStyle,
  dictInputStyle,
} from '../components/dictionary/dictionaryStyles';

const ADMIN_ROLES = ['owner', 'admin', 'moderator'];

export default function AdminDictionaryPage() {
  const { lang, t } = useLanguage();
  const { user, profile } = useAuth();
  const [filter, setFilter] = useState<SubmissionStatus | 'all'>('pending');
  const [submissions, setSubmissions] = useState<DictionarySubmission[]>([]);
  const [revisions, setRevisions] = useState<DictionaryRevision[]>([]);
  const [customEntries, setCustomEntries] = useState<DictionaryCustomEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState('');
  const [form, setForm] = useState({ word: '', pos: 'n', def: '', bn: '', ex: '', ipa: '', source: '' });
  const [formNote, setFormNote] = useState('');

  const isAdmin = Boolean(user && profile && ADMIN_ROLES.includes(profile.role ?? ''));

  async function refresh(): Promise<void> {
    setLoading(true);
    setError('');
    try {
      const [subs, revs, customs] = await Promise.all([
        listDictionarySubmissions(filter),
        listDictionaryRevisions(25),
        listCustomDictionaryEntries(25),
      ]);
      setSubmissions(subs);
      setRevisions(revs);
      setCustomEntries(customs);
    } catch {
      setError(
        t({
          bn: 'অ্যাডমিন তথ্য লোড করা যায়নি — Firestore-এর নিয়ম এখনো বসানো হয়নি (ইন্টিগ্রেশন নোট দেখুন)।',
          en: 'Admin data could not be loaded — Firestore rules are not in place yet (see the integration note).',
        }),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, filter]);

  async function decide(sub: DictionarySubmission, status: 'approved' | 'rejected'): Promise<void> {
    if (!user) return;
    setBusyId(sub.id);
    try {
      await reviewDictionarySubmission(sub.id, status, user.uid, note[sub.id] ?? '');
      await refresh();
    } catch {
      setError(
        t({ bn: 'সিদ্ধান্ত সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।', en: 'Decision could not be saved — please try again.' }),
      );
    } finally {
      setBusyId('');
    }
  }

  async function markReviewing(sub: DictionarySubmission): Promise<void> {
    if (!user) return;
    setBusyId(sub.id);
    try {
      await markSubmissionUnderReview(sub.id, user.uid);
      await refresh();
    } catch {
      setError(
        t({ bn: 'পর্যালোচনাধীন করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not mark as under review — please try again.' }),
      );
    } finally {
      setBusyId('');
    }
  }

  function statusLabel(status: SubmissionStatus): string {
    return status === 'pending'
      ? t({ bn: 'অপেক্ষমাণ', en: 'Pending' })
      : status === 'under-review'
        ? t({ bn: 'পর্যালোচনাধীন', en: 'Under Review' })
        : status === 'approved'
          ? t({ bn: 'অনুমোদিত', en: 'Approved' })
          : t({ bn: 'বাতিল', en: 'Rejected' });
  }

  async function saveEntry(): Promise<void> {
    if (!user) return;
    setFormNote('');
    const slug = form.word.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    if (!slug || !form.def.trim() || !form.bn.trim()) {
      setFormNote(t({ bn: 'শব্দ, সংজ্ঞা ও বাংলা অর্থ — তিনটিই লাগবে।', en: 'Word, definition and Bangla meaning are all required.' }));
      return;
    }
    try {
      await saveCustomDictionaryEntry(
        {
          slug,
          word: form.word.trim().toLowerCase(),
          pos: form.pos,
          def: form.def.trim(),
          bn: form.bn.trim(),
          ex: form.ex.trim() || undefined,
          ipa: form.ipa.trim() || undefined,
          status: 'draft',
          source: form.source.trim() || undefined,
          updatedBy: user.uid,
        },
        user.uid,
      );
      setFormNote(
        t({
          bn: 'খসড়া হিসেবে সংরক্ষিত হয়েছে — যাচাই ও উৎস ছাড়া এটি “যাচাইকৃত” নয়, এবং সাধারণ পাতায় এখনো দেখানো হয় না।',
          en: 'Saved as a draft — without verification and a source it is not “verified”, and it is not shown on public pages yet.',
        }),
      );
      await refresh();
    } catch {
      setFormNote(
        t({ bn: 'সংরক্ষণ করা যায়নি — Firestore-এর নিয়ম এখনো বসানো হয়নি।', en: 'Could not save — Firestore rules are not in place yet.' }),
      );
    }
  }

  if (!user || !isAdmin) {
    return (
      <PageShell titleBn="অভিধান অ্যাডমিন" titleEn="Dictionary Admin">
        <Breadcrumb items={[{ label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' }]} />
        <p style={{ fontSize: 15, lineHeight: 1.7 }}>
          {t({
            bn: 'এই পাতাটি শুধু অভিধান অ্যাডমিনদের জন্য (owner / admin / moderator)। সাইন ইন করা অ্যাডমিন না হলে সারি দেখানো হয় না।',
            en: 'This page is for dictionary admins only (owner / admin / moderator). The queue is not shown to anyone else.',
          })}
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell titleBn="অভিধান অ্যাডমিন" titleEn="Dictionary Admin" wide>
      <Breadcrumb items={[{ label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' }]} />
      {loading ? <p style={{ fontSize: 15 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p> : null}
      {error ? <p style={{ fontSize: 14, color: '#8B1A1A' }}>{error}</p> : null}

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>{t({ bn: 'যাচাইয়ের হিসাব', en: 'Verification tracking' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          {t({
            bn: `সিড শব্দ: ${DICTIONARY_SEED_COUNT}টি। যাচাইকৃত (ব্যাচ ০১: ${VERIFIED_BATCH_01_COUNT}টি; ব্যাচ ০২: ${VERIFIED_BATCH_02_COUNT}টি; ব্যাচ ০৩: ${VERIFIED_BATCH_03_COUNT}টি; ব্যাচ ০৪: ${VERIFIED_BATCH_04_COUNT}টি; ব্যাচ ০৫: ${VERIFIED_BATCH_05_COUNT}টি; ব্যাচ ০৬: ${VERIFIED_BATCH_06_COUNT}টি; মোট: ${VERIFIED_COUNT}টি)। যাচাই করা সমার্থক/বিপরীত শব্দের রেকর্ড: ${VERIFIED_SYNONYM_COUNT}টি। শুধু যাচাই ব্যাচে থাকা ভুক্তিই “যাচাইকৃত” — বাকি সব “মানুষের যাচাই চলছে”।`,
            en: `Seed words: ${DICTIONARY_SEED_COUNT}. Verified (batch 01: ${VERIFIED_BATCH_01_COUNT}; batch 02: ${VERIFIED_BATCH_02_COUNT}; batch 03: ${VERIFIED_BATCH_03_COUNT}; batch 04: ${VERIFIED_BATCH_04_COUNT}; batch 05: ${VERIFIED_BATCH_05_COUNT}; batch 06: ${VERIFIED_BATCH_06_COUNT}; total: ${VERIFIED_COUNT}). Verified synonym/antonym records: ${VERIFIED_SYNONYM_COUNT}. Only entries in a verification batch are “verified” — everything else is “human verification in progress”.`,
          })}
        </p>
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>{t({ bn: 'উৎস ও লাইসেন্স', en: 'Sources & licensing' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          {t({
            bn: 'Eduvelto নিজস্ব (original) — সিড ভুক্তির ডিফল্ট উৎস। যাচাইয়ের রেফারেন্স: Wiktionary / Cambridge / Oxford এন্ট্রি (reference-check — কপি নয়, শুধু তুলনা)। Cambridge / Oxford / Merriam-Webster / Collins-এর কপিরাইট করা ডেটাবেস, সংজ্ঞা বা অডিও কখনো কপি করা হয় না। প্রতিটি ভুক্তিতে উৎস ও যাচাইয়ের অবস্থা লেখা থাকে।',
            en: 'Eduvelto original — the default source for seed entries. Verification references: Wiktionary / Cambridge / Oxford entries (reference-check — comparison only, never copied). Copyrighted Cambridge / Oxford / Merriam-Webster / Collins databases, definitions or audio are never copied. Every entry carries its source and verification status.',
          })}
        </p>
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'নতুন শব্দের সারি', en: 'Missing-word queue' })}</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {(['pending', 'under-review', 'approved', 'rejected', 'all'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              aria-pressed={filter === s}
              style={{
                ...dictButtonGhostStyle,
                background: filter === s ? '#0a3d2c' : 'var(--card)',
                color: filter === s ? '#ffffff' : 'var(--heading)',
              }}
            >
              {s === 'pending'
                ? t({ bn: 'অপেক্ষমাণ', en: 'Pending' })
                : s === 'under-review'
                  ? t({ bn: 'পর্যালোচনাধীন', en: 'Under Review' })
                  : s === 'approved'
                    ? t({ bn: 'অনুমোদিত', en: 'Approved' })
                    : s === 'rejected'
                      ? t({ bn: 'বাতিল', en: 'Rejected' })
                      : t({ bn: 'সব', en: 'All' })}
            </button>
          ))}
        </div>
        {submissions.length === 0 && !loading ? (
          <p style={{ fontSize: 15, margin: 0 }}>
            {t({ bn: 'এই অবস্থায় কোনো জমা নেই।', en: 'No submissions in this state.' })}
          </p>
        ) : null}
        {submissions.map((sub) => (
          <article key={sub.id} style={{ borderTop: '1px solid var(--line)', padding: '12px 0' }}>
            <p style={{ fontSize: 16, margin: '0 0 4px' }}>
              <strong>{sub.word}</strong>
              {' · '}
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{statusLabel(sub.status)}</span>
            </p>
            {sub.suggestedMeaning ? <p style={{ fontSize: 15, margin: '4px 0' }}>{sub.suggestedMeaning}</p> : null}
            {sub.example ? <p style={{ fontSize: 15, margin: '4px 0' }}><em>{sub.example}</em></p> : null}
            {sub.status === 'pending' || sub.status === 'under-review' ? (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                <input
                  style={{ ...dictInputStyle, flex: '1 1 200px', minHeight: 40 }}
                  value={note[sub.id] ?? ''}
                  onChange={(e) => setNote((n) => ({ ...n, [sub.id]: e.target.value }))}
                  placeholder={t({ bn: 'অ্যাডমিন নোট (ঐচ্ছিক)', en: 'Admin note (optional)' })}
                  aria-label={t({ bn: 'অ্যাডমিন নোট', en: 'Admin note' })}
                />
                {sub.status === 'pending' ? (
                  <button type="button" style={dictButtonGhostStyle} disabled={busyId === sub.id} onClick={() => markReviewing(sub)}>
                    {t({ bn: 'পর্যালোচনাধীন করুন', en: 'Mark under review' })}
                  </button>
                ) : null}
                <button type="button" style={dictButtonPrimaryStyle} disabled={busyId === sub.id} onClick={() => decide(sub, 'approved')}>
                  {t({ bn: 'অনুমোদন করুন', en: 'Approve' })}
                </button>
                <button type="button" style={dictButtonGhostStyle} disabled={busyId === sub.id} onClick={() => decide(sub, 'rejected')}>
                  {t({ bn: 'বাতিল করুন', en: 'Reject' })}
                </button>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>
                {sub.reviewNote ? `${t({ bn: 'নোট: ', en: 'Note: ' })}${sub.reviewNote}` : ''}
              </p>
            )}
          </article>
        ))}
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0 0' }}>
          {t({
            bn: 'মনে রাখবেন: অনুমোদন শুধু অনুরোধটি অনুমোদন করে — ভুক্তি তৈরি হয় নিচের এডিটর দিয়ে, আলাদা মানুষের ধাপে।',
            en: 'Remember: approval only approves the request — the entry itself is created with the editor below, as a separate human step.',
          })}
        </p>
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'শব্দ যোগ / সম্পাদনা (খসড়া)', en: 'Add / edit a headword (draft)' })}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input style={dictInputStyle} value={form.word} onChange={(e) => setForm({ ...form, word: e.target.value })} placeholder={t({ bn: 'শব্দ *', en: 'Word *' })} aria-label={t({ bn: 'শব্দ', en: 'Word' })} />
          <input style={dictInputStyle} value={form.pos} onChange={(e) => setForm({ ...form, pos: e.target.value })} placeholder="pos (n / v / adj…)" aria-label="Part of speech" />
          <input style={dictInputStyle} value={form.def} onChange={(e) => setForm({ ...form, def: e.target.value })} placeholder={t({ bn: 'সংজ্ঞা (ইংরেজি) *', en: 'Definition (English) *' })} aria-label={t({ bn: 'সংজ্ঞা', en: 'Definition' })} />
          <input style={dictInputStyle} value={form.bn} onChange={(e) => setForm({ ...form, bn: e.target.value })} placeholder={t({ bn: 'বাংলা অর্থ *', en: 'Bangla meaning *' })} aria-label={t({ bn: 'বাংলা অর্থ', en: 'Bangla meaning' })} />
          <input style={dictInputStyle} value={form.ex} onChange={(e) => setForm({ ...form, ex: e.target.value })} placeholder={t({ bn: 'উদাহরণ বাক্য (ঐচ্ছিক)', en: 'Example sentence (optional)' })} aria-label={t({ bn: 'উদাহরণ', en: 'Example' })} />
          <input style={dictInputStyle} value={form.ipa} onChange={(e) => setForm({ ...form, ipa: e.target.value })} placeholder="IPA (optional)" aria-label="IPA" />
          <input style={dictInputStyle} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder={t({ bn: 'উৎস (যেমন: Wiktionary)', en: 'Source (e.g. Wiktionary)' })} aria-label={t({ bn: 'উৎস', en: 'Source' })} />
          <div>
            <button type="button" style={dictButtonPrimaryStyle} onClick={saveEntry}>
              {t({ bn: 'খসড়া হিসেবে সংরক্ষণ করুন', en: 'Save as draft' })}
            </button>
          </div>
          {formNote ? <p style={{ fontSize: 14, margin: 0 }}>{formNote}</p> : null}
        </div>
        {customEntries.length > 0 ? (
          <div style={{ marginTop: 14 }}>
            <h3 style={{ fontSize: 16, margin: '0 0 8px' }}>{t({ bn: 'কাস্টম ভুক্তি', en: 'Custom entries' })}</h3>
            {customEntries.map((c) => (
              <p key={c.slug} style={{ fontSize: 14, margin: '4px 0' }}>
                <strong>{c.word}</strong>
                {` · ${c.pos} · ${c.status}`}
                {c.source ? ` · ${c.source}` : ''}
              </p>
            ))}
          </div>
        ) : null}
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'সংশোধনের ইতিহাস', en: 'Revision history' })}</h2>
        {revisions.length === 0 && !loading ? (
          <p style={{ fontSize: 15, margin: 0 }}>{t({ bn: 'এখনো কোনো সংশোধন লেখা হয়নি।', en: 'No revisions logged yet.' })}</p>
        ) : null}
        {revisions.map((r) => (
          <p key={r.id} style={{ fontSize: 14, margin: '6px 0' }}>
            <strong>{r.kind}</strong>
            {r.word ? ` — ${r.word}` : ''}
            {r.status ? ` (${r.status})` : ''}
            {r.note ? ` — ${r.note}` : ''}
          </p>
        ))}
      </section>
    </PageShell>
  );
}
