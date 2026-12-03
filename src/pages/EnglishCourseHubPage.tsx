// Eduvelto — English Course hub (Batch 6, 3 Dec 2026).
//
// Speak IS the English course now — the Academy (Levels 1–2,
// grammar hub, Academy certificate) is gone. This page is a thin
// wrapper: /english-course renders the Speak hub directly (units
// grouped by the 4 Speak levels, progress, XP/streak) — no second
// hub design, no double course.

import SpeakHubPage from './speak/SpeakHubPage';

export default function EnglishCourseHubPage() {
  return <SpeakHubPage />;
}
