"use client";

declare global {
  interface Window {
    CHUNK_ERROR_RELOADED: boolean;
  }
}

export function initErrorHandler() {
  if (typeof window === 'undefined') return;

  // Add global variable
  window.CHUNK_ERROR_RELOADED = false;

  // Add error listener
  window.addEventListener("error", (e) => {
    // Handle chunk load errors
    if (e.error?.name === "ChunkLoadError" && !window.CHUNK_ERROR_RELOADED) {
      window.CHUNK_ERROR_RELOADED = true;
      window.location.reload();
    }
  });
}
