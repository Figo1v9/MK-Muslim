import { useState, useEffect } from "react";
import { Check, RotateCcw, Trash2, Trophy, Star, Target, Flame, Sparkles, Eye, EyeOff } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  completionCount: number;
  icon: string;
}

const defaultTasks: Task[] = [
  { id: "prayers", title: "المحافظة على الصلوات الخمس", description: "أداء الصلوات في وقتها", completed: false, completionCount: 0, icon: "🕌" },
  { id: "quran", title: "قراءة جزء من القرآن يومياً", description: "قراءة ورد يومي", completed: false, completionCount: 0, icon: "📖" },
  { id: "taraweeh", title: "صلاة التراويح", completed: false, completionCount: 0, icon: "🌙" },
  { id: "dhikr", title: "التسبيح والتهليل والتكبير", description: "الأذكار اليومية", completed: false, completionCount: 0, icon: "📿" },
  { id: "qiyam", title: "قيام الليل", completed: false, completionCount: 0, icon: "⭐" },
  { id: "charity", title: "التصدق", description: "الصدقة ولو بالقليل", completed: false, completionCount: 0, icon: "💝" },
  { id: "kindness", title: "الإحسان إلى الناس", completed: false, completionCount: 0, icon: "🤝" },
  { id: "adhkar", title: "أذكار الصباح والمساء", completed: false, completionCount: 0, icon: "🌅" },
  { id: "family", title: "صلة الرحم والتواصل", completed: false, completionCount: 0, icon: "👨‍👩‍👧‍👦" }
];

const STORAGE_KEY = 'ramadan-tasks';

const styles = {
  container: {
    minHeight: '100dvh',
    background: 'linear-gradient(180deg, #0a1f1a 0%, #051510 50%, #030d0a 100%)',
    position: 'relative' as const,
  },
  content: {
    position: 'relative' as const,
    zIndex: 1,
    padding: 'clamp(16px, 4vw, 24px)',
    paddingTop: 'max(env(safe-area-inset-top), 20px)',
    paddingBottom: 'calc(100px + env(safe-area-inset-bottom))',
    maxWidth: '600px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '24px',
    padding: '20px',
    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 95, 70, 0.1) 100%)',
    borderRadius: '24px',
    border: '1px solid rgba(16, 185, 129, 0.2)',
  },
  title: {
    fontSize: 'clamp(24px, 6vw, 32px)',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #10b981 0%, #34d399 50%, #6ee7b7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '6px',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '14px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px',
    marginBottom: '20px',
  },
  statCard: (color: string) => ({
    background: `linear-gradient(135deg, ${color}20, ${color}10)`,
    border: `1px solid ${color}30`,
    borderRadius: '16px',
    padding: '16px 12px',
    textAlign: 'center' as const,
  }),
  statIcon: {
    marginBottom: '8px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: 'white',
    marginBottom: '2px',
  },
  statLabel: {
    fontSize: '11px',
    color: 'rgba(255,255,255,0.5)',
  },
  progressCard: {
    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 95, 70, 0.1) 100%)',
    borderRadius: '20px',
    border: '1px solid rgba(16, 185, 129, 0.25)',
    padding: '20px',
    marginBottom: '20px',
  },
  progressHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },
  progressTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: 'white',
  },
  progressPercent: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#10b981',
  },
  progressBar: {
    height: '12px',
    background: 'rgba(16, 185, 129, 0.15)',
    borderRadius: '10px',
    overflow: 'hidden',
    position: 'relative' as const,
  },
  progressFill: (percent: number) => ({
    height: '100%',
    width: `${percent}%`,
    background: 'linear-gradient(90deg, #10b981, #34d399, #6ee7b7)',
    borderRadius: '10px',
    transition: 'width 0.5s ease',
    position: 'relative' as const,
  }),
  progressGlow: {
    position: 'absolute' as const,
    right: 0,
    top: '50%',
    transform: 'translateY(-50%)',
    width: '20px',
    height: '20px',
    background: '#6ee7b7',
    borderRadius: '50%',
    filter: 'blur(8px)',
  },
  actionsRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  actionBtn: (variant: 'primary' | 'secondary' | 'danger') => ({
    flex: 1,
    padding: '14px 12px',
    borderRadius: '14px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontSize: '13px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    background: variant === 'primary'
      ? 'linear-gradient(135deg, #10b981, #059669)'
      : variant === 'danger'
        ? 'rgba(239, 68, 68, 0.15)'
        : 'rgba(16, 185, 129, 0.1)',
    color: variant === 'primary' ? 'white' : variant === 'danger' ? '#f87171' : '#10b981',
    border: variant === 'primary'
      ? 'none'
      : variant === 'danger'
        ? '1px solid rgba(239, 68, 68, 0.3)'
        : '1px solid rgba(16, 185, 129, 0.2)',
  }),
  taskCard: (completed: boolean) => ({
    background: completed
      ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 95, 70, 0.15) 100%)'
      : 'rgba(255,255,255,0.03)',
    borderRadius: '18px',
    border: completed
      ? '1px solid rgba(16, 185, 129, 0.4)'
      : '1px solid rgba(255,255,255,0.08)',
    padding: '16px',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    position: 'relative' as const,
    overflow: 'hidden',
  }),
  taskCheckbox: (completed: boolean) => ({
    width: '28px',
    height: '28px',
    borderRadius: '10px',
    border: completed ? 'none' : '2px solid rgba(16, 185, 129, 0.4)',
    background: completed
      ? 'linear-gradient(135deg, #10b981, #059669)'
      : 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'all 0.3s ease',
  }),
  taskIcon: {
    fontSize: '28px',
    flexShrink: 0,
  },
  taskContent: {
    flex: 1,
    minWidth: 0,
  },
  taskTitle: (completed: boolean) => ({
    fontSize: '16px',
    fontWeight: '600',
    color: completed ? '#10b981' : 'white',
    marginBottom: '4px',
    textDecoration: completed ? 'line-through' : 'none',
    opacity: completed ? 0.8 : 1,
  }),
  taskDescription: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.5)',
  },
  taskBadge: {
    background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.2), rgba(245, 158, 11, 0.15))',
    border: '1px solid rgba(251, 191, 36, 0.3)',
    borderRadius: '10px',
    padding: '6px 10px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#fbbf24',
    flexShrink: 0,
  },
  completedGlow: {
    position: 'absolute' as const,
    top: 0,
    right: 0,
    width: '100px',
    height: '100px',
    background: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%)',
    pointerEvents: 'none' as const,
  },
  emptyState: {
    textAlign: 'center' as const,
    padding: '40px 20px',
    color: 'rgba(255,255,255,0.5)',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '20px',
  },
  loadingSpinner: {
    width: '50px',
    height: '50px',
    border: '3px solid rgba(16, 185, 129, 0.2)',
    borderTopColor: '#10b981',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};

const TasksSection = () => {
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [loading, setLoading] = useState(true);
  const [showCompleted, setShowCompleted] = useState(true);

  useEffect(() => {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        // Merge saved data with default tasks to keep icons
        const mergedTasks = defaultTasks.map(dt => {
          const saved = parsed.find((t: Task) => t.id === dt.id);
          return saved ? { ...dt, completed: saved.completed, completionCount: saved.completionCount } : dt;
        });
        setTasks(mergedTasks);
      } catch {
        setTasks(defaultTasks);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks, loading]);

  const toggleTask = (taskId: string) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const newCompleted = !task.completed;
        return { ...task, completed: newCompleted, completionCount: newCompleted ? task.completionCount + 1 : task.completionCount };
      }
      return task;
    }));
  };

  const resetAllTasks = () => setTasks(tasks.map(task => ({ ...task, completed: false })));
  const resetStatistics = () => setTasks(tasks.map(task => ({ ...task, completionCount: 0 })));

  const filteredTasks = showCompleted ? tasks : tasks.filter(task => !task.completed);
  const completedCount = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const completionPercentage = Math.round((completedCount / totalTasks) * 100);
  const totalCompletions = tasks.reduce((sum, task) => sum + task.completionCount, 0);
  const streak = Math.floor(totalCompletions / totalTasks);

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.content}>
          <div style={styles.loadingContainer}>
            <div style={styles.loadingSpinner} />
            <p style={{ color: 'rgba(255,255,255,0.6)' }}>جاري التحميل...</p>
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>📋 المهام اليومية</h1>
          <p style={styles.subtitle}>حافظ على عباداتك اليومية</p>
        </div>

        {/* Stats Grid */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard('#10b981')}>
            <div style={styles.statIcon}><Target size={24} color="#10b981" /></div>
            <div style={styles.statValue}>{completedCount}/{totalTasks}</div>
            <div style={styles.statLabel}>مكتمل اليوم</div>
          </div>
          <div style={styles.statCard('#fbbf24')}>
            <div style={styles.statIcon}><Flame size={24} color="#fbbf24" /></div>
            <div style={styles.statValue}>{streak}</div>
            <div style={styles.statLabel}>سلسلة الأيام</div>
          </div>
          <div style={styles.statCard('#8b5cf6')}>
            <div style={styles.statIcon}><Trophy size={24} color="#8b5cf6" /></div>
            <div style={styles.statValue}>{totalCompletions}</div>
            <div style={styles.statLabel}>إجمالي الإنجازات</div>
          </div>
        </div>

        {/* Progress Card */}
        <div style={styles.progressCard}>
          <div style={styles.progressHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={20} color="#10b981" />
              <span style={styles.progressTitle}>التقدم اليومي</span>
            </div>
            <span style={styles.progressPercent}>{completionPercentage}%</span>
          </div>
          <div style={styles.progressBar}>
            <div style={styles.progressFill(completionPercentage)}>
              {completionPercentage > 0 && <div style={styles.progressGlow} />}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={styles.actionsRow}>
          <button style={styles.actionBtn('primary')} onClick={() => setShowCompleted(!showCompleted)}>
            {showCompleted ? <EyeOff size={16} /> : <Eye size={16} />}
            {showCompleted ? 'إخفاء المنجزة' : 'إظهار الكل'}
          </button>
          <button style={styles.actionBtn('secondary')} onClick={resetAllTasks}>
            <RotateCcw size={16} />
            إعادة
          </button>
          <button style={styles.actionBtn('danger')} onClick={resetStatistics}>
            <Trash2 size={16} />
            مسح
          </button>
        </div>

        {/* Tasks List */}
        <div>
          {filteredTasks.length === 0 ? (
            <div style={styles.emptyState}>
              <Trophy size={48} color="rgba(16, 185, 129, 0.3)" style={{ marginBottom: '16px' }} />
              <p>أحسنت! أكملت جميع المهام 🎉</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                style={styles.taskCard(task.completed)}
                onClick={() => toggleTask(task.id)}
              >
                {task.completed && <div style={styles.completedGlow} />}
                <div style={styles.taskCheckbox(task.completed)}>
                  {task.completed && <Check size={16} color="white" />}
                </div>
                <div style={styles.taskIcon}>{task.icon}</div>
                <div style={styles.taskContent}>
                  <div style={styles.taskTitle(task.completed)}>{task.title}</div>
                  {task.description && <div style={styles.taskDescription}>{task.description}</div>}
                </div>
                {task.completionCount > 0 && (
                  <div style={styles.taskBadge}>
                    <Star size={12} />
                    {task.completionCount}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default TasksSection;
