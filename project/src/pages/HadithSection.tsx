"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Copy, Check, BookOpen, BookOpenText, Search } from "lucide-react";
import {
  // SelectItem, // No longer importing SelectItem
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";


interface Category {
  id: number;
  title: string;
  hadeeths_count: number;
}

interface Hadith {
  id: string;
  title: string;
  hadeeth: string;
  attribution: string;
  grade: string;
  explanation: string;
  hints: string[];
  words_meanings: {
    word: string;
    meaning: string;
  }[];
}

const HadithSection = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOffline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const setupIndexedDB = async () => {
      const request = indexedDB.open('HadithDB', 1);

      request.onerror = () => {
        console.error("Error opening IndexedDB");
        setError("فشل في فتح قاعدة البيانات المحلية");
      };

      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains('categories')) {
          db.createObjectStore('categories', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('hadiths')) {
          db.createObjectStore('hadiths', { keyPath: 'id' });
        }
      };
    };

    setupIndexedDB();
  }, []);

  const saveToIndexedDB = async (storeName: string, data: any) => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('HadithDB', 1);

      request.onsuccess = (event: any) => {
        const db = event.target.result;
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        if (Array.isArray(data)) {
          data.forEach(item => store.put(item));
        } else {
          store.put(data);
        }

        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(false);
      };
    });
  };

  const loadFromIndexedDB = async (storeName: string): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('HadithDB', 1);

      request.onsuccess = (event: any) => {
        const db = event.target.result;
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const getAllRequest = store.getAll();

        getAllRequest.onsuccess = () => resolve(getAllRequest.result);
        getAllRequest.onerror = () => reject([]);
      };
    });
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);

      if (isOnline) {
        const response = await fetch(
          "https://hadeethenc.com/api/v1/categories/list/?language=ar"
        );
        if (!response.ok) throw new Error("فشل في تحميل التصنيفات");

        const data = await response.json();
        await saveToIndexedDB('categories', data);
        setCategories(data);
        setFilteredCategories(data);

        if (data.length > 0) {
          setSelectedCategory(data[0].id);
          fetchHadiths(data[0].id, 1);
        }
      } else {
        const localData = await loadFromIndexedDB('categories');
        if (localData.length > 0) {
          setCategories(localData);
          setFilteredCategories(localData);
          setSelectedCategory(localData[0].id);
          fetchHadiths(localData[0].id, 1);
        }
      }
    } catch (error: any) {
      console.error("Error fetching categories:", error);
      setError("حدث خطأ أثناء تحميل التصنيفات");
    } finally {
      setLoading(false);
    }
  };

  const fetchHadiths = useCallback(async (categoryId: number, pageToFetch: number) => {
    if (!categoryId || loadingMoreRef.current) return;
    loadingMoreRef.current = true;

    try {
      setLoading(true);

      if (isOnline) {
        const response = await fetch(
          `https://hadeethenc.com/api/v1/hadeeths/list/?language=ar&category_id=${categoryId}&page=${pageToFetch}&per_page=50`
        );
        if (!response.ok) throw new Error("فشل في تحميل الأحاديث");

        const data = await response.json();

        if (data && data.data && data.data.length > 0) {
          const hadithPromises = data.data.map(async (hadith: any) => {
            const detailResponse = await fetch(
              `https://hadeethenc.com/api/v1/hadeeths/one/?language=ar&id=${hadith.id}`
            );
            if (!detailResponse.ok) throw new Error("فشل في تحميل تفاصيل الحديث");
            return detailResponse.json();
          });

          const detailedHadiths = await Promise.all(hadithPromises);
          await saveToIndexedDB('hadiths', detailedHadiths);

          setHadiths((prevHadiths) => [...prevHadiths, ...detailedHadiths]);
          setHasMore(data.meta.current_page < data.meta.last_page);
          setPage(data.meta.current_page + 1);
        } else {
          setHasMore(false);
        }
      } else {
        const localHadiths = await loadFromIndexedDB('hadiths');
        const categoryHadiths = localHadiths.filter(
          (hadith: Hadith) => hadith.category_id === categoryId
        );
        setHadiths(categoryHadiths);
        setHasMore(false);
      }
    } catch (error: any) {
      console.error("Error fetching hadiths:", error);
      setError("حدث خطأ أثناء تحميل الأحاديث");
      setHasMore(false);
    } finally {
      setLoading(false);
      loadingMoreRef.current = false;
    }
  }, [isOnline, saveToIndexedDB]);

  const handleCategoryChange = (categoryId: string) => {
    const id = parseInt(categoryId);
    setSelectedCategory(id);
    setHadiths([]);
    setPage(1);
    setHasMore(true);
    fetchHadiths(id, 1);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast({
        title: "تم النسخ بنجاح",
        duration: 2000,
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err: any) {
      console.error("Failed to copy text: ", err);
      toast({
        title: "فشل النسخ",
        variant: "destructive",
        duration: 2000,
      });
    }
  };

  useEffect(() => {
    if (categories.length === 0 && !loading && !error) {
      fetchCategories();
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/service-worker.js')
        .then(registration => {
          console.log('Service Worker registered with scope:', registration.scope);
        })
        .catch(error => {
          console.error('Service Worker registration failed:', error);
        });
    }
  }, [categories.length, loading, error]);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || loading || loadingMoreRef.current || !selectedCategory) return;

      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = document.documentElement.scrollTop;
      const clientHeight = document.documentElement.clientHeight;

      if (scrollHeight - scrollTop <= clientHeight + 200) {
        fetchHadiths(selectedCategory, page);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, fetchHadiths, loading, selectedCategory, page]);

  useEffect(() => {
    const results = categories.filter(category =>
      category.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredCategories(results);
  }, [searchQuery, categories]);


  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-950 to-teal-950">
        <Card className="p-6 text-center bg-white/5 backdrop-blur-xl border-white/10">
          <p className="text-destructive">{error}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 to-teal-950">
      <div className="fixed top-0 left-0 right-0 bg-emerald-950/95 backdrop-blur-xl z-10 border-b border-white/10 py-4">
        <div className="container mx-auto px-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-white/5 text-white border-white/10 h-12 rounded-md focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 dark:focus:ring-offset-0 backdrop-blur-xl w-full justify-between">
                {selectedCategory ? categories.find(cat => cat.id === selectedCategory)?.title : "اختر التصنيف"}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down h-4 w-4 opacity-50"><polyline points="6 9 12 15 18 9"/></svg>
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[90vw] max-w-[400px] max-h-[85vh] bg-gradient-to-b from-emerald-950 to-emerald-900 border border-white/10 shadow-xl backdrop-blur-xl rounded-lg p-5 overflow-hidden">
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold text-white">
                  اختر تصنيف الحديث
                </DialogTitle>
              </DialogHeader>

              {/* مربع البحث مع تحسينات */}
              <div className="relative mt-3">
                <Search className="absolute left-3 top-3 h-5 w-5 text-white/70" />
                <Input
                  placeholder="بحث عن تصنيف..."
                  className="bg-white/10 text-white border border-white/15 backdrop-blur-md rounded-md pl-10 py-2 focus:ring-2 focus:ring-emerald-400 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* عرض التصنيفات مع تحسينات التصميم */}
              <div className="mt-4 space-y-2 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-600/50">
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((category) => (
                    <div
                      key={category.id}
                      onClick={() => {
                        try {
                          handleCategoryChange(category.id.toString());
                          setSearchQuery("");
                        } catch (error) {
                          console.error("حدث خطأ أثناء اختيار التصنيف:", error);
                        }
                      }}
                      className="bg-white/5 hover:bg-white/15 focus:bg-white/15 cursor-pointer py-2 px-3 rounded-md flex items-center justify-between transition-all duration-200 transform active:scale-95"
                    >
                      <span className="text-white font-medium">{category.title}</span>
                      <span className="text-xs text-white/70">({category.hadeeths_count})</span>
                    </div>
                  ))
                ) : (
                  <p className="text-white/70 text-center py-4">لا توجد نتائج</p>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 mt-20">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">الأحاديث النبوية</h1>
        </div>

        <div className="max-w-4xl mx-auto">
          {loading && page === 1 && !loadingMoreRef.current ? (
            <div className="space-y-4">
              <Skeleton className="h-14 w-full rounded-md" />
              <Skeleton className="h-[400px] w-full rounded-md" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-8">
                {hadiths.map((hadith) => (
                  <div
                    key={hadith.id}
                    className="bg-white/5 rounded-xl p-6 backdrop-blur-xl border border-white/10 transition-all hover:border-white/20"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="text-xl font-bold text-white mb-4">
                        {hadith.title}
                      </h3>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(hadith.hadeeth, hadith.id)}
                        className="text-white hover:bg-white/10"
                      >
                        {copiedId === hadith.id ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    <div className="text-lg leading-relaxed text-white mb-4">
                      {hadith.hadeeth}
                    </div>

                    <div className="text-emerald-400 text-sm font-medium mb-2">
                      {hadith.attribution}
                    </div>

                    <div className="text-white/70 text-sm mb-6">
                      درجة الحديث: {hadith.grade}
                    </div>

                    {hadith.explanation && (
                      <div className="bg-emerald-900/30 rounded-xl p-6 mb-6 border border-emerald-600/20 backdrop-blur-sm">
                        <h4 className="font-bold mb-3 text-white flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-emerald-400" />
                          شرح الحديث:
                        </h4>
                        <p className="text-white/90 leading-relaxed">
                          {hadith.explanation}
                        </p>
                      </div>
                    )}

                    {hadith.words_meanings && hadith.words_meanings.length > 0 && (
                      <div className="bg-teal-900/30 rounded-xl p-6 mb-6 border border-teal-600/20 backdrop-blur-sm">
                        <h4 className="font-bold mb-4 text-white flex items-center gap-2">
                          <BookOpenText className="h-5 w-5 text-teal-400" />
                          معاني المفردات:
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {hadith.words_meanings.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 text-white/90"
                            >
                              <span className="font-bold text-teal-400">
                                {item.word}:
                              </span>
                              <span>{item.meaning}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {hadith.hints && hadith.hints.length > 0 && (
                      <div className="mt-6">
                        <h4 className="font-bold mb-4 text-white">الفوائد:</h4>
                        <ul className="space-y-3">
                          {hadith.hints.map((hint, index) => (
                            <li
                              key={index}
                              className="text-white/90 flex items-start gap-2"
                            >
                              <span className="text-emerald-400 mt-1">•</span>
                              {hint}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {loadingMoreRef.current && !loading && <Skeleton className="h-12 w-full rounded-md" />}
              {!hasMore && hadiths.length > 0 && (
                <div className="text-center text-white/70 mt-8">
                  لا يوجد المزيد من الأحاديث في هذا القسم
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HadithSection;
