import { useState, useEffect, useCallback } from "react";
import { RotateCcw, Vibrate, VolumeX, Sparkles, Trophy, Zap } from "lucide-react";

interface DhikrItem {
  id: string;
  text: string;
  transliteration: string;
  count: number;
  target: number;
  reward: string;
  color: string;
  lifetimeCount: number;
  emoji: string;
}

const defaultDhikrs: DhikrItem[] = [
  { id: "subhanallah", text: "سبحان الله", transliteration: "Subhan Allah", count: 0, target: 33, reward: "تنقية القلب وتزكية النفس", color: "#10b981", lifetimeCount: 0, emoji: "🌿" },
  { id: "alhamdulillah", text: "الحمد لله", transliteration: "Alhamdulillah", count: 0, target: 33, reward: "شكر النعم وزيادتها", color: "#f59e0b", lifetimeCount: 0, emoji: "✨" },
  { id: "allahuakbar", text: "الله أكبر", transliteration: "Allahu Akbar", count: 0, target: 34, reward: "تعظيم الله وإجلاله", color: "#8b5cf6", lifetimeCount: 0, emoji: "🌟" },
  { id: "astaghfirullah", text: "أستغفر الله", transliteration: "Astaghfirullah", count: 0, target: 100, reward: "مغفرة الذنوب وجلب الرزق", color: "#ec4899", lifetimeCount: 0, emoji: "💧" },
  { id: "la-hawla", text: "لا حول ولا قوة إلا بالله", transliteration: "La Hawla Wala Quwwata Illa Billah", count: 0, target: 50, reward: "كنز من كنوز الجنة", color: "#06b6d4", lifetimeCount: 0, emoji: "💎" }
];

const STORAGE_KEY = 'dhikr-counts';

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
    marginBottom: '20px',
  },
  title: {
    fontSize: 'clamp(28px, 7vw, 36px)',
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
  statsRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  statCard: {
    flex: 1,
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '16px',
    padding: '14px 10px',
    textAlign: 'center' as const,
  },
  controls: {
    display: 'flex',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  controlBtn: (active: boolean) => ({
    width: '50px',
    height: '50px',
    borderRadius: '16px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.05)',
    transition: 'all 0.3s ease',
  }),
  dhikrCard: (color: string, isActive: boolean) => ({
    background: `linear-gradient(135deg, ${color}15, ${color}08)`,
    border: `2px solid ${isActive ? color : color + '30'}`,
    borderRadius: '24px',
    padding: '24px',
    marginBottom: '16px',
    position: 'relative' as const,
    overflow: 'hidden',
    transition: 'all 0.3s ease',
    transform: isActive ? 'scale(1.02)' : 'scale(1)',
  }),
  dhikrGlow: (color: string) => ({
    position: 'absolute' as const,
    top: '-50%',
    right: '-50%',
    width: '200%',
    height: '200%',
    background: `radial-gradient(circle at 70% 30%, ${color}20 0%, transparent 50%)`,
    pointerEvents: 'none' as const,
  }),
  dhikrEmoji: {
    position: 'absolute' as const,
    top: '16px',
    left: '16px',
    fontSize: '28px',
  },
  dhikrText: {
    fontSize: 'clamp(28px, 8vw, 38px)',
    fontWeight: '700',
    color: 'white',
    textAlign: 'center' as const,
    marginBottom: '6px',
  },
  dhikrTranslit: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center' as const,
    marginBottom: '20px',
  },
  counterContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  counterCircle: (color: string, progress: number) => ({
    width: 'clamp(130px, 35vw, 160px)',
    height: 'clamp(130px, 35vw, 160px)',
    borderRadius: '50%',
    background: `conic-gradient(${color} ${progress}%, ${color}20 ${progress}%)`,
    padding: '6px',
    cursor: 'pointer',
    transition: 'transform 0.1s ease',
    boxShadow: `0 0 30px ${color}30`,
  }),
  counterInner: {
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #0a1f1a, #051510)',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterNumber: (color: string) => ({
    fontSize: 'clamp(36px, 10vw, 48px)',
    fontWeight: '800',
    color: color,
    lineHeight: 1,
  }),
  counterLabel: {
    fontSize: '12px',
    color: 'rgba(255,255,255,0.5)',
    marginTop: '4px',
  },
  rewardBadge: (color: string) => ({
    background: `${color}15`,
    border: `1px solid ${color}30`,
    borderRadius: '12px',
    padding: '10px 16px',
    textAlign: 'center' as const,
    marginBottom: '16px',
  }),
  rewardText: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.7)',
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lifetimeBadge: (color: string) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: `${color}20`,
    borderRadius: '10px',
    padding: '8px 12px',
    fontSize: '13px',
    color: color,
    fontWeight: '600',
  }),
  resetBtn: (color: string) => ({
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: `${color}20`,
    transition: 'all 0.2s ease',
  }),
  cycleIndicator: (color: string) => ({
    position: 'absolute' as const,
    top: '16px',
    right: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    background: `${color}30`,
    borderRadius: '20px',
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: 'white',
  }),
};

const DhikrSection = () => {
  const [dhikrs, setDhikrs] = useState<DhikrItem[]>(() => {
    if (typeof window === 'undefined') return defaultDhikrs;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsedSaved = JSON.parse(saved) as DhikrItem[];
        return defaultDhikrs.map((defaultDhikr) => {
          const savedDhikr = parsedSaved.find(d => d.id === defaultDhikr.id);
          return savedDhikr
            ? { ...defaultDhikr, count: savedDhikr.count, lifetimeCount: savedDhikr.lifetimeCount || 0 }
            : defaultDhikr;
        });
      } catch { return defaultDhikrs; }
    }
    return defaultDhikrs;
  });

  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dhikrs));
  }, [dhikrs]);

  const incrementCount = useCallback((id: string) => {
    if (vibrationEnabled && 'vibrate' in navigator) navigator.vibrate(15);
    setActiveId(id);
    setTimeout(() => setActiveId(null), 150);

    setDhikrs(prev => prev.map(dhikr => {
      if (dhikr.id === id) {
        const newCount = dhikr.count + 1;
        if (newCount % dhikr.target === 0 && vibrationEnabled && 'vibrate' in navigator) {
          navigator.vibrate([100, 50, 100, 50, 100]);
        }
        return { ...dhikr, count: newCount, lifetimeCount: dhikr.lifetimeCount + 1 };
      }
      return dhikr;
    }));
  }, [vibrationEnabled]);

  const resetCount = useCallback((id: string) => {
    if (vibrationEnabled && 'vibrate' in navigator) navigator.vibrate([50, 25, 50]);
    setDhikrs(prev => prev.map(dhikr => dhikr.id === id ? { ...dhikr, count: 0 } : dhikr));
  }, [vibrationEnabled]);

  const resetAllCounts = useCallback(() => {
    if (vibrationEnabled && 'vibrate' in navigator) navigator.vibrate([70, 30, 70, 30, 70]);
    setDhikrs(prev => prev.map(dhikr => ({ ...dhikr, count: 0 })));
  }, [vibrationEnabled]);

  const totalToday = dhikrs.reduce((sum, d) => sum + d.count, 0);
  const totalLifetime = dhikrs.reduce((sum, d) => sum + d.lifetimeCount, 0);
  const completedTargets = dhikrs.filter(d => d.count >= d.target).length;

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>📿 المسبحة الإلكترونية</h1>
          <p style={styles.subtitle}>سبّح واذكر الله</p>
        </div>

        {/* Stats Row */}
        <div style={styles.statsRow}>
          <div style={styles.statCard}>
            <Zap size={20} color="#10b981" style={{ marginBottom: '6px' }} />
            <div style={{ fontSize: '22px', fontWeight: '700', color: 'white' }}>{totalToday}</div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>اليوم</div>
          </div>
          <div style={styles.statCard}>
            <Trophy size={20} color="#fbbf24" style={{ marginBottom: '6px' }} />
            <div style={{ fontSize: '22px', fontWeight: '700', color: 'white' }}>{completedTargets}/{dhikrs.length}</div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>مكتمل</div>
          </div>
          <div style={styles.statCard}>
            <Sparkles size={20} color="#8b5cf6" style={{ marginBottom: '6px' }} />
            <div style={{ fontSize: '22px', fontWeight: '700', color: 'white' }}>{totalLifetime}</div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>الإجمالي</div>
          </div>
        </div>

        {/* Controls */}
        <div style={styles.controls}>
          <button
            style={styles.controlBtn(vibrationEnabled)}
            onClick={() => setVibrationEnabled(!vibrationEnabled)}
          >
            {vibrationEnabled
              ? <Vibrate size={22} color="#10b981" />
              : <VolumeX size={22} color="rgba(255,255,255,0.4)" />
            }
          </button>
          <button
            style={styles.controlBtn(false)}
            onClick={resetAllCounts}
          >
            <RotateCcw size={22} color="rgba(255,255,255,0.6)" />
          </button>
        </div>

        {/* Dhikr Cards */}
        {dhikrs.map((dhikr) => {
          const progress = ((dhikr.count % dhikr.target) / dhikr.target) * 100;
          const currentCount = dhikr.count % dhikr.target || (dhikr.count > 0 ? dhikr.target : 0);
          const cycles = Math.floor(dhikr.count / dhikr.target);
          const isActive = activeId === dhikr.id;

          return (
            <div key={dhikr.id} style={styles.dhikrCard(dhikr.color, isActive)}>
              <div style={styles.dhikrGlow(dhikr.color)} />
              <div style={styles.dhikrEmoji}>{dhikr.emoji}</div>

              {cycles > 0 && (
                <div style={styles.cycleIndicator(dhikr.color)}>
                  🔄 {cycles} دورة
                </div>
              )}

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={styles.dhikrText}>{dhikr.text}</div>
                <div style={styles.dhikrTranslit}>{dhikr.transliteration}</div>

                <div style={styles.counterContainer}>
                  <div
                    style={{
                      ...styles.counterCircle(dhikr.color, progress),
                      transform: isActive ? 'scale(0.95)' : 'scale(1)',
                    }}
                    onClick={() => incrementCount(dhikr.id)}
                  >
                    <div style={styles.counterInner}>
                      <div style={styles.counterNumber(dhikr.color)}>
                        {currentCount}
                      </div>
                      <div style={styles.counterLabel}>
                        من {dhikr.target}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={styles.rewardBadge(dhikr.color)}>
                  <span style={styles.rewardText}>✨ {dhikr.reward}</span>
                </div>

                <div style={styles.actionRow}>
                  <div style={styles.lifetimeBadge(dhikr.color)}>
                    <Trophy size={14} />
                    {dhikr.lifetimeCount} إجمالي
                  </div>
                  <button
                    style={styles.resetBtn(dhikr.color)}
                    onClick={() => resetCount(dhikr.id)}
                  >
                    <RotateCcw size={18} color={dhikr.color} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DhikrSection;
