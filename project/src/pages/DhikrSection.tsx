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
  progressClass: string;
  audio?: string;
  lifetimeCount: number;
}

const defaultDhikrs: DhikrItem[] = [
  {
    id: "subhanallah",
    text: "سبحان الله",
    transliteration: "Subhan Allah",
    count: 0,
    target: 33,
    reward: "تنقية القلب وتزكية النفس",
    progressClass: "from-emerald-400 to-emerald-300",
    lifetimeCount: 0
  },
  {
    id: "alhamdulillah",
    text: "الحمد لله",
    transliteration: "Alhamdulillah",
    count: 0,
    target: 33,
    reward: "شكر النعم وزيادتها",
    progressClass: "from-teal-400 to-teal-300",
    lifetimeCount: 0
  },
  {
    id: "allahuakbar",
    text: "الله أكبر",
    transliteration: "Allahu Akbar",
    count: 0,
    target: 34,
    reward: "تعظيم الله وإجلاله",
    progressClass: "from-cyan-400 to-cyan-300",
    lifetimeCount: 0
  },
  {
    id: "astaghfirullah",
    text: "أستغفر الله",
    transliteration: "Astaghfirullah",
    count: 0,
    target: 100,
    reward: "مغفرة الذنوب وجلب الرزق",
    progressClass: "from-purple-400 to-purple-300",
    lifetimeCount: 0
  },
  {
    id: "la-hawla-wala-quwwata",
    text: "لا حول ولا قوة إلا بالله",
    transliteration: "La Hawla Wala Quwwata Illa Billah",
    count: 0,
    target: 50,
    reward: "كنز من كنوز الجنة",
    progressClass: "from-amber-400 to-amber-300",
    lifetimeCount: 0
  }
];

const STORAGE_KEY = 'dhikr-counts';

const DhikrSection = () => {
  const [dhikrs, setDhikrs] = useState<DhikrItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsedSaved = JSON.parse(saved) as DhikrItem[];
      return parsedSaved.map((savedDhikr) => {
        const defaultDhikr = defaultDhikrs.find(d => d.id === savedDhikr.id);
        return defaultDhikr ? { ...defaultDhikr, count: savedDhikr.count, lifetimeCount: savedDhikr.lifetimeCount || 0 } : savedDhikr;
      });
    }
    return defaultDhikrs.map(dhikr => ({ ...dhikr, lifetimeCount: 0 }));
  });
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dhikrs));
  }, [dhikrs]);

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
        return { ...dhikr, count: newCount, lifetimeCount: dhikr.lifetimeCount + 1 };
      }
      return dhikr;
    }));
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
    <div className="flex flex-col h-screen">
      {/* Sticky Compact Header */}
      <div className="sticky top-0 left-0 right-0 z-50 backdrop-blur-sm border-b border-gray-800 bg-gray-900/70">
        <div className="container mx-auto px-4 py-2 max-w-screen-xl"> {/* Added max-w-screen-xl */}
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <h1 className="text-lg font-bold text-white">المسبحة</h1> {/* Reduced text size */}
              <span className="text-emerald-400 text-base">الإلكترونية</span> {/* Reduced text size */}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon" // Reduced button size to icon
                onClick={() => setVibrationEnabled(!vibrationEnabled)}
                className={`${vibrationEnabled ? 'text-emerald-400' : 'text-gray-500'} hover:bg-gray-800/50`} // Added hover effect
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon" // Reduced button size to icon
                onClick={resetAllCounts}
                className="hover:bg-gray-800/50" // Added hover effect
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <ScrollArea className="flex-1 mt-0 pb-10"> {/* Adjusted mt-14 to mt-0 because header is sticky now, and added pb-10 */}
        <div className="container mx-auto p-4 max-w-screen-xl pb-5"> {/* Added max-w-screen-xl and pb-20 to container */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            {dhikrs.map((dhikr) => (
              <Card
                key={dhikr.id}
                className={`p-3 sm:p-4 border-0 shadow-lg transform transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]`} // Reduced padding in cards
              >
                <div className="space-y-3 sm:space-y-4"> {/* Reduced space in cards */}
                  <div className="text-center space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">{dhikr.text}</h2> {/* Reduced text size */}
                    <p className="text-sm sm:text-base text-emerald-400/80">{dhikr.transliteration}</p> {/* Reduced text size */}
                  </div>

                  <div className="flex flex-col items-center justify-center space-y-3"> {/* Reduced space */}
                    <div
                      className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-full border-4 border-emerald-400/20
                               flex items-center justify-center transform transition-all duration-300
                               hover:border-emerald-400/30 group cursor-pointer" // Reduced size of count circle
                      onClick={() => incrementCount(dhikr.id)}
                    >
                      <div className="text-center group-hover:scale-105 transition-transform">
                        <div className="text-3xl sm:text-4xl font-bold text-emerald-400"> {/* Reduced text size */}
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
                        className={`h-2 overflow-hidden [&>div]:bg-gradient-to-r [&>div]:${dhikr.progressClass}`}
                      />
                    </div>

                    <p className="text-sm text-emerald-400/70 text-center">
                      {dhikr.reward}
                    </p>

                    <p className="text-xs text-white/70 text-center"> {/* Reduced text size */}
                      الإجمالي: {dhikr.lifetimeCount}
                    </p>


                    <div className="flex gap-2 w-full"> {/* Reduced gap between buttons */}
                      <Button
                        size="md" // Reduced button size
                        className={`flex-1 h-10 sm:h-12 text-sm sm:text-base bg-gradient-to-r from-emerald-500 to-emerald-600
                                  hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300
                                  active:from-emerald-700 active:to-emerald-800`} // Reduced button height and text size
                        onClick={() => incrementCount(dhikr.id)}
                      >
                        <Plus className="ml-2 h-4 w-4" />
                        تسبيح
                      </Button>
                      <Button
                        size="md" // Reduced button size
                        variant="outline"
                        className="flex-1 h-10 sm:h-12 text-sm sm:text-base border-emerald-400/30 text-emerald-400
                                 hover:bg-emerald-400/10 transition-colors duration-300" // Reduced button height and text size
                        onClick={() => resetCount(dhikr.id)}
                      >
                        <RotateCcw className="ml-2 h-4 w-4" />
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
    </div>
  );
};

export default DhikrSection;
