"use client";

import dynamic from 'next/dynamic';
import { Layout } from "@/components/layout";
import { useState, useCallback, Suspense } from "react";
import { ErrorBoundary } from "@/components/error-boundary";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCcw } from "lucide-react";

// Dynamically import components with loading fallbacks
const QuranSection = dynamic(
  () => import("@/components/quran-section").then(mod => ({ default: mod.QuranSection })),
  {
    loading: () => <LoadingFallback title="جاري تحميل القرآن الكريم..." />,
    ssr: false
  }
);

const HadithSection = dynamic(
  () => import("@/components/hadith-section").then(mod => ({ default: mod.HadithSection })),
  {
    loading: () => <LoadingFallback title="جاري تحميل الأحاديث..." />,
    ssr: false
  }
);

const TasksSection = dynamic(
  () => import("@/components/tasks-section").then(mod => ({ default: mod.TasksSection })),
  {
    loading: () => <LoadingFallback title="جاري تحميل المهام..." />,
    ssr: false
  }
);

// Loading fallback component
function LoadingFallback({ title }: { title: string }) {
  return (
    <Card className="p-6 text-center animate-pulse">
      <div className="space-y-4">
        <div className="h-8 bg-secondary/50 rounded-lg w-3/4 mx-auto" />
        <div className="h-4 bg-secondary/30 rounded w-1/2 mx-auto" />
        <div className="h-4 bg-secondary/30 rounded w-2/3 mx-auto" />
      </div>
      <p className="mt-4 text-muted-foreground">{title}</p>
    </Card>
  );
}

// Error fallback component
function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <Card className="p-6 border-destructive/50">
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <AlertTriangle className="h-12 w-12 text-destructive" />
        </div>
        <h2 className="text-xl font-bold">عذراً، حدث خطأ غير متوقع</h2>
        <p className="text-muted-foreground">{error.message}</p>
        <div className="bg-destructive/10 p-4 rounded-lg text-sm text-destructive">
          <pre className="whitespace-pre-wrap">{error.stack}</pre>
        </div>
        <Button 
          onClick={resetErrorBoundary}
          className="flex items-center gap-2"
        >
          <RefreshCcw className="h-4 w-4" />
          إعادة المحاولة
        </Button>
      </div>
    </Card>
  );
}

// Main component with error boundaries and suspense
export default function Home() {
  const [activeSection, setActiveSection] = useState("quran");

  const handleSectionChange = useCallback((section: string) => {
    setActiveSection(section);
  }, []);

  const renderSection = () => {
    switch (activeSection) {
      case "quran":
        return <QuranSection />;
      case "hadith":
        return <HadithSection />;
      case "tasks":
        return <TasksSection />;
      default:
        return <div>القسم غير موجود</div>;
    }
  };

  return (
    <Layout activeSection={activeSection} onSectionChange={handleSectionChange}>
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Suspense fallback={<LoadingFallback title="جاري التحميل..." />}>
          {renderSection()}
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}