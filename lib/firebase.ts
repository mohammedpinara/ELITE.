import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

// Only initialize these on the client side to prevent SSR build issues
let db: ReturnType<typeof getFirestore>;
let auth: ReturnType<typeof getAuth>;

if (typeof window !== 'undefined') {
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId); // CRITICAL: The app will break without this line
  auth = getAuth(app);
}

export { db, auth };
