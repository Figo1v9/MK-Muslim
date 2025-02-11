import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Check, Trash2, RefreshCw, Award, WifiOff } from "lucide-react";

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

const STORAGE_KEY = 'ramadan-tasks';

const TasksSection = () => {
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [loading, setLoading] = useState(true);
  const [showCompleted, setShowCompleted] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (error) {
        console.error('Error loading tasks:', error);
        setTasks(defaultTasks);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      } catch (error) {
        console.error('Error saving tasks:', error);
      }
    }
  }, [tasks, loading]);

  const toggleTask = (taskId: string) => {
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
    setTasks(updatedTasks);
  };

  const resetAllTasks = () => {
    const updatedTasks = tasks.map(task => ({
      ...task,
      completed: false
    }));
    setTasks(updatedTasks);
  };

  const resetStatistics = () => {
    const updatedTasks = tasks.map(task => ({
      ...task,
      completionCount: 0
    }));
    setTasks(updatedTasks);
  };

  const filteredTasks = showCompleted ? tasks : tasks.filter(task => !task.completed);
  const completedCount = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const completionPercentage = Math.round((completedCount / totalTasks) * 100);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-emerald-950 via-teal-950 to-emerald-950 flex items-center justify-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-emerald-800/20 rounded"></div>
          <div className="h-4 w-32 bg-emerald-800/10 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-950 to-emerald-950">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-emerald-950/80 backdrop-blur-sm border-b border-emerald-900/50">
        <div className="max-w-3xl mx-auto px-4 py-3">
          {/* Offline Status */}
          {isOffline && (
            <div className="flex items-center justify-center gap-2 bg-amber-950/50 text-amber-400 py-1.5 px-3 rounded-lg text-sm mb-3">
              <WifiOff className="h-4 w-4" />
              وضع غير متصل
            </div>
          )}

          {/* Progress Section */}
          <div className="bg-gradient-to-br from-emerald-900/40 to-teal-900/40 rounded-lg p-3 border border-emerald-800/30 mb-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-emerald-50">التقدم اليومي</h2>
              <Award className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="flex justify-between mb-1.5">
              <span className="text-sm text-emerald-200">{completionPercentage}%</span>
              <span className="text-sm text-emerald-200">{completedCount}/{totalTasks}</span>
            </div>
            <div className="w-full bg-emerald-950/50 rounded-full h-1.5">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowCompleted(!showCompleted)}
              className="text-xs h-8 px-3 bg-emerald-800/80 hover:bg-emerald-700/80"
            >
              <Check className="h-3.5 w-3.5 mr-1" />
              {showCompleted ? "إخفاء المنجزة" : "إظهار المنجزة"}
            </Button>
            <Button
              variant="outline"
              onClick={resetAllTasks}
              className="text-xs h-8 px-3 border-emerald-700/50 text-emerald-100 hover:bg-emerald-900/50"
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1" />
              إعادة المهام
            </Button>
            <Button
              variant="outline"
              onClick={resetStatistics}
              className="text-xs h-8 px-3 border-emerald-700/50 text-emerald-100 hover:bg-emerald-900/50"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              مسح الإحصائيات
            </Button>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="max-w-3xl mx-auto px-4 py-4">
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`rounded-lg transition-all duration-300 ${
                task.completed
                  ? 'bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border-emerald-600/30'
                  : 'bg-gradient-to-br from-emerald-950/80 to-teal-950/80 border-emerald-900/20'
              } border p-3`}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={task.completed}
                  onCheckedChange={() => toggleTask(task.id)}
                  className="mt-0.5 border-emerald-600 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-0.5">
                      <h3 className={`font-bold ${
                        task.completed ? 'text-emerald-400' : 'text-emerald-50'
                      } transition-colors duration-300 text-sm leading-tight`}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-xs text-emerald-300/70 leading-tight">
                          {task.description}
                        </p>
                      )}
                    </div>
                    <div className="text-xs font-medium text-emerald-400 bg-emerald-900/50 px-2 py-0.5 rounded-full border border-emerald-800/50 whitespace-nowrap">
                      {task.completionCount} مرة
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TasksSection;
