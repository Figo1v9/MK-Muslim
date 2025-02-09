"use client";

import { Book, MessageSquareQuote as Hadith, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Cairo } from 'next/font/google';

const cairo = Cairo({ 
  subsets: ['arabic'],
  display: 'swap',
  weight: ['600'],
  preload: false,
});

interface LayoutProps {
  children: React.ReactNode;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const menuItems = [
  { id: "quran", icon: Book, label: "القرآن الكريم" },
  { id: "hadith", icon: Hadith, label: "الأحاديث" },
  { id: "tasks", icon: CheckSquare, label: "المهام" }
];

export function Layout({ children, activeSection, onSectionChange }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="fixed top-0 left-0 right-0 bg-[#0a1f2d] z-50 border-b border-primary/20">
        <div className="container mx-auto px-4">
          <div className={`h-8 flex items-center justify-center text-sm font-medium text-primary-foreground ${cairo.className}`}>
            تم التطوير بواسطة محمد خضر
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-8 pb-24 mt-8">
        {children}
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-lg border-t border-border">
        <div className="container mx-auto">
          <div className="flex justify-around items-center h-16">
            {menuItems.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => onSectionChange(id)}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                  activeSection === id
                    ? "text-primary"
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                <Icon className="h-6 w-6" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}