
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Copy, Check, Repeat, RotateCcw, Clock, Award } from "lucide-react";
import { Dua } from "./types";

interface DuaCardProps {
  dua: Dua;
  color: string;
  currentProgress: number;
  onIncrement: () => void;
  onReset: () => void;
  onCopy: () => void;
  isCopied: boolean;
}

export function DuaCard({
  dua,
  color,
  currentProgress,
  onIncrement,
  onReset,
  onCopy,
  isCopied,
}: DuaCardProps) {
  const progressPercentage = (currentProgress / dua.repeat) * 100;
  const isCompleted = currentProgress >= dua.repeat;

  return (
    <Card className={`overflow-hidden transition-all duration-300 hover:shadow-lg
      ${isCompleted ? 'border-accent' : 'border-primary/20'}`}>
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold mb-2">{dua.title}</h3>
            {dua.time && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Clock className="h-4 w-4" />
                <span>{dua.time}</span>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCopy}
            className="shrink-0"
          >
            {isCopied ? (
              <Check className="h-4 w-4 text-accent" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="space-y-4">
          <p className="text-xl leading-relaxed text-right" dir="rtl">
            {dua.arabic}
          </p>
          <p className="text-sm text-muted-foreground">{dua.translation}</p>
          <div className="text-sm text-primary">
            <span className="font-medium">المصدر: </span>
            {dua.source}
          </div>
        </div>

        {dua.benefits && dua.benefits.length > 0 && (
          <div className="mt-4 pt-4 border-t border-primary/10">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <Award className="h-4 w-4 text-accent" />
              الفضائل
            </h4>
            <ul className="list-disc list-inside space-y-1">
              {dua.benefits.map((benefit, index) => (
                <li key={index} className="text-sm text-muted-foreground">
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center gap-4 mt-4">
          <div className="flex-1 h-2 bg-primary/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={onIncrement}
              disabled={isCompleted}
              className="h-8 w-8"
            >
              <Repeat className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={onReset}
              className="h-8 w-8"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[3ch] text-center">
              {currentProgress}/{dua.repeat}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
