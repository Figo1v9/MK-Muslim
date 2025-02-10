"use client";

import { useState, useEffect, useRef, useCallback } from "react"; // استيراد useRef و useCallback
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Copy, Check, BookOpen, BookOpenText } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";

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
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [page, setPage] = useState(1); // حالة للصفحة الحالية
  const [hasMore, setHasMore] = useState(true); // حالة للتحقق إذا كان هناك المزيد من الصفحات

  const loadingMoreRef = useRef(false); // مرجع لتتبع حالة تحميل المزيد من الأحاديث

  // التحقق من حالة الاتصال بالإنترنت
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // تهيئة IndexedDB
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

  // حفظ البيانات في IndexedDB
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

  // تحميل البيانات من IndexedDB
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

        if (data.length > 0) {
          setSelectedCategory(data[0].id);
          // تحميل الأحاديث للصفحة الأولى عند اختيار التصنيف لأول مرة
          fetchHadiths(data[0].id, 1); // تمرير الصفحة رقم 1
        }
      } else {
        const localData = await loadFromIndexedDB('categories');
        if (localData.length > 0) {
          setCategories(localData);
          setSelectedCategory(localData[0].id);
          // تحميل الأحاديث من IndexedDB عند عدم الاتصال
          fetchHadiths(localData[0].id, 1); // تمرير الصفحة رقم 1
        }
      }
    } catch (error: any) {
      console.error("Error fetching categories:", error);
      setError("حدث خطأ أثناء تحميل التصنيفات");
    } finally {
      setLoading(false);
    }
  };

  const fetchHadiths = useCallback(async (categoryId: number, pageToFetch: number) => { // إضافة useCallback
    if (!categoryId || loadingMoreRef.current) return; // منع التحميل المتكرر والسريع
    loadingMoreRef.current = true; // تعيين حالة التحميل إلى true

    try {
      setLoading(true); // بدء التحميل العام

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

          // تحديث حالة الأحاديث بإضافة الأحاديث الجديدة
          setHadiths((prevHadiths) => [...prevHadiths, ...detailedHadiths]);
          setHasMore(data.meta.current_page < data.meta.last_page); // تحديث hasMore بناءً على بيانات التصفح
          setPage(data.meta.current_page + 1); // تحديث رقم الصفحة للصفحة التالية
        } else {
          setHasMore(false); // لا يوجد المزيد من الأحاديث
        }
      } else {
        // في حالة عدم الاتصال، يمكن تحميل جميع الأحاديث المحلية مرة واحدة (أو تطبيق تصفح محلي إذا لزم الأمر)
        const localHadiths = await loadFromIndexedDB('hadiths');
        const categoryHadiths = localHadiths.filter(
          (hadith: Hadith) => hadith.category_id === categoryId
        );
        setHadiths(categoryHadiths);
        setHasMore(false); // لا يوجد تصفح في الوضع المحلي في هذا المثال
      }
    } catch (error: any) {
      console.error("Error fetching hadiths:", error);
      setError("حدث خطأ أثناء تحميل الأحاديث");
      setHasMore(false); // منع المزيد من المحاولات في حالة الخطأ
    } finally {
      setLoading(false); // انتهاء التحميل العام
      loadingMoreRef.current = false; // إعادة تعيين حالة التحميل
    }
  }, [isOnline, saveToIndexedDB]); // تضمين saveToIndexedDB و isOnline في зависимости useCallback

  const handleCategoryChange = (categoryId: string) => {
    const id = parseInt(categoryId);
    setSelectedCategory(id);
    setHadiths([]); // إعادة تعيين الأحاديث عند تغيير التصنيف
    setPage(1); // إعادة تعيين الصفحة إلى 1
    setHasMore(true); // إعادة تعيين hasMore للسماح بالتحميل من جديد
    fetchHadiths(id, 1); // تحميل الأحاديث للصفحة الأولى للتصنيف الجديد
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
  }, [categories.length, loading, error]);

  // معالج التمرير اللانهائي
  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || loading || loadingMoreRef.current || !selectedCategory) return; // لا تقم بالتحميل إذا لم يكن هناك المزيد من الصفحات أو كان التحميل جاريًا أو لم يتم تحديد تصنيف

      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = document.documentElement.scrollTop;
      const clientHeight = document.documentElement.clientHeight;

      if (scrollHeight - scrollTop <= clientHeight + 200) { // مسافة 200px من الأسفل لبدء التحميل
        fetchHadiths(selectedCategory, page); // جلب الصفحة التالية من الأحاديث
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, fetchHadiths, loading, selectedCategory, page]); // تضمين fetchHadiths و page و selectedCategory و hasMore و loading في зависимости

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
      {/* حاوية القائمة المنسدلة الثابتة */}
      <div className="fixed top-0 left-0 right-0 bg-emerald-950/95 backdrop-blur-xl z-10 border-b border-white/10 py-4">
        <div className="container mx-auto px-4"> {/* حافظ على نفس حاوية المحتوى */}
          <Select
            value={selectedCategory?.toString()}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger className="bg-white/5 text-white border-white/10 h-12 rounded-md focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 dark:focus:ring-offset-0 backdrop-blur-xl w-full"> {/* تصميم مُحسّن لـ SelectTrigger */}
              <SelectValue placeholder="اختر التصنيف" />
            </SelectTrigger>
            <SelectContent className="bg-emerald-950/95 border-white/10 backdrop-blur-xl rounded-md data-[state=open]:!bg-teal-900/95 data-[state=open]:!border-teal-600 data-[state=open]:!shadow-lg data-[state=open]:!shadow-teal-500/50"> {/* تصميم مُحسّن لـ SelectContent وتصميم مختلف عند الفتح */}
              {categories.map((category) => (
                <SelectItem
                  key={category.id}
                  value={category.id.toString()}
                  className="text-white hover:bg-white/10 focus:bg-white/10 cursor-pointer py-2 rounded-md transition-colors duration-200 data-[state=open]:!bg-teal-900/80 data-[state=open]:hover:!bg-teal-800 data-[state=open]:focus:!bg-teal-800" // تصميم مُحسّن لـ SelectItem وتصميم مختلف عند الفتح
                >
                  <div className="flex items-center justify-between px-2"> {/* إضافة هامش داخلي لـ SelectItem */}
                    <span>{category.title}</span>
                    <span className="text-xs opacity-70">
                      ({category.hadeeths_count})
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 mt-20"> {/* إضافة هامش علوي للمحتوى أسفل القائمة */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">الأحاديث النبوية</h1>
        </div>

        <div className="max-w-4xl mx-auto">
          {loading && page === 1 && !loadingMoreRef.current ? ( // عرض السكلتون فقط في التحميل الأولي للصفحة الأولى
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
                    {/* ... تفاصيل الحديث كما في الكود السابق ... */}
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
              {loadingMoreRef.current && !loading && <Skeleton className="h-12 w-full rounded-md" />} {/* مؤشر تحميل إضافي أثناء جلب المزيد من الأحاديث */}
              {!hasMore && hadiths.length > 0 && ( // عرض رسالة "لا يوجد المزيد" عند الوصول إلى النهاية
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
