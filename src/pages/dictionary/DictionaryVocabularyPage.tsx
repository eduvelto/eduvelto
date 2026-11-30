// Eduvelto — My Vocabulary tab (Master Spec).
//
// Save words, custom lists, mark Learned, flashcards (spaced
// repetition), a meaning quiz and spelling practice.
//
// SYNC RULE: signed-in users can sync to Firestore (a "Sync now"
// button — never silent background writes); guests use the local
// store on this device only, clearly labelled. If sync is not yet
// enabled (rules pending), the page keeps the local store and says so
// honestly — nothing is lost.

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { useAuth } from '../../lib/auth';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import type { DictionaryWord } from '../../lib/dictionary';
import {
  addVocabToList,
  buildMeaningQuiz,
  dueVocabCards,
  loadLocalVocabStore,
  removeVocabWord,
  reviewVocabCard,
  saveLocalVocabStore,
  saveVocabWord,
  toggleVocabLearned,
  todayIso,
  type VocabQuizQuestion,
  type VocabStore,
} from '../../lib/dictionaryVocab';
import {
  loadVocabFromFirestore,
  syncVocabToFirestore,
} from '../../lib/dictionaryVocabSync';
import { speakGeneratedAudio } from '../../components/dictionary/EntryCard';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import {
  dictButtonGoldStyle,
  dictButtonGhostStyle,
  dictButtonPrimaryStyle,
  dictCardStyle,
  dictInputStyle,
} from '../../components/dictionary/dictionaryStyles';

export default function DictionaryVocabularyPage() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const [store, setStore] = useState<VocabStore>(() => loadLocalVocabStore());
  const [syncNote, setSyncNote] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [listName, setListName] = useState('');
  const [quiz, setQuiz] = useState<VocabQuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizStarted, setQuizStarted] = useState(false);
  const [spellWord, setSpellWord] = useState<DictionaryWord | null>(null);
  const [spellInput, setSpellInput] = useState('');
  const [spellVerdict, setSpellVerdict] = useState('');
  const [flashIndex, setFlashIndex] = useState(0);
  const [flashRevealed, setFlashRevealed] = useState(false);

  const due = useMemo(() => dueVocabCards(store), [store]);
  const savedCount = Object.keys(store.cards).length;
  const learnedCount = Object.values(store.cards).filter((c) => c.learned).length;
  const flashCard = due[flashIndex % Math.max(1, due.length)] ?? null;

  useEffect(() => {
    saveLocalVocabStore(store);
  }, [store]);

  function persist(next: VocabStore): void {
    setStore(next);
    saveLocalVocabStore(next);
  }

  async function syncNow(): Promise<void> {
    if (!user) return;
    setSyncBusy(true);
    setSyncNote('');
    try {
      const remote = await loadVocabFromFirestore(user.uid);
      const merged: VocabStore = {
        version: 1,
        cards: { ...remote.cards, ...store.cards },
        lists: [...new Set([...remote.lists, ...store.lists])],
      };
      await syncVocabToFirestore(user.uid, merged);
      persist(merged);
      setSyncNote(
        t({ bn: 'সিঙ্ক হয়েছে — আপনার শব্দ এখন সব ডিভাইসে থাকবে।', en: 'Synced — your words are now on all your devices.' }),
      );
    } catch {
      setSyncNote(
        t({
          bn: 'সিঙ্ক চালু হয়নি (সার্ভারের নিয়ম এখনো বসানো হয়নি) — আপনার শব্দ এই ডিভাইসে নিরাপদে আছে।',
          en: 'Sync is not enabled yet (server rules are still pending) — your words are safe on this device.',
        }),
      );
    } finally {
      setSyncBusy(false);
    }
  }

  async function startQuiz(): Promise<void> {
    const mod = await import('../../lib/dictionary');
    const saved = Object.keys(store.cards);
    const pool =
      saved.length >= 4
        ? (mod.DICTIONARY_WORDS.filter((e) => saved.includes(e.w)) as DictionaryWord[])
        : (mod.DICTIONARY_WORDS.slice(0, 10) as DictionaryWord[]);
    setQuiz(buildMeaningQuiz(pool, 5));
    setQuizAnswers({});
    setQuizStarted(true);
  }

  async function startSpelling(): Promise<void> {
    const mod = await import('../../lib/dictionary');
    const saved = Object.keys(store.cards);
    const pool =
      saved.length > 0
        ? mod.DICTIONARY_WORDS.filter((e) => saved.includes(e.w))
        : mod.DICTIONARY_WORDS.slice(0, 20);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSpellWord(pick ?? null);
    setSpellInput('');
    setSpellVerdict('');
    if (pick) speakGeneratedAudio(pick.w, { rate: 0.85 });
  }

  function gradeFlash(grade: number): void {
    if (!flashCard) return;
    const today = todayIso();
    const updated = reviewVocabCard(flashCard, grade, today);
    persist({
      ...store,
      cards: { ...store.cards, [flashCard.word]: updated },
    });
    setFlashRevealed(false);
    setFlashIndex((i) => i + 1);
  }

  return (
    <PageShell titleBn="আমার শব্দভাণ্ডার" titleEn="My Vocabulary" wide>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'আমার শব্দভাণ্ডার' : 'My Vocabulary' },
        ]}
      />
      <DictionaryTabs active="vocabulary" />

      <section style={dictCardStyle}>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
          {user
            ? t({
                bn: `সাইন ইন করা আছে — “সিঙ্ক করুন” চাপলে শব্দ সব ডিভাইসে যাবে। সংরক্ষিত: ${savedCount}টি, শেখা: ${learnedCount}টি, আজ পড়ার বাকি: ${due.length}টি।`,
                en: `Signed in — press “Sync now” to keep words on all devices. Saved: ${savedCount}, learned: ${learnedCount}, due today: ${due.length}.`,
              })
            : t({
                bn: `অতিথি হিসেবে ব্যবহার করছেন — শব্দ শুধু এই ডিভাইসে থাকবে। সাইন ইন করলে সব ডিভাইসে সিঙ্ক করা যাবে। সংরক্ষিত: ${savedCount}টি, শেখা: ${learnedCount}টি, আজ পড়ার বাকি: ${due.length}টি।`,
                en: `Using as a guest — words stay on this device only. Sign in to sync across devices. Saved: ${savedCount}, learned: ${learnedCount}, due today: ${due.length}.`,
              })}
        </p>
        {user ? (
          <button type="button" style={dictButtonPrimaryStyle} onClick={syncNow} disabled={syncBusy}>
            {syncBusy
              ? t({ bn: 'সিঙ্ক হচ্ছে…', en: 'Syncing…' })
              : t({ bn: 'এখনই সিঙ্ক করুন', en: 'Sync now' })}
          </button>
        ) : (
          <p style={{ fontSize: 14, margin: '8px 0 0' }}>
            <Link to={langUrl('/login', lang)}>{t({ bn: 'সাইন ইন করুন →', en: 'Sign in →' })}</Link>
          </p>
        )}
        {syncNote ? <p style={{ fontSize: 14, margin: '10px 0 0' }}>{syncNote}</p> : null}
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'শব্দ যোগ করুন', en: 'Add a word' })}</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            style={{ ...dictInputStyle, flex: '1 1 200px' }}
            type="search"
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder={t({ bn: 'যেমন: book', en: 'e.g. book' })}
            aria-label={t({ bn: 'শব্দ', en: 'Word' })}
          />
          <button
            type="button"
            style={dictButtonPrimaryStyle}
            onClick={() => {
              if (newWord.trim() === '') return;
              persist(saveVocabWord(store, newWord));
              setNewWord('');
            }}
          >
            {t({ bn: 'সংরক্ষণ করুন', en: 'Save word' })}
          </button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '8px 0 0' }}>
          {t({
            bn: 'শব্দের পাতা থেকেও “শব্দভাণ্ডারে রাখুন” বোতামে সংরক্ষণ করা যায়।',
            en: 'You can also save from a word page with the “Save to vocabulary” button.',
          })}
        </p>
      </section>

      {flashCard ? (
        <section style={dictCardStyle}>
          <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>
            {t({ bn: 'ফ্ল্যাশকার্ড — আজকের পড়া', en: 'Flashcards — due today' })}
          </h2>
          <p style={{ fontSize: 24, fontWeight: 700, margin: '0 0 8px' }}>{flashCard.word}</p>
          {flashRevealed ? (
            <p style={{ fontSize: 16, lineHeight: 1.7 }}>
              <Link to={langUrl(dictionaryWordPath(flashCard.word), lang)}>
                {t({ bn: 'ভুক্তি দেখুন →', en: 'Open the entry →' })}
              </Link>
            </p>
          ) : (
            <button type="button" style={dictButtonGoldStyle} onClick={() => setFlashRevealed(true)}>
              {t({ bn: 'অর্থ দেখুন', en: 'Reveal meaning' })}
            </button>
          )}
          {flashRevealed ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              <button type="button" style={dictButtonGhostStyle} onClick={() => gradeFlash(0)}>
                {t({ bn: 'মনে নেই', en: 'Forgot' })}
              </button>
              <button type="button" style={dictButtonGhostStyle} onClick={() => gradeFlash(3)}>
                {t({ bn: 'কষ্টে মনে পড়েছে', en: 'Hard recall' })}
              </button>
              <button type="button" style={dictButtonGhostStyle} onClick={() => gradeFlash(5)}>
                {t({ bn: 'সহজে মনে পড়েছে', en: 'Easy recall' })}
              </button>
            </div>
          ) : null}
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '10px 0 0' }}>
            {t({
              bn: 'মনে না পড়লে কার্ডটি আগামীকাল আবার আসবে; সহজে মনে পড়লে পরের ব্যবধান বাড়বে।',
              en: 'If you forget, the card returns tomorrow; if it was easy, the next gap grows.',
            })}
          </p>
        </section>
      ) : (
        <section style={dictCardStyle}>
          <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>{t({ bn: 'ফ্ল্যাশকার্ড', en: 'Flashcards' })}</h2>
          <p style={{ fontSize: 15, margin: 0 }}>
            {t({ bn: 'আজ পড়ার মতো কোনো কার্ড নেই — শব্দ সংরক্ষণ করলে এখানে আসবে।', en: 'No cards due today — saved words will appear here.' })}
          </p>
        </section>
      )}

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'শব্দের কুইজ — বাংলা অর্থ', en: 'Word quiz — Bangla meaning' })}</h2>
        {!quizStarted ? (
          <button type="button" style={dictButtonPrimaryStyle} onClick={startQuiz}>
            {t({ bn: 'কুইজ শুরু করুন (৫টি প্রশ্ন)', en: 'Start quiz (5 questions)' })}
          </button>
        ) : (
          <div>
            {quiz.map((q) => (
              <div key={q.word} style={{ marginBottom: 14 }}>
                <p style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>
                  {t({ bn: '“', en: '“' })}
                  {q.word}
                  {t({ bn: '”-এর বাংলা অর্থ কী?', en: '” — what is the Bangla meaning?' })}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {q.options.map((opt) => {
                    const picked = quizAnswers[q.word] === opt;
                    const correct = opt === q.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers((a) => ({ ...a, [q.word]: opt }))}
                        style={{
                          ...dictButtonGhostStyle,
                          background: picked ? (correct ? '#E6F4EA' : '#FDECEA') : 'var(--card)',
                          borderColor: picked ? (correct ? '#0B5D3B' : '#C62828') : 'var(--line)',
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizAnswers[q.word] ? (
                  <p style={{ fontSize: 14, margin: '6px 0 0' }}>
                    {quizAnswers[q.word] === q.answer
                      ? t({ bn: '✓ সঠিক!', en: '✓ Correct!' })
                      : t({ bn: `✗ সঠিক উত্তর: ${q.answer}`, en: `✗ Correct answer: ${q.answer}` })}
                  </p>
                ) : null}
              </div>
            ))}
            <p style={{ fontSize: 15, fontWeight: 700 }}>
              {t({
                bn: `ফলাফল: ${quiz.filter((q) => quizAnswers[q.word] === q.answer).length} / ${quiz.length} সঠিক`,
                en: `Score: ${quiz.filter((q) => quizAnswers[q.word] === q.answer).length} / ${quiz.length} correct`,
              })}
            </p>
          </div>
        )}
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'বানান অনুশীলন', en: 'Spelling practice' })}</h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 10px' }}>
          {t({
            bn: 'শব্দটি শুনে বানান লিখুন। অডিও ব্রাউজারের তৈরি করা কণ্ঠ — মানুষের উচ্চারণ নয়।',
            en: 'Hear the word and type its spelling. Audio is a generated browser voice — not human pronunciation.',
          })}
        </p>
        <button type="button" style={dictButtonPrimaryStyle} onClick={startSpelling}>
          {t({ bn: 'নতুন শব্দ শুনুন', en: 'Hear a new word' })}
        </button>
        {spellWord ? (
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              style={dictButtonGhostStyle}
              onClick={() => speakGeneratedAudio(spellWord.w, { rate: 0.8 })}
            >
              {t({ bn: '🔊 আবার শুনুন', en: '🔊 Hear again' })}
            </button>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <input
                style={{ ...dictInputStyle, flex: '1 1 200px' }}
                value={spellInput}
                onChange={(e) => setSpellInput(e.target.value)}
                placeholder={t({ bn: 'বানান লিখুন', en: 'Type the spelling' })}
                aria-label={t({ bn: 'বানান', en: 'Spelling' })}
              />
              <button
                type="button"
                style={dictButtonPrimaryStyle}
                onClick={() =>
                  setSpellVerdict(
                    spellInput.trim().toLowerCase() === spellWord.w.toLowerCase()
                      ? t({ bn: '✓ সঠিক বানান!', en: '✓ Correct spelling!' })
                      : t({ bn: `✗ সঠিক বানান: ${spellWord.w}`, en: `✗ Correct spelling: ${spellWord.w}` }),
                  )
                }
              >
                {t({ bn: 'যাচাই করুন', en: 'Check' })}
              </button>
            </div>
            {spellVerdict ? <p style={{ fontSize: 15, margin: '10px 0 0' }}>{spellVerdict}</p> : null}
          </div>
        ) : null}
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>
          {t({ bn: 'সংরক্ষিত শব্দ', en: 'Saved words' })} ({savedCount})
        </h2>
        {savedCount === 0 ? (
          <p style={{ fontSize: 15, margin: 0 }}>
            {t({ bn: 'এখনো কোনো শব্দ সংরক্ষণ করা হয়নি।', en: 'No words saved yet.' })}
          </p>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              <input
                style={{ ...dictInputStyle, flex: '1 1 160px' }}
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                placeholder={t({ bn: 'তালিকার নাম (যেমন: পরীক্ষা)', en: 'List name (e.g. exam)' })}
                aria-label={t({ bn: 'তালিকার নাম', en: 'List name' })}
              />
            </div>
            {Object.values(store.cards).map((card) => (
              <div
                key={card.word}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  alignItems: 'center',
                  padding: '10px 0',
                  borderTop: '1px solid var(--line)',
                }}
              >
                <Link to={langUrl(dictionaryWordPath(card.word), lang)} style={{ fontWeight: 700, fontSize: 15 }}>
                  {card.word}
                </Link>
                {card.learned ? <span style={{ fontSize: 13, color: '#0B5D3B' }}>{t({ bn: '✓ শেখা', en: '✓ Learned' })}</span> : null}
                {card.lists.map((l) => (
                  <span key={l} style={{ fontSize: 12, background: '#E6F2EC', borderRadius: 999, padding: '2px 8px' }}>{l}</span>
                ))}
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {t({ bn: 'পরের পড়া: ', en: 'Next review: ' })}
                  {card.nextReview}
                </span>
                <button
                  type="button"
                  style={dictButtonGhostStyle}
                  onClick={() => persist(toggleVocabLearned(store, card.word))}
                >
                  {card.learned
                    ? t({ bn: 'শেখা হয়নি চিহ্ন দিন', en: 'Mark unlearned' })
                    : t({ bn: 'শেখা চিহ্ন দিন', en: 'Mark learned' })}
                </button>
                <button
                  type="button"
                  style={dictButtonGhostStyle}
                  disabled={listName.trim() === ''}
                  onClick={() => persist(addVocabToList(store, card.word, listName))}
                >
                  {t({ bn: 'তালিকায় যোগ করুন', en: 'Add to list' })}
                </button>
                <button
                  type="button"
                  style={dictButtonGhostStyle}
                  onClick={() => persist(removeVocabWord(store, card.word))}
                >
                  {t({ bn: 'মুছুন', en: 'Remove' })}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
