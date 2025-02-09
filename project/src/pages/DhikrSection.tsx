import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RotateCcw, Plus, BookOpen, Book, Heart, Grid3X3, BookMarked } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "react-router-dom";

interface DhikrItem {
  id: string;
  text: string;
  transliteration: string;
  count: number;
  target: number;
  reward: string;
  bgClass: string;
  progressClass: string;
}

const defaultDhikrs: DhikrItem[] = [
  {
    id: "subhanallah",
    text: "سبحان الله",
    transliteration: "Subhan Allah",
    count: 0,
    target: 33,
    reward: "تنقية القلب وتزكية النفس",
    bgClass: "bg-gradient-to-br from-emerald-900 to-emerald-950",
    progressClass: "bg-emerald-400"
  },
  {
    id: "alhamdulillah",
    text: "الحمد لله",
    transliteration: "Alhamdulillah",
    count: 0,
    target: 33,
    reward: "شكر النعم وزيادتها",
    bgClass: "bg-gradient-to-br from-slate-800 to-slate-900",
    progressClass: "bg-emerald-400"
  },
  {
    id: "allahuakbar",
    text: "الله أكبر",
    transliteration: "Allahu Akbar",
    count: 0,
    target: 34,
    reward: "تعظيم الله وإجلاله",
    bgClass: "bg-gradient-to-br from-gray-800 to-gray-900",
    progressClass: "bg-emerald-400"
  }
];

const STORAGE_KEY = 'dhikr-counts';

const DhikrSection = () => {
  const [dhikrs, setDhikrs] = useState<DhikrItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultDhikrs;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dhikrs));
  }, [dhikrs]);

  const incrementCount = (id: string) => {
    setDhikrs(prev => prev.map(dhikr => 
      dhikr.id === id 
        ? { ...dhikr, count: dhikr.count + 1 }
        : dhikr
    ));
  };

  const resetCount = (id: string) => {
    setDhikrs(prev => prev.map(dhikr => 
      dhikr.id === id 
        ? { ...dhikr, count: 0 }
        : dhikr
    ));
  };

  const resetAllCounts = () => {
    setDhikrs(prev => prev.map(dhikr => ({ ...dhikr, count: 0 })));
  };

  const getProgress = (count: number, target: number) => {
    return ((count % target) / target) * 100;
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-gray-900 to-gray-900/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-white">المسبحة الإلكترونية</h1>
            <Button
              variant="outline"
              onClick={resetAllCounts}
              className="hover:bg-primary/20 transition-colors duration-300"
            >
              <RotateCcw className="h-4 w-4 ml-2" />
              إعادة الكل
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <ScrollArea className="flex-1 mt-20 pb-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 gap-6">
            {dhikrs.map((dhikr) => (
              <Card 
                key={dhikr.id} 
                className={`${dhikr.bgClass} p-6 border-0 shadow-lg transform transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]`}
              >
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <h2 className="text-4xl font-bold text-white">{dhikr.text}</h2>
                    <p className="text-lg text-emerald-400/80">{dhikr.transliteration}</p>
                  </div>

                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="relative w-32 h-32 rounded-full border-4 border-emerald-400/20 flex items-center justify-center bg-black/20 transform transition-all duration-300 hover:border-emerald-400/30">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-emerald-400">
                          {dhikr.count % dhikr.target || dhikr.target}
                        </div>
                        <div className="text-sm text-emerald-400/70">
                          الدورة: {Math.floor(dhikr.count / dhikr.target) + 1}
                        </div>
                      </div>
                    </div>

                    <div className="w-full">
                      <Progress
                        value={getProgress(dhikr.count, dhikr.target)}
                        className={`h-2 bg-black/20 [&>div]:${dhikr.progressClass}`}
                      />
                    </div>

                    <p className="text-sm text-emerald-400/70 text-center">
                      {dhikr.reward}
                    </p>

                    <div className="flex gap-4 w-full">
                      <Button
                        size="lg"
                        className="flex-1 h-14 text-lg bg-emerald-500 hover:bg-emerald-600 transition-colors duration-300"
                        onClick={() => incrementCount(dhikr.id)}
                      >
                        <Plus className="ml-2 h-5 w-5" />
                        تسبيح
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        className="flex-1 h-14 text-lg border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10 transition-colors duration-300"
                        onClick={() => resetCount(dhikr.id)}
                      >
                        <RotateCcw className="ml-2 h-5 w-5" />
                        إعادة
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </ScrollArea>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800">
        <div className="container mx-auto px-4">
          <div className="flex justify-around py-4">
            <Link to="/" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400">
              <BookOpen className="h-6 w-6" />
              <span className="text-xs mt-1">القرآن الكريم</span>
            </Link>
            <Link to="/hadith" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400">
              <Book className="h-6 w-6" />
              <span className="text-xs mt-1">الأحاديث</span>
            </Link>
            <Link to="/dua" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400">
              <Heart className="h-6 w-6" />
              <span className="text-xs mt-1">الأدعية</span>
            </Link>
            <Link to="/dhikr" className="flex flex-col items-center text-emerald-400 font-medium">
              <Grid3X3 className="h-6 w-6" />
              <span className="text-xs mt-1">التسبيح</span>
            </Link>
            <Link to="/tasks" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400">
              <BookMarked className="h-6 w-6" />
              <span className="text-xs mt-1">المهام</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DhikrSection;
