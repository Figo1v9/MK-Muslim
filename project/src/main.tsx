import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { Analytics } from '@vercel/analytics/react';
import { Toaster } from '@/components/ui/toaster';

// PWA update notification component
function UpdateNotification() {
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);

  useEffect(() => {
    let refreshing = false;

    // Check for service worker updates
    async function checkForUpdates() {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;

        // Listen for new service worker
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          
          newWorker?.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setShowUpdatePrompt(true);
            }
          });
        });

        // Handle controller change
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!refreshing) {
            refreshing = true;
            window.location.reload();
          }
        });
      }
    }

    checkForUpdates();
  }, []);

  const updateApp = async () => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      
      // Send skip waiting message to service worker
      registration.waiting?.postMessage('skipWaiting');
      setShowUpdatePrompt(false);
    }
  };

  if (!showUpdatePrompt) return null;

  return (
    <div className="fixed bottom-20 left-0 right-0 z-[9999] flex justify-center px-4">
      <div className="bg-emerald-900/90 backdrop-blur-sm text-white rounded-lg shadow-lg p-4 flex items-center justify-between gap-4 border border-emerald-700/50 max-w-md w-full">
        <div className="flex-1">
          <p className="text-sm">يتوفر تحديث جديد للتطبيق</p>
        </div>
        <button
          onClick={updateApp}
          className="bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-md text-sm transition-colors"
        >
          تحديث
        </button>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
    <UpdateNotification />
    <Toaster />
    <Analytics />
  </React.StrictMode>
);
