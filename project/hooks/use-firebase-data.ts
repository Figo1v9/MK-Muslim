"use client";

import { useEffect, useState, useRef } from "react";
import { ref, onValue, set, get } from "firebase/database";
import { db } from "@/lib/firebase";

function getUserId(): string {
  if (typeof window === "undefined") return "default";
  
  const userAgent = window.navigator.userAgent;
  const hash = Array.from(userAgent).reduce(
    (hash, char) => ((hash << 5) - hash) + char.charCodeAt(0),
    0
  );
  return Math.abs(hash).toString(36);
}

export function useFirebaseData<T>(path: string, defaultValue: T) {
  const [data, setData] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userIdRef = useRef<string>(getUserId());
  const initializedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const userPath = `users/${userIdRef.current}/${path}`;
    const dataRef = ref(db, userPath);
    
    const initializeData = async () => {
      if (initializedRef.current) return;
      
      try {
        const snapshot = await get(dataRef);
        if (!snapshot.exists()) {
          await set(dataRef, defaultValue);
        }
        initializedRef.current = true;
      } catch (error) {
        console.error("Error initializing data:", error);
      }
    };

    initializeData();

    const unsubscribe = onValue(dataRef, (snapshot) => {
      const value = snapshot.val();
      setData(value || defaultValue);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching data:", error);
      setError(error.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [path, defaultValue]);

  const updateData = async (newData: T) => {
    if (typeof window === "undefined") return;
    
    try {
      const userPath = `users/${userIdRef.current}/${path}`;
      const dataRef = ref(db, userPath);
      await set(dataRef, newData);
    } catch (error) {
      console.error("Error updating data:", error);
      throw error;
    }
  };

  return { data, loading, error, updateData };
}
