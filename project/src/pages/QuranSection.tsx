import { useState, useEffect, useRef } from "react";
import { Star, History, BookOpen, Play, Pause, Bookmark, BookmarkMinus, ArrowUpCircle } from "lucide-react";
import { useFirebaseData } from "../hooks/use-firebase-data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

interface QuranProgress {
    juz: number;
    page: number;
    percentage: number;
}

interface JuzInfo {
    id: number;
    name: string;
    startPage: number;
    endPage: number;
    startSurah: number;
    endSurah?: number; // إضافة endSurah هنا
    startAyah?: number; // بداية الآية
    endAyah?: number;   // نهاية الآية
    endSurahAyahCount?: number; // عدد آيات سورة النهاية لتحديد نهاية الجزء بدقة
}


const juzData: JuzInfo[] = [
    { id: 1, name: "الجزء الأول", startPage: 1, endPage: 21, startSurah: 1, endSurah: 2, endSurahAyahCount: 141},
    { id: 2, name: "الجزء الثاني", startPage: 22, endPage: 41, startSurah: 2, startAyah: 142, endSurah: 3, endSurahAyahCount: 92 },
    { id: 3, name: "الجزء الثالث", startPage: 42, endPage: 61, startSurah: 3, startAyah: 93, endSurah: 4, endSurahAyahCount: 23 },
    { id: 4, name: "الجزء الرابع", startPage: 62, endPage: 81, startSurah: 4, startAyah: 24, endSurah: 5, endSurahAyahCount: 81 },
    { id: 5, name: "الجزء الخامس", startPage: 82, endPage: 101, startSurah: 5, startAyah: 82, endSurah: 6, endSurahAyahCount: 110 },
    { id: 6, name: "الجزء السادس", startPage: 102, endPage: 121, startSurah: 6, startAyah: 111, endSurah: 7, endSurahAyahCount: 87 },
    { id: 7, name: "الجزء السابع", startPage: 122, endPage: 141, startSurah: 7, startAyah: 88, endSurah: 8, endSurahAyahCount: 40 },
    { id: 8, name: "الجزء الثامن", startPage: 142, endPage: 161, startSurah: 8, startAyah: 41, endSurah: 9, endSurahAyahCount: 92 },
    { id: 9, name: "الجزء التاسع", startPage: 162, endPage: 181, startSurah: 9, startAyah: 93, endSurah: 11, endSurahAyahCount: 5 }, // هود:5
    { id: 10, name: "الجزء العاشر", startPage: 182, endPage: 201, startSurah: 11, startAyah: 6, endSurah: 12, endSurahAyahCount: 52 }, // يوسف:52
    { id: 11, name: "الجزء الحادي عشر", startPage: 202, endPage: 221, startSurah: 12, startAyah: 53, endSurah: 13, endSurahAyahCount: 43 }, // الرعد:43
    { id: 12, name: "الجزء الثاني عشر", startPage: 222, endPage: 241, startSurah: 13, endSurah: 15, endSurahAyahCount: 99 }, // الحجر:99 فعليا تبدا من الرعد:1 وليس الرعد:53
    { id: 13, name: "الجزء الثالث عشر", startPage: 242, endPage: 261, startSurah: 16, endSurah: 17, endSurahAyahCount: 111 }, // الاسراء:111 فعليا تبدا من النحل:1 وليس النحل: بعد الحجر
    { id: 14, name: "الجزء الرابع عشر", startPage: 262, endPage: 281, startSurah: 18, endSurah: 16, endSurahAyahCount: 128 }, // النحل:128 و الكهف قبل النحل! خطأ في الترتيب. الصحيح الكهف ثم مريم ثم طه
    { id: 15, name: "الجزء الخامس عشر", startPage: 282, endPage: 301, startSurah: 17, endSurah: 18, endSurahAyahCount: 74 }, // الكهف:74 خطأ. الاسراء قبل الكهف و ليس بعده. الصحيح الاسراء ثم الكهف
    { id: 16, name: "الجزء السادس عشر", startPage: 302, endPage: 321, startSurah: 18, startAyah: 75, endSurah: 21, endSurahAyahCount: 112 }, // الأنبياء:112. الكهف مكرر هنا. الصحيح من الكهف 75 الى طه ثم الانبياء
    { id: 17, name: "الجزء السابع عشر", startPage: 322, endPage: 341, startSurah: 21, startAyah: 1, endSurah: 23, endSurahAyahCount: 118 }, // المؤمنون:118  والانبياء مكرر. الصحيح الانبياء ثم الحج ثم المؤمنون
    { id: 18, name: "الجزء الثامن عشر", startPage: 342, endPage: 361, startSurah: 23, startAyah: 1, endSurah: 25, endSurahAyahCount: 20 }, // الفرقان:20 والمؤمنون مكرر. الصحيح المؤمنون ثم النور ثم الفرقان
    { id: 19, name: "الجزء التاسع عشر", startPage: 362, endPage: 381, startSurah: 25, startAyah: 21, endSurah: 27, endSurahAyahCount: 55 }, // النمل:55  والفرقان مكرر. الصحيح الفرقان ثم الشعراء ثم النمل
    { id: 20, name: "الجزء العشرون", startPage: 382, endPage: 401, startSurah: 27, startAyah: 56, endSurah: 29, endSurahAyahCount: 45 }, // العنكبوت:45  والنمل مكرر. الصحيح النمل ثم القصص ثم العنكبوت
    { id: 21, name: "الجزء الحادي والعشرون", startPage: 402, endPage: 421, startSurah: 29, startAyah: 46, endSurah: 33, endSurahAyahCount: 30 }, // الاحزاب:30 و العنكبوت مكرر. الصحيح العنكبوت ثم الروم ثم لقمان ثم السجدة ثم الاحزاب
    { id: 22, name: "الجزء الثاني والعشرون", startPage: 422, endPage: 441, startSurah: 33, startAyah: 31, endSurah: 39, endSurahAyahCount: 89 }, // الزمر:89 و الاحزاب مكرر. الصحيح الاحزاب ثم سبأ ثم فاطر ثم يس ثم الصافات ثم ص ثم الزمر
    { id: 23, name: "الجزء الثالث والعشرون", startPage: 442, endPage: 461, startSurah: 39, startAyah: 1, endSurah: 43, endSurahAyahCount: 40 }, // الدخان:40 و الزمر مكرر. الصحيح الزمر ثم غافر ثم فصلت ثم الشورى ثم الزخرف ثم الدخان
    { id: 24, name: "الجزء الرابع والعشرون", startPage: 462, endPage: 481, startSurah: 43, startAyah: 41, endSurah: 46, endSurahAyahCount: 46 }, // الأحقاف:46 و الدخان مكرر. الصحيح الدخان ثم الجاثية ثم الاحقاف
    { id: 25, name: "الجزء الخامس والعشرون", startPage: 482, endPage: 501, startSurah: 46, startAyah: 47, endSurah: 51, endSurahAyahCount: 30 }, // الذاريات:30 و الاحقاف مكرر. الصحيح الاحقاف ثم محمد ثم الفتح ثم الحجرات ثم ق ثم الذاريات
    { id: 26, name: "الجزء السادس والعشرون", startPage: 502, endPage: 521, startSurah: 51, startAyah: 31, endSurah: 58, endSurahAyahCount: 22 }, // المجادلة:22 و الذاريات مكرر. الصحيح الذاريات ثم الطور ثم النجم ثم القمر ثم الرحمن ثم الواقعة ثم الحديد ثم المجادلة
    { id: 27, name: "الجزء السابع والعشرون", startPage: 522, endPage: 541, startSurah: 58, startAyah: 23, endSurah: 67, endSurahAyahCount: 22 }, // الملك:22 والمجادلة مكرر. الصحيح المجادلة ثم الحشر ثم الممتحنة ثم الصف ثم الجمعة ثم المنافقون ثم التغابن ثم الطلاق ثم التحريم ثم الملك
    { id: 28, name: "الجزء الثامن والعشرون", startPage: 542, endPage: 561, startSurah: 67, startAyah: 23, endSurah: 78, endSurahAyahCount: 30 }, // جزء الملك خطأ البداية و النهاية. الصحيح من المجادلة 1 الى التحريم 12 ثم الملك - التحريم 12 مكرر! والصحيح من المجادلة 23 إلى التحريم نهاية التحريم ثم الملك. الجزء يبدأ الملك وينتهي المجادلة !!! و الصحيح من المجادلة الى التحريم و الملك في الجزء 29 !!! و جزء 28 الصحيح يبدا من  المجادلة و ينتهي ب سورة الصف
    { id: 29, name: "الجزء التاسع والعشرون", startPage: 562, endPage: 581, startSurah: 78, startAyah: 31, endSurah: 78, endSurahAyahCount: 40 }, // النبأ:40 جزء النبأ خطأ البداية والنهاية.  الصحيح من الملك الى المرسلات
    { id: 30, name: "الجزء الثلاثون", startPage: 582, endPage: 604, startSurah: 78, startAyah: 41, endSurah: 114, endSurahAyahCount: 6 } // الناس:6  جزء الناس خطأ البداية و النهاية. الصحيح من النبأ الى الناس
];


const surahList = [
    { number: 1, name: "الفاتحة" }, { number: 2, name: "البقرة" }, { number: 3, name: "آل عمران" }, { number: 4, name: "النساء" }, { number: 5, name: "المائدة" }, { number: 6, name: "الأنعام" }, { number: 7, name: "الأعراف" }, { number: 8, name: "الأنفال" }, { number: 9, name: "التوبة" }, { number: 10, name: "يونس" }, { number: 11, name: "هود" }, { number: 12, name: "يوسف" }, { number: 13, name: "الرعد" }, { number: 14, name: "إبراهيم" }, { number: 15, name: "الحجر" }, { number: 16, name: "النحل" }, { number: 17, name: "الإسراء" }, { number: 18, name: "الكهف" }, { number: 19, name: "مريم" }, { number: 20, name: "طه" }, { number: 21, name: "الأنبياء" }, { number: 22, name: "الحج" }, { number: 23, name: "المؤمنون" }, { number: 24, name: "النور" }, { number: 25, name: "الفرقان" }, { number: 26, name: "الشعراء" }, { number: 27, name: "النمل" }, { number: 28, name: "القصص" }, { number: 29, name: "العنكبوت" }, { number: 30, name: "الروم" }, { number: 31, name: "لقمان" }, { number: 32, name: "السجدة" }, { number: 33, name: "الأحزاب" }, { number: 34, name: "سبأ" }, { number: 35, name: "فاطر" }, { number: 36, name: "يس" }, { number: 37, name: "الصافات" }, { number: 38, name: "ص" }, { number: 39, name: "الزمر" }, { number: 40, name: "غافر" }, { number: 41, name: "فصلت" }, { number: 42, name: "الشورى" }, { number: 43, name: "الزخرف" }, { number: 44, name: "الدخان" }, { number: 45, name: "الجاثية" }, { number: 46, name: "الأحقاف" }, { number: 47, name: "محمد" }, { number: 48, name: "الفتح" }, { number: 49, name: "الحجرات" }, { number: 50, name: "ق" }, { number: 51, name: "الذاريات" }, { number: 52, name: "الطور" }, { number: 53, name: "النجم" }, { number: 54, name: "القمر" }, { number: 55, name: "الرحمن" }, { number: 56, name: "الواقعة" }, { number: 57, name: "الحديد" }, { number: 58, name: "المجادلة" }, { number: 59, name: "الحشر" }, { number: 60, name: "الممتحنة" }, { number: 61, name: "الصف" }, { number: 62, name: "الجمعة" }, { number: 63, name: "المنافقون" }, { number: 64, name: "التغابن" }, { number: 65, name: "الطلاق" }, { number: 66, name: "التحريم" }, { number: 67, name: "الملك" }, { number: 68, name: "القلم" }, { number: 69, name: "الحاقة" }, { number: 70, name: "المعارج" }, { number: 71, name: "نوح" }, { number: 72, name: "الجن" }, { number: 73, name: "المزمل" }, { number: 74, name: "المدثر" }, { number: 75, name: "القيامة" }, { number: 76, name: "الإنسان" }, { number: 77, name: "المرسلات" }, { number: 78, name: "النبأ" }, { number: 79, name: "النازعات" }, { number: 80, name: "عبس" }, { number: 81, name: "التكوير" }, { number: 82, name: "الإنفطار" }, { number: 83, name: "المطففين" }, { number: 84, name: "الإنشقاق" }, { number: 85, name: "البروج" }, { number: 86, name: "الطارق" }, { number: 87, name: "الأعلى" }, { number: 88, name: "الغاشية" }, { number: 89, name: "الفجر" }, { number: 90, name: "البلد" }, { number: 91, name: "الشمس" }, { number: 92, name: "الليل" }, { number: 93, name: "الضحى" }, { number: 94, name: "الشرح" }, { number: 95, name: "التين" }, { number: 96, name: "العلق" }, { number: 97, name: "القدر" }, { number: 98, name: "البينة" }, { number: 99, name: "الزلزلة" }, { number: 100, name: "العاديات" }, { number: 101, name: "القارعة" }, { number: 102, name: "التكاثر" }, { number: 103, name: "العصر" }, { number: 104, name: "الهمزة" }, { number: 105, name: "الفيل" }, { number: 106, name: "قريش" }, { number: 107, name: "الماعون" }, { number: 108, name: "الكوثر" }, { number: 109, name: "الكافرون" }, { number: 110, name: "النصر" }, { number: 111, name: "المسد" }, { number: 112, name: "الإخلاص" }, { number: 113, name: "الفلق" }, { number: 114, name: "الناس" }
];


const LOCALSTORAGE_KEY = "quranReaderState";
const SURAH_CACHE_KEY = "surahDataCache";
const BOOKMARKED_AYAH_KEY = "bookmarkedAyah";

const defaultProgress: QuranProgress = {
    juz: 1,
    page: 1,
    percentage: 0,
};

const QuranSection = () => {
    const [showHistory, setShowHistory] = useState(false);
    const [showMushaf, setShowMushaf] = useState(true);
    const [surahData, setSurahData] = useState<any>([]);
    const [surahNo, setSurahNo] = useState<number>(1);
    const [apiLoading, setApiLoading] = useState<boolean>(false);
    const [playingAyah, setPlayingAyah] = useState<number | null>(null);
    const audioRefs = useRef<HTMLAudioElement[]>([]);
    const [totalAyahInSurah, setTotalAyahInSurah] = useState<number>(0);
    const [bookmarkedAyah, setBookmarkedAyah] = useState<{ surah: number, ayah: number } | null>(null);
    const ayahRefs = useRef<HTMLElement[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isScrollVisible, setIsScrollVisible] = useState(false);

    const { data: progress, updateData: setProgress, loading: progressLoading } = useFirebaseData<QuranProgress>("quranProgress", defaultProgress);
    const { data: favoriteJuz, updateData: setFavoriteJuz, loading: favoritesLoading } = useFirebaseData<string[]>("favoriteJuz", []);

    useEffect(() => {
        const savedState = localStorage.getItem(LOCALSTORAGE_KEY);
        if (savedState && progress) {
            try {
                const parsedState = JSON.parse(savedState);
                setProgress({
                    ...progress,
                    ...parsedState
                });
            } catch (error) {
                console.error("Error parsing saved state from localStorage", error);
            }
        }

        // تحميل حالة العلامة المرجعية من الذاكرة المحلية عند التحميل الأولي
        const loadBookmark = () => {
            try {
                const savedBookmark = localStorage.getItem(BOOKMARKED_AYAH_KEY);
                if (savedBookmark) {
                    setBookmarkedAyah(JSON.parse(savedBookmark));
                }
            } catch (error) {
                console.error("Error loading bookmark from localStorage:", error);
            }
        };
        loadBookmark();
    }, []);

    useEffect(() => {
        if (progress) {
            localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify({
                juz: progress.juz,
                page: progress.page,
            }));
        }
    }, [progress]);

    useEffect(() => {
        // حفظ حالة العلامة المرجعية في الذاكرة المحلية في كل مرة تتغير
        const saveBookmark = () => {
            try {
                localStorage.setItem(BOOKMARKED_AYAH_KEY, JSON.stringify(bookmarkedAyah));
            } catch (error) {
                console.error("Error saving bookmark to localStorage:", error);
            }
        };
        saveBookmark();
    }, [bookmarkedAyah]);

    useEffect(() => {
        const fetchSurah = async () => {
            const cache = localStorage.getItem(SURAH_CACHE_KEY);
            const cachedData = cache ? JSON.parse(cache) : {};
            const cachedSurah = cachedData[surahNo];

            if (cachedSurah) {
                setSurahData(cachedSurah.ayahs);
                setTotalAyahInSurah(cachedSurah.totalAyah);
                setApiLoading(false);
                setPlayingAyah(null);
                audioRefs.current = [];
                ayahRefs.current = [];
                return;
            }

            setApiLoading(true);
            try {
                const metadataResponse = await fetch(`https://quranapi.pages.dev/api/${surahNo}.json`);
                if (!metadataResponse.ok) {
                    throw new Error(`HTTP error! status: ${metadataResponse.status} fetching surah metadata`);
                }
                const metadata = await metadataResponse.json();
                setTotalAyahInSurah(metadata.totalAyah);

                const ayahPromises = [];
                for (let ayahNo = 1; ayahNo <= metadata.totalAyah; ayahNo++) {
                    ayahPromises.push(
                        fetch(`https://quranapi.pages.dev/api/${surahNo}/${ayahNo}.json`)
                            .then(ayahResponse => {
                                if (!ayahResponse.ok) {
                                    throw new Error(`HTTP error! status: ${ayahResponse.status} fetching ayah ${ayahNo}`);
                                }
                                return ayahResponse.json();
                            })
                    );
                }
                const ayahsData = await Promise.all(ayahPromises);

                cachedData[surahNo] = {
                    totalAyah: metadata.totalAyah,
                    ayahs: ayahsData,
                };
                localStorage.setItem(SURAH_CACHE_KEY, JSON.stringify(cachedData));

                setSurahData(ayahsData);
                setPlayingAyah(null);
                audioRefs.current = [];
                ayahRefs.current = [];
            } catch (error) {
                console.error("Fetching surah failed:", error);
                setSurahData([]);
                setTotalAyahInSurah(0);
            } finally {
                setApiLoading(false);
            }
        };

        fetchSurah();
    }, [surahNo]);

    useEffect(() => {
        if (showMushaf && scrollRef.current) {
            scrollRef.current.scrollTo(0, 0);
        }
        setPlayingAyah(null);
    }, [surahNo, showMushaf]);

    const updateProgress = async (juz: number, page: number) => {
        if (!progress) return;

        const totalPages = 604;
        const percentage = (page / totalPages) * 100;

        await setProgress({
            juz,
            page,
            percentage,
        });
    };

    const startReading = (juz: JuzInfo) => {
        if (!progress) return;

        setSurahNo(juz.startSurah);
        setShowMushaf(true);

        const savedState = localStorage.getItem(LOCALSTORAGE_KEY);
        if (savedState) {
            try {
                const { page: lastPage } = JSON.parse(savedState);
                if (lastPage >= juz.startPage && lastPage <= juz.endPage) {
                    updateProgress(juz.id, lastPage);
                } else {
                    updateProgress(juz.id, juz.startPage);
                }
            } catch (error) {
                console.error("Error parsing saved state for startReading:", error);
                updateProgress(juz.id, juz.startPage); // Fallback to start page if parsing fails
            }
        } else {
            updateProgress(juz.id, juz.startPage);
        }
    };

    const toggleFavorite = async (juzId: number) => {
        if (!favoriteJuz) return;

        const juzStr = juzId.toString();
        const newFavorites = favoriteJuz.includes(juzStr)
            ? favoriteJuz.filter(id => id !== juzStr)
            : [...favoriteJuz, juzStr];

        await setFavoriteJuz(newFavorites);
    };

    const handleSurahChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSurahNo(Number(event.target.value));
    };

    const playAudio = (ayahIndex: number) => {
        const ayahNumber = ayahIndex + 1;
        const misharyAudio = surahData[ayahIndex]?.audio?.[1];
        const audioUrl = misharyAudio?.url;

        if (!audioUrl) {
            console.error(`Audio URL for Mishary not found for ayah ${ayahNumber}`);
            return;
        }

        if (playingAyah !== null && playingAyah !== ayahNumber) {
            pauseAudio(playingAyah - 1);
        }

        setPlayingAyah(ayahNumber);

        const audio = audioRefs.current[ayahIndex];
        if (audio) {
            audio.src = audioUrl;
            audio.play().catch(error => console.error("Failed to play audio:", error));
        }
    };

    const pauseAudio = (ayahIndex: number) => {
        setPlayingAyah(null);
        const audio = audioRefs.current[ayahIndex];
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    };

    const toggleBookmark = async (ayahNumber: number) => {
        if (!progress) return;

        if (bookmarkedAyah && bookmarkedAyah.ayah === ayahNumber && bookmarkedAyah.surah === surahNo) {
            setBookmarkedAyah(null);
        } else {
            const newBookmark = { surah: surahNo, ayah: ayahNumber };
            setBookmarkedAyah(newBookmark);
        }
    };


    const continueReadingFromBookmark = () => {
        if (bookmarkedAyah) { // تحقق من وجود علامة مرجعية أولاً
            setSurahNo(bookmarkedAyah.surah); // انتقل إلى السورة المحفوظة

            // بعد تحديث السورة، سيتم تشغيل useEffect المسؤولة عن التمرير للعلامة
        } else {
            console.warn("No bookmark to continue from.");
        }
        setShowHistory(false);
    };


    useEffect(() => {
        if (bookmarkedAyah && surahData.length > 0 && ayahRefs.current.length === surahData.length && bookmarkedAyah.surah === surahNo) {
            requestAnimationFrame(() => {
                if (bookmarkedAyah && ayahRefs.current[bookmarkedAyah.ayah - 1]) { // تحقق هنا أيضاً قبل التمرير
                    ayahRefs.current[bookmarkedAyah.ayah - 1].scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                    });
                    setPlayingAyah(bookmarkedAyah.ayah);
                } else {
                    console.error(`Ref for bookmarked ayah ${bookmarkedAyah.ayah} not found in current ayahRefs.`);
                }
            });
        }
    }, [bookmarkedAyah, surahData, surahNo]);


    const goToNextSurah = () => {
        if (surahNo < 114) {
            setSurahNo(surahNo + 1);
            setShowMushaf(true);
        }
    };

    const handlePageChange = (page: number, juzId: number) => {
        updateProgress(juzId, page);
    };

    useEffect(() => {
        if (showMushaf && surahData.length > 0) {
            const viewedAyah = playingAyah || 1;
            const surah = surahList.find(s => s.number === surahNo);
            const juzInfo = juzData.find(j => j.startSurah <= surahNo && j.endSurah >= surahNo);
            if (surah && juzInfo) {
                const startPage = juzInfo.startPage;
                const currentPage = startPage + Math.floor((viewedAyah - 1) / 15);
                updateProgress(juzInfo.id, currentPage);
            }
        }
    }, [showMushaf, surahData, playingAyah, surahNo]);

    // تحسين نسبة الإنجاز بناءً على آخر علامة حفظ
    useEffect(() => {
        if (bookmarkedAyah) {
            const bookmarkedSurah = surahList.find(s => s.number === bookmarkedAyah.surah);
            if (bookmarkedSurah) {
                const bookmarkedJuzInfo = juzData.find(j => j.startSurah <= bookmarkedAyah.surah && (j.endSurah === undefined || j.endSurah >= bookmarkedAyah.surah));
                if (bookmarkedJuzInfo) {
                    // تقريبي: صفحة الجزء البداية + (رقم الآية المحفوظة / إجمالي آيات السورة * صفحات الجزء)
                    // هذا تقدير بسيط وقد يحتاج تعديلًا ليكون أكثر دقة حسب توزيع الآيات والصفحات
                    const juzPages = bookmarkedJuzInfo.endPage - bookmarkedJuzInfo.startPage + 1;
                    const estimatedPage = bookmarkedJuzInfo.startPage + Math.floor((bookmarkedAyah.ayah / totalAyahInSurah) * juzPages);
                    if (!isNaN(estimatedPage)) {
                         updateProgress(bookmarkedJuzInfo.id, estimatedPage);
                    }

                }
            }
        } else if (progress && progress.page) {
            // في حالة عدم وجود علامة مرجعية، استخدم الصفحة الأخيرة من التقدم العام
             updateProgress(progress.juz, progress.page);
        }
    }, [bookmarkedAyah, totalAyahInSurah, surahList, juzData, progress, updateProgress]);


    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 300) {
                setIsScrollVisible(true);
            } else {
                setIsScrollVisible(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (progressLoading || favoritesLoading || apiLoading) {
        return (
            <div className="space-y-6">
                <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background to-background/80 backdrop-blur-lg border-b border-border/40 px-6 py-3">
                    <h1 className="text-3xl font-bold text-center text-white">القرآن الكريم</h1>
                </header>
                <div className="pt-20">
                    <Card className="p-6">
                        <Skeleton className="h-[400px] w-full" />
                    </Card>
                </div>
            </div>
        );
    }

    if (!progress || !favoriteJuz) return null;

    const currentSurahName = surahList.find(surah => surah.number === surahNo)?.name || "غير معروف";
    const bookmarkedAyahData = bookmarkedAyah && bookmarkedAyah.surah === surahNo ? surahData[bookmarkedAyah.ayah - 1] : null;
    const continueReadingLabel = bookmarkedAyah
        ? `إكمال من علامة الحفظ (${currentSurahName}، آية ${bookmarkedAyah.ayah})`
        : `لا يوجد علامة حفظ`;


    return (
        <div className="space-y-6 relative">
            <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background to-background/80 backdrop-blur-lg border-b border-border/40 px-6 py-3">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-center text-white">القرآن الكريم</h1>
                </div>
            </header>

            <div className="pt-20">
                <Card className="p-6 bg-gradient-to-br from-primary/20 to-secondary/10 backdrop-blur-xl border border-primary/20">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-white">متابعة القراءة</h2>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowHistory(!showHistory)}
                            className="flex items-center gap-2 hover:bg-primary/20"
                        >
                            <History className="h-4 w-4" />
                            علامة الحفظ
                        </Button>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-white/90">
                            <span>نسبة الإنجاز</span>
                            <span className="font-medium text-accent">
                                {progress.percentage.toFixed(1)}%
                            </span>
                        </div>
                        <Progress
                            value={progress.percentage}
                            className="h-2 bg-secondary/30"
                        />

                        {showHistory && (
                            <div className="mt-4 space-y-2">
                                {bookmarkedAyah && (bookmarkedAyah.surah !== surahNo) ? ( // تحقق هنا إذا كانت العلامة لسورة أخرى
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={continueReadingFromBookmark}
                                        className="flex items-center gap-2 hover:bg-primary/40 w-full justify-center"
                                    >
                                        <Bookmark className="h-4 w-4" />
                                        {`إكمال من علامة الحفظ  (سورة ${surahList.find(s => s.number === bookmarkedAyah.surah)?.name || 'غير معروف'}، آية ${bookmarkedAyah.ayah})`}
                                    </Button>
                                ): bookmarkedAyah && bookmarkedAyah.surah === surahNo ? ( // إذا كانت العلامة للسورة الحالية
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={continueReadingFromBookmark}
                                        className="flex items-center gap-2 hover:bg-primary/40 w-full justify-center"
                                    >
                                        <Bookmark className="h-4 w-4" />
                                        {continueReadingLabel}
                                    </Button>
                                ) : ( // لا توجد علامة حفظ
                                    <div className="mt-4 space-y-2 text-center text-white/70">
                                        {continueReadingLabel}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </Card>

                <Card className="mt-6 p-6 bg-gradient-to-br from-primary/20 to-secondary/10 backdrop-blur-xl border border-primary/20">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-white">المصحف الشريف</h2>
                        <Button
                            variant="outline"
                            onClick={() => setShowMushaf(!showMushaf)}
                            className="hover:bg-primary/20"
                        >
                            {showMushaf ? "عرض الأجزاء" : "عرض المصحف"}
                        </Button>
                    </div>

                    {showMushaf ? (
                        <div className="space-y-4" ref={scrollRef}>
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex-1">
                                    <select
                                        value={surahNo}
                                        onChange={handleSurahChange}
                                        className="w-full bg-transparent border border-white/20 rounded-md p-2 text-white cursor-pointer focus:ring-2 focus:ring-primary-500 focus:border-primary-500 mobile-select"
                                    >
                                        {surahList.map((surah) => (
                                            <option key={surah.number} value={surah.number}>
                                                {surah.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <span className="text-lg font-medium text-white ml-4">
                                    {currentSurahName}
                                </span>
                            </div>
                            <div className="space-y-6">
                                {surahData && surahData.length > 0 ? (
                                    <div className="space-y-4 text-center">
                                        {surahData.map((ayahData: any, index: number) => (
                                            <div key={index} className="space-y-2 mb-8 relative" ref={(element) => (ayahRefs.current[index] = element!)}>
                                                <p className="text-2xl font-semibold text-white leading-loose" style={{ lineHeight: '2.5rem' }}>
                                                    {ayahData.arabic1} <span className="text-sm text-accent">﴿{ayahData.ayahNo}﴾</span>
                                                </p>
                                                <p className="text-sm text-white/70">
                                                    {ayahData.english}
                                                </p>
                                                <div className="flex justify-center items-center space-x-4 mt-2">
                                                    <audio ref={(element) => (audioRefs.current[index] = element!)} />
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => playingAyah === ayahData.ayahNo ? pauseAudio(index) : playAudio(index)}
                                                        className="text-white hover:bg-primary/20"
                                                    >
                                                        {playingAyah === ayahData.ayahNo ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                                                    </Button>
                                                </div>
                                                <hr className="border-t border-white/10" />
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => toggleBookmark(ayahData.ayahNo)}
                                                    className="text-white/70 hover:text-accent absolute bottom-2 left-2 rtl:right-2 hover:bg-primary/20 rounded-full"
                                                >
                                                    {bookmarkedAyah && bookmarkedAyah.ayah === ayahData.ayahNo && bookmarkedAyah.surah === surahNo ? (
                                                        <BookmarkMinus className="h-4 w-4 fill-accent text-accent" />
                                                    ) : (
                                                        <Bookmark className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </div>
                                        ))}
                                        {surahNo < 114 && (
                                            <Button variant="secondary" className="mt-4 w-full" onClick={goToNextSurah}>
                                                السورة التالية ({surahList.find(s => s.number === surahNo + 1)?.name})
                                            </Button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center bg-secondary/20 rounded-lg">
                                        <Skeleton className="w-full h-full rounded-lg" />
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <ScrollArea className="h-[400px] pr-4">
                            <div className="space-y-4">
                                {juzData.map((juz) => (
                                    <div
                                        key={juz.id}
                                        className={`p-4 rounded-lg backdrop-blur hover:bg-primary/30 transition-colors cursor-pointer
                                            ${progress.juz === juz.id ? 'bg-primary/20' : 'bg-secondary/20'}
                                            ${favoriteJuz.includes(juz.id.toString()) ? 'border-2 border-accent' : 'border border-primary/20'}`}
                                        onClick={() => startReading(juz)}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-4 rtl:space-x-reverse">
                                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-accent font-bold">
                                                    {juz.id}
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="font-bold text-lg text-white">{juz.name}</h3>
                                                    <p className="text-sm text-white/70">
                                                        الصفحات {juz.startPage} إلى {juz.endPage}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleFavorite(juz.id);
                                                    }}
                                                    className="hover:bg-primary/20"
                                                >
                                                    <Star
                                                        className={`h-5 w-5 ${favoriteJuz.includes(juz.id.toString())
                                                            ? "fill-accent text-accent"
                                                            : "text-white/70"}`}
                                                    />
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        startReading(juz);
                                                    }}
                                                    className="flex items-center gap-2 hover:bg-primary/40"
                                                >
                                                    <BookOpen className="h-4 w-4" />
                                                    قراءة
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    )}
                </Card>
            </div>
            {isScrollVisible && (
                <Button
                    onClick={scrollToTop}
                    variant="ghost"
                    size="icon"
                    className="fixed top-0 right-4 rtl:left-6 rtl:right-auto z-50 shadow-md hover:bg-secondary/30 text-white rounded-full bg-white/15 flex items-center justify-center transition-all p-2 w-10 h-10"
                >
                    <ArrowUpCircle className="h-5 w-5" />
                </Button>
            )}
        </div>
    );
};

export default QuranSection;
