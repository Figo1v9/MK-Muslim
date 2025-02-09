
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import QuranSection from "./pages/QuranSection";
import HadithSection from "./pages/HadithSection";
import DuaSection from "./pages/DuaSection";
import DhikrSection from "./pages/DhikrSection";
import TasksSection from "./pages/TasksSection";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <div className="pb-20 min-h-screen">
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<QuranSection />} />
            <Route path="/hadith" element={<HadithSection />} />
            <Route path="/dua" element={<DuaSection />} />
            <Route path="/dhikr" element={<DhikrSection />} />
            <Route path="/tasks" element={<TasksSection />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <BottomNav />
        </BrowserRouter>
      </div>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
