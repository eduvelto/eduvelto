// Eduvelto app — Edu Studio starter templates (v0.2.8; grown to 12 in
// the held bundle, 11 Dec 2026 — mockup categories plus admission
// notice, result celebration, job circular, book cover, Eid poster
// and coaching banner).
//
// 36 templates as editable layer JSON — real Design objects, no image
// assets, so every layer stays editable after loading. Template text
// is design content (user-editable), not UI copy.

import {
  createChartLayer,
  createDesign,
  createShapeLayer,
  createStickerLayer,
  createTableLayer,
  createTextLayer,
  type StudioDesign,
} from './appStudio';

export interface StudioTemplate {
  id: string;
  name: string;
  /** Short English description shown on the template card. */
  about: string;
  design: StudioDesign;
}

function examNotice(): StudioDesign {
  const d = createDesign('Exam Notice Poster', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 1080, h: 280, fill: '#2563eb' }),
    createTextLayer({ text: 'EDUVELTO', x: 80, y: 56, w: 920, h: 48, size: 40, color: '#ffffff', bold: true, align: 'left', font: 'Montserrat' }),
    createTextLayer({ text: 'EXAM NOTICE', x: 80, y: 120, w: 920, h: 110, size: 96, color: '#ffffff', bold: true, align: 'left', font: 'Montserrat' }),
    createShapeLayer('rect', { x: 80, y: 300, w: 160, h: 10, fill: '#d9a441' }),
    createTextLayer({ text: 'Final Examination 2026', x: 80, y: 360, w: 920, h: 70, size: 56, color: '#0f172a', bold: true, align: 'left', font: 'Hind Siliguri' }),
    createTextLayer({
      text: 'All students are requested to collect their admit cards from the office before the exam date. Bring your ID card on exam day.',
      x: 80, y: 460, w: 920, h: 220, size: 40, color: '#334155', bold: false, align: 'left', font: 'Hind Siliguri', lineHeight: 1.5,
    }),
    createTextLayer({ text: 'Exam starts: 13 December 2026 • 1:00 PM', x: 80, y: 720, w: 920, h: 60, size: 40, color: '#2563eb', bold: true, align: 'left', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'Venue: Main Campus Hall', x: 80, y: 800, w: 920, h: 60, size: 40, color: '#0f172a', bold: false, align: 'left', font: 'Hind Siliguri' }),
    createShapeLayer('rect', { x: 0, y: 1290, w: 1080, h: 60, fill: '#1e293b' }),
    createTextLayer({ text: 'eduvelto.com', x: 80, y: 1302, w: 920, h: 40, size: 32, color: '#ffffff', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function eduFest(): StudioDesign {
  const d = createDesign('Education Festival Poster', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'gradient', from: '#1e293b', to: '#7c3aed' };
  d.layers = [
    createTextLayer({ text: 'EDUVELTO', x: 90, y: 180, w: 900, h: 60, size: 44, color: '#fbbf24', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'FEST 2027', x: 90, y: 260, w: 900, h: 180, size: 150, color: '#ffffff', bold: true, align: 'center', font: 'Poppins', shadowColor: '#0f172a', shadowBlur: 8 }),
    createTextLayer({ text: 'Education Festival • Poster Design', x: 90, y: 470, w: 900, h: 60, size: 40, color: '#ffffff', bold: false, align: 'center', font: 'Hind Siliguri' }),
    createStickerLayer('🎉', { x: 480, y: 580, w: 120, h: 120, size: 96 }),
    createShapeLayer('rect', { x: 340, y: 780, w: 400, h: 96, fill: '#2563eb' }),
    createTextLayer({ text: 'Join Now', x: 340, y: 800, w: 400, h: 60, size: 44, color: '#ffffff', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: 'Quiz • Games • Prizes', x: 90, y: 940, w: 900, h: 50, size: 36, color: '#e2e8f0', bold: false, align: 'center', font: 'Inter' }),
    createTextLayer({ text: '20 December 2026 • Main Campus', x: 90, y: 1010, w: 900, h: 50, size: 36, color: '#e2e8f0', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function facebookCover(): StudioDesign {
  const d = createDesign('Facebook Cover Design', { w: 1200, h: 628, label: 'Banner' });
  d.background = { type: 'gradient', from: '#2563eb', to: '#7c3aed' };
  d.layers = [
    createTextLayer({ text: 'EDUVELTO', x: 70, y: 70, w: 700, h: 50, size: 40, color: '#fbbf24', bold: true, align: 'left', font: 'Montserrat' }),
    createTextLayer({ text: 'Learn. Practice.', x: 70, y: 140, w: 760, h: 100, size: 84, color: '#ffffff', bold: true, align: 'left', font: 'Poppins' }),
    createTextLayer({ text: 'Succeed.', x: 70, y: 250, w: 760, h: 100, size: 84, color: '#ffffff', bold: true, align: 'left', font: 'Poppins' }),
    createTextLayer({ text: 'Free study tools, dictionary and exam prep.', x: 70, y: 380, w: 700, h: 50, size: 32, color: '#e2e8f0', bold: false, align: 'left', font: 'Inter' }),
    createShapeLayer('rect', { x: 70, y: 470, w: 120, h: 12, fill: '#fbbf24' }),
    createShapeLayer('rect', { x: 900, y: 120, w: 40, h: 388, fill: '#ffffff' }),
    createShapeLayer('circle', { x: 960, y: 220, w: 180, h: 180, fill: '#fbbf24' }),
    createTextLayer({ text: 'E', x: 960, y: 250, w: 180, h: 130, size: 110, color: '#1e293b', bold: true, align: 'center', font: 'Playfair Display' }),
  ];
  return d;
}

function birthday(): StudioDesign {
  const d = createDesign('Birthday Poster', { w: 1080, h: 1080, label: 'Square' });
  d.background = { type: 'gradient', from: '#7c3aed', to: '#ec4899' };
  d.layers = [
    createStickerLayer('🎂', { x: 460, y: 120, w: 160, h: 160, size: 130 }),
    createTextLayer({ text: 'Happy Birthday', x: 90, y: 320, w: 900, h: 130, size: 104, color: '#ffffff', bold: true, align: 'center', font: 'Pacifico', shadowColor: '#0f172a', shadowBlur: 6 }),
    createTextLayer({ text: 'Your Name Here', x: 90, y: 480, w: 900, h: 110, size: 88, color: '#ffffff', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: 'Wishing you a wonderful year ahead!', x: 90, y: 620, w: 900, h: 60, size: 40, color: '#ffffff', bold: false, align: 'center', font: 'Hind Siliguri' }),
    createStickerLayer('🎈', { x: 180, y: 760, w: 120, h: 120, size: 96 }),
    createStickerLayer('🎁', { x: 780, y: 760, w: 120, h: 120, size: 96 }),
    createTextLayer({ text: 'With love, from Eduvelto', x: 90, y: 940, w: 900, h: 50, size: 34, color: '#fbcfe8', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function quoteCard(): StudioDesign {
  const d = createDesign('Quote Card', { w: 1080, h: 1080, label: 'Square' });
  d.background = { type: 'solid', color: '#0f172a' };
  d.layers = [
    createShapeLayer('rect', { x: 60, y: 60, w: 960, h: 960, fill: '#1e293b' }),
    createTextLayer({ text: '“Education is the most powerful weapon you can use to change the world.”', x: 140, y: 300, w: 800, h: 340, size: 56, color: '#ffffff', bold: true, align: 'center', font: 'Lora', lineHeight: 1.5 }),
    createShapeLayer('rect', { x: 490, y: 700, w: 100, h: 8, fill: '#d9a441' }),
    createTextLayer({ text: '— Nelson Mandela', x: 140, y: 760, w: 800, h: 60, size: 40, color: '#fbbf24', bold: false, align: 'center', font: 'Lora' }),
    createTextLayer({ text: 'EDUVELTO', x: 140, y: 920, w: 800, h: 40, size: 30, color: '#94a3b8', bold: true, align: 'center', font: 'Montserrat' }),
  ];
  return d;
}

function coachingNotice(): StudioDesign {
  const d = createDesign('Class / Coaching Notice', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 1080, h: 240, fill: '#1e293b' }),
    createTextLayer({ text: 'ADMISSION OPEN', x: 80, y: 70, w: 920, h: 110, size: 88, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Class 8 – 10 • All Subjects', x: 80, y: 300, w: 920, h: 60, size: 44, color: '#2563eb', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({
      text: 'New batch starts soon. Limited seats — book yours today and get the first week free.',
      x: 100, y: 400, w: 880, h: 180, size: 40, color: '#334155', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5,
    }),
    createShapeLayer('rect', { x: 240, y: 620, w: 600, h: 4, fill: '#e2e8f0' }),
    createTextLayer({ text: 'Classes: Saturday – Thursday', x: 80, y: 680, w: 920, h: 56, size: 40, color: '#0f172a', bold: false, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'Time: 4:00 PM – 6:00 PM', x: 80, y: 750, w: 920, h: 56, size: 40, color: '#0f172a', bold: false, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'Contact: 01XXX-XXXXXX', x: 80, y: 820, w: 920, h: 56, size: 40, color: '#0f172a', bold: true, align: 'center', font: 'Inter' }),
    createShapeLayer('rect', { x: 340, y: 950, w: 400, h: 96, fill: '#7c3aed' }),
    createTextLayer({ text: 'Enrol Now', x: 340, y: 970, w: 400, h: 60, size: 44, color: '#ffffff', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: 'eduvelto.com', x: 80, y: 1240, w: 920, h: 44, size: 32, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function admissionNotice(): StudioDesign {
  const d = createDesign('Admission Notice 2027', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'gradient', from: '#2563eb', to: '#1e293b' };
  d.layers = [
    createTextLayer({ text: 'ADMISSION OPEN', x: 90, y: 110, w: 900, h: 120, size: 92, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Session 2027', x: 90, y: 240, w: 900, h: 60, size: 44, color: '#fbbf24', bold: true, align: 'center', font: 'Poppins' }),
    createShapeLayer('rect', { x: 460, y: 330, w: 160, h: 8, fill: '#fbbf24' }),
    createTextLayer({ text: 'HSC • SSC • Admission Test', x: 90, y: 400, w: 900, h: 60, size: 42, color: '#ffffff', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({
      text: 'Science, Arts and Commerce — experienced teachers, weekly tests and a free model exam for every new student.',
      x: 100, y: 500, w: 880, h: 180, size: 38, color: '#e2e8f0', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5,
    }),
    createShapeLayer('rect', { x: 240, y: 720, w: 600, h: 4, fill: '#ffffff' }),
    createTextLayer({ text: 'Last date to apply: 31 January 2027', x: 90, y: 780, w: 900, h: 56, size: 40, color: '#ffffff', bold: true, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'Classes start: 5 February 2027', x: 90, y: 850, w: 900, h: 56, size: 40, color: '#ffffff', bold: false, align: 'center', font: 'Inter' }),
    createShapeLayer('rect', { x: 340, y: 960, w: 400, h: 96, fill: '#fbbf24' }),
    createTextLayer({ text: 'Apply Now', x: 340, y: 980, w: 400, h: 60, size: 44, color: '#1e293b', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: 'eduvelto.com', x: 90, y: 1240, w: 900, h: 44, size: 32, color: '#cbd5e1', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function resultCelebration(): StudioDesign {
  const d = createDesign('Result Celebration', { w: 1080, h: 1080, label: 'Square' });
  d.background = { type: 'gradient', from: '#7c3aed', to: '#2563eb' };
  d.layers = [
    createStickerLayer('🎉', { x: 180, y: 110, w: 120, h: 120, size: 96 }),
    createStickerLayer('🏆', { x: 780, y: 110, w: 120, h: 120, size: 96 }),
    createTextLayer({ text: 'Congratulations!', x: 90, y: 280, w: 900, h: 120, size: 92, color: '#ffffff', bold: true, align: 'center', font: 'Poppins', shadowColor: '#0f172a', shadowBlur: 6 }),
    createTextLayer({ text: 'Your Name Here', x: 90, y: 430, w: 900, h: 110, size: 84, color: '#fbbf24', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'GPA 5.00 • SSC Examination 2026', x: 90, y: 570, w: 900, h: 60, size: 42, color: '#ffffff', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'Hard work pays off — the whole family is proud of you!', x: 90, y: 660, w: 900, h: 60, size: 38, color: '#e2e8f0', bold: false, align: 'center', font: 'Hind Siliguri' }),
    createStickerLayer('⭐', { x: 480, y: 780, w: 120, h: 120, size: 96 }),
    createTextLayer({ text: 'With love, from Eduvelto', x: 90, y: 950, w: 900, h: 50, size: 34, color: '#fbcfe8', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function jobCircular(): StudioDesign {
  const d = createDesign('Job Circular', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 1080, h: 260, fill: '#1e293b' }),
    createTextLayer({ text: 'WE ARE HIRING', x: 80, y: 60, w: 920, h: 110, size: 88, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Assistant Teacher (English)', x: 80, y: 300, w: 920, h: 70, size: 56, color: '#2563eb', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'Vacancies: 2  •  Full-time', x: 80, y: 390, w: 920, h: 56, size: 40, color: '#0f172a', bold: false, align: 'center', font: 'Inter' }),
    createTextLayer({
      text: 'Honours in English with teaching experience preferred. Fresh graduates with strong English are also welcome to apply.',
      x: 100, y: 480, w: 880, h: 180, size: 38, color: '#334155', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5,
    }),
    createShapeLayer('rect', { x: 240, y: 700, w: 600, h: 4, fill: '#e2e8f0' }),
    createTextLayer({ text: 'Salary: Negotiable', x: 80, y: 750, w: 920, h: 56, size: 40, color: '#0f172a', bold: true, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'Last date to apply: 20 December 2026', x: 80, y: 820, w: 920, h: 56, size: 40, color: '#b3261e', bold: true, align: 'center', font: 'Inter' }),
    createShapeLayer('rect', { x: 340, y: 930, w: 400, h: 96, fill: '#2563eb' }),
    createTextLayer({ text: 'Apply Now', x: 340, y: 950, w: 400, h: 60, size: 44, color: '#ffffff', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: 'Send your CV to careers@eduvelto.com', x: 80, y: 1240, w: 920, h: 44, size: 32, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function bookCover(): StudioDesign {
  const d = createDesign('Book Cover', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#0f172a' };
  d.layers = [
    createShapeLayer('rect', { x: 60, y: 60, w: 960, h: 6, fill: '#d9a441' }),
    createShapeLayer('rect', { x: 60, y: 1284, w: 960, h: 6, fill: '#d9a441' }),
    createTextLayer({ text: 'EDUVELTO', x: 90, y: 140, w: 900, h: 50, size: 36, color: '#d9a441', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Learn English', x: 90, y: 420, w: 900, h: 130, size: 110, color: '#ffffff', bold: true, align: 'center', font: 'Playfair Display' }),
    createTextLayer({ text: 'the Easy Way', x: 90, y: 560, w: 900, h: 130, size: 110, color: '#ffffff', bold: true, align: 'center', font: 'Playfair Display' }),
    createShapeLayer('rect', { x: 490, y: 730, w: 100, h: 8, fill: '#d9a441' }),
    createTextLayer({ text: 'Grammar • Vocabulary • Practice', x: 90, y: 790, w: 900, h: 60, size: 38, color: '#e2e8f0', bold: false, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'By', x: 90, y: 1020, w: 900, h: 50, size: 36, color: '#94a3b8', bold: false, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'Ali Hasan Mohammed Mizan', x: 90, y: 1080, w: 900, h: 60, size: 44, color: '#ffffff', bold: true, align: 'center', font: 'Lora' }),
  ];
  return d;
}

function eidPoster(): StudioDesign {
  const d = createDesign('Eid Poster', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'gradient', from: '#1e293b', to: '#7c3aed' };
  d.layers = [
    createStickerLayer('🌙', { x: 460, y: 120, w: 160, h: 160, size: 130 }),
    createTextLayer({ text: 'Eid Mubarak', x: 90, y: 330, w: 900, h: 130, size: 104, color: '#fbbf24', bold: true, align: 'center', font: 'Playfair Display', shadowColor: '#0f172a', shadowBlur: 6 }),
    createTextLayer({ text: 'ঈদ মোবারক', x: 90, y: 490, w: 900, h: 100, size: 72, color: '#ffffff', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'May this Eid bring joy, peace and success to your family.', x: 100, y: 630, w: 880, h: 120, size: 38, color: '#e2e8f0', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5 }),
    createStickerLayer('⭐', { x: 220, y: 800, w: 100, h: 100, size: 80 }),
    createStickerLayer('⭐', { x: 760, y: 800, w: 100, h: 100, size: 80 }),
    createStickerLayer('🎁', { x: 480, y: 780, w: 120, h: 120, size: 96 }),
    createTextLayer({ text: 'With love, from Eduvelto', x: 90, y: 1020, w: 900, h: 50, size: 34, color: '#fbcfe8', bold: false, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'eduvelto.com', x: 90, y: 1240, w: 900, h: 44, size: 32, color: '#cbd5e1', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function coachingBanner(): StudioDesign {
  const d = createDesign('Coaching Banner', { w: 1200, h: 628, label: 'Banner' });
  d.background = { type: 'gradient', from: '#2563eb', to: '#7c3aed' };
  d.layers = [
    createTextLayer({ text: 'EDUVELTO COACHING', x: 70, y: 60, w: 700, h: 50, size: 38, color: '#fbbf24', bold: true, align: 'left', font: 'Montserrat' }),
    createTextLayer({ text: 'Admission Open', x: 70, y: 130, w: 760, h: 100, size: 80, color: '#ffffff', bold: true, align: 'left', font: 'Poppins' }),
    createTextLayer({ text: 'Class 8 – 12 • All Subjects', x: 70, y: 240, w: 760, h: 60, size: 40, color: '#ffffff', bold: false, align: 'left', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'Weekly tests • Free model exam • Limited seats', x: 70, y: 310, w: 760, h: 50, size: 32, color: '#e2e8f0', bold: false, align: 'left', font: 'Inter' }),
    createShapeLayer('rect', { x: 70, y: 400, w: 260, h: 76, fill: '#fbbf24' }),
    createTextLayer({ text: 'Enrol Now', x: 70, y: 414, w: 260, h: 50, size: 38, color: '#1e293b', bold: true, align: 'center', font: 'Poppins' }),
    createShapeLayer('circle', { x: 930, y: 180, w: 200, h: 200, fill: '#ffffff' }),
    createTextLayer({ text: '50% OFF', x: 930, y: 240, w: 200, h: 70, size: 52, color: '#2563eb', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'First Week', x: 930, y: 310, w: 200, h: 40, size: 28, color: '#1e293b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

// ---- Batch 2 (12 Dec 2026, audit D2): 12 → 24 templates, incl. the
// first table/chart templates. Same editable-layer format. ----

function genericPoster(
  name: string,
  bg: StudioDesign['background'],
  kicker: string,
  title: string,
  sub: string,
  body: string,
  footer: string,
  accent = '#fbbf24',
): StudioDesign {
  const d = createDesign(name, { w: 1080, h: 1350, label: 'Poster' });
  d.background = bg;
  d.layers = [
    createTextLayer({ text: kicker, x: 90, y: 150, w: 900, h: 56, size: 42, color: accent, bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: title, x: 90, y: 240, w: 900, h: 220, size: 96, color: '#ffffff', bold: true, align: 'center', font: 'Poppins', lineHeight: 1.15 }),
    createShapeLayer('rect', { x: 460, y: 500, w: 160, h: 8, fill: accent }),
    createTextLayer({ text: sub, x: 90, y: 560, w: 900, h: 60, size: 42, color: '#ffffff', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: body, x: 110, y: 660, w: 860, h: 200, size: 38, color: '#e2e8f0', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5 }),
    createTextLayer({ text: footer, x: 90, y: 1180, w: 900, h: 50, size: 34, color: '#cbd5e1', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function ramadanGreeting(): StudioDesign {
  return genericPoster('Ramadan Greeting', { type: 'gradient', from: '#1e293b', to: '#2563eb' },
    'EDUVELTO', 'Ramadan Mubarak', 'রমজান মোবারক',
    'May this holy month bring peace, patience and blessings to you and your family.',
    'With love, from Eduvelto');
}

function pohelaBoishakh(): StudioDesign {
  return genericPoster('Pohela Boishakh', { type: 'gradient', from: '#b3261e', to: '#7c3aed' },
    'EDUVELTO', 'Shubho Noboborsho', 'শুভ নববর্ষ ১৪৩৩',
    'A new year, a new beginning — learn something new every day.',
    'With love, from Eduvelto', '#ffffff');
}

function independenceDay(): StudioDesign {
  return genericPoster('Independence Day', { type: 'gradient', from: '#14532d', to: '#1e293b' },
    '26 MARCH', 'Independence Day', 'মহান স্বাধীনতা দিবস',
    'Honouring the heroes whose sacrifice gave us a free Bangladesh.',
    'Eduvelto • eduvelto.com', '#f87171');
}

function victoryDay(): StudioDesign {
  return genericPoster('Victory Day', { type: 'gradient', from: '#14532d', to: '#7c3aed' },
    '16 DECEMBER', 'Victory Day', 'মহান বিজয় দিবস',
    'Celebrating the victory of 1971 — a nation born of courage and sacrifice.',
    'Eduvelto • eduvelto.com', '#f87171');
}

function teachersDay(): StudioDesign {
  return genericPoster("Teacher's Day Card", { type: 'gradient', from: '#2563eb', to: '#7c3aed' },
    'THANK YOU', "Happy Teacher's Day", 'শিক্ষক দিবসের শুভেচ্ছা',
    'For every lesson, every encouragement, and every door you opened — thank you, teacher.',
    'With gratitude, from your students');
}

function saleOffer(): StudioDesign {
  return genericPoster('Sale Offer Poster', { type: 'gradient', from: '#7c3aed', to: '#ec4899' },
    'LIMITED TIME', '50% OFF', 'On All Courses',
    'Enrol this week and save half. Free model exam included with every course.',
    'eduvelto.com • Offer ends soon', '#ffffff');
}

function newCourse(): StudioDesign {
  return genericPoster('New Course Launch', { type: 'gradient', from: '#1e293b', to: '#2563eb' },
    'NEW COURSE', 'Spoken English', 'For SSC & HSC Students',
    'Speak with confidence in 30 days — daily practice, live feedback and a certificate.',
    'Enrol now at eduvelto.com');
}

function webinarInvite(): StudioDesign {
  return genericPoster('Webinar Invitation', { type: 'gradient', from: '#2563eb', to: '#1e293b' },
    'FREE WEBINAR', 'Exam Success Secrets', 'Live Online Session',
    'How to revise smart, manage time in the exam hall and score your best. Bring your questions!',
    'Saturday 8:00 PM • eduvelto.com');
}

function certificate(): StudioDesign {
  const d = createDesign('Certificate', { w: 1200, h: 628, label: 'Banner' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 36, y: 36, w: 1128, h: 6, fill: '#d9a441' }),
    createShapeLayer('rect', { x: 36, y: 586, w: 1128, h: 6, fill: '#d9a441' }),
    createTextLayer({ text: 'CERTIFICATE OF ACHIEVEMENT', x: 100, y: 80, w: 1000, h: 70, size: 56, color: '#1e293b', bold: true, align: 'center', font: 'Playfair Display' }),
    createTextLayer({ text: 'This certificate is proudly presented to', x: 100, y: 180, w: 1000, h: 44, size: 32, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'Your Name Here', x: 100, y: 240, w: 1000, h: 90, size: 72, color: '#2563eb', bold: true, align: 'center', font: 'Pacifico' }),
    createShapeLayer('rect', { x: 400, y: 350, w: 400, h: 4, fill: '#d9a441' }),
    createTextLayer({ text: 'For outstanding performance in the Eduvelto Quiz Championship 2026.', x: 150, y: 380, w: 900, h: 80, size: 30, color: '#334155', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.4 }),
    createTextLayer({ text: 'Eduvelto • eduvelto.com', x: 100, y: 510, w: 1000, h: 40, size: 28, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function classRoutine(): StudioDesign {
  const d = createDesign('Class Routine', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 1080, h: 240, fill: '#2563eb' }),
    createTextLayer({ text: 'CLASS ROUTINE', x: 80, y: 70, w: 920, h: 110, size: 88, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTableLayer({
      x: 70, y: 320, w: 940, h: 640, fontSize: 38,
      rows: [
        ['Day', 'Subject', 'Time'],
        ['Saturday', 'English', '4:00 PM'],
        ['Sunday', 'Maths', '4:00 PM'],
        ['Monday', 'Science', '4:00 PM'],
        ['Tuesday', 'Bangla', '4:00 PM'],
        ['Wednesday', 'ICT', '4:00 PM'],
        ['Thursday', 'Revision', '4:00 PM'],
      ],
    }),
    createTextLayer({ text: 'Friday: weekly test • eduvelto.com', x: 80, y: 1080, w: 920, h: 56, size: 36, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function marksChart(): StudioDesign {
  const d = createDesign('Marks Chart', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createTextLayer({ text: 'MY MARKS', x: 80, y: 90, w: 920, h: 110, size: 88, color: '#1e293b', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Model Test — December 2026', x: 80, y: 220, w: 920, h: 56, size: 40, color: '#2563eb', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createChartLayer({ x: 90, y: 380, w: 900, h: 680 }),
    createTextLayer({ text: 'Keep going — every mark counts! • eduvelto.com', x: 80, y: 1180, w: 920, h: 56, size: 34, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function resultSheet(): StudioDesign {
  const d = createDesign('Result Sheet', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 1080, h: 240, fill: '#1e293b' }),
    createTextLayer({ text: 'RESULT SHEET', x: 80, y: 70, w: 920, h: 110, size: 88, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTableLayer({
      x: 70, y: 320, w: 940, h: 640, fontSize: 38, headerColor: '#1e293b',
      rows: [
        ['Subject', 'Marks', 'Grade'],
        ['Bangla', '85', 'A+'],
        ['English', '78', 'A'],
        ['Maths', '92', 'A+'],
        ['Science', '88', 'A+'],
        ['ICT', '95', 'A+'],
        ['Total', '438', 'GPA 5.00'],
      ],
    }),
    createTextLayer({ text: 'Congratulations! • eduvelto.com', x: 80, y: 1080, w: 920, h: 56, size: 36, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

// Batch 12 Dec 2026 (D2 growth): 24 -> 36 templates.
function youtubeThumbnail(): StudioDesign {
  const d = createDesign('YouTube Thumbnail', { w: 1280, h: 720, label: 'Thumbnail' });
  d.background = { type: 'gradient', from: '#0f172a', to: '#2563eb' };
  d.layers = [
    createTextLayer({ text: 'SSC MATHS', x: 60, y: 70, w: 760, h: 70, size: 56, color: '#fbbf24', bold: true, align: 'left', font: 'Montserrat' }),
    createTextLayer({ text: 'FULL CHAPTER', x: 60, y: 150, w: 820, h: 130, size: 110, color: '#ffffff', bold: true, align: 'left', font: 'Poppins', shadowColor: '#0f172a', shadowBlur: 8 }),
    createTextLayer({ text: 'IN 10 MINUTES!', x: 60, y: 290, w: 820, h: 130, size: 110, color: '#ffffff', bold: true, align: 'left', font: 'Poppins', shadowColor: '#0f172a', shadowBlur: 8 }),
    createShapeLayer('rect', { x: 60, y: 470, w: 360, h: 90, fill: '#dc2626' }),
    createTextLayer({ text: 'WATCH NOW', x: 60, y: 488, w: 360, h: 60, size: 44, color: '#ffffff', bold: true, align: 'center', font: 'Poppins' }),
    createStickerLayer('📐', { x: 950, y: 200, w: 240, h: 240, size: 200 }),
    createTextLayer({ text: 'eduvelto.com', x: 60, y: 630, w: 500, h: 44, size: 34, color: '#e2e8f0', bold: false, align: 'left', font: 'Inter' }),
  ];
  return d;
}

function instagramStory(): StudioDesign {
  const d = createDesign('Instagram Story', { w: 1080, h: 1920, label: 'Story' });
  d.background = { type: 'gradient', from: '#7c3aed', to: '#ec4899' };
  d.layers = [
    createTextLayer({ text: 'NEW VIDEO', x: 90, y: 300, w: 900, h: 70, size: 54, color: '#fbcfe8', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Study Tips', x: 90, y: 390, w: 900, h: 160, size: 132, color: '#ffffff', bold: true, align: 'center', font: 'Poppins', shadowColor: '#0f172a', shadowBlur: 8 }),
    createTextLayer({ text: 'that actually work', x: 90, y: 570, w: 900, h: 90, size: 64, color: '#ffffff', bold: false, align: 'center', font: 'Pacifico' }),
    createStickerLayer('📚', { x: 440, y: 760, w: 200, h: 200, size: 170 }),
    createShapeLayer('rect', { x: 290, y: 1180, w: 500, h: 110, fill: '#ffffff' }),
    createTextLayer({ text: 'SWIPE UP', x: 290, y: 1206, w: 500, h: 64, size: 48, color: '#7c3aed', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: '@eduvelto • eduvelto.com', x: 90, y: 1700, w: 900, h: 50, size: 36, color: '#ffffff', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function scienceFair(): StudioDesign {
  const d = createDesign('Science Fair Poster', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#0a3d2c' };
  d.layers = [
    createStickerLayer('🔬', { x: 460, y: 110, w: 160, h: 160, size: 130 }),
    createTextLayer({ text: 'SCIENCE FAIR', x: 80, y: 320, w: 920, h: 120, size: 100, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: '2027', x: 80, y: 450, w: 920, h: 110, size: 96, color: '#d9a441', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: 'Show your project. Win prizes.\nOpen to Classes 6 – 12.', x: 120, y: 620, w: 840, h: 170, size: 44, color: '#f4f1e9', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5 }),
    createShapeLayer('rect', { x: 340, y: 860, w: 400, h: 96, fill: '#d9a441' }),
    createTextLayer({ text: 'REGISTER NOW', x: 340, y: 882, w: 400, h: 56, size: 40, color: '#0a3d2c', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: '15 January 2027 • School Hall', x: 80, y: 1040, w: 920, h: 54, size: 38, color: '#f4f1e9', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function sportsDay(): StudioDesign {
  const d = createDesign('Sports Day Poster', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'gradient', from: '#166534', to: '#22c55e' };
  d.layers = [
    createTextLayer({ text: 'ANNUAL', x: 80, y: 140, w: 920, h: 80, size: 64, color: '#fef08a', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'SPORTS DAY', x: 80, y: 230, w: 920, h: 150, size: 124, color: '#ffffff', bold: true, align: 'center', font: 'Poppins', shadowColor: '#052e16', shadowBlur: 8 }),
    createStickerLayer('🏆', { x: 440, y: 460, w: 200, h: 200, size: 170 }),
    createTextLayer({ text: 'Run • Jump • Throw • Win', x: 80, y: 730, w: 920, h: 60, size: 44, color: '#ffffff', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'All students must report by 8:00 AM\nin house dress.', x: 120, y: 830, w: 840, h: 150, size: 40, color: '#dcfce7', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5 }),
    createTextLayer({ text: '20 December 2026 • School Field', x: 80, y: 1080, w: 920, h: 54, size: 38, color: '#ffffff', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function scholarshipNotice(): StudioDesign {
  const d = createDesign('Scholarship Notice', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 1080, h: 280, fill: '#0a3d2c' }),
    createTextLayer({ text: 'SCHOLARSHIP', x: 80, y: 80, w: 920, h: 110, size: 92, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Applications Open', x: 80, y: 320, w: 920, h: 70, size: 54, color: '#0a3d2c', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'Merit scholarship for SSC and HSC students.\nBring your last result sheet and ID card.', x: 100, y: 440, w: 880, h: 170, size: 42, color: '#334155', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5 }),
    createShapeLayer('rect', { x: 240, y: 680, w: 600, h: 4, fill: '#d9a441' }),
    createTextLayer({ text: 'Last date: 31 December 2026', x: 80, y: 740, w: 920, h: 60, size: 44, color: '#dc2626', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'Apply at the office • eduvelto.com', x: 80, y: 850, w: 920, h: 54, size: 38, color: '#0f172a', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function tuitionOffer(): StudioDesign {
  const d = createDesign('Tuition Offer', { w: 1080, h: 1080, label: 'Square' });
  d.background = { type: 'gradient', from: '#1e293b', to: '#2563eb' };
  d.layers = [
    createTextLayer({ text: 'HOME TUITION', x: 80, y: 110, w: 920, h: 110, size: 92, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Class 1 – 10 • All Subjects', x: 80, y: 240, w: 920, h: 60, size: 44, color: '#fbbf24', bold: true, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: 'Experienced teacher\nWeekly tests • Monthly report', x: 120, y: 380, w: 840, h: 170, size: 46, color: '#e2e8f0', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5 }),
    createShapeLayer('circle', { x: 740, y: 600, w: 240, h: 240, fill: '#d9a441' }),
    createTextLayer({ text: '1st week\nFREE', x: 740, y: 660, w: 240, h: 130, size: 52, color: '#0a3d2c', bold: true, align: 'center', font: 'Poppins', lineHeight: 1.2 }),
    createTextLayer({ text: 'Call: 01XXX-XXXXXX', x: 80, y: 700, w: 600, h: 64, size: 48, color: '#ffffff', bold: true, align: 'left', font: 'Poppins' }),
    createTextLayer({ text: 'Your area name here', x: 80, y: 790, w: 600, h: 50, size: 38, color: '#cbd5e1', bold: false, align: 'left', font: 'Inter' }),
  ];
  return d;
}

function studyTips(): StudioDesign {
  const d = createDesign('Study Tips Card', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#f4f1e9' };
  d.layers = [
    createTextLayer({ text: '5 STUDY TIPS', x: 80, y: 90, w: 920, h: 110, size: 88, color: '#0a3d2c', bold: true, align: 'center', font: 'Montserrat' }),
    createShapeLayer('rect', { x: 490, y: 220, w: 100, h: 8, fill: '#d9a441' }),
    createTextLayer({ text: '1. Study 25 minutes, rest 5\n2. Revise the same day\n3. Write, do not only read\n4. Solve past questions\n5. Sleep well before exam', x: 140, y: 320, w: 800, h: 520, size: 50, color: '#1e293b', bold: false, align: 'left', font: 'Hind Siliguri', lineHeight: 1.7 }),
    createStickerLayer('✏️', { x: 480, y: 920, w: 120, h: 120, size: 96 }),
    createTextLayer({ text: 'Save this • eduvelto.com', x: 80, y: 1120, w: 920, h: 50, size: 36, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function mothersDay(): StudioDesign {
  const d = createDesign("Mother's Day Card", { w: 1080, h: 1080, label: 'Square' });
  d.background = { type: 'gradient', from: '#fdf2f8', to: '#fbcfe8' };
  d.layers = [
    createStickerLayer('💐', { x: 450, y: 110, w: 180, h: 180, size: 150 }),
    createTextLayer({ text: 'Happy', x: 90, y: 330, w: 900, h: 90, size: 76, color: '#9d174d', bold: false, align: 'center', font: 'Pacifico' }),
    createTextLayer({ text: "Mother's Day", x: 90, y: 430, w: 900, h: 130, size: 104, color: '#831843', bold: true, align: 'center', font: 'Poppins' }),
    createTextLayer({ text: 'Thank you for everything, Ma.', x: 90, y: 620, w: 900, h: 60, size: 44, color: '#9d174d', bold: false, align: 'center', font: 'Hind Siliguri' }),
    createTextLayer({ text: '— Your Name', x: 90, y: 820, w: 900, h: 54, size: 40, color: '#831843', bold: false, align: 'center', font: 'Lora' }),
  ];
  return d;
}

function newYear(): StudioDesign {
  const d = createDesign('New Year Greeting', { w: 1080, h: 1080, label: 'Square' });
  d.background = { type: 'gradient', from: '#0f172a', to: '#312e81' };
  d.layers = [
    createStickerLayer('🎆', { x: 450, y: 100, w: 180, h: 180, size: 150 }),
    createTextLayer({ text: 'HAPPY NEW YEAR', x: 60, y: 340, w: 960, h: 110, size: 88, color: '#ffffff', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: '2027', x: 60, y: 470, w: 960, h: 190, size: 170, color: '#d9a441', bold: true, align: 'center', font: 'Poppins', shadowColor: '#000000', shadowBlur: 10 }),
    createTextLayer({ text: 'Wishing you health, success\nand good results!', x: 120, y: 730, w: 840, h: 150, size: 44, color: '#e2e8f0', bold: false, align: 'center', font: 'Hind Siliguri', lineHeight: 1.5 }),
    createTextLayer({ text: 'EDUVELTO', x: 60, y: 960, w: 960, h: 44, size: 32, color: '#94a3b8', bold: true, align: 'center', font: 'Montserrat' }),
  ];
  return d;
}

function businessCard(): StudioDesign {
  const d = createDesign('Business Card', { w: 1050, h: 600, label: 'Card' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 26, h: 600, fill: '#0a3d2c' }),
    createTextLayer({ text: 'Your Name', x: 80, y: 90, w: 800, h: 90, size: 72, color: '#0a3d2c', bold: true, align: 'left', font: 'Poppins' }),
    createTextLayer({ text: 'Teacher • Eduvelto', x: 80, y: 190, w: 800, h: 54, size: 40, color: '#b45309', bold: false, align: 'left', font: 'Hind Siliguri' }),
    createShapeLayer('rect', { x: 80, y: 280, w: 140, h: 8, fill: '#d9a441' }),
    createTextLayer({ text: 'Phone: 01XXX-XXXXXX\nEmail: you@example.com\neduvelto.com', x: 80, y: 330, w: 800, h: 180, size: 38, color: '#334155', bold: false, align: 'left', font: 'Inter', lineHeight: 1.6 }),
  ];
  return d;
}

function priceList(): StudioDesign {
  const d = createDesign('Price List', { w: 1080, h: 1350, label: 'Poster' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createTextLayer({ text: 'PRICE LIST', x: 80, y: 80, w: 920, h: 110, size: 92, color: '#0a3d2c', bold: true, align: 'center', font: 'Montserrat' }),
    createTextLayer({ text: 'Your shop name here', x: 80, y: 205, w: 920, h: 54, size: 40, color: '#64748b', bold: false, align: 'center', font: 'Hind Siliguri' }),
    createTableLayer({
      x: 70, y: 320, w: 940, h: 640, fontSize: 40, headerColor: '#0a3d2c',
      rows: [
        ['Item', 'Price (Tk)'],
        ['Notebook', '60'],
        ['Pen (pack)', '100'],
        ['Geometry box', '250'],
        ['School bag', '850'],
        ['Calculator', '450'],
      ],
    }),
    createTextLayer({ text: 'Prices may change • eduvelto.com', x: 80, y: 1080, w: 920, h: 50, size: 34, color: '#64748b', bold: false, align: 'center', font: 'Inter' }),
  ];
  return d;
}

function idCard(): StudioDesign {
  const d = createDesign('Student ID Card', { w: 1012, h: 638, label: 'Card' });
  d.background = { type: 'solid', color: '#ffffff' };
  d.layers = [
    createShapeLayer('rect', { x: 0, y: 0, w: 1012, h: 130, fill: '#0a3d2c' }),
    createTextLayer({ text: 'STUDENT ID CARD', x: 50, y: 36, w: 700, h: 64, size: 48, color: '#ffffff', bold: true, align: 'left', font: 'Montserrat' }),
    createShapeLayer('rect', { x: 60, y: 190, w: 240, h: 300, fill: '#e2e8f0' }),
    createTextLayer({ text: 'PHOTO', x: 60, y: 310, w: 240, h: 50, size: 36, color: '#64748b', bold: true, align: 'center', font: 'Inter' }),
    createTextLayer({ text: 'Name: Your Name\nClass: 10 • Roll: 01\nSchool: Your School\nSession: 2026 – 27', x: 350, y: 210, w: 600, h: 260, size: 42, color: '#1e293b', bold: false, align: 'left', font: 'Hind Siliguri', lineHeight: 1.7 }),
    createShapeLayer('rect', { x: 0, y: 578, w: 1012, h: 60, fill: '#d9a441' }),
    createTextLayer({ text: 'eduvelto.com', x: 50, y: 592, w: 912, h: 38, size: 30, color: '#0a3d2c', bold: true, align: 'center', font: 'Inter' }),
  ];
  return d;
}

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  { id: 'exam-notice', name: 'Exam Notice Poster', about: 'Blue header, date and venue lines.', design: examNotice() },
  { id: 'edu-fest', name: 'Education Festival Poster', about: 'Gradient poster with a Join Now button.', design: eduFest() },
  { id: 'facebook-cover', name: 'Facebook Cover Design', about: 'Wide banner with a bold headline.', design: facebookCover() },
  { id: 'birthday', name: 'Birthday Poster', about: 'Violet and pink, with a name line.', design: birthday() },
  { id: 'quote-card', name: 'Quote Card', about: 'Centred serif quote, square.', design: quoteCard() },
  { id: 'coaching-notice', name: 'Class / Coaching Notice', about: 'Admission open, dates and contact.', design: coachingNotice() },
  { id: 'admission-notice', name: 'Admission Notice 2027', about: 'Gradient poster, deadline and Apply Now.', design: admissionNotice() },
  { id: 'result-celebration', name: 'Result Celebration', about: 'Square congratulations card with a name line.', design: resultCelebration() },
  { id: 'job-circular', name: 'Job Circular', about: 'Hiring poster — post, vacancies and deadline.', design: jobCircular() },
  { id: 'book-cover', name: 'Book Cover', about: 'Dark cover with title and author lines.', design: bookCover() },
  { id: 'eid-poster', name: 'Eid Poster', about: 'Festival poster — Eid Mubarak in English and Bangla.', design: eidPoster() },
  { id: 'coaching-banner', name: 'Coaching Banner', about: 'Wide banner — admission open with an offer badge.', design: coachingBanner() },
  { id: 'ramadan-greeting', name: 'Ramadan Greeting', about: 'Ramadan Mubarak poster in English and Bangla.', design: ramadanGreeting() },
  { id: 'pohela-boishakh', name: 'Pohela Boishakh', about: 'Bengali New Year greeting poster.', design: pohelaBoishakh() },
  { id: 'independence-day', name: 'Independence Day', about: '26 March poster, green and red.', design: independenceDay() },
  { id: 'victory-day', name: 'Victory Day', about: '16 December poster, green and red.', design: victoryDay() },
  { id: 'teachers-day', name: "Teacher's Day Card", about: 'Thank-you card for a teacher.', design: teachersDay() },
  { id: 'sale-offer', name: 'Sale Offer Poster', about: 'Big discount offer poster.', design: saleOffer() },
  { id: 'new-course', name: 'New Course Launch', about: 'Announce a new course with a headline.', design: newCourse() },
  { id: 'webinar-invite', name: 'Webinar Invitation', about: 'Free live session invitation.', design: webinarInvite() },
  { id: 'certificate', name: 'Certificate', about: 'Wide achievement certificate with a name line.', design: certificate() },
  { id: 'class-routine', name: 'Class Routine', about: 'Weekly routine with an editable table.', design: classRoutine() },
  { id: 'marks-chart', name: 'Marks Chart', about: 'Bar chart of subject marks — edit the values.', design: marksChart() },
  { id: 'result-sheet', name: 'Result Sheet', about: 'Subject marks table with grades.', design: resultSheet() },
  { id: 'youtube-thumbnail', name: 'YouTube Thumbnail', about: 'Bold 16:9 thumbnail with a Watch Now badge.', design: youtubeThumbnail() },
  { id: 'instagram-story', name: 'Instagram Story', about: 'Vertical story with a Swipe Up button.', design: instagramStory() },
  { id: 'science-fair', name: 'Science Fair Poster', about: 'Dark green poster, register now.', design: scienceFair() },
  { id: 'sports-day', name: 'Sports Day Poster', about: 'Annual sports day, green gradient.', design: sportsDay() },
  { id: 'scholarship-notice', name: 'Scholarship Notice', about: 'Applications open with a last date.', design: scholarshipNotice() },
  { id: 'tuition-offer', name: 'Tuition Offer', about: 'Home tuition square with a free-week badge.', design: tuitionOffer() },
  { id: 'study-tips', name: 'Study Tips Card', about: 'Five numbered study tips, cream card.', design: studyTips() },
  { id: 'mothers-day', name: "Mother's Day Card", about: 'Pink thank-you card for Ma.', design: mothersDay() },
  { id: 'new-year', name: 'New Year Greeting', about: 'Dark greeting card with a big year.', design: newYear() },
  { id: 'business-card', name: 'Business Card', about: 'Name, role and contact lines.', design: businessCard() },
  { id: 'price-list', name: 'Price List', about: 'Shop price table — edit items and prices.', design: priceList() },
  { id: 'id-card', name: 'Student ID Card', about: 'Photo box, name, class and roll lines.', design: idCard() },
];

export function findStudioTemplate(id: string): StudioTemplate | null {
  return STUDIO_TEMPLATES.find((t) => t.id === id) ?? null;
}
