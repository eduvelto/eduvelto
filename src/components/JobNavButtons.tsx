// Eduvelto — highlighted button system for link lists (5 Dec 2026).
//
// Owner order 5 Dec 08:57: link LISTS on job + admission pages must
// render as highlighted buttons, not plain text links with arrows
// (the Admission hub's unit links — ক/খ/গ, MBBS, BUET, GST A/B/C —
// were plain links with "→"). Premium navigation-card style: the
// WHOLE button is the link, clear navy highlight, dark navy / slate
// corporate theme to match the job template. No "→" anywhere in the
// button labels (standing premium-card rule: no right-arrow symbol).
//
// Use this for every link LIST on job/admission pages. Single inline
// links inside prose are not lists and stay as they are.

import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

export interface JobNavButtonItem {
  /** Router path, or a same-page anchor such as "#board-mindset". */
  to: string;
  bn: string;
  en: string;
  descBn?: string;
  descEn?: string;
  metaBn?: string;
  metaEn?: string;
}

export function JobNavButtons({ items }: { items: JobNavButtonItem[] }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  if (items.length === 0) return null;
  return (
    <div className="ev-job-nav-list">
      {items.map((item) => (
        <Link key={item.to + (bn ? item.bn : item.en)} to={item.to} className="ev-job-nav-btn">
          <span className="ev-job-nav-btn-title">{bn ? item.bn : item.en}</span>
          {item.descBn ? (
            <span className="ev-job-nav-btn-desc">{bn ? item.descBn : item.descEn}</span>
          ) : null}
          {item.metaBn ? (
            <span className="ev-job-nav-btn-meta">{bn ? item.metaBn : item.metaEn}</span>
          ) : null}
        </Link>
      ))}
    </div>
  );
}
