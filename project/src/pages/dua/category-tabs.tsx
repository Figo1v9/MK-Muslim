
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Category } from "./types";
import { Moon, Sun, BookOpen } from "lucide-react";

const iconMap = {
  sun: Sun,
  moon: Moon,
  prayer: BookOpen,
};

interface CategoryTabsProps {
  categories: Category[];
}

export function CategoryTabs({ categories }: CategoryTabsProps) {
  return (
    <TabsList className="w-full flex space-x-2 bg-background/50 p-1 mb-6">
      {categories.map((category) => {
        const Icon = iconMap[category.icon as keyof typeof iconMap];
        return (
          <TabsTrigger
            key={category.id}
            value={category.id}
            className="flex-1 flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Icon className="h-4 w-4" />
            <span>{category.title}</span>
          </TabsTrigger>
        );
      })}
    </TabsList>
  );
}
