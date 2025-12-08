import { useState, useEffect, useRef } from "react";
import { Star, History, BookOpen, Play, Pause, Bookmark, BookmarkMinus, ArrowUpCircle, ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { useFirebaseData } from "../hooks/use-firebase-data";

interface QuranProgress {
    juz: number;
    page: number;
}

interface JuzInfo {
    id: number;
    name: string;
    startPage: number;
    endPage: number;
    startSurah: number;
    endSurah: number;
    startAyah?: number;
    endAyah?: number;
}

const juzData: JuzInfo[] = [
    { id: 1, name: "الجزء الأول", startPage: 1, endPage: 21, startSurah: 1, startAyah: 1, endSurah: 2, endAyah: 141 },
    { id: 2, name: "الجزء الثاني", startPage: 22, endPage: 41, startSurah: 2, startAyah: 142, endSurah: 3, endAyah: 92 },
    { id: 3, name: "الجزء الثالث", startPage: 42, endPage: 61, startSurah: 3, startAyah: 93, endSurah: 4, endAyah: 23 },
    { id: 4, name: "الجزء الرابع", startPage: 62, endPage: 81, startSurah: 4, startAyah: 24, endSurah: 5, endAyah: 81 },
    { id: 5, name: "الجزء الخامس", startPage: 82, endPage: 101, startSurah: 5, startAyah: 82, endSurah: 6, endAyah: 110 },
    { id: 6, name: "الجزء السادس", startPage: 102, endPage: 121, startSurah: 6, startAyah: 111, endSurah: 7, endAyah: 87 },
    { id: 7, name: "الجزء السابع", startPage: 122, endPage: 141, startSurah: 7, startAyah: 88, endSurah: 8, endAyah: 40 },
    { id: 8, name: "الجزء الثامن", startPage: 142, endPage: 161, startSurah: 8, startAyah: 41, endSurah: 9, endAyah: 92 },
    { id: 9, name: "الجزء التاسع", startPage: 162, endPage: 181, startSurah: 9, startAyah: 93, endSurah: 11, endAyah: 5 },
    { id: 10, name: "الجزء العاشر", startPage: 182, endPage: 201, startSurah: 11, startAyah: 6, endSurah: 12, endAyah: 52 },
    { id: 11, name: "الجزء الحادي عشر", startPage: 202, endPage: 221, startSurah: 12, startAyah: 53, endSurah: 13, endAyah: 43 },
    { id: 12, name: "الجزء الثاني عشر", startPage: 222, endPage: 241, startSurah: 13, startAyah: 1, endSurah: 15, endAyah: 99 },
    { id: 13, name: "الجزء الثالث عشر", startPage: 242, endPage: 261, startSurah: 16, startAyah: 1, endSurah: 17, endAyah: 111 },
    { id: 14, name: "الجزء الرابع عشر", startPage: 262, endPage: 281, startSurah: 18, startAyah: 1, endSurah: 16, endAyah: 128 },
    { id: 15, name: "الجزء الخامس عشر", startPage: 282, endPage: 301, startSurah: 17, startAyah: 1, endSurah: 18, endAyah: 74 },
    { id: 16, name: "الجزء السادس عشر", startPage: 302, endPage: 321, startSurah: 18, startAyah: 75, endSurah: 21, endAyah: 112 },
    { id: 17, name: "الجزء السابع عشر", startPage: 322, endPage: 341, startSurah: 21, startAyah: 1, endSurah: 23, endAyah: 118 },
    { id: 18, name: "الجزء الثامن عشر", startPage: 342, endPage: 361, startSurah: 23, startAyah: 1, endSurah: 25, endAyah: 20 },
    { id: 19, name: "الجزء التاسع عشر", startPage: 362, endPage: 381, startSurah: 25, startAyah: 21, endSurah: 27, endAyah: 55 },
    { id: 20, name: "الجزء العشرون", startPage: 382, endPage: 401, startSurah: 27, startAyah: 56, endSurah: 29, endAyah: 45 },
    { id: 21, name: "الجزء الحادي والعشرون", startPage: 402, endPage: 421, startSurah: 29, startAyah: 46, endSurah: 33, endAyah: 30 },
    { id: 22, name: "الجزء الثاني والعشرون", startPage: 422, endPage: 441, startSurah: 33, startAyah: 31, endSurah: 39, endAyah: 89 },
    { id: 23, name: "الجزء الثالث والعشرون", startPage: 442, endPage: 461, startSurah: 39, startAyah: 1, endSurah: 43, endAyah: 40 },
    { id: 24, name: "الجزء الرابع والعشرون", startPage: 462, endPage: 481, startSurah: 43, startAyah: 41, endSurah: 46, endAyah: 46 },
    { id: 25, name: "الجزء الخامس والعشرون", startPage: 482, endPage: 501, startSurah: 46, startAyah: 47, endSurah: 51, endAyah: 30 },
    { id: 26, name: "الجزء السادس والعشرون", startPage: 502, endPage: 521, startSurah: 51, startAyah: 31, endSurah: 58, endAyah: 22 },
    { id: 27, name: "الجزء السابع والعشرون", startPage: 522, endPage: 541, startSurah: 58, startAyah: 23, endSurah: 67, endAyah: 30 },
    { id: 28, name: "الجزء الثامن والعشرون", startPage: 542, endPage: 561, startSurah: 67, startAyah: 31, endSurah: 78, endAyah: 30 },
    { id: 29, name: "الجزء التاسع والعشرون", startPage: 562, endPage: 581, startSurah: 67, startAyah: 31, endSurah: 78, endAyah: 40 },
    { id: 30, name: "الجزء الثلاثون", startPage: 582, endPage: 604, startSurah: 78, startAyah: 41, endSurah: 114, endAyah: 6 }
];

const surahList = [
    { number: 1, name: "الفاتحة", verses: 7, type: "مكية" }, { number: 2, name: "البقرة", verses: 286, type: "مدنية" }, { number: 3, name: "آل عمران", verses: 200, type: "مدنية" }, { number: 4, name: "النساء", verses: 176, type: "مدنية" }, { number: 5, name: "المائدة", verses: 120, type: "مدنية" }, { number: 6, name: "الأنعام", verses: 165, type: "مكية" }, { number: 7, name: "الأعراف", verses: 206, type: "مكية" }, { number: 8, name: "الأنفال", verses: 75, type: "مدنية" }, { number: 9, name: "التوبة", verses: 129, type: "مدنية" }, { number: 10, name: "يونس", verses: 109, type: "مكية" }, { number: 11, name: "هود", verses: 123, type: "مكية" }, { number: 12, name: "يوسف", verses: 111, type: "مكية" }, { number: 13, name: "الرعد", verses: 43, type: "مدنية" }, { number: 14, name: "إبراهيم", verses: 52, type: "مكية" }, { number: 15, name: "الحجر", verses: 99, type: "مكية" }, { number: 16, name: "النحل", verses: 128, type: "مكية" }, { number: 17, name: "الإسراء", verses: 111, type: "مكية" }, { number: 18, name: "الكهف", verses: 110, type: "مكية" }, { number: 19, name: "مريم", verses: 98, type: "مكية" }, { number: 20, name: "طه", verses: 135, type: "مكية" }, { number: 21, name: "الأنبياء", verses: 112, type: "مكية" }, { number: 22, name: "الحج", verses: 78, type: "مدنية" }, { number: 23, name: "المؤمنون", verses: 118, type: "مكية" }, { number: 24, name: "النور", verses: 64, type: "مدنية" }, { number: 25, name: "الفرقان", verses: 77, type: "مكية" }, { number: 26, name: "الشعراء", verses: 227, type: "مكية" }, { number: 27, name: "النمل", verses: 93, type: "مكية" }, { number: 28, name: "القصص", verses: 88, type: "مكية" }, { number: 29, name: "العنكبوت", verses: 69, type: "مكية" }, { number: 30, name: "الروم", verses: 60, type: "مكية" }, { number: 31, name: "لقمان", verses: 34, type: "مكية" }, { number: 32, name: "السجدة", verses: 30, type: "مكية" }, { number: 33, name: "الأحزاب", verses: 73, type: "مدنية" }, { number: 34, name: "سبأ", verses: 54, type: "مكية" }, { number: 35, name: "فاطر", verses: 45, type: "مكية" }, { number: 36, name: "يس", verses: 83, type: "مكية" }, { number: 37, name: "الصافات", verses: 182, type: "مكية" }, { number: 38, name: "ص", verses: 88, type: "مكية" }, { number: 39, name: "الزمر", verses: 75, type: "مكية" }, { number: 40, name: "غافر", verses: 85, type: "مكية" }, { number: 41, name: "فصلت", verses: 54, type: "مكية" }, { number: 42, name: "الشورى", verses: 53, type: "مكية" }, { number: 43, name: "الزخرف", verses: 89, type: "مكية" }, { number: 44, name: "الدخان", verses: 59, type: "مكية" }, { number: 45, name: "الجاثية", verses: 37, type: "مكية" }, { number: 46, name: "الأحقاف", verses: 35, type: "مكية" }, { number: 47, name: "محمد", verses: 38, type: "مدنية" }, { number: 48, name: "الفتح", verses: 29, type: "مدنية" }, { number: 49, name: "الحجرات", verses: 18, type: "مدنية" }, { number: 50, name: "ق", verses: 45, type: "مكية" }, { number: 51, name: "الذاريات", verses: 60, type: "مكية" }, { number: 52, name: "الطور", verses: 49, type: "مكية" }, { number: 53, name: "النجم", verses: 62, type: "مكية" }, { number: 54, name: "القمر", verses: 55, type: "مكية" }, { number: 55, name: "الرحمن", verses: 78, type: "مدنية" }, { number: 56, name: "الواقعة", verses: 96, type: "مكية" }, { number: 57, name: "الحديد", verses: 29, type: "مدنية" }, { number: 58, name: "المجادلة", verses: 22, type: "مدنية" }, { number: 59, name: "الحشر", verses: 24, type: "مدنية" }, { number: 60, name: "الممتحنة", verses: 13, type: "مدنية" }, { number: 61, name: "الصف", verses: 14, type: "مدنية" }, { number: 62, name: "الجمعة", verses: 11, type: "مدنية" }, { number: 63, name: "المنافقون", verses: 11, type: "مدنية" }, { number: 64, name: "التغابن", verses: 18, type: "مدنية" }, { number: 65, name: "الطلاق", verses: 12, type: "مدنية" }, { number: 66, name: "التحريم", verses: 12, type: "مدنية" }, { number: 67, name: "الملك", verses: 30, type: "مكية" }, { number: 68, name: "القلم", verses: 52, type: "مكية" }, { number: 69, name: "الحاقة", verses: 52, type: "مكية" }, { number: 70, name: "المعارج", verses: 44, type: "مكية" }, { number: 71, name: "نوح", verses: 28, type: "مكية" }, { number: 72, name: "الجن", verses: 28, type: "مكية" }, { number: 73, name: "المزمل", verses: 20, type: "مكية" }, { number: 74, name: "المدثر", verses: 56, type: "مكية" }, { number: 75, name: "القيامة", verses: 40, type: "مكية" }, { number: 76, name: "الإنسان", verses: 31, type: "مدنية" }, { number: 77, name: "المرسلات", verses: 50, type: "مكية" }, { number: 78, name: "النبأ", verses: 40, type: "مكية" }, { number: 79, name: "النازعات", verses: 46, type: "مكية" }, { number: 80, name: "عبس", verses: 42, type: "مكية" }, { number: 81, name: "التكوير", verses: 29, type: "مكية" }, { number: 82, name: "الإنفطار", verses: 19, type: "مكية" }, { number: 83, name: "المطففين", verses: 36, type: "مكية" }, { number: 84, name: "الإنشقاق", verses: 25, type: "مكية" }, { number: 85, name: "البروج", verses: 22, type: "مكية" }, { number: 86, name: "الطارق", verses: 17, type: "مكية" }, { number: 87, name: "الأعلى", verses: 19, type: "مكية" }, { number: 88, name: "الغاشية", verses: 26, type: "مكية" }, { number: 89, name: "الفجر", verses: 30, type: "مكية" }, { number: 90, name: "البلد", verses: 20, type: "مكية" }, { number: 91, name: "الشمس", verses: 15, type: "مكية" }, { number: 92, name: "الليل", verses: 21, type: "مكية" }, { number: 93, name: "الضحى", verses: 11, type: "مكية" }, { number: 94, name: "الشرح", verses: 8, type: "مكية" }, { number: 95, name: "التين", verses: 8, type: "مكية" }, { number: 96, name: "العلق", verses: 19, type: "مكية" }, { number: 97, name: "القدر", verses: 5, type: "مكية" }, { number: 98, name: "البينة", verses: 8, type: "مدنية" }, { number: 99, name: "الزلزلة", verses: 8, type: "مدنية" }, { number: 100, name: "العاديات", verses: 11, type: "مكية" }, { number: 101, name: "القارعة", verses: 11, type: "مكية" }, { number: 102, name: "التكاثر", verses: 8, type: "مكية" }, { number: 103, name: "العصر", verses: 3, type: "مكية" }, { number: 104, name: "الهمزة", verses: 9, type: "مكية" }, { number: 105, name: "الفيل", verses: 5, type: "مكية" }, { number: 106, name: "قريش", verses: 4, type: "مكية" }, { number: 107, name: "الماعون", verses: 7, type: "مكية" }, { number: 108, name: "الكوثر", verses: 3, type: "مكية" }, { number: 109, name: "الكافرون", verses: 6, type: "مكية" }, { number: 110, name: "النصر", verses: 3, type: "مدنية" }, { number: 111, name: "المسد", verses: 5, type: "مكية" }, { number: 112, name: "الإخلاص", verses: 4, type: "مكية" }, { number: 113, name: "الفلق", verses: 5, type: "مكية" }, { number: 114, name: "الناس", verses: 6, type: "مكية" }
];

const SURAH_CACHE_KEY = "surahDataCache";
const BOOKMARKED_AYAH_KEY = "bookmarkedAyah";

const defaultProgress: QuranProgress = { juz: 1, page: 1 };

// CSS Styles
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
        height: '300px',
        background: 'radial-gradient(ellipse at center, rgba(16, 185, 129, 0.1) 0%, transparent 70%)',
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
        padding: '20px',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 95, 70, 0.1) 100%)',
        borderRadius: '24px',
        border: '1px solid rgba(16, 185, 129, 0.2)',
        backdropFilter: 'blur(10px)',
    },
    title: {
        fontSize: 'clamp(28px, 6vw, 36px)',
        fontWeight: '700',
        background: 'linear-gradient(135deg, #10b981 0%, #34d399 50%, #6ee7b7 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '8px',
    },
    subtitle: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: '14px',
    },
    tabContainer: {
        display: 'flex',
        gap: '8px',
        marginBottom: '20px',
        padding: '4px',
        background: 'rgba(16, 185, 129, 0.1)',
        borderRadius: '16px',
        border: '1px solid rgba(16, 185, 129, 0.15)',
    },
    tab: (active: boolean) => ({
        flex: 1,
        padding: '14px 16px',
        border: 'none',
        borderRadius: '12px',
        background: active ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'transparent',
        color: active ? 'white' : 'rgba(255,255,255,0.6)',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
    }),
    surahCard: (isActive: boolean) => ({
        padding: '16px',
        background: isActive
            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(6, 95, 70, 0.2) 100%)'
            : 'rgba(255,255,255,0.03)',
        borderRadius: '16px',
        border: isActive
            ? '1px solid rgba(16, 185, 129, 0.4)'
            : '1px solid rgba(255,255,255,0.08)',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
    }),
    surahNumber: {
        width: '48px',
        height: '48px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        fontWeight: '700',
        color: 'white',
        flexShrink: 0,
    },
    surahInfo: {
        flex: 1,
    },
    surahName: {
        fontSize: '18px',
        fontWeight: '600',
        color: 'white',
        marginBottom: '4px',
    },
    surahMeta: {
        fontSize: '13px',
        color: 'rgba(255,255,255,0.5)',
    },
    ayahContainer: {
        background: 'rgba(255,255,255,0.02)',
        borderRadius: '20px',
        border: '1px solid rgba(16, 185, 129, 0.15)',
        overflow: 'hidden',
        marginBottom: '16px',
    },
    ayahHeader: {
        padding: '20px',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 95, 70, 0.15) 100%)',
        borderBottom: '1px solid rgba(16, 185, 129, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    ayahText: {
        fontSize: 'clamp(22px, 5vw, 28px)',
        fontWeight: '500',
        color: 'white',
        lineHeight: '2.2',
        textAlign: 'center' as const,
        padding: '24px 20px',
        fontFamily: "'Noto Sans Arabic', 'Amiri', serif",
    },
    ayahNumber: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '32px',
        height: '32px',
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        borderRadius: '50%',
        fontSize: '14px',
        fontWeight: '600',
        color: 'white',
        marginRight: '8px',
    },
    ayahActions: {
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        padding: '16px',
        borderTop: '1px solid rgba(255,255,255,0.05)',
    },
    actionBtn: (isActive: boolean = false) => ({
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        background: isActive
            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
            : 'rgba(16, 185, 129, 0.1)',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: isActive ? 'white' : '#10b981',
        transition: 'all 0.2s ease',
    }),
    juzGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: '12px',
    },
    juzCard: (isActive: boolean, isFavorite: boolean) => ({
        padding: '16px',
        background: isActive
            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.3) 0%, rgba(6, 95, 70, 0.2) 100%)'
            : 'rgba(255,255,255,0.03)',
        borderRadius: '16px',
        border: isFavorite
            ? '2px solid #fbbf24'
            : isActive
                ? '1px solid rgba(16, 185, 129, 0.4)'
                : '1px solid rgba(255,255,255,0.08)',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        textAlign: 'center' as const,
        position: 'relative' as const,
    }),
    scrollTopBtn: {
        position: 'fixed' as const,
        bottom: 'calc(80px + env(safe-area-inset-bottom) + 20px)',
        left: '20px',
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        boxShadow: '0 4px 20px rgba(16, 185, 129, 0.4)',
        zIndex: 50,
        transition: 'all 0.3s ease',
    },
    bookmarkCard: {
        padding: '16px',
        background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%)',
        borderRadius: '16px',
        border: '1px solid rgba(251, 191, 36, 0.3)',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
    },
    loadingContainer: {
        display: 'flex',
        flexDirection: 'column' as const,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 20px',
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
    navButtons: {
        display: 'flex',
        gap: '12px',
        marginTop: '24px',
    },
    navBtn: {
        flex: 1,
        padding: '14px',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 95, 70, 0.15) 100%)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        borderRadius: '14px',
        color: 'white',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        transition: 'all 0.3s ease',
    },
};

const QuranSection = () => {
    const [viewMode, setViewMode] = useState<'surah' | 'juz'>('surah');
    const [surahData, setSurahData] = useState<any>([]);
    const [surahNo, setSurahNo] = useState<number>(1);
    const [apiLoading, setApiLoading] = useState<boolean>(false);
    const [playingAyah, setPlayingAyah] = useState<number | null>(null);
    const audioRefs = useRef<HTMLAudioElement[]>([]);
    const [bookmarkedAyah, setBookmarkedAyah] = useState<{ surah: number, ayah: number } | null>(null);
    const ayahRefs = useRef<HTMLElement[]>([]);
    const [isScrollVisible, setIsScrollVisible] = useState(false);
    const [showSurahList, setShowSurahList] = useState(true);
    const [scrollToAyah, setScrollToAyah] = useState<number | null>(null);

    const { data: progress, updateData: setProgress, loading: progressLoading } = useFirebaseData<QuranProgress>("quranProgress", defaultProgress);
    const { data: favoriteJuz, updateData: setFavoriteJuz, loading: favoritesLoading } = useFirebaseData<string[]>("favoriteJuz", []);

    useEffect(() => {
        const savedBookmark = localStorage.getItem(BOOKMARKED_AYAH_KEY);
        if (savedBookmark) setBookmarkedAyah(JSON.parse(savedBookmark));
    }, []);

    useEffect(() => {
        localStorage.setItem(BOOKMARKED_AYAH_KEY, JSON.stringify(bookmarkedAyah));
    }, [bookmarkedAyah]);

    useEffect(() => {
        const fetchSurah = async () => {
            const cache = localStorage.getItem(SURAH_CACHE_KEY);
            const cachedData = cache ? JSON.parse(cache) : {};
            if (cachedData[surahNo]) {
                setSurahData(cachedData[surahNo].ayahs);
                setApiLoading(false);
                audioRefs.current = [];
                ayahRefs.current = [];
                return;
            }

            setApiLoading(true);
            try {
                const metadataResponse = await fetch(`https://quranapi.pages.dev/api/${surahNo}.json`);
                const metadata = await metadataResponse.json();
                const ayahPromises = [];
                for (let ayahNo = 1; ayahNo <= metadata.totalAyah; ayahNo++) {
                    ayahPromises.push(
                        fetch(`https://quranapi.pages.dev/api/${surahNo}/${ayahNo}.json`).then(res => res.json())
                    );
                }
                const ayahsData = await Promise.all(ayahPromises);
                cachedData[surahNo] = { totalAyah: metadata.totalAyah, ayahs: ayahsData };
                localStorage.setItem(SURAH_CACHE_KEY, JSON.stringify(cachedData));
                setSurahData(ayahsData);
                audioRefs.current = [];
                ayahRefs.current = [];
            } catch (error) {
                console.error("Error fetching surah:", error);
                setSurahData([]);
            } finally {
                setApiLoading(false);
            }
        };
        fetchSurah();
    }, [surahNo]);

    // Scroll to top when changing surah (but not when continuing from bookmark)
    useEffect(() => {
        if (scrollToAyah === null) {
            window.scrollTo(0, 0);
        }
        setPlayingAyah(null);
    }, [surahNo]);

    // Scroll to bookmarked ayah when data is loaded
    useEffect(() => {
        if (scrollToAyah !== null && surahData.length > 0 && !apiLoading) {
            // Wait for DOM to update
            setTimeout(() => {
                const ayahIndex = scrollToAyah - 1;
                if (ayahRefs.current[ayahIndex]) {
                    ayahRefs.current[ayahIndex].scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                    // Highlight the ayah briefly
                    setPlayingAyah(scrollToAyah);
                }
                setScrollToAyah(null);
            }, 300);
        }
    }, [scrollToAyah, surahData, apiLoading]);

    const playAudio = (ayahIndex: number) => {
        const audioUrl = surahData[ayahIndex]?.audio?.[1]?.url;
        if (!audioUrl) return;
        if (playingAyah !== null) pauseAudio(playingAyah - 1);
        setPlayingAyah(ayahIndex + 1);
        const audio = audioRefs.current[ayahIndex];
        if (audio) {
            audio.src = audioUrl;
            audio.play();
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

    const toggleBookmark = (ayahNumber: number) => {
        if (bookmarkedAyah?.ayah === ayahNumber && bookmarkedAyah?.surah === surahNo) {
            setBookmarkedAyah(null);
        } else {
            setBookmarkedAyah({ surah: surahNo, ayah: ayahNumber });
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

    const continueFromBookmark = () => {
        if (bookmarkedAyah) {
            setScrollToAyah(bookmarkedAyah.ayah);
            setSurahNo(bookmarkedAyah.surah);
            setShowSurahList(false);
        }
    };

    const goToSurah = (num: number) => {
        setScrollToAyah(null);
        setSurahNo(num);
        setShowSurahList(false);
    };

    const goToNextSurah = () => { if (surahNo < 114) setSurahNo(surahNo + 1); };
    const goToPrevSurah = () => { if (surahNo > 1) setSurahNo(surahNo - 1); };

    useEffect(() => {
        const handleScroll = () => setIsScrollVisible(window.scrollY > 300);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    const currentSurah = surahList.find(s => s.number === surahNo);

    if (progressLoading || favoritesLoading) {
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
            <div style={styles.starsOverlay} />
            <div style={styles.content}>
                {/* Header */}
                <div style={styles.header}>
                    <h1 style={styles.title}>📖 القرآن الكريم</h1>
                    <p style={styles.subtitle}>اقرأ وتدبر كلام الله</p>
                </div>

                {/* Bookmark Card */}
                {bookmarkedAyah && (
                    <div
                        style={styles.bookmarkCard}
                        onClick={continueFromBookmark}
                    >
                        <Bookmark size={24} color="#fbbf24" fill="#fbbf24" />
                        <div style={{ flex: 1 }}>
                            <p style={{ color: 'white', fontWeight: '600', marginBottom: '2px' }}>متابعة القراءة</p>
                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>
                                سورة {surahList.find(s => s.number === bookmarkedAyah.surah)?.name} - الآية {bookmarkedAyah.ayah}
                            </p>
                        </div>
                        <ChevronLeft size={20} color="rgba(255,255,255,0.4)" />
                    </div>
                )}

                {/* Tab Switcher */}
                <div style={styles.tabContainer}>
                    <button
                        style={styles.tab(viewMode === 'surah')}
                        onClick={() => { setViewMode('surah'); setShowSurahList(true); }}
                    >
                        <BookOpen size={18} />
                        السور
                    </button>
                    <button
                        style={styles.tab(viewMode === 'juz')}
                        onClick={() => setViewMode('juz')}
                    >
                        <History size={18} />
                        الأجزاء
                    </button>
                </div>

                {/* Surah View */}
                {viewMode === 'surah' && showSurahList && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {surahList.map((surah) => (
                            <div
                                key={surah.number}
                                style={styles.surahCard(surahNo === surah.number)}
                                onClick={() => goToSurah(surah.number)}
                            >
                                <div style={styles.surahNumber}>{surah.number}</div>
                                <div style={styles.surahInfo}>
                                    <p style={styles.surahName}>{surah.name}</p>
                                    <p style={styles.surahMeta}>{surah.type} • {surah.verses} آية</p>
                                </div>
                                <ChevronLeft size={20} color="rgba(255,255,255,0.3)" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Surah Reading View */}
                {viewMode === 'surah' && !showSurahList && (
                    <div>
                        {/* Back Button */}
                        <button
                            style={{ ...styles.navBtn, marginBottom: '20px', justifyContent: 'flex-start' }}
                            onClick={() => setShowSurahList(true)}
                        >
                            <ChevronRight size={20} />
                            العودة للسور
                        </button>

                        {/* Current Surah Header */}
                        <div style={{ ...styles.ayahContainer, marginBottom: '16px' }}>
                            <div style={styles.ayahHeader}>
                                <div>
                                    <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'white' }}>
                                        سورة {currentSurah?.name}
                                    </h2>
                                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>
                                        {currentSurah?.type} • {currentSurah?.verses} آية
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Loading */}
                        {apiLoading && (
                            <div style={styles.loadingContainer}>
                                <div style={styles.loadingSpinner} />
                                <p style={{ color: 'rgba(255,255,255,0.6)' }}>جاري تحميل السورة...</p>
                            </div>
                        )}

                        {/* Ayahs */}
                        {!apiLoading && surahData.map((ayah: any, index: number) => (
                            <div
                                key={index}
                                style={styles.ayahContainer}
                                ref={(el) => (ayahRefs.current[index] = el!)}
                            >
                                <div style={styles.ayahText}>
                                    <span>{ayah.arabic1}</span>
                                    <span style={styles.ayahNumber}>{ayah.ayahNo}</span>
                                </div>
                                <div style={styles.ayahActions}>
                                    <audio ref={(el) => (audioRefs.current[index] = el!)} />
                                    <button
                                        style={styles.actionBtn(playingAyah === ayah.ayahNo)}
                                        onClick={() => playingAyah === ayah.ayahNo ? pauseAudio(index) : playAudio(index)}
                                    >
                                        {playingAyah === ayah.ayahNo ? <Pause size={20} /> : <Play size={20} />}
                                    </button>
                                    <button
                                        style={styles.actionBtn(bookmarkedAyah?.ayah === ayah.ayahNo && bookmarkedAyah?.surah === surahNo)}
                                        onClick={() => toggleBookmark(ayah.ayahNo)}
                                    >
                                        {bookmarkedAyah?.ayah === ayah.ayahNo && bookmarkedAyah?.surah === surahNo
                                            ? <BookmarkMinus size={20} />
                                            : <Bookmark size={20} />
                                        }
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Navigation */}
                        {!apiLoading && (
                            <div style={styles.navButtons}>
                                <button
                                    style={{ ...styles.navBtn, opacity: surahNo <= 1 ? 0.5 : 1 }}
                                    onClick={goToPrevSurah}
                                    disabled={surahNo <= 1}
                                >
                                    <ChevronRight size={18} />
                                    السورة السابقة
                                </button>
                                <button
                                    style={{ ...styles.navBtn, opacity: surahNo >= 114 ? 0.5 : 1 }}
                                    onClick={goToNextSurah}
                                    disabled={surahNo >= 114}
                                >
                                    السورة التالية
                                    <ChevronLeft size={18} />
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Juz View */}
                {viewMode === 'juz' && (
                    <div style={styles.juzGrid}>
                        {juzData.map((juz) => (
                            <div
                                key={juz.id}
                                style={styles.juzCard(
                                    progress?.juz === juz.id,
                                    favoriteJuz?.includes(juz.id.toString()) || false
                                )}
                                onClick={() => {
                                    setSurahNo(juz.startSurah);
                                    setViewMode('surah');
                                    setShowSurahList(false);
                                }}
                            >
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 10px',
                                    fontSize: '16px',
                                    fontWeight: '700',
                                    color: 'white',
                                }}>
                                    {juz.id}
                                </div>
                                <p style={{ color: 'white', fontWeight: '600', fontSize: '14px', marginBottom: '6px' }}>
                                    {juz.name}
                                </p>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px' }}>
                                    {surahList.find(s => s.number === juz.startSurah)?.name}
                                </p>
                                <button
                                    onClick={(e) => { e.stopPropagation(); toggleFavorite(juz.id); }}
                                    style={{
                                        position: 'absolute',
                                        top: '8px',
                                        left: '8px',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '4px',
                                    }}
                                >
                                    <Star
                                        size={18}
                                        color={favoriteJuz?.includes(juz.id.toString()) ? '#fbbf24' : 'rgba(255,255,255,0.3)'}
                                        fill={favoriteJuz?.includes(juz.id.toString()) ? '#fbbf24' : 'none'}
                                    />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Scroll to Top */}
            {isScrollVisible && (
                <button style={styles.scrollTopBtn} onClick={scrollToTop}>
                    <ArrowUpCircle size={24} />
                </button>
            )}

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

export default QuranSection;
