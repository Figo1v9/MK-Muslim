
"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { duaData } from "./dua/data";
import { CategoryTabs } from "./dua/category-tabs";
import { DuaCard } from "./dua/dua-card";
import type { DuaProgress } from "./dua/types";
import { useToast } from "@/hooks/use-toast";

export default function DuaSection() {
  const [activeCategory, setActiveCategory] = useState(duaData[0].id);
  const [progress, setProgress] = useState<DuaProgress[]>(() => {
    const saved = localStorage.getItem("duaProgress");
    return saved ? JSON.parse(saved) : [];
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    localStorage.setItem("duaProgress", JSON.stringify(progress));
  }, [progress]);

  const getProgress = (duaId: string): number => {
    const duaProgress = progress.find(p => p.id === duaId);
    return duaProgress?.count || 0;
  };

  const incrementProgress = (duaId: string, maxRepeat: number = 1) => {
    setProgress(prev => {
      const existing = prev.find(p => p.id === duaId);
      const newCount = (existing?.count || 0) + 1;
      
      if (newCount === maxRepeat) {
        toast({
          title: "أحسنت!",
          description: "لقد أكملت هذا الذكر",
        });
      }

      if (existing) {
        return prev.map(p => 
          p.id === duaId 
            ? { ...p, count: Math.min(p.count + 1, maxRepeat) }
            : p
        );
      }
      return [...prev, { id: duaId, count: 1 }];
    });
  };

  const resetProgress = (duaId: string) => {
    setProgress(prev => prev.filter(p => p.id !== duaId));
    toast({
      title: "تم إعادة التعيين",
      description: "تم إعادة تعيين عداد هذا الذكر",
    });
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast({
        title: "تم النسخ",
        description: "تم نسخ الذكر إلى الحافظة",
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
      toast({
        title: "خطأ",
        description: "فشل نسخ النص",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-white">الأدعية المأثورة</h1>

      <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
          <CategoryTabs categories={duaData} />

          {duaData.map((category) => (
            <TabsContent 
              key={category.id} 
              value={category.id} 
              className="focus-visible:outline-none focus-visible:ring-0"
            >
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-6">
                  {category.duas.map((dua) => (
                    <DuaCard
                      key={dua.id}
                      dua={dua}
                      color={category.color}
                      currentProgress={getProgress(dua.id)}
                      onIncrement={() => incrementProgress(dua.id, dua.repeat)}
                      onReset={() => resetProgress(dua.id)}
                      onCopy={() => copyToClipboard(dua.arabic, dua.id)}
                      isCopied={copiedId === dua.id}
                    />
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>
      </Card>
    </div>
  );
}
