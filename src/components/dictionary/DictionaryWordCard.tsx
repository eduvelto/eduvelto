// Eduvelto — tabbed dictionary word card (Dictionary redesign, 30 Nov 2026).
//
// One WorldDictionaryEntry with the mockup's five tabs:
// Dictionary | Examples | Synonyms | Antonyms | Related Words.
//
// HONESTY: only fields the entry actually carries are shown.
// - The seed holds ONE meaning + ONE English example per word, so the
//   Dictionary/Examples tabs show exactly that — never a second,
//   invented meaning. Bangla example translations exist ONLY for the
//   100 verified words (Step 3, 1 Dec 2026, bn-examples-batch-01.json)
//   and are AI-authored — each carries the "অনুবাদ — মানুষের যাচাই চলছে"
//   label; every other word shows no translation, never an invented one.
// - CEFR: Step 2 (1 Dec 2026) added a verified level for 929 of the
//   1,000 words (Oxford 5000 + CEFR-J 1.5 + Octanove C1/C2, two lists
//   agreeing, Oxford precedence on conflict). The other 71 words
//   show NO level — never a guessed one. No syllables, UK/US audio
//   variants, collocation or etymology data — those sections are
//   OMITTED, not faked (owner brief §7). Word family: Step 4
//   (1 Dec 2026) added verified derivational forms for 26 of the
//   100 verified words (Open English WordNet + Wiktionary, two
//   sources agreeing); every other word shows the honest
//   not-recorded note, never an invented form.
// - Synonyms: verified batches 01-02 plus AI-generated batches 03+,
//   the AI ones labelled human-verification-pending. Collocations
//   (14 Dec 2026 pilot): AI-generated only, same pending label,
//   shown in the Related tab only when a record exists.
// - Audio is the browser's generated text-to-speech, labelled as such.
// - Save / Favorite / Learned write to the existing My Vocabulary
//   store (dictionaryVocab.ts) — no schema change: Favorite and
//   Difficult are custom lists ('favourites', 'difficult'), Learned
//   is the existing boolean. Saving from a word page makes the
//   Vocabulary page's "save from a word page" copy true.

import { Fragment, useState } from 'react';
import { Link } from '../LangLink';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryPosLabel } from '../../lib/dictionaryPaths';
import { dictionaryWordBySlug, dictionaryWordPath } from '../../lib/dictionary';
import type { WorldDictionaryEntry } from '../../lib/dictionaryWorld';
import { synonymRecordFor } from '../../lib/dictionarySynonyms';
import { cefrRecordFor } from '../../lib/dictionaryCefr';
import { bnExampleRecordFor } from '../../lib/dictionaryBnExamples';
import { enrichmentRecordFor } from '../../lib/dictionaryEnrichment';
import { wordFamilyRecordFor } from '../../lib/dictionaryWordFamily';
import { collocationRecordFor } from '../../lib/dictionaryCollocations';
import {
  addVocabToList,
  loadLocalVocabStore,
  removeVocabFromList,
  removeVocabWord,
  saveLocalVocabStore,
  saveVocabWord,
  toggleVocabLearned,
} from '../../lib/dictionaryVocab';
import { CefrBadge } from './VerificationBadge';
import { speakGeneratedAudio } from './EntryCard';

export type WordTabId = 'dictionary' | 'examples' | 'synonyms' | 'antonyms' | 'related';

export interface RelatedWord {
  w: string;
  bn: string;
}

const TABS: { id: WordTabId; bn: string; en: string; icon: string }[] = [
  { id: 'dictionary', bn: 'অভিধান', en: 'Dictionary', icon: '📖' },
  { id: 'examples', bn: 'উদাহরণ', en: 'Examples', icon: '💬' },
  { id: 'synonyms', bn: 'সমার্থক শব্দ', en: 'Synonyms', icon: '🔄' },
  { id: 'antonyms', bn: 'বিপরীত শব্দ', en: 'Antonyms', icon: '🔀' },
  { id: 'related', bn: 'সম্পর্কিত শব্দ', en: 'Related Words', icon: '🔗' },
];

const FAVOURITES_LIST = 'favourites';

function cardState(word: string) {
  const store = loadLocalVocabStore();
  const card = store.cards[word.toLowerCase()];
  return {
    saved: Boolean(card),
    favourite: Boolean(card?.lists.includes(FAVOURITES_LIST)),
    learned: Boolean(card?.learned),
  };
}

export function DictionaryWordCard({
  entry,
  related,
  showWordPageLink = true,
}: {
  entry: WorldDictionaryEntry;
  related: RelatedWord[];
  showWordPageLink?: boolean;
}) {
  const { lang, t } = useLanguage();
  const [tab, setTab] = useState<WordTabId>('dictionary');
  const [largeText, setLargeText] = useState(false);
  const [state, setState] = useState(() => cardState(entry.headword));
  const [listenNote, setListenNote] = useState('');

  const baseFont = largeText ? 19 : 16;
  const record = synonymRecordFor(entry.headword);
  const cefrRecord = cefrRecordFor(entry.headword);
  const bnExample = bnExampleRecordFor(entry.headword);
  // Stage A enrichment (20 Dec 2026): second example + Bangla
  // translation + usage note, only where a record exists (30 words).
  const enrichment = enrichmentRecordFor(entry.headword);
  // Step 4 (1 Dec 2026): verified word-family forms, ONLY for the
  // 26 verified words that have them — two sources agreeing.
  const familyRecord = wordFamilyRecordFor(entry.headword);
  // Missing==4 pilot (14 Dec 2026): AI-generated collocations,
  // labelled human-verification-pending, never counted as verified.
  const collocationRecord = collocationRecordFor(entry.headword);
  const examples = [
    ...entry.meanings.flatMap((m) => m.examples ?? []),
    ...(enrichment ? [enrichment.ex2] : []),
  ];

  function refresh(): void {
    setState(cardState(entry.headword));
  }

  function listen(rate: number): void {
    const ok = speakGeneratedAudio(entry.headword, { rate });
    setListenNote(
      ok
        ? t({
            bn: 'ব্রাউজারের কণ্ঠে উচ্চারণ চলছে।',
            en: 'Playing browser-voice pronunciation.',
          })
        : t({
            bn: 'এই ডিভাইসে শোনার সুবিধা নেই।',
            en: 'Listening is not available on this device.',
          }),
    );
  }

  function toggleSave(): void {
    const store = loadLocalVocabStore();
    const next = state.saved
      ? removeVocabWord(store, entry.headword)
      : saveVocabWord(store, entry.headword);
    saveLocalVocabStore(next);
    refresh();
  }

  function toggleFavourite(): void {
    let store = loadLocalVocabStore();
    if (!store.cards[entry.headword.toLowerCase()]) {
      store = saveVocabWord(store, entry.headword);
    }
    const next = state.favourite
      ? removeVocabFromList(store, entry.headword, FAVOURITES_LIST)
      : addVocabToList(store, entry.headword, FAVOURITES_LIST);
    saveLocalVocabStore(next);
    refresh();
  }

  function toggleLearned(): void {
    let store = loadLocalVocabStore();
    if (!store.cards[entry.headword.toLowerCase()]) {
      store = saveVocabWord(store, entry.headword);
    }
    saveLocalVocabStore(toggleVocabLearned(store, entry.headword));
    refresh();
  }

  return (
    <article className="ev-dict-card" aria-label={entry.headword}>
      <p className="ev-dict-word-head">
        <strong>{entry.headword}</strong>
        {cefrRecord ? <CefrBadge level={cefrRecord.level} /> : null}
      </p>
      <p className="ev-dict-word-meta">
        {entry.partOfSpeech ? `${dictionaryPosLabel(entry.partOfSpeech, lang)} · ` : ''}
        {entry.ipa ? <span>{entry.ipa}</span> : null}
      </p>

      <div className="ev-dict-word-actions">
        <button type="button" className="ev-dict-btn ev-dict-btn-primary" onClick={() => listen(1)}>
          {t({ bn: '🔊 শুনুন', en: '🔊 Listen' })}
        </button>
        <button type="button" className="ev-dict-btn" onClick={() => listen(0.6)}>
          {t({ bn: 'ধীরে শুনুন', en: 'Listen slowly' })}
        </button>
        <button
          type="button"
          className="ev-dict-btn"
          onClick={() => setLargeText((v) => !v)}
          aria-pressed={largeText}
        >
          {t({ bn: 'বড় অক্ষর', en: 'Large text' })}
        </button>
        <button type="button" className="ev-dict-btn" onClick={toggleSave} aria-pressed={state.saved}>
          {state.saved
            ? t({ bn: '✓ সংরক্ষিত — সরান', en: '✓ Saved — remove' })
            : t({ bn: '+ শব্দভাণ্ডারে রাখুন', en: '+ Save to vocabulary' })}
        </button>
        <button
          type="button"
          className="ev-dict-btn"
          onClick={toggleFavourite}
          aria-pressed={state.favourite}
        >
          {state.favourite
            ? t({ bn: '★ প্রিয় — সরান', en: '★ Favourite — remove' })
            : t({ bn: '☆ প্রিয় করুন', en: '☆ Mark favourite' })}
        </button>
        <button type="button" className="ev-dict-btn" onClick={toggleLearned} aria-pressed={state.learned}>
          {state.learned
            ? t({ bn: '✓ শেখা — চিহ্ন সরান', en: '✓ Learned — unmark' })
            : t({ bn: 'শেখা চিহ্ন দিন', en: 'Mark learned' })}
        </button>
      </div>
      {listenNote ? <p className="ev-dict-note">{listenNote}</p> : null}
      <p className="ev-dict-note">
        {t({
          bn: 'ব্রাউজারের কণ্ঠে উচ্চারণ শুনতে পারবেন।',
          en: 'Browser-voice pronunciation is available.',
        })}
      </p>

      <div className="ev-dict-wtabs" role="tablist" aria-label={entry.headword}>
        {TABS.map((tb) => (
          <button
            key={tb.id}
            type="button"
            role="tab"
            aria-selected={tab === tb.id}
            className="ev-dict-wtab"
            onClick={() => setTab(tb.id)}
          >
            <span className="ev-dict-wtab-icon" aria-hidden="true">{tb.icon}</span>
            {lang === 'bn' ? tb.bn : tb.en}
          </button>
        ))}
      </div>

      {/* All five panels stay in the DOM (inactive ones hidden) so
          synonyms, antonyms, word family and related-word links are
          in the prerendered HTML for crawlers — previously they only
          existed after a tab click (SEO Phase 3, 13 Dec 2026). */}
      <div role="tabpanel" hidden={tab !== 'dictionary'}>
          {entry.meanings.map((meaning) => (
            <section key={meaning.n}>
              <p className="ev-dict-meaning" style={{ fontSize: baseFont }}>
                <strong>{meaning.n}. </strong>
                {meaning.def}
              </p>
              {meaning.bn ? (
                <p className="ev-dict-meaning" style={{ fontSize: baseFont }}>
                  <strong>{lang === 'bn' ? 'বাংলা অর্থ: ' : 'Bangla meaning: '}</strong>
                  {meaning.bn}
                </p>
              ) : null}
              {meaning.examples?.map((ex, i) => (
                <Fragment key={i}>
                  <p className="ev-dict-example" style={{ fontSize: baseFont }}>
                    <em>{ex}</em>
                  </p>
                  {bnExample && bnExample.ex === ex ? (
                    <p className="ev-dict-example-bn" style={{ fontSize: baseFont }}>
                      {bnExample.bn}{' '}
                      <span className="ev-dict-ai-label">
                        {t({
                          bn: 'অনুবাদ',
                          en: 'Translation',
                        })}
                      </span>
                    </p>
                  ) : null}
                </Fragment>
              ))}
            </section>
          ))}
          {enrichment ? (
            <>
              <p className="ev-dict-example" style={{ fontSize: baseFont }}>
                <em>{enrichment.ex2}</em>
              </p>
              <p className="ev-dict-example-bn" style={{ fontSize: baseFont }}>
                {enrichment.ex2Bn}{' '}
                <span className="ev-dict-ai-label">
                  {t({ bn: 'অনুবাদ', en: 'Translation' })}
                </span>
              </p>
              <p className="ev-dict-note" style={{ fontSize: baseFont }}>
                <strong>{lang === 'bn' ? 'ব্যবহার: ' : 'Usage: '}</strong>
                {enrichment.usageBn}
              </p>
            </>
          ) : null}
          {cefrRecord?.status === 'oxford-precedence' ? (
            <p className="ev-dict-note">
              {t({
                bn: 'এই শব্দের CEFR স্তর নিয়ে তালিকাগুলো একমত নয় — Oxford 5000-এর স্তর ব্যবহার করা হয়েছে।',
                en: 'The wordlists disagree on this word’s CEFR level — the Oxford 5000 level is used.',
              })}
            </p>
          ) : null}
          {!entry.meanings.length ? (
            <p className="ev-dict-note">
              {t({ bn: 'এই শব্দের অর্থ এখনো রেকর্ড হয়নি।', en: 'No meaning recorded for this word yet.' })}
            </p>
          ) : null}
      </div>

      <div role="tabpanel" hidden={tab !== 'examples'}>
          {examples.length > 0 ? (
            <>
              <p className="ev-dict-note">
                {bnExample
                  ? t({
                      bn: `এই শব্দের ${examples.length}টি উদাহরণ আছে। নিচে তার বাংলা অনুবাদ দেওয়া আছে।`,
                      en: `This word has ${examples.length} example${examples.length === 1 ? '' : 's'}. Its Bangla translation below is being human-verified.`,
                    })
                  : t({
                      bn: `এই শব্দের ${examples.length}টি উদাহরণ আছে। উদাহরণের বাংলা অনুবাদ এখনো রেকর্ড হয়নি।`,
                      en: `This word has ${examples.length} example${examples.length === 1 ? '' : 's'}. Bangla translations of examples are not recorded yet.`,
                    })}
              </p>
              {examples.map((ex, i) => (
                <Fragment key={i}>
                  <p className="ev-dict-example" style={{ fontSize: baseFont }}>
                    <em>{ex}</em>
                  </p>
                  {bnExample && bnExample.ex === ex ? (
                    <p className="ev-dict-example-bn" style={{ fontSize: baseFont }}>
                      {bnExample.bn}{' '}
                      <span className="ev-dict-ai-label">
                        {t({
                          bn: 'অনুবাদ',
                          en: 'Translation',
                        })}
                      </span>
                    </p>
                  ) : null}
                  {enrichment && enrichment.ex2 === ex ? (
                    <p className="ev-dict-example-bn" style={{ fontSize: baseFont }}>
                      {enrichment.ex2Bn}{' '}
                      <span className="ev-dict-ai-label">
                        {t({
                          bn: 'অনুবাদ',
                          en: 'Translation',
                        })}
                      </span>
                    </p>
                  ) : null}
                </Fragment>
              ))}
            </>
          ) : (
            <p className="ev-dict-note">
              {t({ bn: 'এই শব্দের কোনো উদাহরণ এখনো রেকর্ড হয়নি।', en: 'No examples recorded for this word yet.' })}
            </p>
          )}
      </div>

      <div role="tabpanel" hidden={tab !== 'synonyms'}>
          {record?.synonyms && record.synonyms.length > 0 ? (
            <div className="ev-dict-related">
              {record.synonyms.map((w) =>
                dictionaryWordBySlug(w) ? (
                  <Link key={w} to={langUrl(dictionaryWordPath(w), lang)}>
                    {w}
                  </Link>
                ) : (
                  <span key={w}>{w}</span>
                ),
              )}
            </div>
          ) : record?.related && record.related.length > 0 ? (
            <p className="ev-dict-note">
              {t({
                bn: 'এই শব্দের সরাসরি সমার্থক শব্দ নেই — নিচে সম্পর্কিত শব্দ দেওয়া হলো।',
                en: 'This word has no direct synonym — related words are shown below.',
              })}
            </p>
          ) : (
            <p className="ev-dict-note">
              {t({
                bn: 'এই শব্দের সমার্থক শব্দ এখনো রেকর্ড হয়নি — যাচাই হলে এখানে যোগ হবে।',
                en: 'No synonyms recorded for this word yet — they will appear here once verified.',
              })}
            </p>
          )}
          {record?.related && record.related.length > 0 ? (
            <>
              <p className="ev-dict-note" style={{ marginBottom: 8 }}>
                <strong>
                  {t({ bn: 'সম্পর্কিত শব্দ: ', en: 'Related words: ' })}
                </strong>
              </p>
              <div className="ev-dict-related">
                {record.related.map((w) =>
                  dictionaryWordBySlug(w) ? (
                    <Link key={w} to={langUrl(dictionaryWordPath(w), lang)}>
                      {w}
                    </Link>
                  ) : (
                    <span key={w}>{w}</span>
                  ),
                )}
              </div>
            </>
          ) : null}
          {record?.status === 'ai-generated' ? (
            <p className="ev-dict-note">
              {t({
                bn: 'সমার্থক শব্দ',
                en: 'Synonyms',
              })}
            </p>
          ) : null}
          <p className="ev-dict-note">
            <Link to={langUrl('/dictionary/synonyms', lang)}>
              {t({ bn: 'সমার্থক ও বিপরীত শব্দের পাতা →', en: 'Open the Synonyms & Antonyms page →' })}
            </Link>
          </p>
      </div>

      <div role="tabpanel" hidden={tab !== 'antonyms'}>
          {record?.antonyms && record.antonyms.length > 0 ? (
            <div className="ev-dict-related">
              {record.antonyms.map((w) =>
                dictionaryWordBySlug(w) ? (
                  <Link key={w} to={langUrl(dictionaryWordPath(w), lang)}>
                    {w}
                  </Link>
                ) : (
                  <span key={w}>{w}</span>
                ),
              )}
            </div>
          ) : (
            <p className="ev-dict-note">
              {t({
                bn: 'এই শব্দের বিপরীত শব্দ এখনো রেকর্ড হয়নি — যাচাই হলে এখানে যোগ হবে।',
                en: 'No antonyms recorded for this word yet — they will appear here once verified.',
              })}
            </p>
          )}
      </div>

      <div role="tabpanel" hidden={tab !== 'related'}>
          {familyRecord?.forms && familyRecord.forms.length > 0 ? (
            <div>
              <p className="ev-dict-note" style={{ marginBottom: 8 }}>
                <strong>{t({ bn: 'শব্দ-পরিবার: ', en: 'Word family: ' })}</strong>
                {t({
                  bn: 'এই রূপগুলো দুটি স্বতন্ত্র উৎস (Open English WordNet + Wiktionary) দিয়ে যাচাই করা।',
                  en: 'These forms are verified against two independent sources (Open English WordNet + Wiktionary).',
                })}
              </p>
              <div className="ev-dict-related">
                {familyRecord.forms.map((w) =>
                  dictionaryWordBySlug(w) ? (
                    <Link key={w} to={langUrl(dictionaryWordPath(w), lang)}>
                      {w}
                    </Link>
                  ) : (
                    <span key={w}>{w}</span>
                  ),
                )}
              </div>
            </div>
          ) : (
            <p className="ev-dict-note">
              {t({
                bn: 'এই শব্দের শব্দ-পরিবার এখনো রেকর্ড হয়নি — যাচাই হলে এখানে যোগ হবে।',
                en: 'No word family recorded for this word yet — it will appear here once verified.',
              })}
            </p>
          )}
          {collocationRecord?.collocations && collocationRecord.collocations.length > 0 ? (
            <div>
              <p className="ev-dict-note" style={{ marginBottom: 8 }}>
                <strong>{t({ bn: 'শব্দ-জোট (collocation): ', en: 'Collocations: ' })}</strong>
                {t({
                  bn: 'শব্দ-জোট',
                  en: 'Collocations',
                })}
              </p>
              <div className="ev-dict-related">
                {collocationRecord.collocations.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </div>
          ) : null}
          {related.length > 0 ? (
            <div className="ev-dict-related">
              {related.map((r) => (
                <Link key={r.w} to={langUrl(dictionaryWordPath(r.w), lang)}>
                  <strong>{r.w}</strong>
                  {r.bn ? ` — ${r.bn}` : ''}
                </Link>
              ))}
            </div>
          ) : (
            <p className="ev-dict-note">
              {t({ bn: 'সম্পর্কিত শব্দ এখনো নেই।', en: 'No related words yet.' })}
            </p>
          )}
          <p className="ev-dict-note">
            {t({
              bn: 'সম্পর্কিত শব্দ মানে একই অক্ষরের ও আগের-পরের শব্দ।',
              en: 'Related words are same-letter and neighbouring words.',
            })}
          </p>
      </div>

      {showWordPageLink ? (
        <p style={{ fontSize: 14, marginTop: 14 }}>
          <Link to={langUrl(`/dictionary/${entry.slug}`, lang)}>
            {t({ bn: 'শব্দের নিজের পাতা →', en: 'Open the word page →' })}
          </Link>
        </p>
      ) : null}
    </article>
  );
}
