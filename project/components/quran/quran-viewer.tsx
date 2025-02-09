import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { useState } from "react";

interface QuranViewerProps {
  page: number;
  onPageChange: (page: number) => void;
}

export function QuranViewer({ page, onPageChange }: QuranViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="relative">
      <div className="flex justify-between items-center mb-4">
        <Button
          variant="outline"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div className="flex gap-2">
          <span className="text-lg">صفحة {page}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? 'إغلاق' : 'ملء الشاشة'}
          </Button>
        </div>
        <Button
          variant="outline"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= 604}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      <div className={`relative ${isFullscreen ? 'fixed inset-0 bg-background z-50' : ''}`}>
        <img
          src={`https://cdn.qurango.net/Sura2/files/mobile/${page}.jpg`}
          alt={`صفحة ${page} من القرآن الكريم`}
          className="w-full h-full object-contain rounded-lg"
          loading="lazy"
        />
        
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 bg-background/80 backdrop-blur p-2 rounded-lg">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            السابق
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= 604}
          >
            التالي
          </Button>
        </div>
      </div>
    </div>
  );
}