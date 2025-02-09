"use client";

import { useState, useEffect } from "react"; // Added useEffect import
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

export function HadithSection() {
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
    } catch (error: any) { // Corrected type annotation for error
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

      if (data && data.data) { // Check if data and data.data exist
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
        setHadiths([]); // Handle case where data or data.data is missing
      }


    } catch (error: any) { // Corrected type annotation for error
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
    } catch (err: any) { // Corrected type annotation for error
      console.error("Failed to copy text: ", err);
    }
  };

  // Load categories on first render
  useEffect(() => { // Replaced conditional rendering with useEffect
    if (categories.length === 0 && !loading && !error) {
      fetchCategories();
    }
  }, [categories.length, loading, error]); // Added dependencies for useEffect


  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-center mb-8">الأحاديث النبوية</h1>
        <Card className="p-6 text-center bg-card/50 backdrop-blur">
          <p className="text-destructive">{error}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">الأحاديث النبوية</h1>

      <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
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
              <SelectTrigger className="w-full">
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem
                    key={category.id}
                    value={category.id.toString()}
                    className="flex items-center justify-between"
                  >
                    <span>{category.title}</span>
                    <span className="text-xs text-muted-foreground mr-2">
                      ({category.hadeeths_count})
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <ScrollArea className="h-[600px] w-full">
              <div className="space-y-6">
                {hadiths.map((hadith) => (
                  <div
                    key={hadith.id}
                    className="p-6 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-500/10 backdrop-blur-xl border border-primary/10 space-y-4 transition-all duration-300 group hover:border-primary/20"
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold mb-4">{hadith.title}</h3>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-4"
                        onClick={() => copyToClipboard(hadith.hadeeth, hadith.id)}
                      >
                        {copiedId === hadith.id ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    <div className="text-lg leading-relaxed">{hadith.hadeeth}</div>

                    <div className="text-primary text-sm font-medium">
                      {hadith.attribution}
                    </div>

                    <div className="text-muted-foreground text-sm">
                      درجة الحديث: {hadith.grade}
                    </div>

                    {hadith.explanation && (
                      <div className="mt-4 p-4 bg-secondary/30 rounded-lg">
                        <h4 className="font-bold mb-2">شرح الحديث:</h4>
                        <p className="text-sm text-muted-foreground">
                          {hadith.explanation}
                        </p>
                      </div>
                    )}

                    {hadith.words_meanings && hadith.words_meanings.length > 0 && (
                      <div className="mt-4 bg-secondary/30 rounded-lg p-4">
                        <h4 className="font-bold mb-4 text-lg flex items-center">
                          <span className="bg-primary/20 rounded-full p-2 ml-2">
                            <BookOpen className="h-5 w-5 text-primary" />
                          </span>
                          معاني المفردات
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {hadith.words_meanings.map((word, index) => (
                            <div
                              key={index}
                              className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-background/50 rounded-lg border border-primary/10 hover:border-primary/20 transition-colors duration-300"
                            >
                              <div className="flex items-center mb-2 sm:mb-0">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center ml-3">
                                  <span className="text-primary font-bold text-sm">
                                    {index + 1}
                                  </span>
                                </div>
                                <span className="font-bold text-lg">
                                  {word.word}
                                </span>
                              </div>
                              <div className="pr-11 sm:pr-0 text-muted-foreground">
                                {word.meaning}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {hadith.hints && hadith.hints.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-bold mb-2">الفوائد:</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {hadith.hints.map((hint, index) => (
                            <li
                              key={index}
                              className="text-sm text-muted-foreground"
                            >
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
      </Card>
    </div>
  );
}