// Eduvelto — Chmod Calculator tool UI (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: src/lib/tools/chmodCalculator.ts. Tick read, write and
// execute for owner, group and others to get the chmod number and the
// rwx form, or type a number like 755 to read it. Setuid, setgid and
// the sticky bit are covered. 100% in-browser; nothing is uploaded.
import { Fragment, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  DEFAULT_CHMOD_MODE,
  allowedActions,
  chmodCommand,
  modeToOctal,
  modeToRwx,
  parseOctal,
  setSpecialBits,
  type ChmodMode,
  type PermAction,
  type PermBits,
  type SpecialBit,
} from '../../lib/tools/chmodCalculator';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, auto)',
  gap: '10px 18px',
  alignItems: 'center',
  marginTop: 8,
};

const CLASS_KEYS = ['owner', 'group', 'others'] as const;
type ClassKey = (typeof CLASS_KEYS)[number];

const ACTION_KEYS: PermAction[] = ['read', 'write', 'execute'];
const SPECIAL_KEYS: SpecialBit[] = ['setuid', 'setgid', 'sticky'];

export function ChmodCalculatorTool() {
  const { t, lang } = useLanguage();
  const [mode, setMode] = useState<ChmodMode>(DEFAULT_CHMOD_MODE);
  const [octalInput, setOctalInput] = useState('644');
  const [filename, setFilename] = useState('filename');
  const [error, setError] = useState<string | null>(null);

  const classLabel: Record<ClassKey, { bn: string; en: string }> = {
    owner: { bn: 'মালিক', en: 'Owner' },
    group: { bn: 'গ্রুপ', en: 'Group' },
    others: { bn: 'অন্যরা', en: 'Others' },
  };
  const actionLabel: Record<PermAction, { bn: string; en: string }> = {
    read: { bn: 'পড়া (4)', en: 'Read (4)' },
    write: { bn: 'লেখা (2)', en: 'Write (2)' },
    execute: { bn: 'চালানো (1)', en: 'Execute (1)' },
  };
  const specialLabel: Record<SpecialBit, { bn: string; en: string }> = {
    setuid: { bn: 'setuid (4)', en: 'setuid (4)' },
    setgid: { bn: 'setgid (2)', en: 'setgid (2)' },
    sticky: { bn: 'sticky bit (1)', en: 'sticky bit (1)' },
  };
  const specialMeaning: Record<SpecialBit, { bn: string; en: string }> = {
    setuid: { bn: 'ফাইলটি মালিকের অধিকারে চলে', en: 'The file runs with the owner’s rights' },
    setgid: { bn: 'ফাইলটি গ্রুপের অধিকারে চলে', en: 'The file runs with the group’s rights' },
    sticky: { bn: 'শেয়ার করা ফোল্ডারে কেউ অন্যের ফাইল মুছতে পারে না', en: 'On a shared folder, nobody can delete each other’s files' },
  };

  function applyMode(next: ChmodMode): void {
    setMode(next);
    setOctalInput(modeToOctal(next));
    setError(null);
  }

  function toggleBit(who: ClassKey, action: PermAction): void {
    const bits: PermBits = { ...mode[who], [action]: !mode[who][action] };
    applyMode({ ...mode, [who]: bits });
  }

  function toggleSpecial(bit: SpecialBit): void {
    applyMode({ ...mode, [bit]: !mode[bit] });
  }

  function handleRun(): void {
    const parsed = parseOctal(octalInput);
    if (!parsed) {
      setError(t({ bn: 'সঠিক সংখ্যা লিখুন — ৩ বা ৪ অঙ্ক, প্রতিটি ০–৭ (যেমন 755)।', en: 'Type a valid number — 3 or 4 digits, each 0–7 (such as 755).' }));
      return;
    }
    applyMode(parsed);
  }

  const octal = modeToOctal(mode);
  const rwx = modeToRwx(mode);
  const command = chmodCommand(mode, filename.trim() === '' ? 'filename' : filename.trim());
  const specials = setSpecialBits(mode);

  function summaryLine(who: ClassKey): string {
    const actions = allowedActions(mode[who]);
    const whoBn = t(classLabel[who]);
    if (actions.length === 0) return t({ bn: `${whoBn} কিছুই করতে পারবে না।`, en: `${whoBn} can do nothing.` });
    const names = actions.map((a) => t({ bn: { read: 'পড়তে', write: 'লিখতে', execute: 'চালাতে' }[a], en: a }) as string);
    return t({ bn: `${whoBn} পারবে: ${names.join(', ')}।`, en: `${whoBn} can: ${names.join(', ')}.` });
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="Chmod ক্যালকুলেটর" titleEn="Chmod Calculator" descBn="মালিক, গ্রুপ আর অন্যদের জন্য পড়া, লেখা ও চালানো টিক দিন — chmod সংখ্যা আর rwx রূপ পেয়ে যান। অথবা 755-এর মতো সংখ্যা লিখে তার অর্থ দেখুন।" descEn="Tick read, write and execute for owner, group and others to get the chmod number and the rwx form, or type a number like 755 to read it." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={handleRun}
        runDisabled={false}
        runLabelBn="হিসাব করুন"
        runLabelEn="Calculate"
        busyLabelBn="হিসাব হচ্ছে…"
        busyLabelEn="Calculating…"
        noteBn="সংখ্যাটি টিক দিলেই বদলায়; সংখ্যা লিখে ‘হিসাব করুন’ চাপলে টিকগুলো সেই অনুযায়ী বদলে যায়।"
        noteEn="The number updates as you tick; type a number and press Calculate to set the ticks from it."
        dropZone={
          <div>
            <span style={optionLabelStyle}>{t({ bn: 'অনুমতি টিক দিন', en: 'Tick the permissions' })}</span>
            <div style={gridStyle} role="group" aria-label={t({ bn: 'অনুমতি', en: 'Permissions' })}>
              <span />
              {ACTION_KEYS.map((a) => (
                <span key={a} style={{ fontSize: 14, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>{t(actionLabel[a])}</span>
              ))}
              {CLASS_KEYS.map((who) => (
                <Fragment key={who}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>{t(classLabel[who])}</span>
                  {ACTION_KEYS.map((a) => (
                    <label key={`${who}-${a}`} style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={mode[who][a]}
                        onChange={() => toggleBit(who, a)}
                        aria-label={`${t(classLabel[who])} — ${t(actionLabel[a])}`}
                      />
                    </label>
                  ))}
                </Fragment>
              ))}
            </div>
            <fieldset style={{ border: 'none', margin: '14px 0 0', padding: 0 }}>
              <legend style={optionLabelStyle}>{t({ bn: 'বিশেষ বিট', en: 'Special bits' })}</legend>
              {SPECIAL_KEYS.map((bit) => (
                <label key={bit} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
                  <input type="checkbox" checked={mode[bit]} onChange={() => toggleSpecial(bit)} style={{ marginTop: 4 }} />
                  <span>{t(specialLabel[bit])} — {t(specialMeaning[bit])}</span>
                </label>
              ))}
            </fieldset>
            <p style={noteStyle}>
              {t({
                bn: 'প্রতিটি শ্রেণির এক অঙ্ক: পড়া ৪, লেখা ২, চালানো ১ — যোগ করে পাওয়া যায়। ৭ মানে তিনটিই, ৬ মানে পড়া ও লেখা, ৫ মানে পড়া ও চালানো।',
                en: 'Each of owner, group and others gets one digit: read is 4, write is 2 and execute is 1, added together. So 7 is all three, 6 is read and write, 5 is read and execute.',
              })}
            </p>
          </div>
        }
        options={
          <div>
            <label style={optionLabelStyle} htmlFor="chmod-octal">
              {t({ bn: 'অক্টাল সংখ্যা', en: 'Octal number' })}
            </label>
            <input
              id="chmod-octal"
              style={inputStyle}
              value={octalInput}
              inputMode="numeric"
              placeholder="755"
              onChange={(e) => setOctalInput(e.target.value)}
            />
            <p style={noteStyle}>
              {t({ bn: '৩ বা ৪ অঙ্ক লিখুন — বিশেষ বিট থাকলে প্রথম অঙ্কটি ৪ (setuid), ২ (setgid) বা ১ (sticky)।', en: 'Type 3 or 4 digits — with a special bit, the first digit is 4 (setuid), 2 (setgid) or 1 (sticky).' })}
            </p>
            <label style={optionLabelStyle} htmlFor="chmod-filename">
              {t({ bn: 'ফাইল বা ফোল্ডারের নাম (কমান্ডের জন্য)', en: 'File or folder name (for the command)' })}
            </label>
            <input
              id="chmod-filename"
              style={inputStyle}
              value={filename}
              placeholder="filename"
              onChange={(e) => setFilename(e.target.value)}
            />
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 4px', fontSize: 15 }}>
            {t({ bn: 'অক্টাল সংখ্যা', en: 'Octal number' })}: <strong style={{ fontSize: 22, color: 'var(--tool-primary, #0a3d2c)' }}>{octal}</strong>
          </p>
          <p style={{ margin: '0 0 4px', fontSize: 15 }}>
            {t({ bn: 'rwx রূপ', en: 'rwx form' })}: <strong style={{ fontSize: 22, color: 'var(--tool-primary, #0a3d2c)', fontFamily: 'monospace' }}>{rwx}</strong>
          </p>
          <p style={{ margin: '0 0 4px', fontSize: 15, lineHeight: 1.7 }}>{summaryLine('owner')}</p>
          <p style={{ margin: '0 0 4px', fontSize: 15, lineHeight: 1.7 }}>{summaryLine('group')}</p>
          <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>{summaryLine('others')}</p>
          {specials.length > 0 ? (
            <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
              {t({ bn: 'বিশেষ বিট: ', en: 'Special bits: ' })}
              {specials.map((s) => t(specialMeaning[s])).join(' • ')}
            </p>
          ) : null}
          <p style={{ margin: '0 0 12px', fontSize: 15 }}>
            {t({ bn: 'কমান্ড: ', en: 'Command: ' })}<code style={{ fontSize: 16, fontWeight: 700 }}>{command}</code>
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <CopyButton text={command} labelBn="কমান্ড কপি করুন" labelEn="Copy command" />
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('chmod-command.txt', new Blob([`${command}\n`], { type: 'text/plain;charset=utf-8' }))} />
          </div>
        </div>
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'টিক দিয়ে শুরু করুন, বা অক্টাল সংখ্যা লিখুন।', en: 'Open Chmod Calculator and choose how to start. Tick permissions, or type an octal number.' })}</li>
          <li>{t({ bn: 'অনুমতি ঠিক করুন — সংখ্যা, rwx রূপ আর কমান্ড সঙ্গে সঙ্গে বদলায়।', en: 'Set the permissions. The number, the rwx form and the command update straight away.' })}</li>
          <li>{t({ bn: 'কমান্ড কপি করুন — filename-এর জায়গায় আপনার ফাইল বা ফোল্ডারের নাম বসান।', en: 'Copy the command. Replace filename with your file or folder.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ইউনিক্সে প্রতিটি ফাইলের তিন শ্রেণির অনুমতি থাকে — মালিক, গ্রুপ আর অন্যরা। প্রত্যেকের এক অঙ্ক: পড়া ৪, লেখা ২, চালানো ১ — যোগ করে পাওয়া যায়। ৭ মানে তিনটিই, ৬ মানে পড়া ও লেখা, ৫ মানে পড়া ও চালানো। ৭৫৫ মানে মালিক সবকিছু পারে, আর বাকিরা পড়তে ও চালাতে পারে।', en: 'In Unix every file has three classes of permission — owner, group and others. Each gets one digit: read is 4, write is 2 and execute is 1, added together. So 7 is all three, 6 is read and write, 5 is read and execute. 755 means the owner can do everything and everyone else can read and run.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'ঐচ্ছিক প্রথম অঙ্কটি বিশেষ বিটের: ৪ setuid, ২ setgid, ১ sticky bit — শেয়ার করা ফোল্ডারে sticky bit অন্যদের ফাইল মুছতে বাধা দেয়।', en: 'An optional leading digit: 4 is setuid, 2 is setgid and 1 is the sticky bit, which on a shared folder stops people deleting each other’s files.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '644 আর 755 মানে কী?', en: 'What do 644 and 755 mean?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '৬৪৪-এ মালিক পড়তে ও লিখতে পারে, বাকিরা শুধু পড়তে পারে — ফাইলের সাধারণ সেটিং। ৭৫৫-এ সবাই চালাতেও পারে — ফোল্ডার আর স্ক্রিপ্টের সাধারণ সেটিং।', en: '644 lets the owner read and write and everyone else only read, the usual setting for files. 755 adds execute for everyone, the usual setting for folders and scripts.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '777 কেন খারাপ?', en: 'Why is 777 a bad idea?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এতে মেশিনের প্রত্যেক ব্যবহারকারী ফাইলটি বদলাতে বা পাল্টে ফেলতে পারে। কারা মেশিনে পৌঁছাতে পারে তা নিশ্চিত না জেনে ব্যবহার করবেন না।', en: 'It lets every user on the system change or replace the file. Use it only when you understand exactly who can reach the machine.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বড় হাতের S বা T মানে কী?', en: 'What does a capital S or T mean?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বিশেষ বিট দেওয়া আছে, কিন্তু চালানোর অনুমতি নেই — সাধারণত ভুল।', en: 'The special bit is set but execute is not, which is usually a mistake.' })}</p>
        </details>
      </div>
    </section>
  );
}
