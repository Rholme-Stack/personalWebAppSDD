/**
 * Template for firebase-config.ts, which is kept only locally (it is in .gitignore).
 * Copy this file as firebase-config.ts and fill in the values of the web app from
 * Firebase console -> Project settings -> Your apps.
 * There is no measurementId: the site does not use Google Analytics (no tracking cookies, HU-8).
 */
export const FIREBASE_CONFIG = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
} as const;
