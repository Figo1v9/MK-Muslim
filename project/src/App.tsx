import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import QuranSection from "./pages/QuranSection";
import HadithSection from "./pages/HadithSection";
import DuaSection from "./pages/DuaSection";
import DhikrSection from "./pages/DhikrSection";
import TasksSection from "./pages/TasksSection";
import PrayerSection from "./pages/PrayerSection";
import NotFound from "./pages/NotFound";
import BottomNav from "./components/BottomNav";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <div className="min-h-screen relative pb-32">
        <div>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<QuranSection />} />
              <Route path="/hadith" element={<HadithSection />} />
              <Route path="/dua" element={<DuaSection />} />
              <Route path="/dhikr" element={<DhikrSection />} />
              <Route path="/tasks" element={<TasksSection />} />
              <Route path="/prayer" element={<PrayerSection />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <div className="fixed bottom-16 left-0 right-0 z-[9998] bg-[#078171]/90 backdrop-blur-sm border-t border-white/10">
              <div className="text-center py-1.5 text-xs text-white">
                تم التطوير بواسطة محمد خضر
              </div>
            </div>
            <BottomNav />
          </BrowserRouter>
        </div>
      </div>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
