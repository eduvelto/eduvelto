// Eduvelto — CV & Cover Letter Builder (directive §3B, 23 Nov 2026).
//
// Canonical tool URLs: /tools/cv-builder and
// /tools/cover-letter-builder (same builder, different opening
// tab and intent). The older /opportunities/cv-builder URL
// 301-redirects to the CV tool (16 Dec 2026 alias consolidation).
// The user fills a form, sees a live preview, and prints
// (Save as PDF) or copies the text. The CV is generated in
// English (the norm for job applications in Bangladesh); the
// form itself is Bangla-first.
//
// This ADDS to the existing /jobs/cv reading guide (linked below)
// — it does not replace it.

import { useMemo, useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import ShareButton from '../components/ShareButton';
import { AlertBox, Button, Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';

interface EduRow {
  degree: string;
  institution: string;
  year: string;
}

interface ExpRow {
  role: string;
  org: string;
  period: string;
  details: string;
}

const EMPTY_EDU: EduRow = { degree: '', institution: '', year: '' };
const EMPTY_EXP: ExpRow = { role: '', org: '', period: '', details: '' };

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--surface)',
  color: 'var(--text)',
  fontSize: 15,
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  color: 'var(--muted)',
  marginBottom: 4,
};

function Field(props: { labelBn: string; labelEn: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { t } = useLanguage();
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={labelStyle}>{t({ bn: props.labelBn, en: props.labelEn })}</label>
      <input
        type="text"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder={props.placeholder}
        style={inputStyle}
      />
    </div>
  );
}

function CvPreview(props: {
  name: string;
  role: string;
  phone: string;
  email: string;
  address: string;
  summary: string;
  education: EduRow[];
  experience: ExpRow[];
  skills: string;
  languages: string;
}) {
  const p = props;
  const edu = p.education.filter((e) => e.degree.trim() || e.institution.trim());
  const exp = p.experience.filter((e) => e.role.trim() || e.org.trim());
  const skills = p.skills.split(',').map((s) => s.trim()).filter(Boolean);
  return (
    <div
      className="ev-cv-print"
      style={{
        background: '#fff',
        color: '#111',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: 20,
        fontSize: 14,
        lineHeight: 1.6,
      }}
    >
      <h2 style={{ margin: '0 0 2px', fontSize: 22, color: '#111' }}>{p.name.trim() || 'Your Name'}</h2>
      <p style={{ margin: '0 0 2px', fontWeight: 600 }}>{p.role.trim() || 'Target role'}</p>
      <p style={{ margin: '0 0 12px', color: 'var(--ink-soft)' }}>
        {[p.phone.trim(), p.email.trim(), p.address.trim()].filter(Boolean).join('  ·  ') || 'Contact details'}
      </p>
      {p.summary.trim() ? (
        <>
          <h3 style={{ margin: '12px 0 4px', fontSize: 15, borderBottom: '1px solid #ccc', paddingBottom: 2 }}>Summary</h3>
          <p style={{ margin: 0 }}>{p.summary}</p>
        </>
      ) : null}
      {edu.length > 0 ? (
        <>
          <h3 style={{ margin: '12px 0 4px', fontSize: 15, borderBottom: '1px solid #ccc', paddingBottom: 2 }}>Education</h3>
          {edu.map((e, i) => (
            <p key={i} style={{ margin: '0 0 6px' }}>
              <strong>{e.degree}</strong>
              {e.institution ? ` — ${e.institution}` : ''}
              {e.year ? ` (${e.year})` : ''}
            </p>
          ))}
        </>
      ) : null}
      {exp.length > 0 ? (
        <>
          <h3 style={{ margin: '12px 0 4px', fontSize: 15, borderBottom: '1px solid #ccc', paddingBottom: 2 }}>Experience</h3>
          {exp.map((e, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <p style={{ margin: 0 }}>
                <strong>{e.role}</strong>
                {e.org ? ` — ${e.org}` : ''}
                {e.period ? ` (${e.period})` : ''}
              </p>
              {e.details.trim() ? <p style={{ margin: '2px 0 0' }}>{e.details}</p> : null}
            </div>
          ))}
        </>
      ) : null}
      {skills.length > 0 ? (
        <>
          <h3 style={{ margin: '12px 0 4px', fontSize: 15, borderBottom: '1px solid #ccc', paddingBottom: 2 }}>Skills</h3>
          <p style={{ margin: 0 }}>{skills.join(', ')}</p>
        </>
      ) : null}
      {p.languages.trim() ? (
        <>
          <h3 style={{ margin: '12px 0 4px', fontSize: 15, borderBottom: '1px solid #ccc', paddingBottom: 2 }}>Languages</h3>
          <p style={{ margin: 0 }}>{p.languages}</p>
        </>
      ) : null}
    </div>
  );
}

function buildCvText(props: {
  name: string;
  role: string;
  phone: string;
  email: string;
  address: string;
  summary: string;
  education: EduRow[];
  experience: ExpRow[];
  skills: string;
  languages: string;
}): string {
  const p = props;
  const lines: string[] = [];
  lines.push(p.name.trim() || 'Your Name');
  lines.push(p.role.trim() || 'Target role');
  lines.push([p.phone.trim(), p.email.trim(), p.address.trim()].filter(Boolean).join(' | '));
  lines.push('');
  if (p.summary.trim()) {
    lines.push('SUMMARY');
    lines.push(p.summary.trim());
    lines.push('');
  }
  const edu = p.education.filter((e) => e.degree.trim() || e.institution.trim());
  if (edu.length > 0) {
    lines.push('EDUCATION');
    for (const e of edu) lines.push(`- ${e.degree}${e.institution ? ` — ${e.institution}` : ''}${e.year ? ` (${e.year})` : ''}`);
    lines.push('');
  }
  const exp = p.experience.filter((e) => e.role.trim() || e.org.trim());
  if (exp.length > 0) {
    lines.push('EXPERIENCE');
    for (const e of exp) {
      lines.push(`- ${e.role}${e.org ? ` — ${e.org}` : ''}${e.period ? ` (${e.period})` : ''}`);
      if (e.details.trim()) lines.push(`  ${e.details.trim()}`);
    }
    lines.push('');
  }
  const skills = p.skills.split(',').map((s) => s.trim()).filter(Boolean);
  if (skills.length > 0) {
    lines.push('SKILLS');
    lines.push(skills.join(', '));
    lines.push('');
  }
  if (p.languages.trim()) {
    lines.push('LANGUAGES');
    lines.push(p.languages.trim());
  }
  return lines.join('\n');
}

export default function OpportunityCvBuilderPage({ initialTab = 'cv' }: { initialTab?: 'cv' | 'letter' }) {
  const { t, lang } = useLanguage();
  const [tab, setTab] = useState<'cv' | 'letter'>(initialTab);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [summary, setSummary] = useState('');
  const [education, setEducation] = useState<EduRow[]>([{ ...EMPTY_EDU }]);
  const [experience, setExperience] = useState<ExpRow[]>([{ ...EMPTY_EXP }]);
  const [skills, setSkills] = useState('');
  const [languages, setLanguages] = useState('');
  const [letterOrg, setLetterOrg] = useState('');
  const [letterPost, setLetterPost] = useState('');
  const [letterManager, setLetterManager] = useState('');
  const [letterWhy, setLetterWhy] = useState('');
  const [letterFit, setLetterFit] = useState('');
  const [copied, setCopied] = useState(false);

  const cvText = useMemo(
    () => buildCvText({ name, role, phone, email, address, summary, education, experience, skills, languages }),
    [name, role, phone, email, address, summary, education, experience, skills, languages],
  );

  const letterText = useMemo(() => {
    const lines: string[] = [];
    if (letterManager.trim()) lines.push(`Dear ${letterManager.trim()},`);
    else lines.push('Dear Hiring Manager,');
    lines.push('');
    lines.push(
      `I am writing to apply for the position of ${letterPost.trim() || '[post]'} at ${letterOrg.trim() || '[organisation]'}.`,
    );
    lines.push('');
    if (letterWhy.trim()) lines.push(letterWhy.trim());
    else lines.push('[Why this role interests you — one or two honest sentences.]');
    lines.push('');
    if (letterFit.trim()) lines.push(letterFit.trim());
    else lines.push('[What you bring — your most relevant skill or experience, with one concrete example.]');
    lines.push('');
    lines.push('I would welcome the chance to discuss how I can contribute. Thank you for your time and consideration.');
    lines.push('');
    lines.push('Sincerely,');
    lines.push(name.trim() || '[Your name]');
    if (phone.trim() || email.trim()) lines.push([phone.trim(), email.trim()].filter(Boolean).join(' | '));
    return lines.join('\n');
  }, [name, phone, email, letterOrg, letterPost, letterManager, letterWhy, letterFit]);

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <PageShell
      titleBn={initialTab === 'letter' ? 'কভার লেটার বিল্ডার' : 'সিভি বিল্ডার'}
      titleEn={initialTab === 'letter' ? 'Cover Letter Builder' : 'CV Builder'}
      wide
    >
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'টুলস' : 'Tools', to: '/tools' },
          { label: initialTab === 'letter' ? (lang === 'bn' ? 'কভার লেটার বিল্ডার' : 'Cover Letter Builder') : (lang === 'bn' ? 'সিভি বিল্ডার' : 'CV Builder') },
        ]}
      />
      <div style={{ margin: '4px 0 16px' }}>
        <ShareButton />
      </div>
      <style>{`@media print { body *:not(:has(.ev-cv-print)):not(.ev-cv-print):not(.ev-cv-print *) { display: none !important; } .ev-cv-print { position: static !important; width: 100%; box-shadow: none !important; } .ev-cv-print { border: none !important; } }`}</style>
      <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
        {initialTab === 'letter'
          ? t({
              bn: 'প্রতিষ্ঠান, পদ, এই পদটি কেন চান এবং আপনি কী দিতে পারবেন — এই তথ্যগুলো লিখুন। নিচে সরাসরি কভার লেটারের প্রিভিউ দেখাবে; প্রিন্ট করলে (Save as PDF) শুধু চিঠিটাই ছাপা হবে, টেক্সট কপিও করা যায়।',
              en: 'Enter the organisation, post, why you want the role and what you bring. A live cover-letter preview appears below; printing (Save as PDF) prints only the letter, and you can copy the text.',
            })
          : t({
              bn: 'নাম, লক্ষ্য পদ, শিক্ষা, অভিজ্ঞতা ও দক্ষতা লিখুন — নিচে সরাসরি সিভির প্রিভিউ দেখাবে। প্রিন্ট করলে (Save as PDF) শুধু সিভিটাই ছাপা হবে, টেক্সট কপিও করা যায়। সিভিটি ইংরেজিতে তৈরি হয় — চাকরির আবেদনে এটাই সাধারণ।',
              en: 'Enter your name, target role, education, experience and skills — a live CV preview appears below. Printing (Save as PDF) prints only the CV, and you can copy the text. The CV is generated in English, the norm for job applications.',
            })}
      </p>
      <p style={{ margin: '0 0 16px', fontSize: 14 }}>
        <Link to={initialTab === 'letter' ? '/guides/cover-letter-writing-guide' : '/guides/cv-writing-freshers-guide'}>
          {initialTab === 'letter'
            ? t({ bn: 'কভার লেটার লেখার গাইড পড়ুন →', en: 'Read the cover letter writing guide →' })
            : t({ bn: 'সিভি লেখার গাইড পড়ুন →', en: 'Read the CV writing guide →' })}
        </Link>
      </p>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        <Button variant={tab === 'cv' ? 'primary' : 'outline'} onClick={() => setTab('cv')}>
          {t({ bn: 'সিভি', en: 'CV' })}
        </Button>
        <Button variant={tab === 'letter' ? 'primary' : 'outline'} onClick={() => setTab('letter')}>
          {t({ bn: 'কভার লেটার', en: 'Cover letter' })}
        </Button>
      </div>

      {tab === 'cv' ? (
        <>
          <Card>
            <Field labelBn="নাম" labelEn="Full name" value={name} onChange={setName} placeholder={t({ bn: 'আপনার নাম', en: 'Your Name' })} />
            <Field labelBn="লক্ষ্য পদ" labelEn="Target role" value={role} onChange={setRole} placeholder="e.g. Assistant Teacher" />
            <Field labelBn="ফোন" labelEn="Phone" value={phone} onChange={setPhone} placeholder="01XXXXXXXXX" />
            <Field labelBn="ইমেইল" labelEn="Email" value={email} onChange={setEmail} placeholder="you@example.com" />
            <Field labelBn="ঠিকানা" labelEn="Address" value={address} onChange={setAddress} placeholder={t({ bn: 'শহর, বাংলাদেশ', en: 'City, Bangladesh' })} />
            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>{t({ bn: 'সংক্ষিপ্ত পরিচয় (২–৩ লাইন)', en: 'Summary (2–3 lines)' })}</label>
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={3}
                style={{ ...inputStyle, resize: 'vertical' }}
                placeholder={t({ bn: 'আপনি কে, কী পারেন — সৎভাবে, সংক্ষেপে।', en: 'Who you are and what you can do — honestly and briefly.' })}
              />
            </div>
            <h3 style={{ fontSize: 16, margin: '16px 0 8px' }}>{t({ bn: 'শিক্ষা', en: 'Education' })}</h3>
            {education.map((e, i) => (
              <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 12, marginBottom: 8 }}>
                <Field labelBn="ডিগ্রি / পরীক্ষা" labelEn="Degree / exam" value={e.degree} onChange={(v) => setEducation((rows) => rows.map((r, j) => (j === i ? { ...r, degree: v } : r)))} placeholder="B.A. (Honours) in English" />
                <Field labelBn="প্রতিষ্ঠান" labelEn="Institution" value={e.institution} onChange={(v) => setEducation((rows) => rows.map((r, j) => (j === i ? { ...r, institution: v } : r)))} placeholder={t({ bn: 'আপনার প্রতিষ্ঠান', en: 'Your Institution' })} />
                <Field labelBn="বছর" labelEn="Year" value={e.year} onChange={(v) => setEducation((rows) => rows.map((r, j) => (j === i ? { ...r, year: v } : r)))} placeholder={t({ bn: 'যেমন: ২০২৪', en: 'e.g. 2024' })} />
              </div>
            ))}
            {education.length < 4 ? (
              <p>
                <Button variant="outline" onClick={() => setEducation((rows) => [...rows, { ...EMPTY_EDU }])}>
                  {t({ bn: '+ শিক্ষা যোগ করুন', en: '+ Add education' })}
                </Button>
              </p>
            ) : null}
            <h3 style={{ fontSize: 16, margin: '16px 0 8px' }}>{t({ bn: 'অভিজ্ঞতা', en: 'Experience' })}</h3>
            {experience.map((e, i) => (
              <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 12, marginBottom: 8 }}>
                <Field labelBn="পদ" labelEn="Role" value={e.role} onChange={(v) => setExperience((rows) => rows.map((r, j) => (j === i ? { ...r, role: v } : r)))} placeholder="English Teacher" />
                <Field labelBn="প্রতিষ্ঠান" labelEn="Organisation" value={e.org} onChange={(v) => setExperience((rows) => rows.map((r, j) => (j === i ? { ...r, org: v } : r)))} placeholder={t({ bn: 'আপনার প্রতিষ্ঠান', en: 'Your Organisation' })} />
                <Field labelBn="সময়কাল" labelEn="Period" value={e.period} onChange={(v) => setExperience((rows) => rows.map((r, j) => (j === i ? { ...r, period: v } : r)))} placeholder={t({ bn: 'যেমন: ২০২২ – বর্তমান', en: 'e.g. 2022 – Present' })} />
                <div>
                  <label style={labelStyle}>{t({ bn: 'কী করতেন (১–২ লাইন)', en: 'What you did (1–2 lines)' })}</label>
                  <textarea
                    value={e.details}
                    onChange={(ev) => setExperience((rows) => rows.map((r, j) => (j === i ? { ...r, details: ev.target.value } : r)))}
                    rows={2}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>
              </div>
            ))}
            {experience.length < 4 ? (
              <p>
                <Button variant="outline" onClick={() => setExperience((rows) => [...rows, { ...EMPTY_EXP }])}>
                  {t({ bn: '+ অভিজ্ঞতা যোগ করুন', en: '+ Add experience' })}
                </Button>
              </p>
            ) : null}
            <Field labelBn="দক্ষতা (কমা দিয়ে আলাদা করুন)" labelEn="Skills (comma-separated)" value={skills} onChange={setSkills} placeholder="English, MS Word, Communication" />
            <Field labelBn="ভাষা" labelEn="Languages" value={languages} onChange={setLanguages} placeholder="Bangla (native), English (fluent)" />
          </Card>
          <h3 style={{ fontSize: 17, margin: '20px 0 8px' }}>{t({ bn: 'প্রিভিউ', en: 'Preview' })}</h3>
          <CvPreview name={name} role={role} phone={phone} email={email} address={address} summary={summary} education={education} experience={experience} skills={skills} languages={languages} />
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            <Button onClick={() => window.print()}>{t({ bn: 'প্রিন্ট / PDF হিসেবে সংরক্ষণ করুন', en: 'Print / Save as PDF' })}</Button>
            <Button variant="outline" onClick={() => void copyText(cvText)}>
              {copied ? t({ bn: 'কপি হয়েছে ✓', en: 'Copied ✓' }) : t({ bn: 'টেক্সট কপি করুন', en: 'Copy as text' })}
            </Button>
          </p>
        </>
      ) : (
        <>
          <Card>
            <Field labelBn="আপনার নাম" labelEn="Your name" value={name} onChange={setName} placeholder={t({ bn: 'আপনার নাম', en: 'Your Name' })} />
            <Field labelBn="প্রতিষ্ঠানের নাম" labelEn="Organisation name" value={letterOrg} onChange={setLetterOrg} placeholder="e.g. ABC School" />
            <Field labelBn="পদের নাম" labelEn="Post name" value={letterPost} onChange={setLetterPost} placeholder="e.g. Assistant Teacher (English)" />
            <Field labelBn="নিয়োগকারীর নাম (যদি জানা থাকে)" labelEn="Hiring manager name (if known)" value={letterManager} onChange={setLetterManager} placeholder={t({ bn: 'যেমন: নিয়োগ ব্যবস্থাপক', en: 'e.g. Hiring Manager' })} />
            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>{t({ bn: 'এই পদটি কেন চান (১–২ লাইন)', en: 'Why you want this post (1–2 lines)' })}</label>
              <textarea value={letterWhy} onChange={(e) => setLetterWhy(e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>{t({ bn: 'আপনি কী দিতে পারবেন — একটি উদাহরণসহ (১–২ লাইন)', en: 'What you bring — with one concrete example (1–2 lines)' })}</label>
              <textarea value={letterFit} onChange={(e) => setLetterFit(e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7 }}>
              {t({
                bn: 'টিপস: কভার লেটার এক পাতার বেশি নয়; সিভির কথা হুবহু পুনরাবৃত্তি করবেন না; প্রতিটি আবেদনের জন্য প্রতিষ্ঠান ও পদের নাম বদলে নিন।',
                en: 'Tips: keep it to one page; do not repeat the CV word for word; change the organisation and post name for every application.',
              })}
            </p>
          </Card>
          <h3 style={{ fontSize: 17, margin: '20px 0 8px' }}>{t({ bn: 'প্রিভিউ', en: 'Preview' })}</h3>
          <div
            className="ev-cv-print"
            style={{ background: '#fff', color: '#111', border: '1px solid var(--border)', borderRadius: 8, padding: 20, fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}
          >
            {letterText}
          </div>
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            <Button onClick={() => window.print()}>{t({ bn: 'প্রিন্ট / PDF হিসেবে সংরক্ষণ করুন', en: 'Print / Save as PDF' })}</Button>
            <Button variant="outline" onClick={() => void copyText(letterText)}>
              {copied ? t({ bn: 'কপি হয়েছে ✓', en: 'Copied ✓' }) : t({ bn: 'টেক্সট কপি করুন', en: 'Copy as text' })}
            </Button>
          </p>
        </>
      )}
      <AlertBox tone="info">
        {t({
          bn: 'মনে রাখবেন: সিভিতে মিথ্যা তথ্য, ভুয়া অভিজ্ঞতা বা ভুয়া সার্টিফিকেট কখনো লিখবেন না — ধরা পড়লে চাকরি যাবে, আর ভবিষ্যতের সব আবেদনও ক্ষতিগ্রস্ত হবে।',
          en: 'Remember: never put false information, fake experience or fake certificates on a CV — if caught, you lose the job and damage every future application.',
        })}
      </AlertBox>
      {/* Guide (AdSense fix, 1 Dec 2026): cv-builder and
          cover-letter-builder are aliases of this page, so their
          structured guides cannot live in TOOL_GUIDE_SECTIONS
          (ToolsDetailPage returns the alias page before the guide
          section). The guide lives here instead, rendered on the
          tool page itself — same substance as the structured guides
          (how-to, structure, example, FAQs), facts from this page's
          own form and preview code. */}
      <section aria-label={initialTab === 'letter' ? t({ bn: 'কভার লেটার গাইড', en: 'Cover Letter guide' }) : t({ bn: 'সিভি গাইড', en: 'CV guide' })} style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 19, margin: '0 0 8px' }}>{initialTab === 'letter' ? t({ bn: 'কভার লেটার গাইড', en: 'Cover Letter Guide' }) : t({ bn: 'সিভি গাইড', en: 'CV Guide' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>
          {initialTab === 'letter'
            ? t({
                bn: 'এই পাতাটি কভার লেটারের জন্য — ফরমটি কভার লেটার ট্যাবে খোলে। প্রতিষ্ঠান ও পদের নাম, এই পদটি কেন চান এবং আপনার একটি বাস্তব উদাহরণ লিখলেই নিচে সরাসরি প্রিভিউ দেখা যায়। প্রিন্ট করলে (Save as PDF) শুধু চিঠিটাই ছাপা হয়, আর টেক্সট কপি করে অন্য কোথাও ব্যবহার করা যায়। সিভি লাগলে ওপরের সিভি ট্যাব বা নিচের CV Builder লিংক ব্যবহার করুন।',
                en: 'This page is for the cover letter — the form opens on the Cover Letter tab. Enter the organisation and post, why you want the role, and one concrete example; a live preview appears below. Printing (Save as PDF) prints only the letter, and you can copy the text to use elsewhere. For a CV, use the CV tab above or the CV Builder link below.',
              })
            : t({
                bn: 'এই পাতাটি সিভির জন্য — ফরমটি সিভি ট্যাবে খোলে। নাম, লক্ষ্য পদ, শিক্ষা, অভিজ্ঞতা ও দক্ষতা লিখলেই নিচে সরাসরি প্রিভিউ দেখা যায়। প্রিন্ট করলে (Save as PDF) শুধু সিভিটাই ছাপা হয়, আর টেক্সট কপি করে অন্য কোথাও ব্যবহার করা যায়। সিভিটি ইংরেজিতে তৈরি হয় — চাকরির আবেদনে এটাই সাধারণ। কভার লেটার লাগলে ওপরের কভার লেটার ট্যাব বা নিচের Cover Letter Builder লিংক ব্যবহার করুন।',
                en: 'This page is for the CV — the form opens on the CV tab. Enter your name, target role, education, experience and skills; a live preview appears below. Printing (Save as PDF) prints only the CV, and you can copy the text to use elsewhere. The CV is generated in English — the norm for job applications. For a cover letter, use the Cover Letter tab above or the Cover Letter Builder link below.',
              })}
        </p>
        <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'সিভি কীভাবে বানাবেন', en: 'How to build your CV' })}</h3>
        <ol style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px', paddingLeft: 20 }}>
          <li>{t({ bn: 'নাম, লক্ষ্য পদ, ফোন, ইমেইল ও ঠিকানা লিখুন।', en: 'Enter your name, target role, phone, email and address.' })}</li>
          <li>{t({ bn: 'শিক্ষা যোগ করুন — ডিগ্রি বা পরীক্ষা, প্রতিষ্ঠান ও বছর; চাইলে একাধিক সারি যোগ করুন।', en: 'Add your education — degree or exam, institution and year; add more rows if you need them.' })}</li>
          <li>{t({ bn: 'অভিজ্ঞতা যোগ করুন — পদ, প্রতিষ্ঠান, সময়কাল ও কাজের বিবরণ; দক্ষতা কমা দিয়ে লিখুন, ভাষাও লিখুন।', en: 'Add your experience — role, organisation, period and a short description of the work; list skills separated by commas, and add your languages.' })}</li>
          <li>{t({ bn: 'প্রিভিউ দেখে প্রিন্ট / PDF হিসেবে সংরক্ষণ করুন, অথবা টেক্সট কপি করুন।', en: 'Check the preview, then Print / Save as PDF, or copy the text.' })}</li>
        </ol>
        <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'সিভির গঠন', en: 'How the CV is structured' })}</h3>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>
          {t({
            bn: 'সিভি এই ক্রমে সাজে — নাম, লক্ষ্য পদ ও যোগাযোগের তথ্য; তারপর সারাংশ (যদি লিখে থাকেন), শিক্ষা, অভিজ্ঞতা, দক্ষতা ও ভাষা। কোনো অংশ ফাঁকা থাকলে সেটি সিভিতে দেখায় না।',
            en: 'The CV is arranged in this order — name, target role and contact details; then a summary (if you wrote one), education, experience, skills and languages. Any section you leave empty is left out of the CV.',
          })}
        </p>
        <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'কভার লেটারের গঠন', en: 'How the cover letter is structured' })}</h3>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>
          {t({
            bn: 'চিঠি শুরু হয় সম্বোধনে — নিয়োগকারীর নাম জানা থাকলে “Dear [নাম],” নইলে “Dear Hiring Manager,”। তারপর প্রথম লাইনে কোন পদে, কোন প্রতিষ্ঠানে আবেদন করছেন; এরপর দুটি ছোট অনুচ্ছেদ — এই পদটি কেন চান, আর আপনি কী দিতে পারবেন (একটি বাস্তব উদাহরণসহ); শেষে ধন্যবাদ জানিয়ে নাম ও যোগাযোগের তথ্য।',
            en: 'The letter starts with the greeting — “Dear [name],” if you know the hiring manager’s name, otherwise “Dear Hiring Manager,”. Then the opening line says which post at which organisation you are applying for; after that come two short paragraphs — why you want this post, and what you bring (with one concrete example); it closes with thanks, then your name and contact details.',
          })}
        </p>
        <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'উদাহরণ', en: 'Example' })}</h3>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>
          {t({
            bn: 'উদাহরণ: লক্ষ্য পদ Assistant Teacher, শিক্ষায় B.A. (Honours) in English — আপনার প্রতিষ্ঠান (২০২৪), অভিজ্ঞতায় English Teacher — আপনার প্রতিষ্ঠান (২০২২ – বর্তমান), দক্ষতায় English, MS Word, Communication। কভার লেটারে একই পদের জন্য লিখুন কেন এই স্কুলে পড়াতে চান, আর আপনার শিক্ষকতার অভিজ্ঞতা থেকে একটি উদাহরণ দিন।',
            en: 'Example: target role Assistant Teacher, education B.A. (Honours) in English — Your Institution (2024), experience English Teacher — Your Organisation (2022 – Present), skills English, MS Word, Communication. In the cover letter for the same post, write why you want to teach at this school, and give one example from your teaching experience.',
          })}
        </p>
        <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Common questions' })}</h3>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 8px' }}>
          <strong>{t({ bn: 'সিভি কি বাংলায় বানানো যায়?', en: 'Can I build the CV in Bangla?' })}</strong>{' '}
          {t({ bn: 'না, এই টুলে সিভি ইংরেজিতে তৈরি হয় — চাকরির আবেদনে এটাই সাধারণ।', en: 'No, this tool generates the CV in English — the norm for job applications.' })}
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 8px' }}>
          <strong>{t({ bn: 'একাধিক শিক্ষা বা অভিজ্ঞতা কি যোগ করা যায়?', en: 'Can I add more than one education or experience?' })}</strong>{' '}
          {t({ bn: 'হ্যাঁ, শিক্ষা ও অভিজ্ঞতার সারি যোগ করা যায় — প্রতিটি সারি সিভিতে আলাদা লাইন হয়।', en: 'Yes, you can add rows for education and experience — each row becomes its own line in the CV.' })}
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 8px' }}>
          <strong>{t({ bn: 'কভার লেটার কত লম্বা হওয়া উচিত?', en: 'How long should the cover letter be?' })}</strong>{' '}
          {t({ bn: 'এক পাতার বেশি নয়। সিভির কথা হুবহু পুনরাবৃত্তি করবেন না; প্রতিটি আবেদনের জন্য প্রতিষ্ঠান ও পদের নাম বদলে নিন।', en: 'No longer than one page. Do not repeat the CV word for word; change the organisation and post name for every application.' })}
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 8px' }}>
          <strong>{t({ bn: 'PDF কীভাবে পাব?', en: 'How do I get a PDF?' })}</strong>{' '}
          {t({ bn: 'প্রিভিউ ঠিক থাকলে “প্রিন্ট / PDF হিসেবে সংরক্ষণ করুন” বোতামে চাপ দিন এবং প্রিন্ট জানালায় Save as PDF বেছে নিন।', en: 'When the preview looks right, press “Print / Save as PDF” and choose Save as PDF in the print dialog.' })}
        </p>
      </section>
      <p style={{ marginTop: 16 }}>
        <Link to={initialTab === 'letter' ? '/tools/cv-builder' : '/tools/cover-letter-builder'}>
          {initialTab === 'letter'
            ? lang === 'bn' ? 'সিভিও বানান →' : 'Build a CV too →'
            : lang === 'bn' ? 'কভার লেটারও বানান →' : 'Build a cover letter too →'}
        </Link>
      </p>
    </PageShell>
  );
}
