// Eduvelto — Lesson Plan Maker logic (2 Dec 2026).
//
// TEMPLATE-BASED, no AI: the user gives class, subject, topic, duration
// and objectives; the tool splits the duration across timed teaching
// steps whose minutes always sum exactly to the duration (largest
// remainder method). Short plans (< 30 min) merge practice and
// assessment into one step; long plans (> 60 min) add a break and a
// review step. Pure logic: no React, no network, no storage.

export interface LessonPlanInput {
  className: string;
  subject: string;
  topic: string;
  /** Total lesson length in minutes (10–240). */
  durationMinutes: number;
  /** One objective per line; empty lines are dropped. */
  objectives: string[];
}

export interface LessonStep {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  minutes: number;
}

export interface LessonPlan {
  className: string;
  subject: string;
  topic: string;
  durationMinutes: number;
  objectives: string[];
  steps: LessonStep[];
  /** Sum of step minutes — always equals durationMinutes. */
  totalMinutes: number;
}

interface StepDef {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  weight: number;
}

const SHORT_STEPS: StepDef[] = [
  { id: 'introduction', titleBn: 'ভূমিকা', titleEn: 'Introduction', descBn: 'আগের পাঠের সঙ্গে যুক্ত করে বিষয়টির পরিচয় দিন।', descEn: 'Introduce the topic, linking it to the previous lesson.', weight: 0.15 },
  { id: 'presentation', titleBn: 'উপস্থাপনা', titleEn: 'Presentation', descBn: 'মূল ধারণা উদাহরণসহ বুঝিয়ে দিন।', descEn: 'Explain the main ideas with examples.', weight: 0.35 },
  { id: 'guided', titleBn: 'নির্দেশিত অনুশীলন', titleEn: 'Guided activity', descBn: 'শিক্ষকের সাহায্যে শিক্ষার্থীরা একসঙ্গে অনুশীলন করে।', descEn: 'Students practise together with the teacher guiding them.', weight: 0.25 },
  { id: 'practice-assessment', titleBn: 'অনুশীলন ও মূল্যায়ন', titleEn: 'Practice & assessment', descBn: 'নিজে অনুশীলন ও ছোট প্রশ্নে যাচাই।', descEn: 'Independent practice with a short check of understanding.', weight: 0.15 },
  { id: 'closure', titleBn: 'বাড়ির কাজ ও সমাপ্তি', titleEn: 'Homework & closure', descBn: 'মূল কথা সারসংক্ষেপ করে বাড়ির কাজ দিন।', descEn: 'Summarise the key points and set homework.', weight: 0.1 },
];

const STANDARD_STEPS: StepDef[] = [
  { id: 'introduction', titleBn: 'ভূমিকা', titleEn: 'Introduction', descBn: 'আগের পাঠের সঙ্গে যুক্ত করে বিষয়টির পরিচয় দিন।', descEn: 'Introduce the topic, linking it to the previous lesson.', weight: 0.1 },
  { id: 'presentation', titleBn: 'উপস্থাপনা', titleEn: 'Presentation', descBn: 'মূল ধারণা উদাহরণসহ বুঝিয়ে দিন।', descEn: 'Explain the main ideas with examples.', weight: 0.25 },
  { id: 'guided', titleBn: 'নির্দেশিত অনুশীলন', titleEn: 'Guided activity', descBn: 'শিক্ষকের সাহায্যে শিক্ষার্থীরা একসঙ্গে অনুশীলন করে।', descEn: 'Students practise together with the teacher guiding them.', weight: 0.2 },
  { id: 'practice', titleBn: 'স্বতন্ত্র অনুশীলন', titleEn: 'Independent practice', descBn: 'শিক্ষার্থীরা নিজে নিজে অনুশীলন করে।', descEn: 'Students practise on their own.', weight: 0.2 },
  { id: 'assessment', titleBn: 'মূল্যায়ন', titleEn: 'Assessment', descBn: 'প্রশ্ন বা ছোট কাজে শেখা যাচাই করুন।', descEn: 'Check learning with questions or a short task.', weight: 0.15 },
  { id: 'closure', titleBn: 'বাড়ির কাজ ও সমাপ্তি', titleEn: 'Homework & closure', descBn: 'মূল কথা সারসংক্ষেপ করে বাড়ির কাজ দিন।', descEn: 'Summarise the key points and set homework.', weight: 0.1 },
];

const LONG_STEPS: StepDef[] = [
  { id: 'introduction', titleBn: 'ভূমিকা', titleEn: 'Introduction', descBn: 'আগের পাঠের সঙ্গে যুক্ত করে বিষয়টির পরিচয় দিন।', descEn: 'Introduce the topic, linking it to the previous lesson.', weight: 0.08 },
  { id: 'presentation', titleBn: 'উপস্থাপনা', titleEn: 'Presentation', descBn: 'মূল ধারণা উদাহরণসহ বুঝিয়ে দিন।', descEn: 'Explain the main ideas with examples.', weight: 0.22 },
  { id: 'guided', titleBn: 'নির্দেশিত অনুশীলন', titleEn: 'Guided activity', descBn: 'শিক্ষকের সাহায্যে শিক্ষার্থীরা একসঙ্গে অনুশীলন করে।', descEn: 'Students practise together with the teacher guiding them.', weight: 0.18 },
  { id: 'break', titleBn: 'বিরতি', titleEn: 'Break', descBn: 'ছোট বিরতি — শিক্ষার্থীরা বিশ্রাম নেয়।', descEn: 'A short break for students to rest.', weight: 0.08 },
  { id: 'practice', titleBn: 'স্বতন্ত্র অনুশীলন', titleEn: 'Independent practice', descBn: 'শিক্ষার্থীরা নিজে নিজে অনুশীলন করে।', descEn: 'Students practise on their own.', weight: 0.17 },
  { id: 'assessment', titleBn: 'মূল্যায়ন', titleEn: 'Assessment', descBn: 'প্রশ্ন বা ছোট কাজে শেখা যাচাই করুন।', descEn: 'Check learning with questions or a short task.', weight: 0.12 },
  { id: 'review', titleBn: 'পুনরালোচনা', titleEn: 'Review', descBn: 'পুরো পাঠের মূল বিষয়গুলো আবার ঝালিয়ে নিন।', descEn: 'Go over the main points of the whole lesson again.', weight: 0.08 },
  { id: 'closure', titleBn: 'বাড়ির কাজ ও সমাপ্তি', titleEn: 'Homework & closure', descBn: 'মূল কথা সারসংক্ষেপ করে বাড়ির কাজ দিন।', descEn: 'Summarise the key points and set homework.', weight: 0.07 },
];

/** Splits `total` minutes across weighted steps so the sum is exact. */
function allocateMinutes(defs: StepDef[], total: number): number[] {
  const raw = defs.map((d) => d.weight * total);
  const base = raw.map((r) => Math.floor(r));
  let remainder = total - base.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i)
    .map((o) => o.i);
  const minutes = [...base];
  for (const i of order) {
    if (remainder <= 0) break;
    minutes[i] += 1;
    remainder -= 1;
  }
  return minutes;
}

export function buildLessonPlan(input: LessonPlanInput): LessonPlan {
  const className = input.className.trim();
  const subject = input.subject.trim();
  const topic = input.topic.trim();
  if (className === '') throw new Error('className must not be empty');
  if (subject === '') throw new Error('subject must not be empty');
  if (topic === '') throw new Error('topic must not be empty');
  const duration = Math.floor(input.durationMinutes);
  if (!Number.isFinite(input.durationMinutes) || duration < 10 || duration > 240) {
    throw new Error('durationMinutes must be a whole number from 10 to 240');
  }
  const objectives = (input.objectives ?? []).map((o) => o.trim()).filter((o) => o !== '');
  const defs = duration < 30 ? SHORT_STEPS : duration > 60 ? LONG_STEPS : STANDARD_STEPS;
  const minutes = allocateMinutes(defs, duration);
  const steps: LessonStep[] = defs.map((def, i) => ({
    id: def.id,
    titleBn: def.titleBn,
    titleEn: def.titleEn,
    descBn: def.descBn,
    descEn: def.descEn,
    minutes: minutes[i],
  }));
  return {
    className,
    subject,
    topic,
    durationMinutes: duration,
    objectives,
    steps,
    totalMinutes: steps.reduce((sum, s) => sum + s.minutes, 0),
  };
}

/** Plain-text version of a plan, for copy / print. */
export function lessonPlanToText(plan: LessonPlan, language: 'bn' | 'en' = 'en'): string {
  const bn = language === 'bn';
  const lines: string[] = [];
  lines.push(bn ? `লেসন প্ল্যান: ${plan.topic}` : `Lesson plan: ${plan.topic}`);
  lines.push(bn ? `শ্রেণি: ${plan.className}` : `Class: ${plan.className}`);
  lines.push(bn ? `বিষয়: ${plan.subject}` : `Subject: ${plan.subject}`);
  lines.push(bn ? `সময়: ${plan.durationMinutes} মিনিট` : `Duration: ${plan.durationMinutes} minutes`);
  if (plan.objectives.length > 0) {
    lines.push('');
    lines.push(bn ? 'উদ্দেশ্য:' : 'Objectives:');
    plan.objectives.forEach((o, i) => lines.push(`${i + 1}. ${o}`));
  }
  lines.push('');
  lines.push(bn ? 'ধাপসমূহ:' : 'Steps:');
  plan.steps.forEach((step, i) => {
    const title = bn ? step.titleBn : step.titleEn;
    const desc = bn ? step.descBn : step.descEn;
    const unit = bn ? 'মিনিট' : 'min';
    lines.push(`${i + 1}. ${title} — ${step.minutes} ${unit}`);
    lines.push(`   ${desc}`);
  });
  lines.push('');
  lines.push(bn ? `মোট: ${plan.totalMinutes} মিনিট` : `Total: ${plan.totalMinutes} minutes`);
  return lines.join('\n');
}
