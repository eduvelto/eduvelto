// Eduvelto — Missing Word Submission page (Master Spec).
//
// A word that is not in the dictionary can be submitted here. A
// submission is a QUEUE item: an admin reviews it, verifies it and
// approves it BEFORE it can become an official entry. Nothing
// submitted here ever appears as a dictionary entry on its own.
//
// If the Firestore queue is not yet enabled (rules pending), the form
// reports the failure honestly and keeps the word on screen so the
// visitor can try again later — it never claims the submission went
// through when it did not.

import { useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../lib/auth';
import { submitMissingWord } from '../../lib/dictionarySubmissions';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import {
  dictButtonPrimaryStyle,
  dictCardStyle,
  dictInputStyle,
} from '../../components/dictionary/dictionaryStyles';

export default function DictionarySubmitPage() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(): Promise<void> {
    setBusy(true);
    setError('');
    try {
      await submitMissingWord(
        { word, suggestedMeaning: meaning, example, submitterName: name },
        user?.uid ?? 'anonymous',
      );
      setDone(true);
    } catch (e) {
      setError(
        e instanceof Error && /1–60|letters/.test(e.message)
          ? e.message
          : t({
              bn: 'জমা দেওয়া যায়নি — জমা দেওয়ার ব্যবস্থাটি এখনো চালু হয়নি (সার্ভারের নিয়ম বাকি)। আপনার লেখা মুছে যায়নি; পরে আবার চেষ্টা করুন।',
              en: 'Could not submit — the submission queue is not enabled yet (server rules pending). Your text is still here; please try again later.',
            }),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell titleBn="নতুন শব্দ জমা দিন" titleEn="Submit a Missing Word">
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'শব্দ জমা দিন' : 'Submit a word' },
        ]}
      />
      <DictionaryTabs active="dictionary" />
      <section style={dictCardStyle}>
        {done ? (
          <>
            <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
              {t({ bn: 'ধন্যবাদ — শব্দটি জমা পড়েছে', en: 'Thank you — your word was submitted' })}
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
              {t({
                bn: '“{word}” এখন যাচাইয়ের সারিতে আছে। একজন অ্যাডমিন অর্থ ও উৎস যাচাই করে অনুমোদন করলেই এটি অভিধানে যোগ হবে — তার আগে এটি কোথাও ভুক্তি হিসেবে দেখানো হবে না।',
                en: '“{word}” is now in the review queue. It will join the dictionary only after an admin verifies its meaning and source and approves it — until then it will not appear as an entry anywhere.',
              }).replace('{word}', word)}
            </p>
          </>
        ) : (
          <>
            <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 14px' }}>
              {t({
                bn: 'যে শব্দটি অভিধানে পাননি, সেটি এখানে জমা দিন। আপনার দেওয়া অর্থ শুধু পরামর্শ — চূড়ান্ত অর্থ যাচাইয়ের পর ঠিক করা হবে।',
                en: 'Submit a word you could not find in the dictionary. Your suggested meaning is only a suggestion — the final meaning is set after verification.',
              })}
            </p>
            <label htmlFor="submit-word" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
              {t({ bn: 'শব্দ *', en: 'Word *' })}
            </label>
            <input
              id="submit-word"
              style={dictInputStyle}
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="e.g. serendipity"
              autoComplete="off"
            />
            <label htmlFor="submit-meaning" style={{ display: 'block', fontSize: 14, fontWeight: 700, margin: '14px 0 6px' }}>
              {t({ bn: 'আপনার মতে অর্থ (পরামর্শ)', en: 'What you think it means (suggestion)' })}
            </label>
            <input
              id="submit-meaning"
              style={dictInputStyle}
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder={t({ bn: 'যেমন: অপ্রত্যাশিত ভালো কিছু পাওয়া', en: 'e.g. finding something good unexpectedly' })}
            />
            <label htmlFor="submit-example" style={{ display: 'block', fontSize: 14, fontWeight: 700, margin: '14px 0 6px' }}>
              {t({ bn: 'উদাহরণ বাক্য (যদি থাকে)', en: 'Example sentence (if any)' })}
            </label>
            <input
              id="submit-example"
              style={dictInputStyle}
              value={example}
              onChange={(e) => setExample(e.target.value)}
              placeholder="e.g. It was serendipity that we met."
            />
            <label htmlFor="submit-name" style={{ display: 'block', fontSize: 14, fontWeight: 700, margin: '14px 0 6px' }}>
              {t({ bn: 'আপনার নাম (ঐচ্ছিক)', en: 'Your name (optional)' })}
            </label>
            <input
              id="submit-name"
              style={dictInputStyle}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t({ bn: 'নাম', en: 'Name' })}
            />
            {error ? <p style={{ fontSize: 14, color: '#8B1A1A', margin: '12px 0 0' }}>{error}</p> : null}
            <div style={{ marginTop: 16 }}>
              <button type="button" style={dictButtonPrimaryStyle} onClick={submit} disabled={busy || word.trim() === ''}>
                {busy
                  ? t({ bn: 'জমা দেওয়া হচ্ছে…', en: 'Submitting…' })
                  : t({ bn: 'শব্দ জমা দিন', en: 'Submit word' })}
              </button>
            </div>
          </>
        )}
      </section>
    </PageShell>
  );
}
