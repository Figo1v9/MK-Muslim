import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { QuranProgress } from './types';

interface ProgressSectionProps {
  progress: QuranProgress;
}

export function ProgressSection({ progress }: ProgressSectionProps) {
  return (
    <Card className="p-6 bg-card/10 backdrop-blur">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">متابعة القراءة</h2>
          <span className="text-primary font-medium">
            {progress.percentage.toFixed(1)}%
          </span>
        </div>
        
        <Progress 
          value={progress.percentage} 
          className="h-3 bg-primary/20"
        />

        <div className="text-lg">
          آخر قراءة: الجزء {progress.juz}، صفحة {progress.page}
        </div>
      </div>
    </Card>
  );
}