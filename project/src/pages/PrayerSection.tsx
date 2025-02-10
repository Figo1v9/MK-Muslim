import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Star,
  AlertCircle,
  MapPin,
  Calendar,
  WifiOff, // إضافة أيقونة للوضع Offline
} from "lucide-react";

interface PrayerTime {
  name: string;
  time: string;
  icon: JSX.Element;
  arabicName: string;
}

const PrayerSection = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<PrayerTime | null>(null);
  const [timeUntilNextPrayer, setTimeUntilNextPrayer] = useState<string>("");
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine); // حالة للتحقق من الاتصال

  // تحديث حالة الاتصال عند تغير حالة الاتصال بالإنترنت
  useEffect(() => {
    const handleOnlineStatusChange = () => {
      setIsOffline(!navigator.onLine);
    };

    window.addEventListener('online', handleOnlineStatusChange);
    window.addEventListener('offline', handleOnlineStatusChange);

    return () => {
      window.removeEventListener('online', handleOnlineStatusChange);
      window.removeEventListener('offline', handleOnlineStatusChange);
    };
  }, []);

  // تحديث الوقت الحالي كل ثانية
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // الحصول على الموقع (يعمل فقط إذا كان متصل بالإنترنت)
  useEffect(() => {
    if (isOffline) return; // لا تحاول الحصول على الموقع إذا كان الجهاز غير متصل

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          // استخدام موقع افتراضي (مكة المكرمة) في حالة الفشل في الحصول على الموقع
          setLocation({ lat: 21.3891, lon: 39.8579 });
        }
      );
    }
  }, [isOffline]); // إعادة التشغيل عند تغير حالة الاتصال

  // جلب مواقيت الصلاة (يعمل فقط إذا كان متصل بالإنترنت ولديه موقع)
  useEffect(() => {
    const fetchPrayerTimes = async () => {
      if (isOffline || !location) return; // لا تجلب مواقيت الصلاة إذا كان الجهاز غير متصل أو لا يوجد موقع

      try {
        const date = new Date();
        const response = await fetch(
          `https://api.aladhan.com/v1/timings/${date.getDate()}-${
            date.getMonth() + 1
          }-${date.getFullYear()}?latitude=${location.lat}&longitude=${
            location.lon
          }&method=4`
        );
        const data = await response.json();
        const timings = data.data.timings;

        const prayers: PrayerTime[] = [
          {
            name: "Fajr",
            time: convertTo12Hour(timings.Fajr),
            icon: <Sunrise className="h-6 w-6 text-rose-400" />,
            arabicName: "الفجر",
          },
          {
            name: "Sunrise",
            time: convertTo12Hour(timings.Sunrise),
            icon: <Sun className="h-6 w-6 text-yellow-500" />,
            arabicName: "الشروق",
          },
          {
            name: "Dhuhr",
            time: convertTo12Hour(timings.Dhuhr),
            icon: <Sun className="h-6 w-6 text-amber-500" />,
            arabicName: "الظهر",
          },
          {
            name: "Asr",
            time: convertTo12Hour(timings.Asr),
            icon: <Sun className="h-6 w-6 text-orange-500" />,
            arabicName: "العصر",
          },
          {
            name: "Maghrib",
            time: convertTo12Hour(timings.Maghrib),
            icon: <Sunset className="h-6 w-6 text-orange-600" />,
            arabicName: "المغرب",
          },
          {
            name: "Isha",
            time: convertTo12Hour(timings.Isha),
            icon: <Moon className="h-6 w-6 text-blue-300" />,
            arabicName: "العشاء",
          },
        ];

        setPrayerTimes(prayers);
      } catch (error) {
        console.error("Error fetching prayer times:", error);
      }
    };

    fetchPrayerTimes();
  }, [location, isOffline]); // إعادة التشغيل عند تغير الموقع أو حالة الاتصال

  // تحويل الوقت إلى نظام 12 ساعة (كما هو)
  const convertTo12Hour = (time24: string): string => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // حساب الوقت المتبقي للصلاة التالية (يعمل فقط إذا كان متصل بالإنترنت ومواقيت الصلاة متاحة)
  useEffect(() => {
    const calculateNextPrayer = () => {
      if (isOffline || !prayerTimes.length) return; // لا تحسب إذا كان الجهاز غير متصل أو مواقيت الصلاة غير متاحة

      const now = new Date();
      const currentTimeStr = now.toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      });

      let nextPrayerTime: PrayerTime | null = null;
      for (const prayer of prayerTimes) {
        const prayerTime24 = convertTo24Hour(prayer.time);
        if (prayerTime24 > currentTimeStr) {
          nextPrayerTime = prayer;
          break;
        }
      }

      if (!nextPrayerTime) {
        nextPrayerTime = prayerTimes[0];
      }

      setNextPrayer(nextPrayerTime);

      // حساب الوقت المتبقي (كما هو)
      const [time, period] = nextPrayerTime.time.split(' ');
      const [hours, minutes] = time.split(':');
      let hour24 = parseInt(hours);
      if (period === 'PM' && hour24 !== 12) hour24 += 12;
      if (period === 'AM' && hour24 === 12) hour24 = 0;

      const prayerDate = new Date();
      prayerDate.setHours(hour24);
      prayerDate.setMinutes(parseInt(minutes));
      prayerDate.setSeconds(0);

      if (prayerDate < now) {
        prayerDate.setDate(prayerDate.getDate() + 1);
      }

      const diff = prayerDate.getTime() - now.getTime();
      const hours_remaining = Math.floor(diff / (1000 * 60 * 60));
      const minutes_remaining = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeUntilNextPrayer(`${hours_remaining} ساعة و ${minutes_remaining} دقيقة`);
    };

    calculateNextPrayer();
    const timer = setInterval(calculateNextPrayer, 60000);

    return () => clearInterval(timer);
  }, [prayerTimes, currentTime, isOffline]); // إعادة التشغيل عند تغير مواقيت الصلاة، الوقت الحالي أو حالة الاتصال

  // تحويل الوقت من نظام 12 ساعة إلى 24 ساعة (كما هو)
  const convertTo24Hour = (time12: string): string => {
    const [time, period] = time12.split(' ');
    const [hours, minutes] = time.split(':');
    let hour24 = parseInt(hours);

    if (period === 'PM' && hour24 !== 12) hour24 += 12;
    if (period === 'AM' && hour24 === 12) hour24 = 0;

    return `${hour24.toString().padStart(2, '0')}:${minutes}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 to-teal-950 text-white">
      {isOffline ? (
        // عرض رسالة عدم الاتصال بالإنترنت
        <div className="container mx-auto px-4 py-20 text-center">
          <WifiOff className="h-16 w-16 mx-auto text-red-500 mb-5" />
          <h1 className="text-3xl font-bold text-red-500 mb-3">لا يوجد اتصال بالإنترنت</h1>
          <p className="text-white/80 text-lg">الرجاء الاتصال بالإنترنت لتحديث مواقيت الصلاة.</p>
        </div>
      ) : (
        // عرض محتوى التطبيق في حالة الاتصال بالإنترنت
        <div className="container mx-auto px-4 py-10">
          {/* رأس الصفحة */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold tracking-tight mb-3">مواقيت الصلاة</h1>
            {/*  باقي رأس الصفحة (الوقت والتاريخ) */}
            <div className="flex items-center justify-center gap-2 text-emerald-300">
              <Clock className="h-5 w-5" />
              <span className="font-medium">{currentTime.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "numeric",
                second: "numeric",
                hour12: true
              })}</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-emerald-300 mt-2">
              <Calendar className="h-5 w-5" />
              <span className="font-medium">{currentTime.toLocaleDateString("ar-SA", {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</span>
            </div>
          </div>

          {/* بطاقة الصلاة التالية */}
          {nextPrayer && (
            <Card className="mb-8 p-8 rounded-xl bg-gradient-to-br from-emerald-900/50 to-teal-900/50 border border-emerald-600/30 backdrop-blur-sm shadow-lg hover:shadow-xl transition-shadow duration-300">
              {/*  محتوى بطاقة الصلاة التالية */}
              <div className="text-center space-y-5">
                <div className="flex items-center justify-center gap-3">
                  <AlertCircle className="h-6 w-6 text-emerald-300" />
                  <h2 className="text-2xl font-bold">الصلاة التالية</h2>
                </div>
                <div className="flex items-center justify-center gap-4">
                  {nextPrayer.icon}
                  <span className="text-3xl font-extrabold text-emerald-300">{nextPrayer.arabicName}</span>
                </div>
                <div className="text-white/90">
                  <p className="text-lg font-semibold">الوقت المتبقي: {timeUntilNextPrayer}</p>
                  <p className="text-xl font-bold mt-2">{nextPrayer.time}</p>
                </div>
              </div>
            </Card>
          )}

          {/* قائمة الصلوات */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {prayerTimes.map((prayer) => (
              <Card
                key={prayer.name}
                className={`p-5 rounded-lg ${
                  nextPrayer?.name === prayer.name
                    ? "bg-gradient-to-br from-emerald-800/50 to-teal-800/50 border border-emerald-500/40 shadow-md"
                    : "bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border border-emerald-800/30 shadow-sm hover:shadow-md"
                } backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/40`}
              >
                {/*  محتوى كارد الصلاة */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {prayer.icon}
                    <div>
                      <h3 className="font-bold text-lg">{prayer.arabicName}</h3>
                      <p className="text-emerald-300 text-sm">{prayer.time}</p>
                    </div>
                  </div>
                  {nextPrayer?.name === prayer.name && (
                    <Star className="h-5 w-5 text-emerald-300 animate-pulse" />
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* معلومات إضافية */}
          {location && (
            <div className="mt-10 flex justify-center">
              <Button
                variant="outline"
                className="flex items-center gap-2 border border-emerald-600/30 text-emerald-300 hover:bg-emerald-900/60 rounded-full px-5 py-2 shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                <MapPin className="h-4 w-4" />
                تم تحديد موقعك
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PrayerSection;
