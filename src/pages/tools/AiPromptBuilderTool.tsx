// Eduvelto — AI Prompt Builder tool UI (2 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/promptBuilder.ts.
//
// TEMPLATE ASSEMBLY ONLY — this tool does not "use AI" to generate
// prompts. It assembles a clean structured prompt from the user's own
// fields, entirely in the browser: no AI API, no cost, no network.
// Saved prompts live in this browser's localStorage only.

import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import {
  PROMPT_TEMPLATES,
  TEMPLATE_CATEGORIES,
  buildPrompt,
  estimateTokens,
  getTemplate,
  templatesByCategory,
  toMarkdown,
  type PromptInput,
  type PromptLanguage,
  type TemplateCategory,
} from '../../lib/tools/promptBuilder';

const STORAGE_KEY = 'eduvelto-prompt-library-v1';

interface SavedPrompt {
  id: string;
  name: string;
  fields: PromptInput;
  savedAt: number;
}

function loadSaved(): SavedPrompt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedPrompt =>
        typeof item === 'object' && item !== null && typeof (item as SavedPrompt).name === 'string'
        && typeof (item as SavedPrompt).fields === 'object' && (item as SavedPrompt).fields !== null
        && typeof (item as SavedPrompt).fields.task === 'string',
    );
  } catch {
    return [];
  }
}

function categoryName(category: TemplateCategory, t: (entry: { bn: string; en: string }) => string): string {
  switch (category) {
    case 'essay':
      return t({ bn: 'রচনা', en: 'Essay' });
    case 'assignment':
      return t({ bn: 'অ্যাসাইনমেন্ট', en: 'Assignment' });
    case 'cv':
      return t({ bn: 'সিভি', en: 'CV' });
    case 'job-application':
      return t({ bn: 'চাকরির আবেদন', en: 'Job application' });
    case 'study-plan':
      return t({ bn: 'পড়ার পরিকল্পনা', en: 'Study plan' });
    case 'writing':
      return t({ bn: 'লেখালেখি', en: 'Writing' });
    case 'coding':
      return t({ bn: 'কোডিং', en: 'Coding' });
    case 'analysis':
      return t({ bn: 'বিশ্লেষণ', en: 'Analysis' });
    case 'marketing':
      return t({ bn: 'মার্কেটিং', en: 'Marketing' });
    case 'research':
      return t({ bn: 'গবেষণা', en: 'Research' });
    default:
      return category;
  }
}

const FORMAT_OPTIONS = ['Paragraphs', 'Bullet points', 'Step-by-step', 'Table', 'Email', 'Letter', 'Numbered list', 'Code with comments'];
const TONE_OPTIONS = ['Formal', 'Friendly', 'Academic', 'Professional', 'Simple'];
const LENGTH_OPTIONS = ['Short', 'Medium', 'Long', 'Detailed'];

export function AiPromptBuilderTool() {
  const { t, lang } = useLanguage();
  const [role, setRole] = useState('');
  const [task, setTask] = useState('');
  const [context, setContext] = useState('');
  const [format, setFormat] = useState('');
  const [tone, setTone] = useState('');
  const [length, setLength] = useState('');
  const [constraints, setConstraints] = useState('');
  const [language, setLanguage] = useState<PromptLanguage>('en');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TemplateCategory>('all');
  const [saved, setSaved] = useState<SavedPrompt[]>(() => loadSaved());
  const [saveName, setSaveName] = useState('');
  const [saveMessage, setSaveMessage] = useState<'saved' | 'need-name' | 'need-task' | 'storage-failed' | null>(null);

  const fields: PromptInput = useMemo(
    () => ({ role, task, context, format, tone, length, constraints, language }),
    [role, task, context, format, tone, length, constraints, language],
  );

  const built = useMemo(() => {
    try {
      return { kind: 'ok' as const, prompt: buildPrompt(fields) };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [fields]);

  const promptText = built.kind === 'ok' ? built.prompt : '';
  const tokenEstimate = useMemo(() => estimateTokens(promptText), [promptText]);

  const shownTemplates = useMemo(
    () => (categoryFilter === 'all' ? PROMPT_TEMPLATES : templatesByCategory(categoryFilter)),
    [categoryFilter],
  );

  function applyTemplate(id: string): void {
    try {
      const tpl = getTemplate(id);
      const values = lang === 'bn' ? tpl.bn : tpl.en;
      setRole(values.role ?? '');
      setTask(values.task);
      setContext(values.context ?? '');
      setFormat(values.format ?? '');
      setTone(values.tone ?? '');
      setLength(values.length ?? '');
      setConstraints(values.constraints ?? '');
    } catch {
      // Unknown template id — the library buttons only pass known ids.
    }
  }

  function persist(next: SavedPrompt[]): void {
    setSaved(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setSaveMessage('storage-failed');
    }
  }

  function handleSave(): void {
    if (built.kind !== 'ok') {
      setSaveMessage('need-task');
      return;
    }
    if (saveName.trim() === '') {
      setSaveMessage('need-name');
      return;
    }
    const entry: SavedPrompt = {
      id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name: saveName.trim(),
      fields: { ...fields },
      savedAt: Date.now(),
    };
    persist([entry, ...saved]);
    setSaveName('');
    setSaveMessage('saved');
  }

  function handleLoad(entry: SavedPrompt): void {
    setRole(entry.fields.role ?? '');
    setTask(entry.fields.task);
    setContext(entry.fields.context ?? '');
    setFormat(entry.fields.format ?? '');
    setTone(entry.fields.tone ?? '');
    setLength(entry.fields.length ?? '');
    setConstraints(entry.fields.constraints ?? '');
    if (entry.fields.language) setLanguage(entry.fields.language);
    setSaveMessage(null);
  }

  function handleDelete(id: string): void {
    persist(saved.filter((entry) => entry.id !== id));
  }

  function selectField(id: string, labelBn: string, labelEn: string, value: string, onChange: (v: string) => void, options: string[]): React.ReactNode {
    return (
      <div>
        <label style={labelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
        <select id={id} style={inputStyle} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{t({ bn: 'বাছুন (ঐচ্ছিক)', en: 'Choose (optional)' })}</option>
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <ToolSection id="ai-prompt-builder-title" titleBn="এআই প্রম্পট বিল্ডার" titleEn="AI Prompt Builder"
      descBn="ভালো প্রম্পট লেখার ছক — ভূমিকা, কাজ, প্রসঙ্গ, ধরন বসান, আর টুলটি গোছানো প্রম্পট বানিয়ে দেবে।"
      descEn="A structured way to write a good prompt — fill in the role, task, context and format, and the tool assembles a clean prompt.">
      <p style={noteStyle}>
        {t({
          bn: 'এই টুল কোনো এআই ব্যবহার করে না — এটি আপনার দেওয়া তথ্য দিয়ে প্রম্পটের ছক সাজায় মাত্র। কোনো এআই এপিআই নয়, কোনো খরচ নয়, সব কাজ আপনার ব্রাউজারেই হয়।',
          en: 'This tool uses no AI — it only assembles a prompt from the details you provide. No AI API, no cost, everything happens in your browser.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="pb-role">{t({ bn: 'ভূমিকা (ঐচ্ছিক)', en: 'Role (optional)' })}</label>
          <input id="pb-role" style={inputStyle} type="text" value={role}
            placeholder={t({ bn: 'যেমন: একজন ইংরেজি শিক্ষক', en: 'e.g. an English teacher' })}
            onChange={(e) => setRole(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pb-language">{t({ bn: 'উত্তরের ভাষা', en: 'Answer language' })}</label>
          <select id="pb-language" style={inputStyle} value={language} onChange={(e) => setLanguage(e.target.value as PromptLanguage)}>
            <option value="en">{t({ bn: 'ইংরেজি', en: 'English' })}</option>
            <option value="bn">{t({ bn: 'বাংলা', en: 'Bangla' })}</option>
          </select>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pb-task">{t({ bn: 'কাজ — কী করতে চান? (আবশ্যক)', en: 'Task — what do you want done? (required)' })}</label>
        <textarea id="pb-task" style={{ ...inputStyle, minHeight: 88, resize: 'vertical' }} value={task}
          placeholder={t({ bn: 'যেমন: আমার বিষয়ে একটি যুক্তিমূলক রচনা লেখো', en: 'e.g. Write an argumentative essay on my topic' })}
          onChange={(e) => setTask(e.target.value)} />
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pb-context">{t({ bn: 'প্রসঙ্গ (ঐচ্ছিক)', en: 'Context (optional)' })}</label>
        <textarea id="pb-context" style={{ ...inputStyle, minHeight: 72, resize: 'vertical' }} value={context}
          placeholder={t({ bn: 'যেমন: অনার্স পর্যায়ের অ্যাসাইনমেন্টের জন্য', en: 'e.g. for an Honours-level assignment' })}
          onChange={(e) => setContext(e.target.value)} />
      </div>

      <div style={{ ...gridStyle, marginTop: 12 }}>
        {selectField('pb-format', 'আউটপুটের ধরন', 'Output format', format, setFormat, FORMAT_OPTIONS)}
        {selectField('pb-tone', 'সুর', 'Tone', tone, setTone, TONE_OPTIONS)}
        {selectField('pb-length', 'দৈর্ঘ্য', 'Length', length, setLength, LENGTH_OPTIONS)}
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pb-constraints">{t({ bn: 'সীমাবদ্ধতা (ঐচ্ছিক)', en: 'Constraints (optional)' })}</label>
        <input id="pb-constraints" style={inputStyle} type="text" value={constraints}
          placeholder={t({ bn: 'যেমন: বানানো পরিসংখ্যান ব্যবহার করো না', en: 'e.g. do not invent statistics' })}
          onChange={(e) => setConstraints(e.target.value)} />
      </div>

      <div style={resultStyle} role="status">
        <p style={{ margin: '0 0 6px', fontSize: 16 }}>
          {t({ bn: 'আপনার প্রম্পট', en: 'Your prompt' })}
        </p>
        {built.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'প্রম্পট বানাতে "কাজ" ঘরটি পূরণ করুন — কী করতে চান তা না লিখলে প্রম্পট হবে না।',
              en: 'Fill in the "Task" field to build a prompt — without saying what you want done, there is no prompt.',
            })}
          </p>
        ) : (
          <>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 15, lineHeight: 1.6, fontFamily: 'inherit', color: 'var(--heading)' }}>
              {promptText}
            </pre>
            <Tiles items={[
              {
                label: t({ bn: 'টোকেনের আনুমানিক হিসাব', en: 'Estimated tokens' }),
                value: String(tokenEstimate),
              },
              {
                label: t({ bn: 'অক্ষর', en: 'Characters' }),
                value: String(promptText.length),
              },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: 'টোকেনের হিসাবটি আনুমানিক — প্রতি ৪ অক্ষরে প্রায় ১ টোকেন ধরে হিসাব করা হয়েছে; আসল টোকেন সংখ্যা এআইভেদে ভিন্ন হতে পারে।',
                en: 'The token figure is an estimate — about 1 token per 4 characters; the real token count can differ by AI system.',
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyBtn text={promptText} labelBn="সাধারণ লেখা হিসেবে কপি করুন" labelEn="Copy as plain text" />
              <CopyBtn text={toMarkdown(promptText, saveName.trim() || 'Prompt')} labelBn="মার্কডাউন হিসেবে কপি করুন" labelEn="Copy as Markdown" />
            </div>
          </>
        )}
      </div>

      <div style={{ marginTop: 16 }}>
        <span style={labelStyle}>{t({ bn: 'টেমপ্লেট লাইব্রেরি', en: 'Template library' })}</span>
        <div style={{ marginTop: 6 }}>
          <label style={labelStyle} htmlFor="pb-category">{t({ bn: 'বিভাগ', en: 'Category' })}</label>
          <select id="pb-category" style={inputStyle} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as 'all' | TemplateCategory)}>
            <option value="all">{t({ bn: 'সব বিভাগ', en: 'All categories' })}</option>
            {TEMPLATE_CATEGORIES.map((category) => (
              <option key={category} value={category}>{categoryName(category, t)}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {shownTemplates.map((tpl) => (
            <button key={tpl.id} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
              onClick={() => applyTemplate(tpl.id)}>
              {lang === 'bn' ? tpl.titleBn : tpl.titleEn}
            </button>
          ))}
        </div>
        <p style={noteStyle}>
          {t({
            bn: 'টেমপ্লেটে ক্লিক করলে তার ঘরগুলো ওপরে বসে যাবে — তারপর নিজের মতো বদলে নিতে পারবেন।',
            en: 'Clicking a template fills its fields above — then change anything to fit your own need.',
          })}
        </p>
      </div>

      <div style={{ marginTop: 16 }}>
        <span style={labelStyle}>{t({ bn: 'আমার সংরক্ষিত প্রম্পট (এই ব্রাউজারে)', en: 'My saved prompts (in this browser)' })}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <input
            style={{ ...inputStyle, flex: '1 1 200px' }}
            type="text"
            value={saveName}
            aria-label={t({ bn: 'প্রম্পটের নাম', en: 'Prompt name' })}
            placeholder={t({ bn: 'প্রম্পটের নাম লিখুন', en: 'Enter a name for the prompt' })}
            onChange={(e) => setSaveName(e.target.value)}
          />
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={handleSave}>
            {t({ bn: 'সংরক্ষণ করুন', en: 'Save prompt' })}
          </button>
        </div>
        {saveMessage === 'saved' && (
          <p style={noteStyle}>{t({ bn: 'প্রম্পট সংরক্ষণ হয়েছে।', en: 'Prompt saved.' })}</p>
        )}
        {saveMessage === 'need-name' && (
          <p style={errorStyle} role="alert">{t({ bn: 'সংরক্ষণের আগে প্রম্পটের একটি নাম লিখুন।', en: 'Enter a name before saving the prompt.' })}</p>
        )}
        {saveMessage === 'need-task' && (
          <p style={errorStyle} role="alert">{t({ bn: 'সংরক্ষণের আগে "কাজ" ঘরটি পূরণ করুন।', en: 'Fill in the "Task" field before saving.' })}</p>
        )}
        {saveMessage === 'storage-failed' && (
          <p style={errorStyle} role="alert">{t({ bn: 'ব্রাউজারে সংরক্ষণ করা যায়নি — ব্রাউজারের সংরক্ষণ বন্ধ থাকতে পারে।', en: 'Could not save in the browser — browser storage may be disabled.' })}</p>
        )}
        {saved.length === 0 ? (
          <p style={noteStyle}>
            {t({ bn: 'এখনো কোনো প্রম্পট সংরক্ষণ করা হয়নি।', en: 'No prompts saved yet.' })}
          </p>
        ) : (
          <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
            {saved.map((entry) => (
              <div key={entry.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>
                <span style={{ flex: '1 1 160px', fontWeight: 600, color: 'var(--heading)' }}>{entry.name}</span>
                <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={() => handleLoad(entry)}>
                  {t({ bn: 'খুলুন', en: 'Load' })}
                </button>
                <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={() => handleDelete(entry.id)}>
                  {t({ bn: 'মুছুন', en: 'Delete' })}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolSection>
  );
}
