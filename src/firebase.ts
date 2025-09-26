import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getPerformance } from "firebase/performance";

// This is the object you just pasted from the Firebase Console.
// The values below are just examples. Yours will be unique.
const firebaseConfig = {
  apiKey: "AIzaSyC...YOUR_KEY",
  authDomain: "wetpaws-studio.firebaseapp.com",
  projectId: "wetpaws-studio",
  storageBucket: "wetpaws-studio.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef123456",
  measurementId: "G-ABCDEFGHIJ"
};

// This is the new code you need to add below the config object.
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analyticsPromise = isSupported().then(s => (s ? getAnalytics(app) : null));
export const perf = getPerformance(app);
