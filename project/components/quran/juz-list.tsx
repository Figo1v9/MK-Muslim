import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import type { JuzInfo } from './types';
import { juzData } from './juz-data';

interface JuzListProps {
  currentJuz: number;
  onJuzSelect: (juz: JuzInfo) => void;
}

export function JuzList({ currentJuz, onJuzSelect }: JuzListProps) {
  return (
    <ScrollArea className="h-[calc(100vh-20rem)]">
      <div className="space-y-2 p-1">
        {juzData.map((juz) => (
          <div
            key={juz.id}
            className={`p-4 rounded-lg transition-all duration-300
              ${currentJuz === juz.id ? 'bg-primary/20' : 'bg-card/10 hover:bg-card/20'}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-lg font-bold">{juz.id}</span>
                  </div>
                  <div>
                    <h3 className="font-bold">{juz.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      الصفحات {juz.startPage} إلى {juz.endPage}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {juz.surahs.map((surah) => (
                    <span
                      key={surah.name}
                      className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full"
                    >
                      {surah.name}
                    </span>
                  ))}
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onJuzSelect(juz)}
                className="flex items-center gap-2"
              >
                <BookOpen className="h-4 w-4" />
                قراءة
              </Button>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}