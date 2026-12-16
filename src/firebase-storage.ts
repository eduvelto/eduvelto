import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { app } from './firebase';

// Firebase Storage is only used by the store complaint flow. Keeping it
// in this module means firebase/storage is bundled with the lazy store
// chunks instead of the entry bundle every homepage visitor downloads
// (PageSpeed mobile 69, 16 Dec 2026).
export const storage: FirebaseStorage | null = app ? getStorage(app) : null;
