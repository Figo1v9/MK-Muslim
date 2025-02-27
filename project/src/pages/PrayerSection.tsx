import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  WifiOff,
} from "lucide-react";

interface PrayerTime {
  name: string;
  time: string;
  icon: React.ReactNode;
  arabicName: string;
}

interface ErrorState {
  message: string;
  type: 'network' | 'location' | 'api' | null;
}

// تغيير الموقع الافتراضي إلى الإسكندرية
const DEFAULT_LOCATION = { lat: 31.2001, lon: 29.9187 }; // الإسكندرية

const PrayerSection = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<PrayerTime | null>(null);
  const [timeUntilNextPrayer, setTimeUntilNextPrayer] = useState<string>("");
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ErrorState>({ message: '', type: null });
  const [currentLocation, setCurrentLocation] = useState<string>("الإسكندرية"); // إضافة حالة لاسم الموقع الحالي

  // Memoized time converter
  const timeConverter = useMemo(() => {
    return {
      to12Hour: (time24: string): string => {
        const [hours, minutes] = time24.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
      },
      to24Hour: (time12: string): string => {
        const [time, period] = time12.split(' ');
        const [hours, minutes] = time.split(':');
        let hour24 = parseInt(hours);
        if (period === 'PM' && hour24 !== 12) hour24 += 12;
        if (period === 'AM' && hour24 === 12) hour24 = 0;
        return `${hour24.toString().padStart(2, '0')}:${minutes}`;
      }
    };
  }, []);

  // Network status listener
  useEffect(() => {
    const handleOnlineStatusChange = () => {
      setIsOffline(!navigator.onLine);
      if (navigator.onLine) {
        setError({ message: '', type: null }); // Clear network error when online
      } else {
        setError(prevError => prevError.type !== 'location' ? { message: 'لا يوجد اتصال بالإنترنت', type: 'network' } : prevError); // Set network error if offline and not already a location error
      }
    };

    window.addEventListener('online', handleOnlineStatusChange);
    window.addEventListener('offline', handleOnlineStatusChange);

    return () => {
      window.removeEventListener('online', handleOnlineStatusChange);
      window.removeEventListener('offline', handleOnlineStatusChange);
    };
  }, []);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // تحسين دالة الحصول على الموقع للحصول على معلومات أكثر دقة
  const getLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setLocation(DEFAULT_LOCATION);
      setCurrentLocation("الإسكندرية"); // تعيين اسم الموقع الافتراضي
      setError({ message: 'خدمة تحديد الموقع غير متوفرة', type: 'location' });
      return;
    }

    setIsLoading(true); // Start loading before location fetch
    setError({ message: '', type: null }); // Clear any previous errors

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000, // زيادة مهلة الانتظار
          maximumAge: 600000, // 10 دقائق للتخزين المؤقت
          enableHighAccuracy: true // تفعيل الدقة العالية
        });
      });

      setLocation({
        lat: position.coords.latitude,
        lon: position.coords.longitude
      });

      // محاولة الحصول على اسم المدينة من الإحداثيات
      try {
        const locationResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}&zoom=10&accept-language=ar`
        );
        
        if (locationResponse.ok) {
          const locationData = await locationResponse.json();
          // استخراج اسم المدينة من البيانات المسترجعة
          const cityName = locationData.address?.city || 
                          locationData.address?.town || 
                          locationData.address?.village || 
                          locationData.address?.county || 
                          "موقعك الحالي";
          setCurrentLocation(cityName);
        }
      } catch (locNameError) {
        console.error("Error getting location name:", locNameError);
        setCurrentLocation("موقعك الحالي");
      }

      setError({ message: '', type: null }); // Clear location error on success
    } catch (locError) {
      console.error("Error getting location:", locError);
      setLocation(DEFAULT_LOCATION);
      setCurrentLocation("الإسكندرية"); // تعيين اسم الموقع الافتراضي
      setError({
        message: 'تعذر تحديد موقعك، تم استخدام الموقع الافتراضي (الإسكندرية)',
        type: 'location'
      });
    } finally {
      setIsLoading(false); // End loading after location fetch (success or error)
    }
  }, []);

  useEffect(() => {
    if (!isOffline) {
      getLocation();
    }
  }, [isOffline, getLocation]);

  // تحسين دالة جلب مواقيت الصلاة لتكون أكثر دقة
  const fetchPrayerTimes = useCallback(async () => {
    if (isOffline) {
      setError({ message: 'لا يوجد اتصال بالإنترنت', type: 'network' });
      return;
    }

    if (!location) {
      setError({ message: 'لم يتم تحديد الموقع', type: 'location' });
      return;
    }

    setIsLoading(true); // Start loading before prayer times fetch
    setError({ message: '', type: null }); // Clear any previous errors

    const today = new Date();
    try {
      // تغيير طريقة الحساب إلى طريقة أكثر دقة (Egyptian General Authority of Survey)
      // Method 5 = Egyptian General Authority of Survey
      const response = await fetch(
        `https://api.aladhan.com/v1/timings/${today.getDate()}-${
          today.getMonth() + 1
        }-${today.getFullYear()}?latitude=${location.lat}&longitude=${
          location.lon
        }&method=5&adjustment=1`
      );

      if (!response.ok) {
        const message = `فشل في جلب البيانات من الخادم. حالة الخطأ: ${response.status} ${response.statusText}`;
        throw new Error(message);
      }

      const data = await response.json();

      if (!data.data?.timings) {
        throw new Error('بيانات مواقيت الصلاة غير متوفرة من الخادم');
      }

      const timings = data.data.timings;

      // استخدام جلب بيانات إضافية من واجهة برمجة التطبيقات
      const meta = data.data.meta || {};
      const method = meta.method || {};
      const methodName = method.name || "طريقة مصر القياسية";

      // تحسين تنسيق مواقيت الصلاة بإضافة معلومات أكثر دقة
      const prayers: PrayerTime[] = [
        { name: "Fajr", time: timeConverter.to12Hour(timings.Fajr), icon: <Sunrise className="h-6 w-6 text-rose-400" />, arabicName: "الفجر" },
        { name: "Sunrise", time: timeConverter.to12Hour(timings.Sunrise), icon: <Sun className="h-6 w-6 text-yellow-500" />, arabicName: "الشروق" },
        { name: "Dhuhr", time: timeConverter.to12Hour(timings.Dhuhr), icon: <Sun className="h-6 w-6 text-amber-500" />, arabicName: "الظهر" },
        { name: "Asr", time: timeConverter.to12Hour(timings.Asr), icon: <Sun className="h-6 w-6 text-orange-500" />, arabicName: "العصر" },
        { name: "Maghrib", time: timeConverter.to12Hour(timings.Maghrib), icon: <Sunset className="h-6 w-6 text-orange-600" />, arabicName: "المغرب" },
        { name: "Isha", time: timeConverter.to12Hour(timings.Isha), icon: <Moon className="h-6 w-6 text-blue-300" />, arabicName: "العشاء" },
      ];

      setPrayerTimes(prayers);
      setError({ message: '', type: null }); // Clear API error on success

    } catch (apiError) {
      let errorMessage = 'حدث خطأ أثناء جلب مواقيت الصلاة';
      let errorType: ErrorState['type'] = 'api';

      if (apiError instanceof Error) {
        if (apiError.message === 'Failed to fetch prayer times') {
          errorMessage = apiError.message;
          errorType = 'api';
        } else {
          errorMessage = 'مشكلة في الخادم أو الاتصال بالإنترنت';
          errorType = 'network';
        }
      }
      setError({ message: errorMessage, type: errorType });
      console.error("Error fetching prayer times:", apiError);
    } finally {
      setIsLoading(false); // End loading after prayer times fetch (success or error)
    }
  }, [location, isOffline, timeConverter]);

  useEffect(() => {
    fetchPrayerTimes();
  }, [fetchPrayerTimes]);

  // حساب الصلاة التالية والوقت المتبقي لها بدقة أكبر
  const calculateNextPrayer = useCallback(() => {
    if (isOffline || !prayerTimes.length) return;

    const now = new Date();
    const currentTimeStr = now.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });

    let nextPrayerTime: PrayerTime | null = null;
    for (const prayer of prayerTimes) {
      const prayerTime24 = timeConverter.to24Hour(prayer.time);
      if (prayerTime24 > currentTimeStr) {
        nextPrayerTime = prayer;
        break;
      }
    }

    if (!nextPrayerTime) {
      nextPrayerTime = prayerTimes[0]; // If all prayers passed, next prayer is Fajr of next day
    }

    setNextPrayer(nextPrayerTime);

    // حساب الفرق الزمني بدقة أكبر
    if (nextPrayerTime) {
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
      const seconds_remaining = Math.floor((diff % (1000 * 60)) / 1000);

      // تحسين تنسيق عرض الوقت المتبقي
      let timeUntilString = "";
      
      if (hours_remaining > 0) {
        timeUntilString += `${hours_remaining} ساعة `;
      }
      
      if (minutes_remaining > 0 || hours_remaining > 0) {
        timeUntilString += `${minutes_remaining} دقيقة `;
      }
      
      timeUntilString += `${seconds_remaining} ثانية`;

      setTimeUntilNextPrayer(timeUntilString);
    }
  }, [prayerTimes, timeConverter, isOffline]);

  useEffect(() => {
    calculateNextPrayer();
    const timer = setInterval(calculateNextPrayer, 1000); // تحديث كل ثانية بدلاً من كل دقيقة
    return () => clearInterval(timer);
  }, [calculateNextPrayer]);

  // Render loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 to-teal-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-emerald-300 mx-auto mb-4"></div>
          <p className="text-emerald-300">جاري تحميل مواقيت الصلاة...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 to-teal-950 text-white">
      {error.message && !isLoading && (
        <div className="container mx-auto px-4 py-6">
          <Card className="p-4 rounded-lg bg-red-900/50 border border-red-500/30 backdrop-blur-sm">
            <div className="flex items-center gap-3 text-red-300">
              <AlertCircle className="h-5 w-5" />
              <p>{error.message}</p>
              <Button
                variant="outline"
                size="sm"
                className="ml-auto border-red-500/30 text-red-300 hover:bg-red-900/60"
                onClick={fetchPrayerTimes}
              >
                إعادة المحاولة
              </Button>
            </div>
          </Card>
        </div>
      )}

      {isOffline && error.type === 'network' ? ( // Only show full offline message if network error is present
        <div className="container mx-auto px-4 py-20 text-center">
          <WifiOff className="h-16 w-16 mx-auto text-red-500 mb-5" />
          <h1 className="text-3xl font-bold text-red-500 mb-3">لا يوجد اتصال بالإنترنت</h1>
          <p className="text-white/80 text-lg">الرجاء الاتصال بالإنترنت لتحديث مواقيت الصلاة.</p>
        </div>
      ) : (
        <div className="container mx-auto px-4 py-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold tracking-tight mb-3">مواقيت الصلاة</h1>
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
            {/* إضافة عرض للموقع الحالي */}
            <div className="flex items-center justify-center gap-2 text-emerald-300 mt-2">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">{currentLocation}</span>
            </div>
          </div>

          {nextPrayer && (
            <Card className="mb-8 p-8 rounded-xl bg-gradient-to-br from-emerald-900/50 to-teal-900/50 border border-emerald-600/30 backdrop-blur-sm shadow-lg hover:shadow-xl transition-shadow duration-300">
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

          {/* إظهار دائماً زر تحديث المواقيت */}
          <div className="mt-10 flex justify-center">
            <Button
              variant="outline"
              className="flex items-center gap-2 border border-emerald-600/30 text-emerald-300 hover:bg-emerald-900/60 rounded-full px-5 py-2 shadow-sm hover:shadow-md transition-shadow duration-300"
              onClick={() => {
                getLocation(); // تحديث الموقع أولاً
                setTimeout(fetchPrayerTimes, 1000); // ثم تحديث المواقيت بعد ثانية
              }}
            >
              <MapPin className="h-4 w-4" />
              تحديث المواقيت
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrayerSection;
