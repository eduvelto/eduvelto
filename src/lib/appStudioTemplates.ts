// Eduvelto app — Edu Studio starter templates (v0.2.8; grown to 12 in
// the held bundle, 11 Dec 2026 — mockup categories plus admission
// notice, result celebration, job circular, book cover, Eid poster
// and coaching banner).
//
// 12 templates as editable layer JSON — real Design objects, no image
// assets, so every layer stays editable after loading. Template text
// is design content (user-editable), not UI copy.

import {
  createDesign,
  createShapeLayer,
  createStickerLayer,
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
];

export function findStudioTemplate(id: string): StudioTemplate | null {
  return STUDIO_TEMPLATES.find((t) => t.id === id) ?? null;
}
