"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2 } from "lucide-react";
import { useFirebaseData } from "@/hooks/use-firebase-data";

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  completionCount: number;
}

const defaultTasks: Task[] = [
  {
    id: "prayers",
    title: "المحافظة على الصلوات الخمس",
    description: "أداء الصلوات في وقتها",
    completed: false,
    completionCount: 0
  },
  {
    id: "quran",
    title: "قراءة جزء من القرآن يومياً",
    description: "قراءة ورد يومي من القرآن الكريم",
    completed: false,
    completionCount: 0
  },
  {
    id: "taraweeh",
    title: "صلاة التراويح",
    description: "أداء صلاة التراويح في رمضان",
    completed: false,
    completionCount: 0
  },
  {
    id: "dhikr",
    title: "التسبيح والتهليل والتكبير",
    description: "المداومة على الأذكار اليومية",
    completed: false,
    completionCount: 0
  },
  {
    id: "qiyam",
    title: "قيام الليل",
    description: "صلاة التهجد وقيام الليل",
    completed: false,
    completionCount: 0
  },
  {
    id: "charity",
    title: "التصدق",
    description: "الصدقة ولو بالقليل",
    completed: false,
    completionCount: 0
  },
  {
    id: "kindness",
    title: "الإحسان إلى الناس",
    description: "مساعدة الآخرين وإدخال السرور عليهم",
    completed: false,
    completionCount: 0
  },
  {
    id: "adhkar",
    title: "المحافظة على أذكار الصباح والمساء",
    description: "قراءة الأذكار في وقتها",
    completed: false,
    completionCount: 0
  },
  {
    id: "family",
    title: "صلة الرحم والتواصل",
    description: "التواصل مع الأهل والأقارب",
    completed: false,
    completionCount: 0
  }
];

export function TasksSection() {
  const { data: tasks, updateData: setTasks, loading } = useFirebaseData<Task[]>("tasks", defaultTasks);

  const toggleTask = async (taskId: string) => {
    if (!tasks) return;
    
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        const newCompleted = !task.completed;
        return {
          ...task,
          completed: newCompleted,
          completionCount: newCompleted ? task.completionCount + 1 : task.completionCount
        };
      }
      return task;
    });
    
    await setTasks(updatedTasks);
  };

  const resetAllTasks = async () => {
    if (!tasks) return;
    
    const updatedTasks = tasks.map(task => ({
      ...task,
      completed: false
    }));
    
    await setTasks(updatedTasks);
  };

  const resetStatistics = async () => {
    if (!tasks) return;
    
    const updatedTasks = tasks.map(task => ({
      ...task,
      completionCount: 0
    }));
    
    await setTasks(updatedTasks);
  };

  if (loading) {
    return <div>جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-center">مهام المسلم</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={resetAllTasks}
            className="flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            إعادة المهام
          </Button>
          <Button
            variant="outline"
            onClick={resetStatistics}
            className="flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            مسح الإحصائيات
          </Button>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-12rem)]">
        <div className="space-y-4">
          {tasks?.map((task) => (
            <Card
              key={task.id}
              className={`p-6 transition-all duration-300 hover:border-primary/20 ${
                task.completed ? 'bg-primary/10' : 'bg-card/50'
              }`}
            >
              <div className="flex items-start space-x-4 rtl:space-x-reverse">
                <Checkbox
                  checked={task.completed}
                  onCheckedChange={() => toggleTask(task.id)}
                  className="mt-1"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className={`font-semibold text-lg ${
                        task.completed ? 'text-primary' : ''
                      }`}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-sm text-muted-foreground">
                          {task.description}
                        </p>
                      )}
                    </div>
                    <div className="text-sm font-medium text-primary">
                      عدد مرات الإنجاز: {task.completionCount}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}