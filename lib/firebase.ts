import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCQCT7jSJQYJYBhFIVapgpBQOhenUDs3K4",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "mokai-bot.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "mokai-bot",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "mokai-bot.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "28722487944",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:28722487944:web:0183b2afc0ef7d021e753d",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-MC2P6DLV9N"
};

// Initialize Firebase (Singleton pattern) v8 style
// Check if apps are already initialized to avoid "Firebase App named '[DEFAULT]' already exists" error
const app = !firebase.apps.length ? firebase.initializeApp(firebaseConfig) : firebase.app();
const db = app.firestore();

export { db, app };
export default firebase;