// Eduvelto — My Vocabulary Firestore sync (Master Spec).
//
// Login-gated: a signed-in user's saved words sync to
// `dictionaryVocab/{uid}` so their lists survive across devices.
// Guests use the local store only (dictionaryVocab.ts), clearly
// labelled in the UI. Sync NEVER deletes server data on its own —
// it writes the whole store document (merge) and reads it back.
//
// Firestore rules must be added by the integrator — see
// dictionary-world/INTEGRATION-NOTE.md. Until then sync fails with a
// permission error and the UI keeps the local store and says so.

import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

/** Firestore not configured — callers show the honest reason instead of crashing. */
function requireDb(): NonNullable<typeof db> {
  if (!db) throw new Error('Firebase is not configured.');
  return db;
}
import type { VocabStore } from './dictionaryVocab';
import { emptyVocabStore } from './dictionaryVocab';

/** Save the whole vocab store for a user (merge — never deletes). */
export async function syncVocabToFirestore(uid: string, store: VocabStore): Promise<void> {
  if (!uid) throw new Error('Sign in to sync your vocabulary.');
  await setDoc(
    doc(requireDb(), 'dictionaryVocab', uid),
    { ...store, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/** Load a user's synced vocab store. Returns an empty store when the
 *  user has never synced (not an error). */
export async function loadVocabFromFirestore(uid: string): Promise<VocabStore> {
  if (!uid) return emptyVocabStore();
  const snap = await getDoc(doc(requireDb(), 'dictionaryVocab', uid));
  if (!snap.exists()) return emptyVocabStore();
  const data = snap.data() as Partial<VocabStore>;
  if (data.version !== 1 || typeof data.cards !== 'object' || !data.cards) {
    return emptyVocabStore();
  }
  return {
    version: 1,
    cards: data.cards,
    lists: Array.isArray(data.lists) ? data.lists : [],
  };
}
