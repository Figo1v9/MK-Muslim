"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Copy, Check, BookOpen } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "https://hadeethenc.com/api/v1/categories/list/?language=ar"
      );
      if (!response.ok) {
        throw new Error("فشل في تحميل التصنيفات");
      }
      const data = await response.json();
      setCategories(data);
      if (data.length > 0) {
        setSelectedCategory(data[0].id);
        fetchHadiths(data[0].id);
      }
    } catch (error: any) {
      console.error("Error fetching categories:", error);
      setError("حدث خطأ أثناء تحميل التصنيفات");
    } finally {
      setLoading(false);
    }
  };

  const fetchHadiths = async (categoryId: number) => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://hadeethenc.com/api/v1/hadeeths/list/?language=ar&category_id=${categoryId}&page=1&per_page=50`
      );
      if (!response.ok) {
        throw new Error("فشل في تحميل الأحاديث");
      }
      const data = await response.json();

      if (data && data.data) {
        const hadithPromises = data.data.map(async (hadith: any) => {
          const detailResponse = await fetch(
            `https://hadeethenc.com/api/v1/hadeeths/one/?language=ar&id=${hadith.id}`
          );
          if (!detailResponse.ok) {
            throw new Error("فشل في تحميل تفاصيل الحديث");
          }
          return detailResponse.json();
        });

        const detailedHadiths = await Promise.all(hadithPromises);
        setHadiths(detailedHadiths);
      } else {
        setHadiths([]);
      }
    } catch (error: any) {
      console.error("Error fetching hadiths:", error);
      setError("حدث خطأ أثناء تحميل الأحاديث");
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    const id = parseInt(categoryId);
    setSelectedCategory(id);
    setHadiths([]);
    fetchHadiths(id);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err: any) {
      console.error("Failed to copy text: ", err);
    }
  };

  useEffect(() => {
    if (categories.length === 0 && !loading && !error) {
      fetchCategories();
    }
  }, [categories.length, loading, error]);

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="p-6 text-center">
          <p className="text-destructive">{error}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #003D2D, #005E59)' }}>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">الأحاديث النبوية</h1>
        </div>

        <Card className="bg-[#00241B]/90 backdrop-blur-xl border-white/10">
          <div className="p-6">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-[400px] w-full" />
              </div>
            ) : (
              <div className="space-y-6">
                <Select
                  value={selectedCategory?.toString()}
                  onValueChange={handleCategoryChange}
                >
                  <SelectTrigger className="bg-[#001F19] text-white border-white/10 h-14">
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#001F19] border-white/10">
                    {categories.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                        className="text-white hover:bg-white/10 focus:bg-white/10 cursor-pointer py-3"
                      >
                        <div className="flex items-center justify-between">
                          <span>{category.title}</span>
                          <span className="text-xs opacity-70">
                            ({category.hadeeths_count})
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <ScrollArea className="h-[calc(100vh-300px)]">
                  <div className="space-y-6">
                    {hadiths.map((hadith) => (
                      <div key={hadith.id} className="bg-[#001F19]/80 rounded-lg p-6 border border-white/10">
                        <div className="flex justify-between items-start">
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
                          <div className="bg-emerald-950/50 rounded-lg p-6 mb-6 border border-emerald-900/50">
                            <h4 className="font-bold mb-3 text-white flex items-center gap-2">
                              <BookOpen className="h-5 w-5" />
                              شرح الحديث:
                            </h4>
                            <p className="text-white/80 leading-relaxed">
                              {hadith.explanation}
                            </p>
                          </div>
                        )}

                        {hadith.hints && hadith.hints.length > 0 && (
                          <div className="mt-6">
                            <h4 className="font-bold mb-3 text-white">الفوائد:</h4>
                            <ul className="list-disc list-inside space-y-2">
                              {hadith.hints.map((hint, index) => (
                                <li key={index} className="text-white/70">
                                  {hint}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default HadithSection;