// Store categories (owner final list, 21 Dec 2026): Medical MBBS,
// Dental BDS, DU, RU, CU, JU, JnU, GST (one combined), Agriculture
// cluster (one combined), BUET, CKRUET (grouped; RUET/CUET/KUET now
// sit separate exams), other engineering, BUP, NU — then the
// remaining admission books and the non-admission store sections
// so no product is dropped. Dental BDS shares the combined
// MBBS/BDS book (same admission test), so it is a heading + link,
// not a duplicate card.
import type { StoreProductId } from './storePrices';

export interface StoreCategory {
  id: string;
  titleBn: string;
  titleEn: string;
  noteBn?: string;
  noteEn?: string;
  productIds: StoreProductId[];
}

export const STORE_CATEGORIES: StoreCategory[] = [
  { id: 'medical-mbbs', titleBn: 'মেডিকেল (MBBS)', titleEn: 'Medical (MBBS)', productIds: ['p23', 'p46'] },
  {
    id: 'dental-bds', titleBn: 'ডেন্টাল (BDS)', titleEn: 'Dental (BDS)',
    noteBn: 'MBBS ও BDS-এর ভর্তি পরীক্ষা একই — ডেন্টালের প্রস্তুতিও উপরের সম্মিলিত মেডিকেল প্রশ্নব্যাংকেই আছে।',
    noteEn: 'MBBS and BDS share the same admission test — dental preparation is in the combined medical question bank above.',
    productIds: [],
  },
  { id: 'du', titleBn: 'ঢাকা বিশ্ববিদ্যালয় (DU)', titleEn: 'Dhaka University (DU)', productIds: ['p17', 'p29', 'p49', 'p50', 'p51', 'p52', 'p122', 'p123'] },
  { id: 'ru', titleBn: 'রাজশাহী বিশ্ববিদ্যালয় (RU)', titleEn: 'Rajshahi University (RU)', productIds: ['p18', 'p30', 'p65', 'p66', 'p111'] },
  { id: 'cu', titleBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় (CU)', titleEn: 'Chittagong University (CU)', productIds: ['p19', 'p53', 'p54', 'p55', 'p56', 'p57', 'p58', 'p112'] },
  { id: 'ju', titleBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় (JU)', titleEn: 'Jahangirnagar University (JU)', productIds: ['p20', 'p59', 'p60', 'p61', 'p62', 'p63', 'p64'] },
  { id: 'jnu', titleBn: 'জগন্নাথ বিশ্ববিদ্যালয় (JnU)', titleEn: 'Jagannath University (JnU)', productIds: ['p93', 'p94', 'p95', 'p96', 'p97'] },
  {
    id: 'gst', titleBn: 'গুচ্ছ (GST) — সব বিশ্ববিদ্যালয় একসাথে', titleEn: 'GST Cluster — All Universities Together',
    noteBn: 'গুচ্ছভুক্ত সব বিশ্ববিদ্যালয়ের জন্য A, B ও C ইউনিটের একটিই করে সম্মিলিত বই — আলাদা বিশ্ববিদ্যালয়ের বই নেই।',
    noteEn: 'One combined book per unit (A, B, C) for every GST cluster university — no separate per-university books.',
    productIds: ['p91', 'p21', 'p92', 'p114'],
  },
  {
    id: 'agriculture-cluster', titleBn: 'কৃষি গুচ্ছ — সব বিশ্ববিদ্যালয় একসাথে', titleEn: 'Agriculture Cluster — All Universities Together',
    noteBn: 'কৃষি গুচ্ছভুক্ত সব বিশ্ববিদ্যালয়ের জন্য একটিই সম্মিলিত বই।',
    noteEn: 'One combined book for every agriculture-cluster university.',
    productIds: ['p78'],
  },
  { id: 'buet', titleBn: 'বুয়েট (BUET)', titleEn: 'BUET', productIds: ['p71'] },
  {
    id: 'ckruet', titleBn: 'CKRUET (RUET, CUET, KUET)', titleEn: 'CKRUET (RUET, CUET, KUET)',
    noteBn: 'RUET, CUET ও KUET এখন আলাদা আলাদা ভর্তি পরীক্ষা নেয় — প্রতিটির বই আলাদা।',
    noteEn: 'RUET, CUET and KUET now hold separate admission tests — each has its own book.',
    productIds: ['p72', 'p73', 'p22'],
  },
  { id: 'other-engineering', titleBn: 'অন্যান্য প্রকৌশল', titleEn: 'Other Engineering', productIds: ['p74', 'p75', 'p107', 'p108', 'p109', 'p110', 'p119', 'p125', 'p129'] },
  { id: 'bup', titleBn: 'বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস (BUP)', titleEn: 'Bangladesh University of Professionals (BUP)', productIds: ['p103', 'p104', 'p105', 'p106'] },
  { id: 'nu', titleBn: 'জাতীয় বিশ্ববিদ্যালয় (NU)', titleEn: 'National University (NU)', productIds: ['p25', 'p101', 'p102'] },
  { id: 'other-admission', titleBn: 'অন্যান্য বিশ্ববিদ্যালয় ভর্তি', titleEn: 'Other University Admission', productIds: ['p67', 'p68', 'p69', 'p70', 'p76', 'p77', 'p79', 'p80', 'p81', 'p82', 'p83', 'p98', 'p99', 'p100', 'p113', 'p24', 'p115', 'p116', 'p117', 'p118', 'p120', 'p121', 'p124', 'p126', 'p127', 'p128'] },
  { id: 'bcs', titleBn: 'বিসিএস', titleEn: 'BCS', productIds: ['p3', 'p13', 'p26'] },
  { id: 'bank', titleBn: 'ব্যাংক নিয়োগ', titleEn: 'Bank Recruitment', productIds: ['p14', 'p27', 'p33'] },
  { id: 'teacher', titleBn: 'শিক্ষক নিয়োগ', titleEn: 'Teacher Recruitment', productIds: ['p10', 'p15', 'p28', 'p31'] },
  { id: 'recruitment-notes', titleBn: 'চলমান নিয়োগের নোট', titleEn: 'Current Recruitment Notes', productIds: ['p34', 'p12', 'p16', 'p32', 'p35', 'p36', 'p37', 'p38', 'p39', 'p40', 'p41', 'p42', 'p43', 'p44', 'p45', 'p47', 'p48'] },
  { id: 'study-tools', titleBn: 'পড়াশোনা ও টেমপ্লেট', titleEn: 'Study & Templates', productIds: ['p5', 'p7', 'p8', 'p9', 'p11'] },
];
