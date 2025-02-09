import { useState, useEffect } from "react";
import { Star, History, ChevronRight, ChevronLeft, BookOpen, Maximize2, Minimize2 } from "lucide-react";
import { useFirebaseData } from "../hooks/use-firebase-data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

interface QuranProgress {
  juz: number;
  page: number;
  percentage: number;
  lastRead: {
    juz: number;
    page: number;
    timestamp: number;
  }[];
}

interface JuzInfo {
  id: number;
  name: string;
  startPage: number;
  endPage: number;
}

const juzData: JuzInfo[] = [
  { id: 1, name: "الجزء الأول", startPage: 1, endPage: 21 },
  { id: 2, name: "الجزء الثاني", startPage: 22, endPage: 41 },
  { id: 3, name: "الجزء الثالث", startPage: 42, endPage: 61 },
  { id: 4, name: "الجزء الرابع", startPage: 62, endPage: 81 },
  { id: 5, name: "الجزء الخامس", startPage: 82, endPage: 101 },
  { id: 6, name: "الجزء السادس", startPage: 102, endPage: 121 },
  { id: 7, name: "الجزء السابع", startPage: 122, endPage: 141 },
  { id: 8, name: "الجزء الثامن", startPage: 142, endPage: 161 },
  { id: 9, name: "الجزء التاسع", startPage: 162, endPage: 181 },
  { id: 10, name: "الجزء العاشر", startPage: 182, endPage: 201 },
  { id: 11, name: "الجزء الحادي عشر", startPage: 202, endPage: 221 },
  { id: 12, name: "الجزء الثاني عشر", startPage: 222, endPage: 241 },
  { id: 13, name: "الجزء الثالث عشر", startPage: 242, endPage: 261 },
  { id: 14, name: "الجزء الرابع عشر", startPage: 262, endPage: 281 },
  { id: 15, name: "الجزء الخامس عشر", startPage: 282, endPage: 301 },
  { id: 16, name: "الجزء السادس عشر", startPage: 302, endPage: 321 },
  { id: 17, name: "الجزء السابع عشر", startPage: 322, endPage: 341 },
  { id: 18, name: "الجزء الثامن عشر", startPage: 342, endPage: 361 },
  { id: 19, name: "الجزء التاسع عشر", startPage: 362, endPage: 381 },
  { id: 20, name: "الجزء العشرون", startPage: 382, endPage: 401 },
  { id: 21, name: "الجزء الحادي والعشرون", startPage: 402, endPage: 421 },
  { id: 22, name: "الجزء الثاني والعشرون", startPage: 422, endPage: 441 },
  { id: 23, name: "الجزء الثالث والعشرون", startPage: 442, endPage: 461 },
  { id: 24, name: "الجزء الرابع والعشرون", startPage: 462, endPage: 481 },
  { id: 25, name: "الجزء الخامس والعشرون", startPage: 482, endPage: 501 },
  { id: 26, name: "الجزء السادس والعشرون", startPage: 502, endPage: 521 },
  { id: 27, name: "الجزء السابع والعشرون", startPage: 522, endPage: 541 },
  { id: 28, name: "الجزء الثامن والعشرون", startPage: 542, endPage: 561 },
  { id: 29, name: "الجزء التاسع والعشرون", startPage: 562, endPage: 581 },
  { id: 30, name: "الجزء الثلاثون", startPage: 582, endPage: 604 }
];

const LOCALSTORAGE_KEY = "quranReaderState";
const IMAGE_QUALITY_SUFFIX = "?quality=60";

const defaultProgress: QuranProgress = {
  juz: 1,
  page: 1,
  percentage: 0,
  lastRead: []
};

const QuranSection = () => {
  const [showHistory, setShowHistory] = useState(false);
  const [showMushaf, setShowMushaf] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [nextPagePreloaded, setNextPagePreloaded] = useState(false);
  
  const { data: progress, updateData: setProgress, loading: progressLoading } = useFirebaseData<QuranProgress>("quranProgress", defaultProgress);
  const { data: favoriteJuz, updateData: setFavoriteJuz, loading: favoritesLoading } = useFirebaseData<string[]>("favoriteJuz", []);

  // Load state from localStorage on component mount
  useEffect(() => {
    const savedState = localStorage.getItem(LOCALSTORAGE_KEY);
    if (savedState && progress) {
      const parsedState = JSON.parse(savedState);
      setProgress({
        ...progress,
        ...parsedState
      });
    }
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (progress) {
      localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify({
        juz: progress.juz,
        page: progress.page,
        lastRead: progress.lastRead
      }));
    }
  }, [progress]);

  // Preload next page
  useEffect(() => {
    if (progress && !nextPagePreloaded && !imageLoading) {
      const nextPage = progress.page + 1;
      if (nextPage <= 604) {
        const img = new Image();
        img.src = getQuranPageUrl(nextPage) + IMAGE_QUALITY_SUFFIX;
        img.onload = () => setNextPagePreloaded(true);
      }
    }
  }, [progress, imageLoading, nextPagePreloaded]);

  const updateProgress = async (juz: number, page: number) => {
    if (!progress) return;

    const totalPages = 604;
    const percentage = (page / totalPages) * 100;
    
    const newLastRead = [
      {
        juz,
        page,
        timestamp: Date.now()
      },
      ...(progress.lastRead || []).slice(0, 4)
    ];
    
    await setProgress({
      juz,
      page,
      percentage,
      lastRead: newLastRead
    });

    setNextPagePreloaded(false);
  };

  const startReading = (juz: JuzInfo) => {
    if (!progress) return;
    
    const savedState = localStorage.getItem(LOCALSTORAGE_KEY);
    if (savedState) {
      const { page: lastPage } = JSON.parse(savedState);
      if (lastPage >= juz.startPage && lastPage <= juz.endPage) {
        updateProgress(juz.id, lastPage);
      } else {
        updateProgress(juz.id, juz.startPage);
      }
    } else {
      updateProgress(juz.id, juz.startPage);
    }
    setShowMushaf(true);
  };

  const toggleFavorite = async (juzId: number) => {
    if (!favoriteJuz) return;

    const juzStr = juzId.toString();
    const newFavorites = favoriteJuz.includes(juzStr)
      ? favoriteJuz.filter(id => id !== juzStr)
      : [...favoriteJuz, juzStr];
    
    await setFavoriteJuz(newFavorites);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('ar-SA', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const navigatePage = (direction: 'prev' | 'next') => {
    if (!progress) return;

    const currentJuzInfo = juzData[progress.juz - 1];
    let newPage = progress.page;
    let newJuz = progress.juz;

    if (direction === 'next' && progress.page < 604) {
      newPage = progress.page + 1;
      if (newPage > currentJuzInfo.endPage && progress.juz < 30) {
        newJuz = progress.juz + 1;
      }
    } else if (direction === 'prev' && progress.page > 1) {
      newPage = progress.page - 1;
      if (newPage < currentJuzInfo.startPage && progress.juz > 1) {
        newJuz = progress.juz - 1;
      }
    }

    updateProgress(newJuz, newPage);
  };

  const getQuranPageUrl = (page: number) => {
    return `https://cdn.qurango.net/Sura2/files/mobile/${page}.jpg`;
  };

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  if (progressLoading || favoritesLoading) {
    return (
      <div className="space-y-6">
        <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background to-background/80 backdrop-blur-lg border-b border-border/40 px-6 py-3">
          <h1 className="text-3xl font-bold text-center text-white">القرآن الكريم</h1>
        </header>
        <div className="pt-20">
          <Card className="p-6">
            <Skeleton className="h-[400px] w-full" />
          </Card>
        </div>
      </div>
    );
  }

  if (!progress || !favoriteJuz) return null;

  return (
    <div className="space-y-6">
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background to-background/80 backdrop-blur-lg border-b border-border/40 px-6 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold text-center text-white">القرآن الكريم</h1>
          {showMushaf && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="hover:bg-primary/20"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </header>

      <div className="pt-20">
        <Card className="p-6 bg-gradient-to-br from-primary/20 to-secondary/10 backdrop-blur-xl border border-primary/20">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">متابعة القراءة</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 hover:bg-primary/20"
            >
              <History className="h-4 w-4" />
              سجل القراءة
            </Button>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-white/90">
              <span>نسبة الإنجاز</span>
              <span className="font-medium text-accent">
                {progress.percentage.toFixed(1)}%
              </span>
            </div>
            <Progress 
              value={progress.percentage} 
              className="h-2 bg-secondary/30"
            />
            <div className="text-center text-lg text-white/90">
              <p>
                آخر قراءة: {juzData[progress.juz - 1]?.name}، صفحة {progress.page}
              </p>
            </div>

            {showHistory && progress.lastRead && progress.lastRead.length > 0 && (
              <div className="mt-4 space-y-2">
                <h3 className="font-semibold mb-2 text-white/90">آخر القراءات:</h3>
                {progress.lastRead.map((entry, index) => (
                  <div key={index} className="text-sm text-white/70">
                    <p>
                      {juzData[entry.juz - 1]?.name}، صفحة {entry.page}
                      <br />
                      <span className="text-xs">{formatDate(entry.timestamp)}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card className="mt-6 p-6 bg-gradient-to-br from-primary/20 to-secondary/10 backdrop-blur-xl border border-primary/20">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">المصحف الشريف</h2>
            <Button
              variant="outline"
              onClick={() => setShowMushaf(!showMushaf)}
              className="hover:bg-primary/20"
            >
              {showMushaf ? "عرض الأجزاء" : "عرض المصحف"}
            </Button>
          </div>

          {showMushaf ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <Button
                  variant="outline"
                  onClick={() => navigatePage('prev')}
                  disabled={progress.page <= 1}
                  className="hover:bg-primary/20"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <span className="text-lg font-medium text-white">
                  {juzData[progress.juz - 1]?.name} - صفحة {progress.page}
                </span>
                <Button
                  variant="outline"
                  onClick={() => navigatePage('next')}
                  disabled={progress.page >= 604}
                  className="hover:bg-primary/20"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
              <div className="relative aspect-[3/4] w-full">
                {imageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-secondary/20 rounded-lg">
                    <Skeleton className="w-full h-full rounded-lg" />
                  </div>
                )}
                <img
                  src={getQuranPageUrl(progress.page) + IMAGE_QUALITY_SUFFIX}
                  alt={`صفحة ${progress.page} من القرآن الكريم`}
                  className={`w-full h-full object-contain rounded-lg transition-opacity duration-300 ${
                    imageLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                  onLoad={handleImageLoad}
                />
              </div>
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                {juzData.map((juz) => (
                  <div
                    key={juz.id}
                    className={`p-4 rounded-lg backdrop-blur hover:bg-primary/30 transition-colors cursor-pointer
                      ${progress.juz === juz.id ? 'bg-primary/20' : 'bg-secondary/20'}
                      ${favoriteJuz.includes(juz.id.toString()) ? 'border-2 border-accent' : 'border border-primary/20'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-accent font-bold">
                          {juz.id}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-white">{juz.name}</h3>
                          <p className="text-sm text-white/70">
                            الصفحات {juz.startPage} إلى {juz.endPage}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(juz.id);
                          }}
                          className="hover:bg-primary/20"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              favoriteJuz.includes(juz.id.toString())
                                ? "fill-accent text-accent"
                                : "text-white/70"
                            }`}
                          />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => startReading(juz)}
                          className="flex items-center gap-2 hover:bg-primary/40"
                        >
                          <BookOpen className="h-4 w-4" />
                          قراءة
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </Card>
      </div>
    </div>
  );
};

export default QuranSection;
