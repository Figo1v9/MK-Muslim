"use client";

import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBVuGnrsNyRfDP8EpU6gr96TGYv9y_1cXg",
  authDomain: "mk-muslim.firebaseapp.com",
  projectId: "mk-muslim",
  storageBucket: "mk-muslim.firebasestorage.app",
  messagingSenderId: "540448088407",
  appId: "1:540448088407:web:614dd25557ac7a5a3e5e12",
  measurementId: "G-VHRCFX1JB2",
  databaseURL: "https://mk-muslim-default-rtdb.europe-west1.firebasedatabase.app"
};

// Initialize Firebase
let app;
if (typeof window !== "undefined" && !getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export const db = getDatabase(app);
