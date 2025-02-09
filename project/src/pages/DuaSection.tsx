"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { duaData as initialDuaData } from "./dua/data"; // Assuming your data is in data.js
import { DuaCard } from "./dua/dua-card";
import type { DuaProgress } from "./dua/types";
import { useToast } from "@/hooks/use-toast";
import { SunIcon, MoonIcon } from "@radix-ui/react-icons"; // Icons for categories

// Enhanced duaData with categories and colors
const duaData = [
    {
        id: "morning",
        label: "أذكار الصباح",
        color: "bg-yellow-100 text-yellow-900 dark:bg-yellow-800 dark:text-yellow-100", // Yellow for morning
        icon: <SunIcon className="w-5 h-5 mr-2" />, // Increased icon size slightly
        duas: [
            {
                id: "morning-dua-1",
                arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
                translation: "آية الكرسي",
                repeat: 1,
                benefit: "من قالها حين يصبح أجير من الجن حتى يمسى",
            },
            {
                id: "morning-dua-2",
                arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ * اللَّهُ الصَّمَدُ * لَمْ يَلِدْ وَلَمْ يُولَدْ * وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
                translation: "سورة الإخلاص",
                repeat: 3,
                benefit: "من قالها حين يصبح وحين يمسى كفته من كل شيء",
            },
            {
                id: "morning-dua-3",
                arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ * مِن شَرِّ مَا خَلَقَ * وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ * وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ * وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
                translation: "سورة الفلق",
                repeat: 3,
                benefit: "من قالها حين يصبح وحين يمسى كفته من كل شيء",
            },
            {
                id: "morning-dua-4",
                arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ * مَلِكِ النَّاسِ * إِلَٰهِ النَّاسِ * مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ * الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ * مِنَ الْجِنَّةِ وَالنَّاسِ",
                translation: "سورة الناس",
                repeat: 3,
                benefit: "من قالها حين يصبح وحين يمسى كفته من كل شيء",
            },
             {
                "id": "morning-dua-5",
                "arabic": "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
                "translation": "أصبحنا وأصبح الملك لله",
                "repeat": 1,
                "benefit": "دعاء الصباح"
            },
            {
                "id": "morning-dua-6",
                "arabic": "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
                "translation": "اللهم بك أصبحنا",
                "repeat": 1,
                "benefit": "دعاء الصباح"
            },
            {
                "id": "morning-dua-7",
                "arabic": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
                "translation": "اللهم أنت ربي لا إله إلا أنت (سيد الاستغفار)",
                "repeat": 1,
                "benefit": "من قاله موقناً به حين يصبح فمات من يومه دخل الجنة"
            },
            {
                "id": "morning-dua-8",
                "arabic": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
                "translation": "اللهم إني أسألك العفو والعافية",
                "repeat": 1,
                "benefit": "دعاء الحفظ والوقاية"
            },
            {
                "id": "morning-dua-9",
                "arabic": "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَىٰ نَفْسِي سُوءاً أَوْ أَجُرَّهُ إِلَىٰ مُسْلِمٍ",
                "translation": "اللهم عالم الغيب والشهادة",
                "repeat": 1,
                "benefit": "دعاء الحماية من الشر"
            },
            {
                "id": "morning-dua-10",
                "arabic": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
                "translation": "باسم الله الذي لا يضر مع اسمه شيء",
                "repeat": 3,
                "benefit": "من قالها ثلاثاً إذا أصبح وثلاثاً إذا أمسى لم يضره شيء"
            },
            {
                "id": "morning-dua-11",
                "arabic": "رَضِيتُ بِاللَّهِ رَبّاً، وَبِالْإِسْلَامِ دِيناً، وَبِمُحَمَّدٍ نَبِيّاً",
                "translation": "رضيت بالله رباً",
                "repeat": 3,
                "benefit": "من قالها ثلاثاً حين يصبح وثلاثاً حين يمسى كان حقاً على الله أن يرضيه يوم القيامة"
            },
            {
                "id": "morning-dua-12",
                "arabic": "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ",
                "translation": "يا حي يا قيوم برحمتك أستغيث",
                "repeat": 1,
                "benefit": "دعاء عظيم لقضاء الحوائج وتيسير الأمور"
            },
            {
                "id": "morning-dua-13",
                "arabic": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
                "translation": "سبحان الله وبحمده (تسبيحة عظيمة)",
                "repeat": 3,
                "benefit": "أجر عظيم وثواب جزيل"
            },
            {
                "id": "morning-dua-14",
                "arabic": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
                "translation": "لا إله إلا الله وحده لا شريك له",
                "repeat": 10,
                "benefit": "أجر عظيم وحماية من الشيطان"
            },
            {
                "id": "morning-dua-15",
                "arabic": "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
                "translation": "أستغفر الله وأتوب إليه",
                "repeat": 100,
                "benefit": "مغفرة للذنوب وزيادة في الحسنات"
            }
        ]
    },
    {
        id: "evening",
        label: "أذكار المساء",
        color: "bg-blue-100 text-blue-900 dark:bg-blue-800 dark:text-blue-100", // Blue for evening
        icon: <MoonIcon className="w-5 h-5 mr-2" />, // Increased icon size slightly
        duas: [
            {
                id: "evening-dua-1",
                arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
                "translation": "آية الكرسي",
                "repeat": 1,
                "benefit": "من قالها حين يمسى أجير من الجن حتى يصبح"
            },
            {
                id: "evening-dua-2",
                arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ * اللَّهُ الصَّمَدُ * لَمْ يَلِدْ وَلَمْ يُولَدْ * وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
                "translation": "سورة الإخلاص",
                "repeat": 3,
                "benefit": "من قالها حين يصبح وحين يمسى كفته من كل شيء"
            },
            {
                id: "evening-dua-3",
                arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ * مِن شَرِّ مَا خَلَقَ * وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ * وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ * وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
                "translation": "سورة الفلق",
                "repeat": 3,
                "benefit": "من قالها حين يصبح وحين يمسى كفته من كل شيء"
            },
            {
                id: "evening-dua-4",
                arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ * مَلِكِ النَّاسِ * إِلَٰهِ النَّاسِ * مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ * الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ * مِنَ الْجِنَّةِ وَالنَّاسِ",
                "translation": "سورة الناس",
                "repeat": 3,
                "benefit": "من قالها حين يصبح وحين يمسى كفته من كل شيء"
            },
            {
                "id": "evening-dua-5",
                "arabic": "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
                "translation": "أمسينا وأمسى الملك لله",
                "repeat": 1,
                "benefit": "دعاء المساء"
            },
            {
                "id": "evening-dua-6",
                "arabic": "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
                "translation": "اللهم بك أمسينا",
                "repeat": 1,
                "benefit": "دعاء المساء"
            },
            {
                "id": "evening-dua-7",
                "arabic": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
                "translation": "اللهم أنت ربي لا إله إلا أنت (سيد الاستغفار)",
                "repeat": 1,
                "benefit": "من قاله موقناً به حين يمسى فمات من ليلته دخل الجنة"
            },
            {
                "id": "evening-dua-8",
                "arabic": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
                "translation": "اللهم إني أسألك العفو والعافية",
                "repeat": 1,
                "benefit": "دعاء الحفظ والوقاية"
            },
            {
                "id": "evening-dua-9",
                "arabic": "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَىٰ نَفْسِي سُوءاً أَوْ أَجُرَّهُ إِلَىٰ مُسْلِمٍ",
                "translation": "اللهم عالم الغيب والشهادة",
                "repeat": 1,
                "benefit": "دعاء الحماية من الشر"
            },
            {
                "id": "evening-dua-10",
                "arabic": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
                "translation": "باسم الله الذي لا يضر مع اسمه شيء",
                "repeat": 3,
                "benefit": "من قالها ثلاثاً إذا أصبح وثلاثاً إذا أمسى لم يضره شيء"
            },
            {
                "id": "evening-dua-11",
                "arabic": "رَضِيتُ بِاللَّهِ رَبّاً، وَبِالْإِسْلَامِ دِيناً، وَبِمُحَمَّدٍ نَبِيّاً",
                "translation": "رضيت بالله رباً",
                "repeat": 3,
                "benefit": "من قالها ثلاثاً حين يصبح وثلاثاً حين يمسى كان حقاً على الله أن يرضيه يوم القيامة"
            },
            {
                "id": "evening-dua-12",
                "arabic": "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ",
                "translation": "يا حي يا قيوم برحمتك أستغيث",
                "repeat": 1,
                "benefit": "دعاء عظيم لقضاء الحوائج وتيسير الأمور"
            },
            {
                "id": "evening-dua-13",
                "arabic": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
                "translation": "سبحان الله وبحمده (تسبيحة عظيمة)",
                "repeat": 3,
                "benefit": "أجر عظيم وثواب جزيل"
            },
            {
                "id": "evening-dua-14",
                "arabic": "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
                "translation": "لا إله إلا الله وحده لا شريك له",
                "repeat": 10,
                "benefit": "أجر عظيم وحماية من الشيطان"
            },
            {
                "id": "evening-dua-15",
                "arabic": "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
                "translation": "أستغفر الله وأتوب إليه",
                "repeat": 100,
                "benefit": "مغفرة للذنوب وزيادة في الحسنات"
            }
        ]
    },
    {
        id: "protection",
        label: "أذكار الحماية",
        color: "bg-green-100 text-green-900 dark:bg-green-800 dark:text-green-100", // Green for protection
        // icon: <ShieldIcon className="w-5 h-5 mr-2" />, // Icon can be added back if you resolve the import issue
        duas: [
            ...(initialDuaData.find(cat => cat.id === 'protection')?.duas || []), // Keep existing protection duas
            {
                id: "protection-dua-1",
                arabic: "اللهم إني أسالك من فضلك ورحمتك، فإنَّه لا يملكها إلا أنت.",
                translation: "اللهم إني أسالك من فضلك ورحمتك",
                repeat: 1,
                benefit: "دعاء طلب الفضل والرحمة",
            },
            {
                id: "protection-dua-2",
                arabic: "اللهم رب الناس، أذهب البأس، اشفِ أنت الشافي، لا شفاء إلا شفاؤك، شفاءً لا يغادر سقما.",
                translation: "اللهم رب الناس، أذهب البأس",
                repeat: 1,
                benefit: "دعاء الشفاء من المرض",
            },
            {
                id: "protection-dua-3",
                arabic: "اللهم اهدني فيمن هديت، وعافني فيمن عافيت، وتولني فيمن توليت، وبارك لي فيما أعطيت، وقني شر ما قضيت، فإنك تقضي ولا يقضى عليك، إنه لا يذل من واليت، ولا يعز من عاديت.",
                translation: "اللهم اهدني فيمن هديت",
                repeat: 1,
                benefit: "دعاء الهداية والعافية والتولية والبركة والحماية من الشر",
            },
            {
                id: "protection-dua-4",
                arabic: "اللهم إني أسالك توفيقًا في أمري، ورحمةً في حياتي، وحسن الخاتمة في عملي، برحمتك يا أرحم الراحمين.",
                translation: "اللهم إني أسالك توفيقًا في أمري",
                repeat: 1,
                benefit: "دعاء التوفيق والرحمة وحسن الخاتمة",
            },
            {
                id: "protection-dua-5",
                arabic: "اللهم بارك لي في رزقي، وزده لي، ووسّع لي فيه، واجعل البركة فيه.",
                translation: "اللهم بارك لي في رزقي",
                repeat: 1,
                benefit: "دعاء البركة في الرزق",
            },
            {
                id: "protection-dua-6",
                arabic: "اللهم إني عبدك ابن عبدك، ابن أمتك، ناصيتي بيدك، ماضٍ فيَّ حكمك، عدل فيَّ قضاؤك، أسالك بعزتك وجلالك أن ترفع عني هذا الهمّ، وأن تفرج عني هذا الكرب.",
                translation: "اللهم إني عبدك ابن عبدك",
                repeat: 1,
                benefit: "دعاء رفع الهم وتفريج الكرب",
            },
            {
                id: "protection-dua-7",
                arabic: "اللهم أنت ربي، لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليَّ، وأبوء بذنبي، فاغفر لي، فإنه لا يغفر الذنوب إلا أنت.",
                translation: "اللهم أنت ربي، لا إله إلا أنت (سيد الاستغفار)",
                repeat: 1,
                benefit: "سيد الاستغفار - دعاء عظيم للمغفرة",
            },
        ],
    },
];


export default function DuaSection() {
    const [activeCategory, setActiveCategory] = useState(duaData[0].id);
    const [progress, setProgress] = useState<DuaProgress[]>(() => {
        const saved = localStorage.getItem("duaProgress");
        return saved ? JSON.parse(saved) : [];
    });
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const { toast } = useToast(); // Keep toast import, but we'll modify usage

    useEffect(() => {
        localStorage.setItem("duaProgress", JSON.stringify(progress));
    }, [progress]);

    const getProgress = (duaId: string): number => {
        const duaProgress = progress.find(p => p.id === duaId);
        return duaProgress?.count || 0;
    };

    const incrementProgress = (duaId: string, maxRepeat: number = 1) => {
        setProgress(prev => {
            const existing = prev.find(p => p.id === duaId);
            const newCount = (existing?.count || 0) + 1;

            if (newCount === maxRepeat) {
                toast({
                    title: "أحسنت!",
                    description: "لقد أكملت هذا الذكر",
                });
            }

            if (existing) {
                return prev.map(p =>
                    p.id === duaId
                        ? { ...p, count: Math.min(p.count + 1, maxRepeat) }
                        : p
                );
            }
            return [...prev, { id: duaId, count: 1 }];
        });
    };

    const resetProgress = (duaId: string) => {
        setProgress(prev => prev.filter(p => p.id !== duaId));
        toast({
            title: "تم إعادة التعيين",
            description: "تم إعادة تعيين عداد هذا الذكر",
        });
    };

    const copyToClipboard = async (text: string, id: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedId(id);
            // Removed toast notification for copy
            // toast({
            //     title: "تم النسخ",
            //     description: "تم نسخ الذكر إلى الحافظة",
            // });
            setTimeout(() => setCopiedId(null), 2000);
        } catch (err) {
            console.error("Failed to copy text: ", err);
            toast({
                title: "خطأ",
                description: "فشل نسخ النص",
                variant: "destructive",
            });
        }
    };

    const currentCategory = duaData.find(cat => cat.id === activeCategory);
    const categoryColorClasses = currentCategory ? currentCategory.color : "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100";


    return (
        <div className="space-y-6 bg-gray-900 text-white"> {/* Dark background for the whole section */}
            <h1 className="text-2xl font-bold text-center mb-8 text-white">الأدعية المأثورة</h1> {/* Smaller header */}

            <Card className={`p-6 bg-gray-800/50 backdrop-blur-sm border-gray-700 ${categoryColorClasses}`}> {/* Darker card, darker border, adjusted backdrop */}
                <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
                    <TabsList className="grid grid-cols-3"> {/* Adjusted for 3 categories */}
                        {duaData.map((category) => (
                            <TabsTrigger
                                key={category.id}
                                value={category.id}
                                className={`flex items-center justify-center data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground ${category.color} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`} // Flex for icon spacing
                            >
                                <div className="flex items-center justify-center space-x-2"> {/* Space between icon and text */}
                                    {category.icon && category.icon}
                                    {category.label}
                                </div>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {duaData.map((category) => (
                        <TabsContent
                            key={category.id}
                            value={category.id}
                            className="mt-4 focus-visible:outline-none focus-visible:ring-0"
                        >
                            <ScrollArea className="h-[600px] pr-4">
                                <div className="space-y-6">
                                    {category.duas.map((dua) => (
                                        <DuaCard
                                            key={dua.id}
                                            dua={dua}
                                            color={category.color} // Pass category color to DuaCard if needed for styling within the card
                                            currentProgress={getProgress(dua.id)}
                                            onIncrement={() => incrementProgress(dua.id, dua.repeat)}
                                            onReset={() => resetProgress(dua.id)}
                                            onCopy={() => copyToClipboard(dua.arabic, dua.id)}
                                            isCopied={copiedId === dua.id}
                                        />
                                    ))}
                                </div>
                            </ScrollArea>
                        </TabsContent>
                    ))}
                </Tabs>
            </Card>
        </div>
    );
}
