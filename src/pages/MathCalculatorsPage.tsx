// Eduvelto — Mathematics calculator hub (15 Dec 2026).
//
// One indexable landing page for the number-theory / ratio tools
// people actually search for (factor calculator, prime number
// checker, proportion calculator, LCM & GCF/HCF). The calculators
// themselves stay the existing tool pages — this hub explains when
// to use each one, shows a worked step-by-step example for each,
// and links straight into them. No duplicate calculator logic.

import { Link } from '../components/LangLink';
import { Breadcrumb } from '../components/Breadcrumb';
import { PageShell } from '../components/PageShell';
import { ToolIcon } from '../components/ToolIcon';
import { useLanguage } from '../i18n/LanguageContext';
import { toolBySlug } from '../lib/toolsMeta';

interface MathToolCard {
  slug: string;
  useBn: string;
  useEn: string;
  stepsBn: string[];
  stepsEn: string[];
}

const CARDS: MathToolCard[] = [
  {
    slug: 'factor-calculator',
    useBn: 'কোনো সংখ্যার সব গুণনীয়ক ও মৌলিক উৎপাদক দরকার হলে।',
    useEn: 'Use it when you need every factor of a number and its prime factorization.',
    stepsBn: [
      '36 লিখুন।',
      '1 থেকে √36 = 6 পর্যন্ত ভাগ করে দেখুন: 1, 2, 3, 4 ও 6 নিঃশেষে ভাগ করে।',
      'জোড়াগুলো থেকে সব গুণনীয়ক পাবেন: 1, 2, 3, 4, 6, 9, 12, 18, 36।',
      'মৌলিক উৎপাদক: 36 = 2 × 2 × 3 × 3 = 2² × 3²।',
    ],
    stepsEn: [
      'Enter 36.',
      'Test divisors from 1 to √36 = 6: 1, 2, 3, 4 and 6 divide it exactly.',
      'The factor pairs give every factor: 1, 2, 3, 4, 6, 9, 12, 18, 36.',
      'Prime factorization: 36 = 2 × 2 × 3 × 3 = 2² × 3².',
    ],
  },
  {
    slug: 'prime-number-checker',
    useBn: 'কোনো সংখ্যা মৌলিক কি না, আর তার আগের ও পরের মৌলিক সংখ্যা জানতে।',
    useEn: 'Use it to check whether a number is prime, with the previous and next primes.',
    stepsBn: [
      '91 লিখুন।',
      '√91 ≈ 9.5, তাই 9 পর্যন্ত মৌলিক সংখ্যা দিয়ে ভাগ করে দেখুন: 2, 3, 5, 7।',
      '91 ÷ 7 = 13 — নিঃশেষে ভাগ যায়, তাই 91 মৌলিক নয়।',
      'আগের মৌলিক সংখ্যা 89, পরেরটি 97।',
    ],
    stepsEn: [
      'Enter 91.',
      '√91 ≈ 9.5, so test the primes up to 9: 2, 3, 5 and 7.',
      '91 ÷ 7 = 13 exactly, so 91 is not prime.',
      'The previous prime is 89 and the next prime is 97.',
    ],
  },
  {
    slug: 'proportion-calculator',
    useBn: 'a : b = c : x আকারের সমানুপাতে অজানা মান বের করতে — রেসিপি, স্কেল ও দামের হিসাবে।',
    useEn: 'Use it to solve a : b = c : x proportions — recipes, map scales and unit prices.',
    stepsBn: [
      '3 : 4 = 9 : x লিখুন।',
      'বজ্রগুণন করুন: 3 × x = 4 × 9 = 36।',
      'দুই পাশে 3 দিয়ে ভাগ করুন: x = 36 ÷ 3 = 12।',
      'যাচাই: 3/4 = 0.75 এবং 9/12 = 0.75 — অনুপাত দুটি সমান।',
    ],
    stepsEn: [
      'Enter 3 : 4 = 9 : x.',
      'Cross-multiply: 3 × x = 4 × 9 = 36.',
      'Divide both sides by 3: x = 36 ÷ 3 = 12.',
      'Check: 3/4 = 0.75 and 9/12 = 0.75 — the ratios match.',
    ],
  },
  {
    slug: 'lcm-hcf-calculator',
    useBn: 'দুই বা ততোধিক সংখ্যার লসাগু (LCM) ও গসাগু (GCF/HCF/GCD) একসঙ্গে বের করতে।',
    useEn: 'Use it to find the LCM and the GCF (also called HCF or GCD) of two or more numbers together.',
    stepsBn: [
      '12 ও 18 লিখুন।',
      'মৌলিক উৎপাদক: 12 = 2² × 3 এবং 18 = 2 × 3²।',
      'গসাগু (GCF): সাধারণ উৎপাদকের ছোট ঘাত — 2 × 3 = 6।',
      'লসাগু (LCM): সব উৎপাদকের বড় ঘাত — 2² × 3² = 36।',
    ],
    stepsEn: [
      'Enter 12 and 18.',
      'Prime factorizations: 12 = 2² × 3 and 18 = 2 × 3².',
      'GCF: take the smaller power of each shared prime — 2 × 3 = 6.',
      'LCM: take the larger power of every prime — 2² × 3² = 36.',
    ],
  },
];

const FAQ = [
  {
    qBn: 'GCF, HCF আর GCD কি একই জিনিস?',
    aBn: 'হ্যাঁ। GCF (Greatest Common Factor), HCF (Highest Common Factor) ও GCD (Greatest Common Divisor) একই হিসাবের তিনটি নাম — বাংলায় গসাগু। Eduvelto-র লসাগু ও গসাগু ক্যালকুলেটরেই তিনটি নামের হিসাব পাবেন, আলাদা টুল লাগবে না।',
    qEn: 'Are GCF, HCF and GCD the same thing?',
    aEn: 'Yes. GCF (Greatest Common Factor), HCF (Highest Common Factor) and GCD (Greatest Common Divisor) are three names for the same calculation. Eduvelto’s LCM & HCF calculator covers all three names — no separate tool is needed.',
  },
  {
    qBn: 'কোন ক্যালকুলেটরটি কখন ব্যবহার করব?',
    aBn: 'সব গুণনীয়ক বা মৌলিক উৎপাদক চাইলে গুণনীয়ক ক্যালকুলেটর, সংখ্যা মৌলিক কি না জানতে মৌলিক সংখ্যা পরীক্ষক, অনুপাতের অজানা মানের জন্য সমানুপাত ক্যালকুলেটর, আর লসাগু-গসাগুর জন্য লসাগু ও গসাগু ক্যালকুলেটর ব্যবহার করুন।',
    qEn: 'Which calculator should I use when?',
    aEn: 'Use the Factor Calculator for all factors or prime factorization, the Prime Number Checker to test primality, the Proportion Calculator for an unknown value in a ratio, and the LCM & HCF Calculator for least common multiples and greatest common factors.',
  },
  {
    qBn: 'এই ক্যালকুলেটরগুলো কি ফ্রি?',
    aBn: 'হ্যাঁ, সবগুলোই ফ্রি এবং লগইন লাগে না। হিসাব আপনার ব্রাউজারেই হয় — কোনো সংখ্যা সার্ভারে পাঠানো হয় না।',
    qEn: 'Are these calculators free?',
    aEn: 'Yes, all of them are free and need no login. The calculation runs in your browser — no number is sent to a server.',
  },
];

export default function MathCalculatorsPage() {
  const { lang, t } = useLanguage();
  const bn = lang === 'bn';

  return (
    <PageShell
      titleBn="গণিত ক্যালকুলেটর — গুণনীয়ক, মৌলিক সংখ্যা, সমানুপাত, লসাগু ও গসাগু"
      titleEn="Math Calculators — Factors, Primes, Proportion, LCM & GCF"
      wide
    >
      <Breadcrumb
        items={[
          { label: bn ? 'টুলস' : 'Tools', to: '/tools' },
          { label: bn ? 'গণিত ক্যালকুলেটর' : 'Math Calculators' },
        ]}
      />
      <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--ink)', maxWidth: 820 }}>
        {t({
          bn: 'স্কুল, কলেজ ও চাকরির পরীক্ষার গণিতে সবচেয়ে বেশি দরকার পড়ে এই চারটি হিসাব: গুণনীয়ক ও মৌলিক উৎপাদক, মৌলিক সংখ্যা যাচাই, সমানুপাত, আর লসাগু ও গসাগু (GCF/HCF)। নিচে প্রতিটির জন্য ধাপে ধাপে করা উদাহরণ দেওয়া আছে — তারপর সরাসরি ক্যালকুলেটরে গিয়ে নিজের সংখ্যা বসিয়ে হিসাব করুন।',
          en: 'Four calculations come up again and again in school, college and job-exam mathematics: factors and prime factorization, prime checking, proportion, and LCM with GCF/HCF. Below is a step-by-step worked example for each — then open the calculator and enter your own numbers.',
        })}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: 16,
          marginTop: 20,
        }}
      >
        {CARDS.map((card) => {
          const tool = toolBySlug(card.slug);
          if (!tool) return null;
          return (
            <section
              key={card.slug}
              style={{
                background: 'var(--card)',
                border: '1px solid var(--line)',
                borderRadius: 12,
                padding: 18,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ToolIcon slug={card.slug} category={tool.category} size={44} />
                <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 19, color: 'var(--heading)', margin: 0 }}>
                  {bn ? tool.titleBn : tool.titleEn}
                </h2>
              </div>
              <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--ink)', margin: '12px 0 8px' }}>
                {bn ? card.useBn : card.useEn}
              </p>
              <ol style={{ margin: '0 0 14px', paddingLeft: 22, fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>
                {(bn ? card.stepsBn : card.stepsEn).map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <Link
                to={`/tools/${card.slug}`}
                style={{
                  display: 'inline-block',
                  background: 'var(--forest)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 15,
                  padding: '10px 18px',
                  borderRadius: 9,
                  textDecoration: 'none',
                }}
              >
                {bn ? 'ক্যালকুলেটর খুলুন' : 'Open the calculator'}
              </Link>
            </section>
          );
        })}
      </div>

      <section aria-labelledby="math-hub-faq" style={{ marginTop: 32, maxWidth: 820 }}>
        <h2
          id="math-hub-faq"
          style={{ fontFamily: 'var(--font-head)', fontSize: 22, color: 'var(--heading)', margin: '0 0 12px' }}
        >
          {bn ? 'সাধারণ প্রশ্ন' : 'Common questions'}
        </h2>
        {FAQ.map((item) => (
          <div key={item.qEn} style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, color: 'var(--heading)', margin: '0 0 4px' }}>
              {bn ? item.qBn : item.qEn}
            </h3>
            <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
              {bn ? item.aBn : item.aEn}
            </p>
          </div>
        ))}
        <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>
          {bn ? 'আরও গণিতের জন্য দেখুন ' : 'For more mathematics, see '}
          <Link to="/tools/math-physics-formulas" style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
            {bn ? 'গণিত ও পদার্থবিজ্ঞানের সূত্র' : 'Math & Physics Formulas'}
          </Link>
          {bn ? ' আর ' : ' and the '}
          <Link to="/tools/scientific-calculator" style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
            {bn ? 'বৈজ্ঞানিক ক্যালকুলেটর' : 'Scientific Calculator'}
          </Link>
          {bn ? '।' : '.'}
        </p>
      </section>
    </PageShell>
  );
}
