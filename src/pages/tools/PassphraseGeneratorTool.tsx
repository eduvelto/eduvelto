// Eduvelto — Passphrase Generator tool UI (Privacy batch, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: generatePassphrases() in src/lib/tools/passphraseGenerator.ts.
// Random common English words, easy to remember and type but hard to
// guess, with the strength shown in bits.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { generatePassphrases, passphraseStrengthLabel, type CapitalizeMode, type GeneratedPassphrase, type PassphraseOptions } from '../../lib/tools/passphraseGenerator';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const selectStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 15 };
const checkRowStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 15, color: 'var(--heading)' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const passRowStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '10px 0', borderTop: '1px solid var(--line)' };
const passTextStyle: CSSProperties = { fontFamily: 'monospace', fontSize: 16, fontWeight: 700, color: 'var(--heading)', wordBreak: 'break-all', flex: '1 1 200px' };
const hintStyle: CSSProperties = { margin: '8px 0', fontSize: 15, lineHeight: 1.7, color: 'var(--heading)' };

export function PassphraseGeneratorTool() {
  const { t, lang } = useLanguage();
  const [words, setWords] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [capitalize, setCapitalize] = useState<CapitalizeMode>('none');
  const [addNumber, setAddNumber] = useState(false);
  const [count, setCount] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<GeneratedPassphrase[]>([]);

  function handleRun(): void {
    setError(null);
    try {
      const options: PassphraseOptions = { words, separator, capitalize, addNumber };
      setGenerated(generatePassphrases(options, count));
    } catch {
      setError(t({ bn: 'পাসফ্রেজ বানানো যায়নি — এই ব্রাউজারে নিরাপদ এলোমেলো সংখ্যা পাওয়া যাচ্ছে না।', en: 'Could not generate passphrases — this browser does not provide secure random numbers.' }));
    }
  }

  function clearResults(): void {
    setError(null);
    setGenerated([]);
  }

  const downloadText = generated.map((g) => g.text).join('\n');

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="পাসফ্রেজ জেনারেটর" titleEn="Passphrase Generator" descBn="মনে রাখা সহজ, কিন্তু আন্দাজ করা কঠিন — এলোমেলো সাধারণ ইংরেজি শব্দ দিয়ে পাসফ্রেজ বানান, শক্তি বিটে দেখে নিন।" descEn="Generate passphrases made of random common words, easy to remember and type but hard to guess, with the strength shown in bits." />
      <PdfBatchLayout
        hasFile={generated.length > 0}
        onRemoveFiles={clearResults}
        onRun={handleRun}
        runDisabled={false}
        runLabelBn="পাসফ্রেজ বানান"
        runLabelEn="Generate passphrases"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Generating…"
        noteBn="শব্দগুলো ক্রিপ্টোগ্রাফিক এলোমেলোতায় বাছা হয় — কেউ হাতে বাছে না।"
        noteEn="Words are picked with cryptographic randomness, never chosen by hand."
        dropZone={
          <div>
            {generated.length === 0 ? (
              <p style={hintStyle}>{t({ bn: `শব্দের সংখ্যা আর ধরন ঠিক করে “পাসফ্রেজ বানান” চাপুন — ${count}টি পাসফ্রেজ আসবে, পছন্দেরটি কপি করুন। বিকল্প বদলালে আগের ফলাফল মুছে যায়।`, en: `Choose the number of words and the style, then press “Generate passphrases” — ${count} passphrase${count === 1 ? '' : 's'} will appear; copy the one you like. Changing an option clears the previous results.` })}</p>
            ) : (
              <div>
                {generated.map((g, i) => (
                  <div key={`${i}-${g.text}`} style={passRowStyle}>
                    <span style={passTextStyle}>{g.text}</span>
                    <CopyButton text={g.text} labelBn="কপি করুন" labelEn="Copy" />
                  </div>
                ))}
                <p style={hintStyle}>
                  {t({
                    bn: `প্রতিটি পাসফ্রেজ ${generated[0].words}টি শব্দের — আনুমানিক ${generated[0].entropyBits} বিট শক্তি (${passphraseStrengthLabel(generated[0].entropyBits) === 'strong' ? 'শক্তিশালী' : passphraseStrengthLabel(generated[0].entropyBits) === 'good' ? 'ভালো' : passphraseStrengthLabel(generated[0].entropyBits) === 'fair' ? 'মাঝারি' : 'দুর্বল'})। পছন্দ না হলে আবার বানান — হাতে বদলাবেন না।`,
                    en: `Each passphrase has ${generated[0].words} words — about ${generated[0].entropyBits} bits of strength (${passphraseStrengthLabel(generated[0].entropyBits)}). If you do not like one, generate again rather than editing it by hand.`,
                  })}
                </p>
              </div>
            )}
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <label style={optionLabelStyle} htmlFor="passphrase-words">
              {t({ bn: 'শব্দের সংখ্যা', en: 'Number of words' })}
            </label>
            <select id="passphrase-words" style={selectStyle} value={words} onChange={(e) => { setWords(Number(e.target.value)); clearResults(); }}>
              {[3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {t({ bn: 'শব্দ', en: n === 1 ? 'word' : 'words' })}
                </option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="passphrase-separator">
              {t({ bn: 'শব্দের মাঝে চিহ্ন', en: 'Separator between words' })}
            </label>
            <select id="passphrase-separator" style={selectStyle} value={separator} onChange={(e) => { setSeparator(e.target.value); clearResults(); }}>
              <option value="-">- {t({ bn: 'হাইফেন', en: 'hyphen' })}</option>
              <option value=" "> {t({ bn: 'স্পেস', en: 'space' })}</option>
              <option value="_">_ {t({ bn: 'আন্ডারস্কোর', en: 'underscore' })}</option>
              <option value=".">. {t({ bn: 'ডট', en: 'dot' })}</option>
              <option value="">{t({ bn: 'কোনো চিহ্ন নয়', en: 'no separator' })}</option>
            </select>
            <label style={optionLabelStyle} htmlFor="passphrase-capitalize">
              {t({ bn: 'বড় হাতের অক্ষর', en: 'Capitals' })}
            </label>
            <select id="passphrase-capitalize" style={selectStyle} value={capitalize} onChange={(e) => { setCapitalize(e.target.value as CapitalizeMode); clearResults(); }}>
              <option value="none">{t({ bn: 'কোনোটিই নয়', en: 'None' })}</option>
              <option value="first">{t({ bn: 'শুধু প্রথম শব্দ', en: 'First word only' })}</option>
              <option value="all">{t({ bn: 'প্রতিটি শব্দ', en: 'Every word' })}</option>
            </select>
            <label style={checkRowStyle}>
              <input type="checkbox" checked={addNumber} onChange={(e) => { setAddNumber(e.target.checked); clearResults(); }} />
              {t({ bn: 'শেষে একটি সংখ্যা যোগ করুন', en: 'Add a number at the end' })}
            </label>
            <label style={optionLabelStyle} htmlFor="passphrase-count">
              {t({ bn: 'কয়টি বানাবেন', en: 'How many to generate' })}
            </label>
            <select id="passphrase-count" style={selectStyle} value={count} onChange={(e) => { setCount(Number(e.target.value)); clearResults(); }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {generated.length > 0 ? (
          <div style={resultStyle} role="status">
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('passphrases.txt', new Blob([downloadText], { type: 'text/plain;charset=utf-8' }))} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'শব্দের সংখ্যা ঠিক করুন — বেশিরভাগ অ্যাকাউন্টে পাঁচ বা ছয়টি, পাসওয়ার্ড ম্যানেজারের মূল পাসওয়ার্ডে সাতটি বা তার বেশি।', en: 'Choose the number of words. Five or six for most accounts, seven or more for a password manager master password.' })}</li>
          <li>{t({ bn: 'চিহ্ন আর বাড়তি ধরন বাছুন — যে সাইটে বড় হাতের অক্ষর বা সংখ্যা চায়, সেখানে সেগুলো কাজে আসে।', en: 'Pick a separator and extras. Capitals and a number help with sites that demand them.' })}</li>
          <li>{t({ bn: '“পাসফ্রেজ বানান” চাপুন আর একটি কপি করুন। পছন্দ না হলে আবার বানান — হাতে বদলাবেন না।', en: 'Press Generate passphrases and copy one. If you do not like it, generate again rather than editing it by hand.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'পাসফ্রেজ হলো কয়েকটি এলোমেলো শব্দ দিয়ে বানানো পাসওয়ার্ড। এর শক্তি আসে কতগুলো শব্দ আছে আর কতগুলো শব্দ থেকে বাছা হয়েছে, তার ওপর — অদ্ভুত চিহ্নের ওপর নয়। এই টুলটি প্রায় ৭,৭০০টি সাধারণ ইংরেজি শব্দের তালিকা থেকে বাছে, তাই প্রতিটি শব্দ যোগ করে আনুমানিক ১৩ বিট — পাঁচটি শব্দে প্রায় ৬৫ বিট, সাতটিতে প্রায় ৯০ বিট। দেখানো বিট ধরে নেয় আক্রমণকারী শব্দের তালিকাটি জানে, তাই সংখ্যাটি আপনাকে বাড়িয়ে দেখায় না।', en: 'A passphrase is a password made of several random words. Its strength comes from the number of possible words and how many are used, not from odd characters. This tool picks from a list of about 7,700 common English words, so each word adds roughly 13 bits — about 65 bits for five words and about 90 for seven. The bits shown assume an attacker knows the exact word list, so the number does not flatter you.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসফ্রেজ কি এলোমেলো পাসওয়ার্ডের মতো শক্তিশালী?', en: 'Is a passphrase as strong as a random password?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'প্রতি অক্ষরে নয়; মনে রাখার হিসেবে হ্যাঁ। ছয়টি এলোমেলো শব্দ আট অক্ষরের এলোমেলো পাসওয়ার্ডকে হারায়, আর মনে রাখা অনেক সহজ।', en: 'Per character, no; per thing you have to remember, yes. Six random words beat an eight-character random password and are much easier to remember.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'নিজে শব্দ বাছতে পারব কি?', en: 'Can I choose the words myself?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এড়িয়ে চলুন। মানুষ অনুমানযোগ্য শব্দ আর বাক্য বাছে। শক্তি আসে কম্পিউটারের এলোমেলো বাছাই থেকে।', en: 'Avoid it. People pick predictable words and phrases. The strength comes from the computer choosing at random.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বড় হাতের অক্ষরে কি শক্তি বাড়ে?', en: 'Do capitals add strength?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'প্রায় নয়। প্রতিটি শব্দ বড় হাতের করা অনুমানযোগ্য। তার বদলে আরেকটি শব্দ যোগ করুন।', en: 'Hardly. Capitalising every word is predictable. Add another word instead.' })}</p>
        </details>
      </div>
    </section>
  );
}
