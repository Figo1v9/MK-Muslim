"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFirebaseData } from "@/hooks/use-firebase-data";
import { ProgressSection } from "./quran/progress-section";
import { JuzList } from "./quran/juz-list";
import { QuranViewer } from "./quran/quran-viewer";
import { defaultProgress } from "./quran/types";
import type { JuzInfo } from "./quran/types";

export function QuranSection() {
  const [showMushaf, setShowMushaf] = useState(false);
  const { data: progress, updateData: setProgress, loading } = useFirebaseData("quranProgress", defaultProgress);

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
      ...progress,
      juz,
      page,
      percentage,
      lastRead: newLastRead
    });
  };

  const handleJuzSelect = (juz: JuzInfo) => {
    updateProgress(juz.id, juz.startPage);
    setShowMushaf(true);
  };

  const handlePageChange = (newPage: number) => {
    if (!progress) return;
    updateProgress(progress.juz, newPage);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-center mb-8">القرآن الكريم</h1>
        <Card className="p-6">
          <Skeleton className="h-[400px] w-full" />
        </Card>
      </div>
    );
  }

  if (!progress) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">القرآن الكريم</h1>
      
      <ProgressSection progress={progress} />

      {showMushaf ? (
        <Card className="p-6">
          <QuranViewer 
            page={progress.page}
            onPageChange={handlePageChange}
          />
        </Card>
      ) : (
        <Card className="p-6">
          <JuzList
            currentJuz={progress.juz}
            onJuzSelect={handleJuzSelect}
          />
        </Card>
      )}
    </div>
  );
}