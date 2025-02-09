import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, get, child } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBVuGnrsNyRfDP8EpU6gr96TGYv9y_1cXg",
  authDomain: "mk-muslim.firebaseapp.com",
  databaseURL: "https://mk-muslim-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "mk-muslim",
  storageBucket: "mk-muslim.firebasestorage.app",
  messagingSenderId: "540448088407",
  appId: "1:540448088407:web:614dd25557ac7a5a3e5e12",
  measurementId: "G-VHRCFX1JB2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);

export async function saveUserData(userId: string, path: string, data: any) {
  try {
    await set(ref(database, `users/${userId}/${path}`), data);
    return true;
  } catch (error) {
    console.error("Error saving data:", error);
    return false;
  }
}

export async function getUserData(userId: string, path: string) {
  try {
    const snapshot = await get(child(ref(database), `users/${userId}/${path}`));
    return snapshot.val();
  } catch (error) {
    console.error("Error getting data:", error);
    return null;
  }
}