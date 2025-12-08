import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import QuranSection from "./pages/QuranSection";
import HadithSection from "./pages/HadithSection";
import DuaSection from "./pages/DuaSection";
import DhikrSection from "./pages/DhikrSection";
import TasksSection from "./pages/TasksSection";
import PrayerSection from "./pages/PrayerSection";
import NotFound from "./pages/NotFound";
import BottomNav from "./components/BottomNav";

const queryClient = new QueryClient();

// Page transition wrapper
const PageWrapper = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 400);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div
      key={location.pathname}
      style={{
        animation: 'fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        opacity: isAnimating ? 0 : 1,
      }}
    >
      {children}
    </div>
  );
};

const AppRoutes = () => {
  const location = useLocation();

  return (
    <>
      <main className="w-full">
        <PageWrapper key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<QuranSection />} />
            <Route path="/hadith" element={<HadithSection />} />
            <Route path="/dua" element={<DuaSection />} />
            <Route path="/dhikr" element={<DhikrSection />} />
            <Route path="/tasks" element={<TasksSection />} />
            <Route path="/prayer" element={<PrayerSection />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageWrapper>
      </main>
      <BottomNav />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <div className="min-h-screen min-h-[100dvh] relative">
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </div>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

