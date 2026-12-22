// Lane 5 thin enrichment guard (22 Dec 2026): the next-12 thinnest
// tool guides and the next hub/trust batch must keep their added
// bn+en sections. Word-count method: title+intro+howTo+formula+
// example+faq whitespace tokens over indexable tools (TOOLS_META
// minus riskyTools); bn<180 went 66 -> 54 with this patch.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (rel: string) => readFileSync(join(process.cwd(), rel), 'utf8');

const TOOL_MARKERS: [string, string][] = [
  ['কোন ফরম্যাটের ভিডিও বাছা যাবে', 'Which video formats can I choose'],
  ['দুটি তারিখের মধ্যে কত দিন', 'Can JDNs tell me the days between'],
  ['সুর ও ভলিউম কি বদলানো যায়', 'Can I change the pitch and volume'],
  ['ডাউনলোডে কত সময় লাগবে', 'Can this estimate a download time'],
  ['মক্কা থেকে দূরত্বও কি দেখায়', 'Does it also show the distance to Makkah'],
  ['সাধারণ কোণগুলো রেডিয়ানে', 'What are the common angles in radians'],
  ['নম্বর খুঁজব কীভাবে', 'How do I find a number'],
  ['রক্তচাপের mmHg মান', 'What is a blood-pressure mmHg value'],
  ['সাইটের নাম, লেখক ও কীওয়ার্ডের ঘরগুলো', 'Are the site name, author and keyword fields'],
  ['লিংকটি আসল সরকারি সাইটের কি না', 'How do I know a link is really an official site'],
  ['পরীক্ষার সময় মিনিটে বদলাতে', 'Is it useful for exam durations'],
  ['PPI ছাড়া আর কী কী দেখায়', 'What else does it show besides PPI'],
];

describe('lane5 thin tools + trust enrichment', () => {
  it('tool guides carry the added FAQ in bn and en', () => {
    const src = read('src/lib/toolsGuides.ts');
    for (const [bn, en] of TOOL_MARKERS) {
      expect(src).toContain(bn);
      expect(src).toContain(en);
    }
  });

  it('trust pages carry the added sections in bn and en', () => {
    expect(read('src/pages/CertificatePolicyPage.tsx')).toContain('সার্টিফিকেট যাচাই করবেন কীভাবে');
    expect(read('src/pages/CertificatePolicyPage.tsx')).toContain('How to verify a certificate');
    expect(read('src/pages/ContentAccuracyPage.tsx')).toContain('ভুল জানালে কী কী লিখবেন');
    expect(read('src/pages/ContentAccuracyPage.tsx')).toContain('What to include when reporting a mistake');
    expect(read('src/pages/CopyrightPolicyPage.tsx')).toContain('অনুমতি চাইলে বা অভিযোগ জানালে');
    expect(read('src/pages/CopyrightPolicyPage.tsx')).toContain('What to write when asking permission');
  });

  it('faq content carries the added questions in bn and en', () => {
    const src = read('src/lib/faqContent.ts');
    expect(src).toContain('খবরের তথ্য কোথা থেকে আসে');
    expect(src).toContain('Where does the news information come from');
    expect(src).toContain('কোনো লিংক কাজ না করলে');
    expect(src).toContain('What if a link does not work');
  });
});
