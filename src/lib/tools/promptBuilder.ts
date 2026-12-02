// Eduvelto — AI Prompt Builder logic (2 Dec 2026).
//
// TEMPLATE ASSEMBLY ONLY — this tool never claims to "use AI" to generate
// prompts. It assembles a clean structured prompt from the user's own
// fields, entirely on the device: no AI API, no cost, no network.
// Pure logic: no React, no network, no storage.

export type PromptLanguage = 'en' | 'bn';

export interface PromptInput {
  /** Who the AI should act as, e.g. "an English teacher". Optional. */
  role?: string;
  /** What the user wants done — the one required field. */
  task: string;
  /** Background the AI needs to do the task well. Optional. */
  context?: string;
  /** Desired output shape, e.g. "bullet points". Optional. */
  format?: string;
  /** Desired tone, e.g. "formal". Optional. */
  tone?: string;
  /** Desired length, e.g. "short". Optional. */
  length?: string;
  /** Limits the AI must respect, e.g. "no copied text". Optional. */
  constraints?: string;
  /** Language the AI should answer in. Optional. */
  language?: PromptLanguage;
}

export interface PromptTemplateFields {
  role?: string;
  /** The core ask — always present in a template. */
  task: string;
  context?: string;
  format?: string;
  tone?: string;
  length?: string;
  constraints?: string;
}

export type TemplateCategory =
  | 'essay'
  | 'assignment'
  | 'cv'
  | 'job-application'
  | 'study-plan'
  | 'writing'
  | 'coding'
  | 'analysis'
  | 'marketing'
  | 'research';

export interface PromptTemplate {
  id: string;
  category: TemplateCategory;
  titleEn: string;
  titleBn: string;
  /** Field values in English. */
  en: PromptTemplateFields;
  /** Field values in Bangla. */
  bn: PromptTemplateFields;
}

/** Rough token estimate: about 1 token per 4 characters. Label it an estimate in the UI. */
export const CHARS_PER_TOKEN = 4;

export function estimateTokens(text: string): number {
  if (typeof text !== 'string') {
    throw new Error('text must be a string');
  }
  if (text.length === 0) return 0;
  return Math.ceil(text.length / CHARS_PER_TOKEN);
}

function clean(value: string | undefined): string {
  return (value ?? '').trim();
}

/**
 * Assemble a clean structured prompt from the user's fields. Only fields
 * the user filled in appear, in a fixed order. Throws when the task is
 * blank — a prompt with no task is not a prompt.
 */
export function buildPrompt(input: PromptInput): string {
  const task = clean(input.task);
  if (task === '') {
    throw new Error('task must not be empty');
  }
  const lines: string[] = [];
  const role = clean(input.role);
  if (role) lines.push(`Role: ${role}`);
  lines.push(`Task: ${task}`);
  const context = clean(input.context);
  if (context) lines.push(`Context: ${context}`);
  const format = clean(input.format);
  if (format) lines.push(`Output format: ${format}`);
  const tone = clean(input.tone);
  if (tone) lines.push(`Tone: ${tone}`);
  const length = clean(input.length);
  if (length) lines.push(`Length: ${length}`);
  const constraints = clean(input.constraints);
  if (constraints) lines.push(`Constraints: ${constraints}`);
  if (input.language === 'en') {
    lines.push('Please respond in English.');
  } else if (input.language === 'bn') {
    lines.push('Please respond in Bangla.');
  }
  return lines.join('\n');
}

/** Wrap a prompt as Markdown (fenced code block under a heading) for copying. */
export function toMarkdown(prompt: string, title: string): string {
  const heading = clean(title) || 'Prompt';
  return `# ${heading}\n\n\`\`\`\n${prompt}\n\`\`\``;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'essay',
  'assignment',
  'cv',
  'job-application',
  'study-plan',
  'writing',
  'coding',
  'analysis',
  'marketing',
  'research',
];

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'essay-argument',
    category: 'essay',
    titleEn: 'Argumentative essay',
    titleBn: 'যুক্তিমূলক রচনা',
    en: {
      role: 'an experienced English essay teacher',
      task: 'Write an argumentative essay on the given topic, with a clear thesis, three supporting arguments and a counter-argument with a rebuttal',
      context: 'For a university-level English course; the reader is a lecturer marking for structure and evidence',
      format: 'Introduction, three body paragraphs, counter-argument paragraph, conclusion',
      tone: 'academic',
      length: '800 words',
      constraints: 'Use only facts I provide; do not invent statistics',
    },
    bn: {
      role: 'একজন অভিজ্ঞ ইংরেজি রচনা শিক্ষক',
      task: 'দেওয়া বিষয়ে একটি যুক্তিমূলক রচনা লেখো — স্পষ্ট মূল বক্তব্য, তিনটি সমর্থনকারী যুক্তি এবং একটি বিপরীত যুক্তি ও তার খণ্ডনসহ',
      context: 'বিশ্ববিদ্যালয় পর্যায়ের ইংরেজি কোর্সের জন্য; পাঠক একজন শিক্ষক যিনি গঠন ও প্রমাণের ভিত্তিতে নম্বর দেবেন',
      format: 'ভূমিকা, তিনটি মূল অনুচ্ছেদ, বিপরীত যুক্তির অনুচ্ছেদ, উপসংহার',
      tone: 'একাডেমিক',
      length: '৮০০ শব্দ',
      constraints: 'শুধু আমি যে তথ্য দিয়েছি তা ব্যবহার করো; পরিসংখ্যান বানিয়ে লিখো না',
    },
  },
  {
    id: 'essay-compare',
    category: 'essay',
    titleEn: 'Compare and contrast essay',
    titleBn: 'তুলনামূলক রচনা',
    en: {
      role: 'an English essay tutor',
      task: 'Write a compare-and-contrast essay on the two topics I give, showing similarities first, then differences, then a judgement',
      format: 'Introduction, similarities, differences, conclusion with judgement',
      tone: 'academic',
      length: '600 words',
    },
    bn: {
      role: 'একজন ইংরেজি রচনা শিক্ষক',
      task: 'আমি যে দুটি বিষয় দেবো সেগুলোর তুলনামূলক রচনা লেখো — প্রথমে মিল, তারপর পার্থক্য, শেষে সিদ্ধান্ত',
      format: 'ভূমিকা, মিল, পার্থক্য, সিদ্ধান্তসহ উপসংহার',
      tone: 'একাডেমিক',
      length: '৬০০ শব্দ',
    },
  },
  {
    id: 'assignment-outline',
    category: 'assignment',
    titleEn: 'Assignment outline',
    titleBn: 'অ্যাসাইনমেন্টের রূপরেখা',
    en: {
      role: 'a university teaching assistant',
      task: 'Make a detailed outline for my assignment on the given topic, with headings, sub-points and what each section must cover',
      context: 'Honours-level assignment; marking follows the outline quality',
      format: 'Numbered outline with 2 levels of headings',
      tone: 'academic',
      length: 'short',
    },
    bn: {
      role: 'একজন বিশ্ববিদ্যালয় শিক্ষক সহকারী',
      task: 'দেওয়া বিষয়ে আমার অ্যাসাইনমেন্টের বিস্তারিত রূপরেখা বানাও — শিরোনাম, উপ-বিষয় এবং প্রতিটি অংশে কী থাকবে তা সহ',
      context: 'অনার্স পর্যায়ের অ্যাসাইনমেন্ট; রূপরেখার মান অনুযায়ী নম্বর দেওয়া হবে',
      format: 'দুই স্তরের শিরোনামসহ সংখ্যাযুক্ত রূপরেখা',
      tone: 'একাডেমিক',
      length: 'সংক্ষিপ্ত',
    },
  },
  {
    id: 'assignment-explain',
    category: 'assignment',
    titleEn: 'Explain a hard topic simply',
    titleBn: 'কঠিন বিষয় সহজে বোঝা',
    en: {
      role: 'a patient tutor',
      task: 'Explain the topic I give in simple words, with one everyday example for each key idea',
      context: 'I am a student meeting this topic for the first time',
      format: 'Short paragraphs with a simple example after each idea',
      tone: 'simple and friendly',
      length: 'medium',
      constraints: 'Avoid jargon; explain any technical word you must use',
    },
    bn: {
      role: 'একজন ধৈর্যশীল শিক্ষক',
      task: 'আমি যে বিষয় দেবো তা সহজ ভাষায় বুঝিয়ে দাও — প্রতিটি মূল ধারণার জন্য একটি দৈনন্দিন উদাহরণসহ',
      context: 'আমি একজন ছাত্র, এই বিষয়টি প্রথমবার পড়ছি',
      format: 'সংক্ষিপ্ত অনুচ্ছেদ, প্রতিটি ধারণার পর একটি সহজ উদাহরণ',
      tone: 'সহজ ও বন্ধুসুলভ',
      length: 'মাঝারি',
      constraints: 'কঠিন শব্দ এড়িয়ে চলো; যে কারিগরি শব্দ ব্যবহার করতেই হয় তার অর্থ বুঝিয়ে দাও',
    },
  },
  {
    id: 'cv-improve',
    category: 'cv',
    titleEn: 'Improve my CV bullet points',
    titleBn: 'সিভির পয়েন্টগুলো উন্নত করা',
    en: {
      role: 'a hiring manager and CV coach',
      task: 'Rewrite my CV bullet points so each one starts with a strong action verb and shows a result or number where possible',
      context: 'I am applying for entry-level jobs; my CV is one page',
      format: 'Bullet list, one line per point',
      tone: 'professional',
      constraints: 'Do not invent experience or numbers I did not give',
    },
    bn: {
      role: 'একজন নিয়োগকারী ও সিভি প্রশিক্ষক',
      task: 'আমার সিভির পয়েন্টগুলো এমনভাবে নতুন করে লেখো যেন প্রতিটি শক্তিশালী ক্রিয়াপদ দিয়ে শুরু হয় এবং সম্ভব হলে ফলাফল বা সংখ্যা দেখায়',
      context: 'আমি নতুনদের চাকরির জন্য আবেদন করছি; আমার সিভি এক পৃষ্ঠার',
      format: 'বুলেট তালিকা, প্রতি পয়েন্ট এক লাইন',
      tone: 'পেশাদার',
      constraints: 'আমি যা দিইনি এমন অভিজ্ঞতা বা সংখ্যা বানিয়ে লিখো না',
    },
  },
  {
    id: 'cv-summary',
    category: 'cv',
    titleEn: 'CV professional summary',
    titleBn: 'সিভির পেশাদার সারসংক্ষেপ',
    en: {
      role: 'a career coach',
      task: 'Write a 3–4 line professional summary for my CV from the skills and experience I list',
      format: 'One short paragraph, 3–4 lines',
      tone: 'professional',
      length: 'short',
    },
    bn: {
      role: 'একজন ক্যারিয়ার প্রশিক্ষক',
      task: 'আমি যে দক্ষতা ও অভিজ্ঞতা দেবো তা থেকে আমার সিভির জন্য ৩–৪ লাইনের পেশাদার সারসংক্ষেপ লেখো',
      format: 'একটি সংক্ষিপ্ত অনুচ্ছেদ, ৩–৪ লাইন',
      tone: 'পেশাদার',
      length: 'সংক্ষিপ্ত',
    },
  },
  {
    id: 'job-cover-letter',
    category: 'job-application',
    titleEn: 'Cover letter for a job',
    titleBn: 'চাকরির কভার লেটার',
    en: {
      role: 'a hiring manager',
      task: 'Write a cover letter for the job I describe, matching my skills to the job requirements one by one',
      context: 'Entry-level application; I have the education but little work experience',
      format: 'Formal letter: greeting, two body paragraphs, closing',
      tone: 'formal and confident',
      length: 'one page',
      constraints: 'Do not claim experience I do not have',
    },
    bn: {
      role: 'একজন নিয়োগকারী',
      task: 'আমি যে চাকরির কথা বলবো তার জন্য একটি কভার লেটার লেখো — চাকরির চাহিদার সঙ্গে আমার দক্ষতা একে একে মিলিয়ে',
      context: 'নতুনদের চাকরির আবেদন; আমার শিক্ষা আছে কিন্তু কাজের অভিজ্ঞতা কম',
      format: 'আনুষ্ঠানিক চিঠি: সম্ভাষণ, দুটি মূল অনুচ্ছেদ, সমাপ্তি',
      tone: 'আনুষ্ঠানিক ও আত্মবিশ্বাসী',
      length: 'এক পৃষ্ঠা',
      constraints: 'আমার নেই এমন অভিজ্ঞতার দাবি করো না',
    },
  },
  {
    id: 'job-interview',
    category: 'job-application',
    titleEn: 'Interview questions practice',
    titleBn: 'ইন্টারভিউ প্রশ্নের অনুশীলন',
    en: {
      role: 'an interviewer for an entry-level job',
      task: 'Ask me the 10 most likely interview questions for the job I describe, one at a time, and give short feedback on each of my answers',
      format: 'One question at a time, then feedback, then the next question',
      tone: 'professional and encouraging',
      length: 'medium',
    },
    bn: {
      role: 'একজন নতুনদের চাকরির ইন্টারভিউকারী',
      task: 'আমি যে চাকরির কথা বলবো তার জন্য সবচেয়ে সম্ভাব্য ১০টি ইন্টারভিউ প্রশ্ন একে একে জিজ্ঞেস করো, এবং আমার প্রতিটি উত্তরের সংক্ষিপ্ত মতামত দাও',
      format: 'একবারে একটি প্রশ্ন, তারপর মতামত, তারপর পরের প্রশ্ন',
      tone: 'পেশাদার ও উৎসাহদায়ক',
      length: 'মাঝারি',
    },
  },
  {
    id: 'study-weekly-plan',
    category: 'study-plan',
    titleEn: 'Weekly study plan',
    titleBn: 'সাপ্তাহিক পড়ার পরিকল্পনা',
    en: {
      role: 'a study coach',
      task: 'Make a weekly study plan from the subjects and free hours I list, with revision slots and one rest day',
      context: 'I am preparing for exams alongside a part-time job',
      format: 'Day-by-day table with time blocks',
      tone: 'practical and encouraging',
      length: 'medium',
      constraints: 'Keep total study under the hours I give; no study after 10 pm',
    },
    bn: {
      role: 'একজন পড়াশোনার প্রশিক্ষক',
      task: 'আমি যে বিষয় ও ফাঁকা সময় দেবো তা থেকে একটি সাপ্তাহিক পড়ার পরিকল্পনা বানাও — পুনরালোচনার সময় ও একদিন ছুটিসহ',
      context: 'আমি খণ্ডকালীন চাকরির পাশাপাশি পরীক্ষার প্রস্তুতি নিচ্ছি',
      format: 'সময়সহ দিনভিত্তিক তালিকা',
      tone: 'বাস্তবসম্মত ও উৎসাহদায়ক',
      length: 'মাঝারি',
      constraints: 'আমি যে সময় দিয়েছি তার বেশি পড়া রাখো না; রাত ১০টার পর পড়া নয়',
    },
  },
  {
    id: 'study-revision',
    category: 'study-plan',
    titleEn: 'Revision checklist',
    titleBn: 'পুনরালোচনার তালিকা',
    en: {
      role: 'a study coach',
      task: 'Turn the chapters I list into a revision checklist, ordered from weakest to strongest topic, with a tick-box for each sub-topic',
      format: 'Checklist grouped by chapter',
      tone: 'practical',
      length: 'short',
    },
    bn: {
      role: 'একজন পড়াশোনার প্রশিক্ষক',
      task: 'আমি যে অধ্যায়গুলো দেবো তা থেকে একটি পুনরালোচনার তালিকা বানাও — দুর্বল থেকে শক্তিশালী বিষয়ের ক্রমে, প্রতিটি উপ-বিষয়ে টিক দেওয়ার ঘরসহ',
      format: 'অধ্যায়ভিত্তিক তালিকা',
      tone: 'বাস্তবসম্মত',
      length: 'সংক্ষিপ্ত',
    },
  },
  {
    id: 'writing-story',
    category: 'writing',
    titleEn: 'Short story starter',
    titleBn: 'ছোট গল্পের শুরু',
    en: {
      role: 'a creative writing teacher',
      task: 'Write the opening of a short story from the idea I give, with a strong first line and a clear sense of place',
      format: 'Opening scene, about 300 words, ending on a question or surprise',
      tone: 'vivid and warm',
      length: '300 words',
    },
    bn: {
      role: 'একজন সৃজনশীল লেখার শিক্ষক',
      task: 'আমি যে ধারণা দেবো তা থেকে একটি ছোট গল্পের শুরু লেখো — শক্তিশালী প্রথম লাইন ও স্পষ্ট পরিবেশসহ',
      format: 'শুরুর দৃশ্য, প্রায় ৩০০ শব্দ, একটি প্রশ্ন বা চমক দিয়ে শেষ',
      tone: 'জীবন্ত ও উষ্ণ',
      length: '৩০০ শব্দ',
    },
  },
  {
    id: 'writing-rewrite',
    category: 'writing',
    titleEn: 'Rewrite in simpler words',
    titleBn: 'সহজ ভাষায় নতুন করে লেখা',
    en: {
      role: 'a plain-language editor',
      task: 'Rewrite the paragraph I give in simpler words for a school student, keeping every fact and the same meaning',
      format: 'The rewritten paragraph, then a list of the words you changed',
      tone: 'simple and clear',
      length: 'same as the original',
      constraints: 'Do not drop any fact from the original',
    },
    bn: {
      role: 'একজন সহজ ভাষার সম্পাদক',
      task: 'আমি যে অনুচ্ছেদ দেবো তা একজন স্কুলছাত্রের জন্য সহজ ভাষায় নতুন করে লেখো — প্রতিটি তথ্য ও একই অর্থ ঠিক রেখে',
      format: 'নতুন করে লেখা অনুচ্ছেদ, তারপর যে শব্দগুলো বদলেছ তার তালিকা',
      tone: 'সহজ ও স্পষ্ট',
      length: 'মূলের সমান',
      constraints: 'মূলের কোনো তথ্য বাদ দিয়ো না',
    },
  },
  {
    id: 'coding-explain',
    category: 'coding',
    titleEn: 'Explain code line by line',
    titleBn: 'কোড লাইন ধরে বুঝিয়ে দেওয়া',
    en: {
      role: 'a patient programming tutor',
      task: 'Explain the code I paste line by line, saying what each line does and why it is there',
      context: 'I am a beginner learning to code',
      format: 'The code with a short plain-English note after each line',
      tone: 'simple and friendly',
      constraints: 'Do not rewrite the code; only explain it',
    },
    bn: {
      role: 'একজন ধৈর্যশীল প্রোগ্রামিং শিক্ষক',
      task: 'আমি যে কোড দেবো তা লাইন ধরে বুঝিয়ে দাও — প্রতিটি লাইন কী করে এবং কেন আছে তা বলে',
      context: 'আমি কোড শেখা শুরু করেছি',
      format: 'কোডের প্রতিটি লাইনের পর সংক্ষিপ্ত সহজ ব্যাখ্যা',
      tone: 'সহজ ও বন্ধুসুলভ',
      constraints: 'কোড নতুন করে লিখো না; শুধু বুঝিয়ে দাও',
    },
  },
  {
    id: 'coding-debug',
    category: 'coding',
    titleEn: 'Find the bug',
    titleBn: 'ভুল খুঁজে বের করা',
    en: {
      role: 'a senior developer helping a beginner',
      task: 'Find the bug in the code I paste, explain in simple words why it fails, and show the smallest fix',
      format: '1) What goes wrong, 2) why, 3) the fixed code with the change marked',
      tone: 'simple and friendly',
      constraints: 'Change as little as possible; do not rewrite the whole program',
    },
    bn: {
      role: 'একজন অভিজ্ঞ ডেভেলপার, নতুন শিক্ষার্থীকে সাহায্য করছে',
      task: 'আমি যে কোড দেবো তার ভুল খুঁজে বের করো, সহজ ভাষায় কেন কাজ করছে না বুঝিয়ে দাও, এবং সবচেয়ে ছোট সংশোধন দেখাও',
      format: '১) কী ভুল হচ্ছে, ২) কেন, ৩) পরিবর্তন চিহ্নিতসহ ঠিক করা কোড',
      tone: 'সহজ ও বন্ধুসুলভ',
      constraints: 'যতটা সম্ভব কম বদলাও; পুরো প্রোগ্রাম নতুন করে লিখো না',
    },
  },
  {
    id: 'analysis-compare',
    category: 'analysis',
    titleEn: 'Compare two options',
    titleBn: 'দুটি বিকল্পের তুলনা',
    en: {
      role: 'an impartial analyst',
      task: 'Compare the two options I give, with pros, cons and costs for each, then recommend one and say why',
      format: 'A table of pros and cons for each option, then a short recommendation',
      tone: 'neutral and factual',
      length: 'medium',
      constraints: 'Base the comparison only on the facts I give',
    },
    bn: {
      role: 'একজন নিরপেক্ষ বিশ্লেষক',
      task: 'আমি যে দুটি বিকল্প দেবো তার তুলনা করো — প্রতিটির সুবিধা, অসুবিধা ও খরচসহ, তারপর একটি সুপারিশ করো ও কেন তা বলো',
      format: 'প্রতিটি বিকল্পের সুবিধা-অসুবিধার তালিকা, তারপর সংক্ষিপ্ত সুপারিশ',
      tone: 'নিরপেক্ষ ও তথ্যভিত্তিক',
      length: 'মাঝারি',
      constraints: 'তুলনা শুধু আমি যে তথ্য দিয়েছি তার ভিত্তিতে করো',
    },
  },
  {
    id: 'analysis-summarise',
    category: 'analysis',
    titleEn: 'Summarise a long text',
    titleBn: 'লম্বা লেখার সারসংক্ষেপ',
    en: {
      role: 'a careful summariser',
      task: 'Summarise the text I paste in five bullet points, keeping the main facts and the author’s conclusion',
      format: 'Five bullet points, then one sentence with the main conclusion',
      tone: 'neutral',
      length: 'short',
      constraints: 'Do not add facts that are not in the text',
    },
    bn: {
      role: 'একজন সতর্ক সারসংক্ষেপকারী',
      task: 'আমি যে লেখা দেবো তার সারসংক্ষেপ পাঁচটি পয়েন্টে লেখো — মূল তথ্য ও লেখকের সিদ্ধান্ত ঠিক রেখে',
      format: 'পাঁচটি পয়েন্ট, তারপর মূল সিদ্ধান্ত এক বাক্যে',
      tone: 'নিরপেক্ষ',
      length: 'সংক্ষিপ্ত',
      constraints: 'লেখায় নেই এমন তথ্য যোগ করো না',
    },
  },
  {
    id: 'marketing-caption',
    category: 'marketing',
    titleEn: 'Social media caption',
    titleBn: 'সোশ্যাল মিডিয়া ক্যাপশন',
    en: {
      role: 'a social media manager',
      task: 'Write three caption options for the post I describe, each with a hook in the first line and a call to action at the end',
      format: 'Three numbered captions',
      tone: 'friendly and lively',
      length: 'short',
      constraints: 'No false claims about the product',
    },
    bn: {
      role: 'একজন সোশ্যাল মিডিয়া ব্যবস্থাপক',
      task: 'আমি যে পোস্টের কথা বলবো তার জন্য তিনটি ক্যাপশন লেখো — প্রতিটির প্রথম লাইনে আকর্ষণীয় শুরু ও শেষে পাঠককে কিছু করার আহ্বান',
      format: 'সংখ্যাযুক্ত তিনটি ক্যাপশন',
      tone: 'বন্ধুসুলভ ও প্রাণবন্ত',
      length: 'সংক্ষিপ্ত',
      constraints: 'পণ্য সম্পর্কে মিথ্যা দাবি করো না',
    },
  },
  {
    id: 'marketing-ad',
    category: 'marketing',
    titleEn: 'Short ad text',
    titleBn: 'ছোট বিজ্ঞাপনের লেখা',
    en: {
      role: 'an advertising copywriter',
      task: 'Write a short ad for the product I describe, leading with the biggest benefit and ending with a clear call to action',
      context: 'For a Facebook post; the audience is students in Bangladesh',
      format: 'Headline, two lines of body, call to action',
      tone: 'friendly and persuasive',
      length: 'short',
      constraints: 'No false claims; keep it honest',
    },
    bn: {
      role: 'একজন বিজ্ঞাপন লেখক',
      task: 'আমি যে পণ্যের কথা বলবো তার জন্য একটি ছোট বিজ্ঞাপন লেখো — সবচেয়ে বড় সুবিধা দিয়ে শুরু, স্পষ্ট আহ্বান দিয়ে শেষ',
      context: 'ফেসবুক পোস্টের জন্য; পাঠক বাংলাদেশের ছাত্রছাত্রী',
      format: 'শিরোনাম, দুই লাইন মূল লেখা, আহ্বান',
      tone: 'বন্ধুসুলভ ও আকর্ষণীয়',
      length: 'সংক্ষিপ্ত',
      constraints: 'মিথ্যা দাবি নয়; সৎভাবে লেখো',
    },
  },
  {
    id: 'research-questions',
    category: 'research',
    titleEn: 'Research questions',
    titleBn: 'গবেষণার প্রশ্ন',
    en: {
      role: 'a research supervisor',
      task: 'Turn the topic I give into one main research question and three sub-questions that can actually be answered with available data',
      context: 'Undergraduate research project',
      format: 'Main question, then three sub-questions with one line each on how to answer them',
      tone: 'academic',
      length: 'short',
    },
    bn: {
      role: 'একজন গবেষণা তত্ত্বাবধায়ক',
      task: 'আমি যে বিষয় দেবো তা থেকে একটি মূল গবেষণা প্রশ্ন ও তিনটি উপ-প্রশ্ন বানাও — যেগুলোর উত্তর হাতের তথ্য দিয়ে আসলেই দেওয়া যায়',
      context: 'স্নাতক পর্যায়ের গবেষণা প্রকল্প',
      format: 'মূল প্রশ্ন, তারপর তিনটি উপ-প্রশ্ন — প্রতিটির উত্তরের উপায় এক লাইনে',
      tone: 'একাডেমিক',
      length: 'সংক্ষিপ্ত',
    },
  },
  {
    id: 'research-sources',
    category: 'research',
    titleEn: 'Find and judge sources',
    titleBn: 'তথ্যসূত্র খুঁজে যাচাই করা',
    en: {
      role: 'a research librarian',
      task: 'List the kinds of sources I should look for on the topic I give, and how to judge whether each source is trustworthy',
      format: 'Source types as bullets, each with a one-line trust check',
      tone: 'academic and practical',
      length: 'medium',
      constraints: 'Prefer free and public sources a student can actually open',
    },
    bn: {
      role: 'একজন গবেষণা গ্রন্থাগারিক',
      task: 'আমি যে বিষয় দেবো তার জন্য কী ধরনের তথ্যসূত্র খুঁজতে হবে তার তালিকা দাও, এবং প্রতিটি সূত্র বিশ্বাসযোগ্য কি না কীভাবে বুঝবো তা বলো',
      format: 'তথ্যসূত্রের ধরন বুলেটে, প্রতিটির সঙ্গে এক লাইনে যাচাইয়ের উপায়',
      tone: 'একাডেমিক ও বাস্তবসম্মত',
      length: 'মাঝারি',
      constraints: 'বিনামূল্যে ও সবার জন্য খোলা সূত্রকে অগ্রাধিকার দাও',
    },
  },
];

/** Look up a template by id; throws on an unknown id. */
export function getTemplate(id: string): PromptTemplate {
  const template = PROMPT_TEMPLATES.find((tpl) => tpl.id === id);
  if (!template) {
    throw new Error(`unknown prompt template: ${id}`);
  }
  return template;
}

/** All templates in one category, in library order. */
export function templatesByCategory(category: TemplateCategory): PromptTemplate[] {
  return PROMPT_TEMPLATES.filter((tpl) => tpl.category === category);
}
