// Eduvelto — Admin: Digital Store orders + complaints (29 Nov 2026,
// /admin/store).
//
// Owner/admin only (route sits under AdminGuard in App.tsx; the
// storeOrders + storeComplaints read rules are isAdmin()). Two
// sections: the order log (with a CSV download for statement-
// matching) and the complaint list (with the payment-proof picture
// preview).
//
// HONESTY (shown on the page, bn+en): the TrxID checks are format +
// duplicate ONLY — they do NOT verify that a payment was made.
// The real check is matching these orders against the bKash/Nagad
// statement, which is what the CSV is for. A TrxID that appears
// here but not in the statement was never paid.

import { useEffect, useState } from 'react';
import { formatBnNumber, formatTime } from '../lib/admin';
import { useLanguage } from '../i18n/LanguageContext';
import { EmptyAdminBox, ErrorBox, LoadingBox, requireDb } from '../components/AdminShared';
import {
  buildStoreOrdersCsv,
  complaintTypeLabel,
  fetchStoreComplaints,
  fetchStoreOrders,
  getComplaintImageUrl,
  type StoreComplaintRow,
  type StoreOrderRow,
} from '../lib/storeAdmin';

function downloadCsv(rows: StoreOrderRow[]): void {
  const csv = buildStoreOrdersCsv(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eduvelto-store-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Payment-proof picture preview. The Storage rules allow read
 *  only for admin/owner; the minted URL carries its own token. */
function ComplaintImage({ imagePath }: { imagePath: string }) {
  const { t } = useLanguage();
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const u = await getComplaintImageUrl(imagePath);
      if (!cancelled) {
        if (u) setUrl(u);
        else setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [imagePath]);
  if (failed) {
    return <span style={{ color: 'var(--muted)', fontSize: 13 }}>{t({ bn: 'ছবি দেখা যাচ্ছে না', en: 'Picture unavailable' })}</span>;
  }
  if (!url) {
    return <span style={{ color: 'var(--muted)', fontSize: 13 }}>{t({ bn: 'ছবি লোড হচ্ছে…', en: 'Loading picture…' })}</span>;
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      <img
        src={url}
        alt={t({ bn: 'পেমেন্টের প্রমাণের ছবি', en: 'Payment-proof picture' })}
        style={{ maxWidth: 160, maxHeight: 120, borderRadius: 8, display: 'block' }}
      />
    </a>
  );
}

export default function AdminStorePage() {
  const { lang, t } = useLanguage();
  const [orders, setOrders] = useState<StoreOrderRow[] | null>(null);
  const [complaints, setComplaints] = useState<StoreComplaintRow[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const db = requireDb();
        const [o, c] = await Promise.all([fetchStoreOrders(db), fetchStoreComplaints(db)]);
        if (!cancelled) {
          setOrders(o);
          setComplaints(c);
        }
      } catch {
        if (!cancelled) {
          setError(
            t({
              bn: 'স্টোরের তথ্য লোড করা যায়নি — পরে আবার চেষ্টা করুন।',
              en: 'The store data could not be loaded — please try again later.',
            }),
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h1 className="ev-admin-page-title">
        {t({ bn: 'ডিজিটাল স্টোর — অর্ডার ও অভিযোগ', en: 'Digital Store — Orders & Complaints' })}
      </h1>
      <p className="ev-admin-note">
        {t({
          bn: 'TrxID যাচাই শুধু ফরম্যাট + আগের ব্যবহার পরীক্ষা করে — এটি পেমেন্টের প্রমাণ নয়। আসল যাচাই: নিচের CSV ডাউনলোড করে বিকাশ/নগদ স্টেটমেন্টের সঙ্গে মিলান। এখানে আছে কিন্তু স্টেটমেন্টে নেই — এমন TrxID মানে পেমেন্ট হয়নি। এই তালিকা শুধু মালিকের জন্য, পাবলিক নয়।',
          en: 'The TrxID check is format + duplicate only — it is not proof of payment. The real check: download the CSV below and match it against the bKash/Nagad statement. A TrxID listed here but missing from the statement was never paid. This list is owner-only, not public.',
        })}
      </p>

      {error ? <ErrorBox message={error} /> : null}

      <h2 style={{ fontSize: 18, margin: '20px 0 8px' }}>
        {t({ bn: 'অর্ডার', en: 'Orders' })}
        {orders !== null ? ` (${lang === 'bn' ? formatBnNumber(orders.length) : orders.length})` : ''}
      </h2>
      {orders !== null && orders.length > 0 ? (
        <p style={{ margin: '0 0 8px' }}>
          <button type="button" className="ev-btn ev-btn-sm" onClick={() => downloadCsv(orders)}>
            {t({ bn: 'CSV ডাউনলোড করুন (স্টেটমেন্ট মেলানোর জন্য)', en: 'Download CSV (for statement matching)' })}
          </button>
        </p>
      ) : null}
      {orders === null && !error ? (
        <LoadingBox label={t({ bn: 'অর্ডার লোড হচ্ছে…', en: 'Loading orders…' })} />
      ) : null}
      {orders !== null && orders.length === 0 ? (
        <EmptyAdminBox
          bn="এখনো কোনো অর্ডার নেই — কেউ স্টোর থেকে কিনলে এখানে দেখা যাবে।"
          en="No orders yet — once someone buys from the store, they will appear here."
        />
      ) : null}
      {orders !== null && orders.length > 0 ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 8 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'সময়', en: 'Time' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'নাম', en: 'Name' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'মোবাইল', en: 'Mobile' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'মাধ্যম', en: 'Method' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'প্রোডাক্ট', en: 'Product' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>TrxID</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'টাকা', en: 'Amount' })}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: '6px 8px 6px 0' }}>{formatTime(row.createdAt, lang)}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}>{row.name}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}>{row.mobile}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}>{row.method === 'nagad' ? 'Nagad' : 'bKash'}</td>
                  <td style={{ padding: '6px 8px 6px 0', maxWidth: 260 }}>{row.productName}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}><code>{row.trxId}</code></td>
                  <td style={{ padding: '6px 8px 6px 0' }}>
                    {lang === 'bn' ? `৳${formatBnNumber(row.amount)}` : `৳${row.amount}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <h2 style={{ fontSize: 18, margin: '28px 0 8px' }}>
        {t({ bn: 'অভিযোগ', en: 'Complaints' })}
        {complaints !== null ? ` (${lang === 'bn' ? formatBnNumber(complaints.length) : complaints.length})` : ''}
      </h2>
      {complaints === null && !error ? (
        <LoadingBox label={t({ bn: 'অভিযোগ লোড হচ্ছে…', en: 'Loading complaints…' })} />
      ) : null}
      {complaints !== null && complaints.length === 0 ? (
        <EmptyAdminBox
          bn="এখনো কোনো অভিযোগ নেই।"
          en="No complaints yet."
        />
      ) : null}
      {complaints !== null && complaints.length > 0 ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 8 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'সময়', en: 'Time' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'ধরন', en: 'Type' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'নাম', en: 'Name' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'মোবাইল', en: 'Mobile' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>TrxID</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'বিস্তারিত', en: 'Details' })}</th>
                <th style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'ছবি', en: 'Picture' })}</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--line)', verticalAlign: 'top' }}>
                  <td style={{ padding: '6px 8px 6px 0' }}>{formatTime(row.createdAt, lang)}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}>
                    {complaintTypeLabel(row.type, lang === 'bn' ? 'bn' : 'en')}
                    <div style={{ color: 'var(--muted)', fontSize: 13 }}>{row.productName}</div>
                  </td>
                  <td style={{ padding: '6px 8px 6px 0' }}>{row.name}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}>{row.mobile}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}>
                    {row.trxId ? <code>{row.trxId}</code> : '—'}
                  </td>
                  <td style={{ padding: '6px 8px 6px 0', maxWidth: 260 }}>{row.details || '—'}</td>
                  <td style={{ padding: '6px 8px 6px 0' }}>
                    {row.imagePath ? <ComplaintImage imagePath={row.imagePath} /> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
