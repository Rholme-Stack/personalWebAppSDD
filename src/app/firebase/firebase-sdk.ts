/**
 * The only file that imports Firebase. It is loaded with import() by FirebaseGateway, so the SDK
 * goes into a lazy chunk and never into the initial load (ADR 0005).
 * Thin wrappers only, with no logic of their own: jsdom has no Firebase, so this file is checked
 * by hand against the real project, like the constellation renderer.
 */
import { isDevMode } from '@angular/core';
import { initializeApp, setLogLevel } from 'firebase/app';
import {
  browserSessionPersistence,
  initializeAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getCount,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore/lite';
import {
  ClickRecord,
  GalleryStatus,
  Location,
  LocationCount,
  Network,
  locationId,
} from '../stats/stats';
import { FIREBASE_CONFIG } from './firebase-config';

// A failed record (an ad blocker, no connection) is expected and must not fill the visitor's
// console with red errors. While developing, the messages explain what Firestore rejected.
setLogLevel(isDevMode() ? 'warn' : 'silent');

const app = initializeApp(FIREBASE_CONFIG);
// Session storage, not local storage (constitution, Art. V): closing the tab ends the session.
// No popup/redirect resolver, so the code for third-party sign-in is not downloaded.
const auth = initializeAuth(app, { persistence: browserSessionPersistence });
const db = getFirestore(app);

const visits = collection(db, 'visits');
const locations = collection(db, 'locations');
const clicks = collection(db, 'clicks');

export function watchUser(callback: (signedIn: boolean) => void): void {
  onAuthStateChanged(auth, (user) => callback(user !== null));
}

export async function signIn(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password);
}

export function signOut(): Promise<void> {
  return firebaseSignOut(auth);
}

/** The visit and its location counter are saved together, or not at all. */
export function writeVisit(location: Location): Promise<void> {
  const batch = writeBatch(db);
  batch.set(doc(visits), { at: serverTimestamp(), ...location });
  batch.set(
    doc(locations, locationId(location)),
    { ...location, count: increment(1) },
    { merge: true },
  );
  return batch.commit();
}

export async function writeClick(network: Network): Promise<void> {
  await addDoc(clicks, { at: serverTimestamp(), network });
}

/** Visits since a moment, or all of them with null. */
export async function countVisitsSince(since: Date | null): Promise<number> {
  const visitsSince = since ? query(visits, where('at', '>=', Timestamp.fromDate(since))) : visits;
  return (await getCount(visitsSince)).data().count;
}

export async function countClicks(network: Network): Promise<number> {
  return (await getCount(query(clicks, where('network', '==', network)))).data().count;
}

export async function readLocations(): Promise<LocationCount[]> {
  const snapshot = await getDocs(locations);
  return snapshot.docs.map((document) => ({
    country: document.get('country') ?? null,
    city: document.get('city') ?? null,
    count: document.get('count') ?? 0,
  }));
}

/** Feature 009: dates written by tools/instagram. Null if the gallery was never updated. */
export async function readGalleryStatus(): Promise<GalleryStatus | null> {
  const snapshot = await getDoc(doc(db, 'instagram', 'status'));
  if (!snapshot.exists()) {
    return null;
  }
  return {
    updatedAt: (snapshot.get('updatedAt') as Timestamp).toDate(),
    tokenExpiresAt: (snapshot.get('tokenExpiresAt') as Timestamp).toDate(),
  };
}

export async function readLatestClicks(max: number): Promise<ClickRecord[]> {
  const snapshot = await getDocs(query(clicks, orderBy('at', 'desc'), limit(max)));
  return snapshot.docs.map((document) => ({
    network: document.get('network'),
    at: (document.get('at') as Timestamp).toDate(),
  }));
}
