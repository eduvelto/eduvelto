import { Link } from './LangLink';
import { useLanguage } from '../i18n/LanguageContext';
import { STORE_BDT, storeProductById, type StoreProductId } from '../lib/store';
import { storeLandingPath } from '../lib/storeLanding';

export default function StorePromoBanner({ kind }: { kind: 'job' | 'admission' }) {
  const { t, lang } = useLanguage();
  const bnNum = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const price = (n: number) => (lang === 'bn' ? `৳${bnNum(n)}` : `৳${n}`);
  const items = kind === 'job'
    ? [
        { id: 'p34', bn: 'চলমান নিয়োগ নোট বান্ডল', en: 'Current Recruitment Notes Bundle' },
        { id: 'p31', bn: 'বিয়াম শিক্ষক নোট', en: 'BIAM Teacher Note' },
        { id: 'p32', bn: 'পুলিশ ক্যাডেট SI নোট', en: 'Police Cadet SI Note' },
        { id: 'p33', bn: 'বাংলাদেশ ব্যাংক AD নোট', en: 'Bangladesh Bank AD Note' },
      ]
    : [
        { id: 'p17', bn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', en: 'DU Admission Question Bank' },
        { id: 'p23', bn: 'মেডিকেল ভর্তি প্রশ্নব্যাংক', en: 'Medical Admission Question Bank' },
        { id: 'p25', bn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', en: 'NU Admission Question Bank' },
      ];
  return (
    <section aria-label={t({ bn: 'ডিজিটাল স্টোর', en: 'Digital Store' })} style={{ background: '#0a3d2c', color: '#fff', borderRadius: 14, padding: '16px 18px', margin: '0 0 20px' }}>
      <h2 style={{ margin: '0 0 6px', fontSize: 19, color: '#fff' }}>
        {kind === 'job' ? t({ bn: 'চলমান নিয়োগের নোট', en: 'Notes for current recruitments' }) : t({ bn: 'ভর্তি প্রস্তুতির প্রশ্নব্যাংক', en: 'Admission question banks' })}
      </h2>
      <p style={{ margin: '0 0 12px', lineHeight: 1.7, opacity: 0.94 }}>
        {t({ bn: 'ফ্রি স্যাম্পল দেখে তারপর কিনুন। বিকাশ/নগদে পেমেন্টের পর PDF ডাউনলোড করা যায়।', en: 'View a free sample before buying. Selected products have USD international checkout.' })}
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {items.map((item) => (
          <Link key={item.id} to={storeLandingPath(storeProductById(item.id as StoreProductId))} style={{ background: 'var(--surface-muted)', color: 'var(--heading)', borderRadius: 10, padding: '9px 12px', fontWeight: 700, textDecoration: 'none' }}>
            {lang === 'bn' ? `${t(item)} · ${price(STORE_BDT[item.id as keyof typeof STORE_BDT])}` : t(item)}
          </Link>
        ))}
      </div>
    </section>
  );
}
