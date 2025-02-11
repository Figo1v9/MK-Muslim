import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  ChevronLeft,
  Volume2,
  VolumeX,
} from "lucide-react";
import axios from 'axios';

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

interface LocationInfo {
  city: string;
  country: string;
}

const DEFAULT_LOCATION = { lat: 21.3891, lon: 39.8579 }; // مكة المكرمة

const PrayerSection = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<PrayerTime | null>(null);
  const [timeUntilNextPrayer, setTimeUntilNextPrayer] = useState<string>("");
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ErrorState>({ message: '', type: null });
  const [secondsUntilNextPrayer, setSecondsUntilNextPrayer] = useState<number>(0);
  const [locationInfo, setLocationInfo] = useState<LocationInfo>({ city: 'مكة المكرمة', country: 'المملكة العربية السعودية' });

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

  // Add new function to get location name from coordinates
  const getLocationName = useCallback(async (lat: number, lon: number) => {
    try {
      const response = await axios.get(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ar`
      );
      
      setLocationInfo({
        city: response.data.city || response.data.locality || 'غير معروف',
        country: response.data.countryName || 'غير معروف'
      });
    } catch (error) {
      console.error('Error fetching location name:', error);
    }
  }, []);

  // Fetch location using geolocation API
  const getLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setLocation(DEFAULT_LOCATION);
      setError({ message: 'خدمة تحديد الموقع غير متوفرة', type: 'location' });
      return;
    }

    setIsLoading(true); // Start loading before location fetch
    setError({ message: '', type: null }); // Clear any previous errors

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 5000,
          maximumAge: 300000, // 5 minutes cache
          enableHighAccuracy: false
        });
      });

      const coords = {
        lat: position.coords.latitude,
        lon: position.coords.longitude
      };

      setLocation(coords);
      await getLocationName(coords.lat, coords.lon);
      setError({ message: '', type: null }); // Clear location error on success
    } catch (locError) {
      console.error("Error getting location:", locError);
      setLocation(DEFAULT_LOCATION);
      setLocationInfo({ city: 'مكة المكرمة', country: 'المملكة العربية السعودية' });
      setError({
        message: 'تعذر تحديد موقعك، تم استخدام الموقع الافتراضي (مكة المكرمة)',
        type: 'location'
      });
    } finally {
      setIsLoading(false); // End loading after location fetch (success or error)
    }
  }, [getLocationName]);

  useEffect(() => {
    if (!isOffline) {
      getLocation();
    }
  }, [isOffline, getLocation]);

  // Fetch prayer times from API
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
      const response = await fetch(
        `https://api.aladhan.com/v1/timings/${today.getDate()}-${
          today.getMonth() + 1
        }-${today.getFullYear()}?latitude=${location.lat}&longitude=${
          location.lon
        }&method=4`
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

  // Calculate next prayer and time until it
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
      nextPrayerTime = prayerTimes[0];
    }

    setNextPrayer(nextPrayerTime);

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

      setSecondsUntilNextPrayer(seconds_remaining);
      setTimeUntilNextPrayer(
        `${hours_remaining}:${minutes_remaining.toString().padStart(2, '0')}:${seconds_remaining.toString().padStart(2, '0')}`
      );
    }
  }, [prayerTimes, timeConverter, isOffline]);

  // Update timer every second instead of every minute
  useEffect(() => {
    calculateNextPrayer();
    const timer = setInterval(calculateNextPrayer, 1000);
    return () => clearInterval(timer);
  }, [calculateNextPrayer]);

  // Render loading state
  if (isLoading) {
    return (
<div className="min-h-screen bg-gradient-to-b from-emerald-950 to-emerald-400 text-emerald-950 flex items-center justify-center">        <div className="text-center space-y-4">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-200"></div>
            <div className="absolute inset-0 rounded-full border-t-4 border-emerald-600 animate-spin"></div>
          </div>
          <p className="text-lg font-medium text-emerald-800">جاري تحميل مواقيت الصلاة...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 to-emerald-900 text-emerald-950 flex items-center justify-center">
      <header className="relative px-6 pt-6 pb-20 text-white">
        <Button
          variant="ghost"
          className="absolute left-4 top-6 text-white hover:bg-white/10"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-center text-2xl font-bold">مواقيت الصلاة</h1>
      </header>

      <div className="relative -mt-16 px-6">
        <div className="p-8 rounded-3xl bg-slate-900/80 backdrop-blur-md border border-emerald-900/50 shadow-xl">
          <div className="relative">
            <div className="text-center space-y-6">
              <div className="flex flex-col items-center justify-center gap-1">
                <div className="flex items-center gap-2 text-emerald-400">
                  <MapPin className="h-5 w-5" />
                  <span className="text-lg font-semibold">{locationInfo.city}</span>
                </div>
                <span className="text-sm text-emerald-600">{locationInfo.country}</span>
              </div>

              <div className="space-y-2">
                <time className="block text-5xl font-bold text-white tracking-tight">
                  {currentTime.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "numeric",
                    second: "numeric",
                    hour12: true
                  })}
                </time>
                <div className="text-emerald-300 text-sm">
                  {currentTime.toLocaleDateString("ar-SA", {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>

              {nextPrayer && (
                <div className="space-y-4 pt-6 border-t border-emerald-900/50">
                  <div className="flex items-center justify-center gap-3">
                    <div className="p-2 rounded-full bg-emerald-900/50 border border-emerald-500/30">
                      {nextPrayer.icon}
                    </div>
                    <div className="text-center">
                      <h2 className="text-2xl font-bold text-emerald-300">{nextPrayer.arabicName}</h2>
                      <time className="text-white/80">{nextPrayer.time}</time>
                    </div>
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-sm text-emerald-300">الوقت المتبقي</p>
                    <div className="text-3xl font-mono font-bold text-white">
                      {timeUntilNextPrayer}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 px-6 pb-20">
        <div className="space-y-4">
          {prayerTimes.map((prayer) => (
            <div
              key={prayer.name}
              className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 ${
                nextPrayer?.name === prayer.name
                  ? "bg-emerald-900/30 border border-emerald-700/50"
                  : "bg-slate-900/50 hover:bg-slate-800/50"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-full ${
                  nextPrayer?.name === prayer.name
                    ? "bg-emerald-900/50"
                    : "bg-emerald-950/50"
                }`}>
                  {prayer.icon}
                </div>
                <div>
                  <h3 className="font-bold text-white">{prayer.arabicName}</h3>
                  <time className="text-emerald-300 text-sm">{prayer.time}</time>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-emerald-300 hover:text-emerald-200 hover:bg-emerald-900/50"
              >
                <Volume2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Error Messages */}
      {error.message && !isLoading && (
        <div className="fixed bottom-0 inset-x-0 p-4 bg-black/40 backdrop-blur-sm">
          <div className="max-w-lg mx-auto p-4 bg-red-950/50 border border-red-900/50 rounded-lg">
            <div className="flex items-center gap-3 text-red-200">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm">{error.message}</p>
              <Button
                variant="outline"
                size="sm"
                className="ml-auto border-red-500/30 text-red-200 hover:bg-red-900/50"
                onClick={fetchPrayerTimes}
              >
                إعادة المحاولة
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrayerSection;
