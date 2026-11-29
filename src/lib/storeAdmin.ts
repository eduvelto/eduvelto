// Eduvelto — Digital Store admin data (29 Nov 2026, /admin/store).
//
// Owner/admin only: the Firestore rules allow read on storeOrders
// and storeComplaints for admin/owner only, and the route sits under
// AdminGuard. The CSV exists so the owner can match orders against
// his bKash/Nagad statement — THAT statement-matching is the real
// payment verification. The TrxID checks (format + duplicate) are
// NOT payment verification, and the admin page says so.

import {
  collection,
  getDocs,
  orderBy,
  query,
  type Firestore,
  type Timestamp,
} from 'firebase/firestore';
import { getDownloadURL, ref, type FirebaseStorage } from 'firebase/storage';
import { storage } from '../firebase';
import { COMPLAINT_TYPE_LABELS, type ComplaintType, type PaymentMethod, type StoreProductId } from './store';

export interface StoreOrderRow {
  id: string;
  name: string;
  mobile: string;
  method: PaymentMethod;
  productId: StoreProductId;
  productName: string;
  trxId: string;
  amount: number;
  createdAt: Timestamp | null;
}

export async function fetchStoreOrders(db: Firestore): Promise<StoreOrderRow[]> {
  const snap = await getDocs(
    query(collection(db, 'storeOrders'), orderBy('createdAt', 'desc')),
  );
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: typeof data.name === 'string' ? data.name : '—',
      mobile: typeof data.mobile === 'string' ? data.mobile : '—',
      method: data.method === 'nagad' ? 'nagad' : 'bkash',
      productId: typeof data.productId === 'string' ? (data.productId as StoreProductId) : 'p3',
      productName: typeof data.productName === 'string' ? data.productName : '—',
      trxId: typeof data.trxId === 'string' ? data.trxId : '—',
      amount: typeof data.amount === 'number' ? data.amount : 0,
      createdAt: (data.createdAt as Timestamp | undefined) ?? null,
    };
  });
}

export interface StoreComplaintRow {
  id: string;
  type: ComplaintType;
  name: string;
  mobile: string;
  trxId: string;
  details: string;
  imagePath: string;
  productId: StoreProductId;
  productName: string;
  createdAt: Timestamp | null;
}

export async function fetchStoreComplaints(db: Firestore): Promise<StoreComplaintRow[]> {
  const snap = await getDocs(
    query(collection(db, 'storeComplaints'), orderBy('createdAt', 'desc')),
  );
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      type: (typeof data.type === 'string' ? data.type : 'other') as ComplaintType,
      name: typeof data.name === 'string' ? data.name : '—',
      mobile: typeof data.mobile === 'string' ? data.mobile : '—',
      trxId: typeof data.trxId === 'string' ? data.trxId : '',
      details: typeof data.details === 'string' ? data.details : '',
      imagePath: typeof data.imagePath === 'string' ? data.imagePath : '',
      productId: typeof data.productId === 'string' ? (data.productId as StoreProductId) : 'p3',
      productName: typeof data.productName === 'string' ? data.productName : '—',
      createdAt: (data.createdAt as Timestamp | undefined) ?? null,
    };
  });
}

/** Mint a viewable URL for a complaint picture. The Storage rules
 *  allow read only for admin/owner; the URL carries its own token,
 *  so the <img> works without further auth. */
export async function getComplaintImageUrl(
  imagePath: string,
  storageInstance: FirebaseStorage | null = storage,
): Promise<string | null> {
  if (!storageInstance || !imagePath) return null;
  try {
    return await getDownloadURL(ref(storageInstance, imagePath));
  } catch {
    return null;
  }
}

/** CSV for statement-matching: one row per order. Pure function —
 *  unit-tested with the exact header + quoting. Fields with a comma,
 *  quote or newline are quoted (RFC 4180). */
export function buildStoreOrdersCsv(rows: StoreOrderRow[]): string {
  const header = ['Time (ISO)', 'Name', 'Mobile', 'Method', 'Product', 'TrxID', 'Amount (BDT)'];
  const esc = (v: string | number): string => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map((r) =>
    [
      r.createdAt ? r.createdAt.toDate().toISOString() : '',
      r.name,
      r.mobile,
      r.method === 'nagad' ? 'Nagad' : 'bKash',
      r.productName,
      r.trxId,
      r.amount,
    ]
      .map(esc)
      .join(','),
  );
  return [header.join(','), ...lines].join('\n');
}

/** Bangla label for a complaint type code (admin list). */
export function complaintTypeLabel(type: ComplaintType, lang: 'bn' | 'en'): string {
  const labels = COMPLAINT_TYPE_LABELS[type] ?? COMPLAINT_TYPE_LABELS.other;
  return lang === 'bn' ? labels.bn : labels.en;
}
