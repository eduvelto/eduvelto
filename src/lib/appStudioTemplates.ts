// Eduvelto app — Edu Studio starter templates (v0.2.8).
//
// 6 templates as editable layer JSON — real Design objects, no image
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

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  { id: 'exam-notice', name: 'Exam Notice Poster', about: 'Blue header, date and venue lines.', design: examNotice() },
  { id: 'edu-fest', name: 'Education Festival Poster', about: 'Gradient poster with a Join Now button.', design: eduFest() },
  { id: 'facebook-cover', name: 'Facebook Cover Design', about: 'Wide banner with a bold headline.', design: facebookCover() },
  { id: 'birthday', name: 'Birthday Poster', about: 'Violet and pink, with a name line.', design: birthday() },
  { id: 'quote-card', name: 'Quote Card', about: 'Centred serif quote, square.', design: quoteCard() },
  { id: 'coaching-notice', name: 'Class / Coaching Notice', about: 'Admission open, dates and contact.', design: coachingNotice() },
];

export function findStudioTemplate(id: string): StudioTemplate | null {
  return STUDIO_TEMPLATES.find((t) => t.id === id) ?? null;
}
