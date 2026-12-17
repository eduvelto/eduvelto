// Eduvelto — Lesson Plan Maker tool UI (2 Dec 2026).
//
// TEMPLATE-BASED plan: class, subject, topic, duration and objectives
// are split into timed steps by a fixed template — no AI. Minutes
// always add up to the duration. Copy-as-text plus a print button.
// Pure logic lives in src/lib/tools/lessonPlan.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { buildLessonPlan, lessonPlanToText } from '../../lib/tools/lessonPlan';

export function LessonPlanMakerTool() {
  const { t, lang } = useLanguage();
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState('40');
  const [objectives, setObjectives] = useState('');

  const outcome = useMemo(() => {
    try {
      const plan = buildLessonPlan({
        className,
        subject,
        topic,
        durationMinutes: Number(duration),
        objectives: objectives.split('\n'),
      });
      return { kind: 'ok' as const, plan };
    } catch {
      return { kind: 'error' as const };
    }
  }, [className, subject, topic, duration, objectives]);

  function loadExample() {
    setClassName('Class 8');
    setSubject('English');
    setTopic('Past tense');
    setDuration('40');
    setObjectives('Students can use past tense verbs.\nStudents can write five past-tense sentences.');
  }

  return (
    <ToolSection id="lesson-plan-maker-title" titleBn="লেসন প্ল্যান মেকার" titleEn="Lesson Plan Maker"
      descBn="শ্রেণি, বিষয় ও সময় ধরে ধাপে ধাপে লেসন প্ল্যান বানান ও কপি করুন।"
      descEn="Build a step-by-step lesson plan by class, subject and time, and copy it.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি একটি নির্দিষ্ট ছক থেকে প্ল্যান বানায় — আপনার দেওয়া তথ্য অনুযায়ী ধাপগুলো সাজানো হয়; AI ব্যবহার করা হয় না।',
          en: 'This builds the plan from a fixed template using the details you give — no AI is used.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="lp-class">
            {t({ bn: 'শ্রেণি', en: 'Class' })}
          </label>
          <input id="lp-class" style={inputStyle} type="text" value={className}
            placeholder={t({ bn: 'যেমন: Class 8', en: 'e.g. Class 8' })}
            onChange={(e) => setClassName(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="lp-subject">
            {t({ bn: 'বিষয়', en: 'Subject' })}
          </label>
          <input id="lp-subject" style={inputStyle} type="text" value={subject}
            placeholder={t({ bn: 'যেমন: English', en: 'e.g. English' })}
            onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="lp-topic">
            {t({ bn: 'পাঠের বিষয়', en: 'Lesson topic' })}
          </label>
          <input id="lp-topic" style={inputStyle} type="text" value={topic}
            placeholder={t({ bn: 'যেমন: Past tense', en: 'e.g. Past tense' })}
            onChange={(e) => setTopic(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="lp-duration">
            {t({ bn: 'সময় (মিনিট, ১০–২৪০)', en: 'Duration (minutes, 10–240)' })}
          </label>
          <input id="lp-duration" style={inputStyle} type="number" min="10" max="240" step="1" value={duration}
            onChange={(e) => setDuration(e.target.value)} />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="lp-objectives">
          {t({ bn: 'উদ্দেশ্য (প্রতি লাইনে একটি করে)', en: 'Objectives (one per line)' })}
        </label>
        <textarea id="lp-objectives" style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }} value={objectives}
          placeholder={t({ bn: 'যেমন: শিক্ষার্থীরা past tense ব্যবহার করতে পারবে।', en: 'e.g. Students can use past tense verbs.' })}
          onChange={(e) => setObjectives(e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ margin: 0, fontSize: 15 }}>
            {t({
              bn: 'শ্রেণি, বিষয় ও পাঠের বিষয় লিখুন এবং সময় ১০ থেকে ২৪০ মিনিটের মধ্যে পূর্ণ সংখ্যায় দিন — তাহলে এখানে প্ল্যান দেখা যাবে।',
              en: 'Enter the class, subject and topic, and a whole-number duration between 10 and 240 minutes — the plan will appear here.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              <strong>
                {t({ bn: 'লেসন প্ল্যান: ', en: 'Lesson plan: ' })}
                {outcome.plan.topic}
              </strong>
            </p>
            <Tiles items={[
              { label: t({ bn: 'শ্রেণি', en: 'Class' }), value: outcome.plan.className },
              { label: t({ bn: 'বিষয়', en: 'Subject' }), value: outcome.plan.subject },
              { label: t({ bn: 'মোট সময়', en: 'Total time' }), value: `${outcome.plan.durationMinutes} ${t({ bn: 'মিনিট', en: 'min' })}` },
            ]} />
            {outcome.plan.objectives.length > 0 ? (
              <>
                <p style={{ margin: '12px 0 6px', fontSize: 15, fontWeight: 700 }}>
                  {t({ bn: 'উদ্দেশ্য', en: 'Objectives' })}
                </p>
                <ol style={{ margin: '0 0 6px', paddingLeft: 20, fontSize: 15, lineHeight: 1.6 }}>
                  {outcome.plan.objectives.map((objective, i) => (
                    <li key={i}>{objective}</li>
                  ))}
                </ol>
              </>
            ) : null}
            <p style={{ margin: '12px 0 6px', fontSize: 15, fontWeight: 700 }}>
              {t({ bn: 'ধাপসমূহ', en: 'Steps' })}
            </p>
            <ol style={{ margin: '0 0 6px', paddingLeft: 20, fontSize: 15, lineHeight: 1.7 }}>
              {outcome.plan.steps.map((step) => (
                <li key={step.id}>
                  <strong>{t({ bn: step.titleBn, en: step.titleEn })}</strong>
                  {' — '}
                  {step.minutes} {t({ bn: 'মিনিট', en: 'min' })}
                  <br />
                  <span style={{ color: 'var(--muted)', fontSize: 14 }}>
                    {t({ bn: step.descBn, en: step.descEn })}
                  </span>
                </li>
              ))}
            </ol>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyBtn
                text={lessonPlanToText(outcome.plan, lang === 'bn' ? 'bn' : 'en')}
                labelBn="প্ল্যান কপি করুন" labelEn="Copy plan" />
              <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
                onClick={() => window.print()}>
                {t({ bn: 'প্রিন্ট করুন', en: 'Print' })}
              </button>
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: '৩০ মিনিটের কম প্ল্যানে অনুশীলন ও মূল্যায়ন এক ধাপে থাকে; ৬০ মিনিটের বেশি প্ল্যানে বিরতি ও পুনরালোচনা যোগ হয়। সময় নিজের মতো করে বদলে নিতে পারেন।',
            en: 'Plans under 30 minutes merge practice and assessment into one step; plans over 60 minutes add a break and a review. Adjust the timings to suit your class.',
          })}
        </p>
      </div>
    </ToolSection>
  );
}
