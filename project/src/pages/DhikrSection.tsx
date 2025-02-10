import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RotateCcw, Plus, BookOpen, Book, Heart, Grid3X3, BookMarked, Volume2 } from "lucide-react";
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
  audio?: string;
}

const defaultDhikrs: DhikrItem[] = [
  {
    id: "subhanallah",
    text: "سبحان الله",
    transliteration: "Subhan Allah",
    count: 0,
    target: 33,
    reward: "تنقية القلب وتزكية النفس",
    bgClass: "bg-gradient-to-br from-emerald-800 to-emerald-950",
    progressClass: "from-emerald-400 to-emerald-300"
  },
  {
    id: "alhamdulillah",
    text: "الحمد لله",
    transliteration: "Alhamdulillah",
    count: 0,
    target: 33,
    reward: "شكر النعم وزيادتها",
    bgClass: "bg-gradient-to-br from-teal-800 to-teal-950",
    progressClass: "from-teal-400 to-teal-300"
  },
  {
    id: "allahuakbar",
    text: "الله أكبر",
    transliteration: "Allahu Akbar",
    count: 0,
    target: 34,
    reward: "تعظيم الله وإجلاله",
    bgClass: "bg-gradient-to-br from-cyan-800 to-cyan-950",
    progressClass: "from-cyan-400 to-cyan-300"
  },
  {
    id: "astaghfirullah",
    text: "أستغفر الله",
    transliteration: "Astaghfirullah",
    count: 0,
    target: 100,
    reward: "مغفرة الذنوب وجلب الرزق",
    bgClass: "bg-gradient-to-br from-purple-800 to-purple-950",
    progressClass: "from-purple-400 to-purple-300"
  },
  {
    id: "la-hawla-wala-quwwata",
    text: "لا حول ولا قوة إلا بالله",
    transliteration: "La Hawla Wala Quwwata Illa Billah",
    count: 0,
    target: 50,
    reward: "كنز من كنوز الجنة",
    bgClass: "bg-gradient-to-br from-amber-800 to-amber-950",
    progressClass: "from-amber-400 to-amber-300"
  }
];

const STORAGE_KEY = 'dhikr-counts';
const LIFETIME_COUNT_KEY = 'lifetime-tasbih-count';

const DhikrSection = () => {
  const [dhikrs, setDhikrs] = useState<DhikrItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultDhikrs;
  });
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [lifetimeTotalCount, setLifetimeTotalCount] = useState<number>(() => {
    const savedCount = localStorage.getItem(LIFETIME_COUNT_KEY);
    return savedCount ? parseInt(savedCount, 10) : 0;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dhikrs));
  }, [dhikrs]);

  useEffect(() => {
    localStorage.setItem(LIFETIME_COUNT_KEY, lifetimeTotalCount.toString());
  }, [lifetimeTotalCount]);

  const incrementCount = (id: string) => {
    if (vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate(20);
    }

    setDhikrs(prev => prev.map(dhikr => {
      if (dhikr.id === id) {
        const newCount = dhikr.count + 1;
        if (newCount % dhikr.target === 0 && 'vibrate' in navigator) {
          navigator.vibrate([100, 50, 100]);
        }
        return { ...dhikr, count: newCount };
      }
      return dhikr;
    }));
    setLifetimeTotalCount(prevCount => prevCount + 1);
  };

  const resetCount = (id: string) => {
    if (vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate([50, 25, 50]);
    }
    setDhikrs(prev => prev.map(dhikr =>
      dhikr.id === id ? { ...dhikr, count: 0 } : dhikr
    ));
  };

  const resetAllCounts = () => {
    if (vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate([70, 30, 70]);
    }
    setDhikrs(prev => prev.map(dhikr => ({ ...dhikr, count: 0 })));
  };

  const getProgress = (count: number, target: number) => {
    return ((count % target) / target) * 100;
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950">
      {/* Compact Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800">
        <div className="container mx-auto px-4 py-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <h1 className="text-xl font-bold text-white">المسبحة</h1>
              <span className="text-emerald-400 text-lg">الإلكترونية</span>
            </div>
            <div className="text-white font-semibold">
              الإجمالي: {lifetimeTotalCount}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setVibrationEnabled(!vibrationEnabled)}
                className={`${vibrationEnabled ? 'text-emerald-400' : 'text-gray-500'}`}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetAllCounts}
                className="hover:bg-gray-800/50"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <ScrollArea className="flex-1 mt-14 pb-20">
        <div className="container mx-auto p-4">
          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            {dhikrs.map((dhikr) => (
              <Card
                key={dhikr.id}
                className={`${dhikr.bgClass} p-4 sm:p-6 border-0 shadow-lg transform transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]`}
              >
                <div className="space-y-4 sm:space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-3xl sm:text-4xl font-bold text-white">{dhikr.text}</h2>
                    <p className="text-base sm:text-lg text-emerald-400/80">{dhikr.transliteration}</p>
                  </div>

                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div
                      className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-emerald-400/20
                               flex items-center justify-center bg-black/20 transform transition-all duration-300
                               hover:border-emerald-400/30 group cursor-pointer"
                      onClick={() => incrementCount(dhikr.id)}
                    >
                      <div className="text-center group-hover:scale-105 transition-transform">
                        <div className="text-4xl sm:text-5xl font-bold text-emerald-400">
                          {dhikr.count % dhikr.target || dhikr.target}
                        </div>
                        <div className="text-xs sm:text-sm text-emerald-400/70">
                          الدورة: {Math.floor(dhikr.count / dhikr.target) + 1}
                        </div>
                      </div>
                    </div>

                    <div className="w-full">
                      <Progress
                        value={getProgress(dhikr.count, dhikr.target)}
                        className={`h-2 bg-black/20 overflow-hidden [&>div]:bg-gradient-to-r [&>div]:${dhikr.progressClass}`}
                      />
                    </div>

                    <p className="text-sm text-emerald-400/70 text-center">
                      {dhikr.reward}
                    </p>

                    <div className="flex gap-3 w-full">
                      <Button
                        size="lg"
                        className={`flex-1 h-12 sm:h-14 text-base sm:text-lg bg-gradient-to-r from-emerald-500 to-emerald-600
                                  hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300
                                  active:from-emerald-700 active:to-emerald-800`}
                        onClick={() => incrementCount(dhikr.id)}
                      >
                        <Plus className="ml-2 h-5 w-5" />
                        تسبيح
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        className="flex-1 h-12 sm:h-14 text-base sm:text-lg border-emerald-400/30 text-emerald-400
                                 hover:bg-emerald-400/10 transition-colors duration-300"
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
        <div className="container mx-auto px-2">
          <div className="flex justify-around py-3">
            <Link to="/" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400 transition-colors">
              <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="text-[10px] sm:text-xs mt-1">القرآن الكريم</span>
            </Link>
            <Link to="/hadith" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400 transition-colors">
              <Book className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="text-[10px] sm:text-xs mt-1">الأحاديث</span>
            </Link>
            <Link to="/dua" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400 transition-colors">
              <Heart className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="text-[10px] sm:text-xs mt-1">الأدعية</span>
            </Link>
            <Link to="/dhikr" className="flex flex-col items-center text-emerald-400 font-medium">
              <Grid3X3 className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="text-[10px] sm:text-xs mt-1">التسبيح</span>
            </Link>
            <Link to="/tasks" className="flex flex-col items-center text-emerald-400/70 hover:text-emerald-400 transition-colors">
              <BookMarked className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="text-[10px] sm:text-xs mt-1">المهام</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DhikrSection;
