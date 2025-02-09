import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Check, Trash2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { auth, database } from "@/lib/firebase";
import { ref, set, onValue } from "firebase/database";
import { onAuthStateChanged } from "firebase/auth";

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

const TasksSection = () => {
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [showCompleted, setShowCompleted] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        const tasksRef = ref(database, `users/${user.uid}/tasks`);
        onValue(tasksRef, (snapshot) => {
          const data = snapshot.val();
          if (data) {
            setTasks(data);
          } else {
            setTasks(defaultTasks);
            set(tasksRef, defaultTasks);
          }
          setLoading(false);
        });
      } else {
        setUserId(null);
        setTasks(defaultTasks);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const saveTasks = async (newTasks: Task[]) => {
    if (!userId) return;
    try {
      await set(ref(database, `users/${userId}/tasks`), newTasks);
    } catch (error) {
      console.error("Error saving tasks:", error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حفظ المهام",
        variant: "destructive",
      });
    }
  };

  const toggleTask = async (taskId: string) => {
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
    await saveTasks(updatedTasks);
  };

  const resetAllTasks = async () => {
    const updatedTasks = tasks.map(task => ({
      ...task,
      completed: false
    }));
    
    setTasks(updatedTasks);
    await saveTasks(updatedTasks);
    toast({
      title: "تم إعادة تعيين المهام",
      description: "تم إعادة تعيين جميع المهام بنجاح",
      duration: 3000,
    });
  };

  const resetStatistics = async () => {
    const updatedTasks = tasks.map(task => ({
      ...task,
      completionCount: 0
    }));
    
    setTasks(updatedTasks);
    await saveTasks(updatedTasks);
    toast({
      title: "تم مسح الإحصائيات",
      description: "تم مسح جميع إحصائيات المهام بنجاح",
      duration: 3000,
    });
  };

  const filteredTasks = showCompleted ? tasks : tasks.filter(task => !task.completed);
  const completedCount = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#051B11] to-[#0A3622] p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-primary/20 rounded"></div>
          <div className="h-4 w-32 bg-primary/10 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#051B11] to-[#0A3622] p-4">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">مهام المسلم</h1>
          <p className="text-sm text-white/70 mt-1">
            تم إنجاز {completedCount} من {totalTasks} مهام
          </p>
        </div>
        <div className="text-sm text-white/70">
          الإنجازات: {Math.round((completedCount / totalTasks) * 100)}%
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <Button
          variant="secondary"
          onClick={() => setShowCompleted(!showCompleted)}
          className="flex items-center gap-2 bg-[#134E4A] hover:bg-[#0D3D3B] text-white text-sm"
        >
          <Check className="h-4 w-4" />
          {showCompleted ? "إخفاء المنجزة" : "إظهار المنجزة"}
        </Button>
        <Button
          variant="outline"
          onClick={resetAllTasks}
          className="flex items-center gap-2 border-white/10 text-white hover:bg-white/5 text-sm"
        >
          <RefreshCw className="h-4 w-4" />
          إعادة المهام
        </Button>
        <Button
          variant="outline"
          onClick={resetStatistics}
          className="flex items-center gap-2 border-white/10 text-white hover:bg-white/5 text-sm"
        >
          <Trash2 className="h-4 w-4" />
          مسح الإحصائيات
        </Button>
      </div>

      <div className="space-y-3">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className={`p-4 rounded-lg transition-all duration-300 ${
              task.completed 
                ? 'bg-[#134E4A]/30 border border-[#10B981]/30' 
                : 'bg-[#001F19]/80 hover:bg-[#001F19] border border-white/5'
            }`}
          >
            <div className="flex items-start gap-4">
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => toggleTask(task.id)}
                className="mt-1.5 border-white/30 data-[state=checked]:bg-[#10B981] data-[state=checked]:border-[#10B981]"
              />
              <div className="flex-1 space-y-1">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className={`font-semibold ${
                      task.completed ? 'text-[#10B981]' : 'text-white'
                    } transition-colors duration-300`}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-sm text-white/70">
                        {task.description}
                      </p>
                    )}
                  </div>
                  <div className="text-sm font-medium text-[#10B981] bg-[#134E4A]/30 px-3 py-1 rounded-full">
                    {task.completionCount} مرة
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TasksSection;