// Eduvelto — English Course Level 1: Picture Description
// (Worker C, 30 Nov 2026).
//
// Route (central integration): /english-course/level-1/picture-description
// under /:lang. Scenes are described IN WORDS (Bangla + English) —
// no external image is hotlinked and no new image file was made.
// The learner reads the scene, answers the prompt questions aloud
// in English, then checks the model sentences. Static data only.

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { PICTURE_SCENES } from '../lib/englishCourse';

export default function EnglishCoursePicturePage() {
  const { lang } = useLanguage();
  return (
    <PageShell titleBn="ছবি বর্ণনা — লেভেল ১" titleEn="Picture Description — Level 1" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'লেভেল ১ — বেসিক' : 'Level 1 — Basic', to: '/english-course/level-1' },
          { label: lang === 'bn' ? 'ছবি বর্ণনা' : 'Picture Description' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'প্রতিটি দৃশ্য শব্দে বর্ণনা করা আছে। প্রথমে দৃশ্যটি পড়ুন, তারপর প্রশ্নগুলোর উত্তর জোরে ইংরেজিতে বলুন, শেষে নমুনা বাক্যগুলোর সঙ্গে মিলিয়ে দেখুন। "There is / There are" দিয়ে শুরু করুন — ১২ নম্বর পাঠে নিয়মটি আছে।'
          : 'Each scene is described in words. First read the scene, then answer the prompt questions aloud in English, then check the model sentences. Start with "There is / There are" — the rule is in lesson 12.'}
      </p>
      <div style={{ display: 'grid', gap: 16 }}>
        {PICTURE_SCENES.map((scene) => (
          <Card key={scene.slug}>
            <h2 style={{ fontSize: 19, margin: '0 0 10px', color: 'var(--heading)' }}>
              {lang === 'bn' ? scene.titleBn : scene.titleEn}
            </h2>
            {(lang === 'bn' ? scene.sceneBn : scene.sceneEn).map((p, i) => (
              <p key={i} style={{ fontSize: 15, lineHeight: 1.75, margin: '0 0 10px' }}>{p}</p>
            ))}
            <h3 style={{ fontSize: 16, margin: '16px 0 8px' }}>
              {lang === 'bn' ? 'প্রশ্ন — জোরে উত্তর দিন' : 'Questions — answer aloud'}
            </h3>
            <ul style={{ margin: '0 0 12px', paddingLeft: 20, lineHeight: 1.8, fontSize: 15 }}>
              {(lang === 'bn' ? scene.promptsBn : scene.promptsEn).map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
            <h3 style={{ fontSize: 16, margin: '16px 0 8px' }}>
              {lang === 'bn' ? 'নমুনা বাক্য' : 'Model sentences'}
            </h3>
            <div style={{ display: 'grid', gap: 6 }}>
              {scene.modelSentences.map((s, i) => (
                <p key={i} style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>
                  <strong>{s.en}</strong> — {s.bn}
                </p>
              ))}
            </div>
            <h3 style={{ fontSize: 16, margin: '16px 0 8px' }}>
              {lang === 'bn' ? 'কাজের শব্দ' : 'Useful words'}
            </h3>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8 }}>
              {scene.usefulWords.map((w) => `${w.en} (${w.bn})`).join(' · ')}
            </p>
          </Card>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
        <LinkButton to="/english-course/level-1/lesson/picture-description-basics" variant="outline">
          {lang === 'bn' ? '১২ নম্বর পাঠ: ছবি বর্ণনা করা' : 'Lesson 12: Describing a Picture'}
        </LinkButton>
        <LinkButton to="/english-course/level-1/challenges" variant="primary">
          {lang === 'bn' ? 'বলার চ্যালেঞ্জ →' : 'Speaking challenges →'}
        </LinkButton>
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <Link to="/english-course/level-1">{lang === 'bn' ? 'লেভেল ১-এ ফিরে যান' : 'Back to Level 1'}</Link>
      </p>
    </PageShell>
  );
}
