import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Clock,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  AlertCircle,
  MapPin,
  Calendar,
  WifiOff,
  RefreshCw,
  Bell,
} from "lucide-react";

interface PrayerTime {
  name: string;
  time: string;
  icon: React.ReactNode;
  arabicName: string;
  gradient: string;
  iconBg: string;
}

interface ErrorState {
  message: string;
  type: 'network' | 'location' | 'api' | null;
}

const DEFAULT_LOCATION = { lat: 31.2001, lon: 29.9187 };

const styles = {
  container: {
    minHeight: '100dvh',
    background: 'linear-gradient(180deg, #0a1f1a 0%, #051510 50%, #030d0a 100%)',
    position: 'relative' as const,
    overflow: 'hidden',
  },
  starsOverlay: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    height: '400px',
    background: 'radial-gradient(ellipse at center top, rgba(16, 185, 129, 0.08) 0%, transparent 60%)',
    pointerEvents: 'none' as const,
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
  },
  timeDisplay: {
    fontSize: 'clamp(48px, 12vw, 64px)',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #10b981 0%, #34d399 50%, #6ee7b7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    lineHeight: 1.1,
    marginBottom: '8px',
    fontFamily: 'monospace',
  },
  dateDisplay: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: '14px',
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  locationDisplay: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: '13px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
  nextPrayerCard: {
    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 95, 70, 0.15) 100%)',
    borderRadius: '24px',
    border: '1px solid rgba(16, 185, 129, 0.3)',
    padding: '24px',
    marginBottom: '24px',
    textAlign: 'center' as const,
    position: 'relative' as const,
    overflow: 'hidden',
  },
  nextPrayerGlow: {
    position: 'absolute' as const,
    top: '-50%',
    left: '-50%',
    width: '200%',
    height: '200%',
    background: 'radial-gradient(circle at center, rgba(16, 185, 129, 0.1) 0%, transparent 50%)',
    animation: 'pulse 3s ease-in-out infinite',
    pointerEvents: 'none' as const,
  },
  nextPrayerLabel: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '12px',
  },
  nextPrayerName: {
    fontSize: 'clamp(32px, 8vw, 42px)',
    fontWeight: '700',
    color: 'white',
    marginBottom: '8px',
  },
  countdown: {
    fontSize: '18px',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: '12px',
  },
  nextPrayerTime: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#10b981',
  },
  prayerGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
    marginBottom: '24px',
  },
  prayerCard: (isNext: boolean, gradient: string) => ({
    background: isNext
      ? `linear-gradient(135deg, ${gradient}30, ${gradient}15)`
      : 'rgba(255,255,255,0.03)',
    borderRadius: '20px',
    border: isNext
      ? `2px solid ${gradient}60`
      : '1px solid rgba(255,255,255,0.08)',
    padding: '16px',
    position: 'relative' as const,
    overflow: 'hidden',
    transition: 'all 0.3s ease',
  }),
  prayerIconWrapper: (iconBg: string, isNext: boolean) => ({
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    background: isNext ? iconBg : 'rgba(255,255,255,0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '12px',
    boxShadow: isNext ? `0 4px 20px ${iconBg}40` : 'none',
  }),
  prayerName: {
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    marginBottom: '4px',
  },
  prayerTime: (isNext: boolean) => ({
    fontSize: '15px',
    fontWeight: '600',
    color: isNext ? '#10b981' : 'rgba(255,255,255,0.6)',
  }),
  nextBadge: {
    position: 'absolute' as const,
    top: '10px',
    left: '10px',
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
    fontSize: '10px',
    fontWeight: '600',
    padding: '4px 8px',
    borderRadius: '6px',
  },
  refreshButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '16px',
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '16px',
    color: '#10b981',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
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
    width: '60px',
    height: '60px',
    border: '3px solid rgba(16, 185, 129, 0.2)',
    borderTopColor: '#10b981',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  errorCard: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '16px',
    padding: '16px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  offlineContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '16px',
    textAlign: 'center' as const,
    padding: '20px',
  },
};

const PrayerSection = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<PrayerTime | null>(null);
  const [timeUntilNextPrayer, setTimeUntilNextPrayer] = useState<string>("");
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ErrorState>({ message: '', type: null });
  const [currentLocation, setCurrentLocation] = useState<string>("الإسكندرية");

  const timeConverter = useMemo(() => ({
    to12Hour: (time24: string): string => {
      const [hours, minutes] = time24.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'م' : 'ص';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${minutes} ${ampm}`;
    },
    to24Hour: (time12: string): string => {
      const [time, period] = time12.split(' ');
      const [hours, minutes] = time.split(':');
      let hour24 = parseInt(hours);
      if ((period === 'PM' || period === 'م') && hour24 !== 12) hour24 += 12;
      if ((period === 'AM' || period === 'ص') && hour24 === 12) hour24 = 0;
      return `${hour24.toString().padStart(2, '0')}:${minutes}`;
    }
  }), []);

  useEffect(() => {
    const handleOnlineStatusChange = () => {
      setIsOffline(!navigator.onLine);
      if (navigator.onLine) {
        setError({ message: '', type: null });
      }
    };
    window.addEventListener('online', handleOnlineStatusChange);
    window.addEventListener('offline', handleOnlineStatusChange);
    return () => {
      window.removeEventListener('online', handleOnlineStatusChange);
      window.removeEventListener('offline', handleOnlineStatusChange);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setLocation(DEFAULT_LOCATION);
      setCurrentLocation("الإسكندرية");
      return;
    }

    setIsLoading(true);
    setError({ message: '', type: null });

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000,
          maximumAge: 600000,
          enableHighAccuracy: true
        });
      });

      setLocation({ lat: position.coords.latitude, lon: position.coords.longitude });

      try {
        const locationResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}&zoom=10&accept-language=ar`
        );
        if (locationResponse.ok) {
          const locationData = await locationResponse.json();
          const cityName = locationData.address?.city || locationData.address?.town || locationData.address?.village || "موقعك الحالي";
          setCurrentLocation(cityName);
        }
      } catch {
        setCurrentLocation("موقعك الحالي");
      }
    } catch {
      setLocation(DEFAULT_LOCATION);
      setCurrentLocation("الإسكندرية");
      setError({ message: 'تم استخدام الموقع الافتراضي', type: 'location' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOffline) getLocation();
  }, [isOffline, getLocation]);

  const fetchPrayerTimes = useCallback(async () => {
    if (isOffline || !location) return;

    setIsLoading(true);
    const today = new Date();

    try {
      const response = await fetch(
        `https://api.aladhan.com/v1/timings/${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}?latitude=${location.lat}&longitude=${location.lon}&method=5&adjustment=1`
      );

      if (!response.ok) throw new Error('Network error');

      const data = await response.json();
      const timings = data.data.timings;

      const prayers: PrayerTime[] = [
        { name: "Fajr", time: timeConverter.to12Hour(timings.Fajr), icon: <Sunrise size={22} color="white" />, arabicName: "الفجر", gradient: "#f472b6", iconBg: "linear-gradient(135deg, #ec4899, #be185d)" },
        { name: "Sunrise", time: timeConverter.to12Hour(timings.Sunrise), icon: <Sun size={22} color="white" />, arabicName: "الشروق", gradient: "#fbbf24", iconBg: "linear-gradient(135deg, #f59e0b, #d97706)" },
        { name: "Dhuhr", time: timeConverter.to12Hour(timings.Dhuhr), icon: <Sun size={22} color="white" />, arabicName: "الظهر", gradient: "#fb923c", iconBg: "linear-gradient(135deg, #f97316, #ea580c)" },
        { name: "Asr", time: timeConverter.to12Hour(timings.Asr), icon: <Sun size={22} color="white" />, arabicName: "العصر", gradient: "#f97316", iconBg: "linear-gradient(135deg, #ea580c, #c2410c)" },
        { name: "Maghrib", time: timeConverter.to12Hour(timings.Maghrib), icon: <Sunset size={22} color="white" />, arabicName: "المغرب", gradient: "#ef4444", iconBg: "linear-gradient(135deg, #dc2626, #b91c1c)" },
        { name: "Isha", time: timeConverter.to12Hour(timings.Isha), icon: <Moon size={22} color="white" />, arabicName: "العشاء", gradient: "#8b5cf6", iconBg: "linear-gradient(135deg, #7c3aed, #6d28d9)" },
      ];

      setPrayerTimes(prayers);
      setError({ message: '', type: null });
    } catch {
      setError({ message: 'حدث خطأ أثناء تحميل المواقيت', type: 'api' });
    } finally {
      setIsLoading(false);
    }
  }, [location, isOffline, timeConverter]);

  useEffect(() => {
    fetchPrayerTimes();
  }, [fetchPrayerTimes]);

  const calculateNextPrayer = useCallback(() => {
    if (isOffline || !prayerTimes.length) return;

    const now = new Date();
    const currentTimeStr = now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" });

    let nextPrayerTime: PrayerTime | null = null;
    for (const prayer of prayerTimes) {
      const prayerTime24 = timeConverter.to24Hour(prayer.time);
      if (prayerTime24 > currentTimeStr) {
        nextPrayerTime = prayer;
        break;
      }
    }

    if (!nextPrayerTime) nextPrayerTime = prayerTimes[0];
    setNextPrayer(nextPrayerTime);

    if (nextPrayerTime) {
      const [time, period] = nextPrayerTime.time.split(' ');
      const [hours, minutes] = time.split(':');
      let hour24 = parseInt(hours);
      if ((period === 'PM' || period === 'م') && hour24 !== 12) hour24 += 12;
      if ((period === 'AM' || period === 'ص') && hour24 === 12) hour24 = 0;

      const prayerDate = new Date();
      prayerDate.setHours(hour24, parseInt(minutes), 0);
      if (prayerDate < now) prayerDate.setDate(prayerDate.getDate() + 1);

      const diff = prayerDate.getTime() - now.getTime();
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeUntilNextPrayer(`${h > 0 ? `${h} ساعة ` : ''}${m} دقيقة ${s} ثانية`);
    }
  }, [prayerTimes, timeConverter, isOffline]);

  useEffect(() => {
    calculateNextPrayer();
    const timer = setInterval(calculateNextPrayer, 1000);
    return () => clearInterval(timer);
  }, [calculateNextPrayer]);

  if (isLoading && prayerTimes.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.content}>
          <div style={styles.loadingContainer}>
            <div style={styles.loadingSpinner} />
            <p style={{ color: 'rgba(255,255,255,0.6)' }}>جاري تحميل مواقيت الصلاة...</p>
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }`}</style>
      </div>
    );
  }

  if (isOffline) {
    return (
      <div style={styles.container}>
        <div style={styles.content}>
          <div style={styles.offlineContainer}>
            <WifiOff size={64} color="#ef4444" />
            <h2 style={{ color: '#ef4444', fontSize: '24px', fontWeight: '700' }}>لا يوجد اتصال</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)' }}>يرجى الاتصال بالإنترنت لعرض مواقيت الصلاة</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.starsOverlay} />
      <div style={styles.content}>
        {/* Header with Time */}
        <div style={styles.header}>
          <div style={styles.timeDisplay}>
            {currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
          </div>
          <div style={styles.dateDisplay}>
            <Calendar size={14} />
            {currentTime.toLocaleDateString("ar-EG", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div style={styles.locationDisplay}>
            <MapPin size={12} />
            {currentLocation}
          </div>
        </div>

        {/* Error Message */}
        {error.message && (
          <div style={styles.errorCard}>
            <AlertCircle size={20} color="#ef4444" />
            <p style={{ color: '#fca5a5', flex: 1, fontSize: '14px' }}>{error.message}</p>
          </div>
        )}

        {/* Next Prayer Card */}
        {nextPrayer && (
          <div style={styles.nextPrayerCard}>
            <div style={styles.nextPrayerGlow} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={styles.nextPrayerLabel}>
                <Bell size={18} color="#10b981" />
                <span style={{ color: '#10b981', fontSize: '14px', fontWeight: '600' }}>الصلاة القادمة</span>
              </div>
              <div style={styles.nextPrayerName}>{nextPrayer.arabicName}</div>
              <div style={styles.countdown}>
                <Clock size={16} style={{ display: 'inline', marginLeft: '6px', verticalAlign: 'middle' }} />
                {timeUntilNextPrayer}
              </div>
              <div style={styles.nextPrayerTime}>{nextPrayer.time}</div>
            </div>
          </div>
        )}

        {/* Prayer Times Grid */}
        <div style={styles.prayerGrid}>
          {prayerTimes.map((prayer) => {
            const isNext = nextPrayer?.name === prayer.name;
            return (
              <div key={prayer.name} style={styles.prayerCard(isNext, prayer.gradient)}>
                {isNext && <div style={styles.nextBadge}>التالية</div>}
                <div style={styles.prayerIconWrapper(prayer.iconBg, isNext)}>
                  {prayer.icon}
                </div>
                <div style={styles.prayerName}>{prayer.arabicName}</div>
                <div style={styles.prayerTime(isNext)}>{prayer.time}</div>
              </div>
            );
          })}
        </div>

        {/* Refresh Button */}
        <button
          style={styles.refreshButton}
          onClick={() => { getLocation(); setTimeout(fetchPrayerTimes, 500); }}
        >
          <RefreshCw size={18} />
          تحديث المواقيت
        </button>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default PrayerSection;
