"use client";

import { useState, useEffect, useCallback } from "react";
import { Sun, Moon, Shield, Copy, RotateCcw, Check, Heart, BookOpen, Sparkles } from "lucide-react";

interface DuaProgress { id: string; count: number; }

interface Dua { id: string; arabic: string; translation?: string; repeat: number; benefit?: string; }

interface Category { id: string; label: string; color: string; icon: JSX.Element; emoji: string; duas: Dua[]; }

const duaData: Category[] = [
    {
        id: "morning", label: "أذكار الصباح", color: "#f59e0b", emoji: "🌅",
        icon: <Sun size={18} />,
        duas: [
            { id: "m1", arabic: "أَعُوذُ بِاللهِ مِنَ الشَّيْطَانِ الرَّجِيمِ. اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ", translation: "آية الكرسي", repeat: 1, benefit: "من قرأها حين يصبح أُجير من الجن حتى يمسي" },
            { id: "m2", arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", translation: "سورة الإخلاص", repeat: 3, benefit: "تعدل ثلث القرآن" },
            { id: "m3", arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", translation: "سورة الفلق", repeat: 3 },
            { id: "m4", arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ", translation: "سورة الناس", repeat: 3 },
            { id: "m5", arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ", repeat: 1 },
            { id: "m6", arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ", translation: "سيد الاستغفار", repeat: 1, benefit: "من قالها موقناً بها حين يمسي فمات من ليلته دخل الجنة" },
            { id: "m7", arabic: "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ", repeat: 4, benefit: "من قالها أعتقه الله من النار" },
            { id: "m8", arabic: "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ", repeat: 1, benefit: "من قالها فقد أدى شكر يومه" },
            { id: "m9", arabic: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا", repeat: 3, benefit: "كان حقاً على الله أن يرضيه يوم القيامة" },
            { id: "m10", arabic: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", repeat: 7, benefit: "من قالها كفاه الله ما أهمه من أمر الدنيا والآخرة" },
            { id: "m11", arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", repeat: 3, benefit: "لم يضره شيء" },
            { id: "m12", arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي", repeat: 1 },
            { id: "m13", arabic: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ", repeat: 3 },
            { id: "m14", arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", repeat: 10, benefit: "من صلى عليَّ صلاة واحدة صلى الله عليه بها عشراً" },
            { id: "m15", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", repeat: 100, benefit: "حُطَّت خطاياه وإن كانت مثل زبد البحر" },
            { id: "m16", arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", repeat: 100, benefit: "كانت له عدل عشر رقاب، وكتبت له مائة حسنة" },
        ]
    },
    {
        id: "evening", label: "أذكار المساء", color: "#8b5cf6", emoji: "🌙",
        icon: <Moon size={18} />,
        duas: [
            { id: "e1", arabic: "أَعُوذُ بِاللهِ مِنَ الشَّيْطَانِ الرَّجِيمِ. اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ", translation: "آية الكرسي", repeat: 1, benefit: "من قرأها حين يمسي أُجير من الجن حتى يصبح" },
            { id: "e2", arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", translation: "سورة الإخلاص", repeat: 3 },
            { id: "e3", arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", translation: "سورة الفلق", repeat: 3 },
            { id: "e4", arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ", translation: "سورة الناس", repeat: 3 },
            { id: "e5", arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا", repeat: 1 },
            { id: "e6", arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ", translation: "سيد الاستغفار", repeat: 1, benefit: "من قالها موقناً بها حين يمسي فمات من ليلته دخل الجنة" },
            { id: "e7", arabic: "اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ", repeat: 4, benefit: "من قالها أعتقه الله من النار" },
            { id: "e8", arabic: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", repeat: 7 },
            { id: "e9", arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", repeat: 3, benefit: "لم يضره شيء" },
            { id: "e10", arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", repeat: 3, benefit: "لم يضره شيء تلك الليلة" },
            { id: "e11", arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", repeat: 10 },
            { id: "e12", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", repeat: 100, benefit: "حُطَّت خطاياه وإن كانت مثل زبد البحر" },
        ]
    },
    {
        id: "protection", label: "أدعية الحماية", color: "#10b981", emoji: "🛡️",
        icon: <Shield size={18} />,
        duas: [
            { id: "p1", arabic: "اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي", translation: "دعاء الهم والحزن", repeat: 1, benefit: "أذهب الله همه وأبدله مكانه فرحاً" },
            { id: "p2", arabic: "اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا", translation: "دعاء الشفاء", repeat: 7 },
            { id: "p3", arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ", translation: "دعاء الحفظ من العين", repeat: 3 },
            { id: "p4", arabic: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ", translation: "دعاء القنوت", repeat: 1 },
            { id: "p5", arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَأَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ، وَأَعُوذُ بِكَ مِنَ الْجُبْنِ وَالْبُخْلِ، وَأَعُوذُ بِكَ مِنْ غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ", translation: "دعاء التعوذ", repeat: 3 },
            { id: "p6", arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى", translation: "دعاء الهداية", repeat: 1 },
        ]
    },
    {
        id: "general", label: "أدعية عامة", color: "#ec4899", emoji: "💝",
        icon: <Heart size={18} />,
        duas: [
            { id: "g1", arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", translation: "دعاء جامع من القرآن", repeat: 3 },
            { id: "g2", arabic: "رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ۝ يَفْقَهُوا قَوْلِي", translation: "دعاء موسى عليه السلام", repeat: 1 },
            { id: "g3", arabic: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ", translation: "دعاء الثبات", repeat: 1 },
            { id: "g4", arabic: "اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي", repeat: 1 },
            { id: "g5", arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا", translation: "دعاء طلب العلم والرزق", repeat: 1 },
            { id: "g6", arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا", translation: "دعاء للذرية", repeat: 1 },
            { id: "g7", arabic: "اللَّهُمَّ اغْفِرْ لِي وَارْحَمْنِي وَاهْدِنِي وَعَافِنِي وَارْزُقْنِي", translation: "جوامع الدعاء", repeat: 3 },
            { id: "g8", arabic: "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ", translation: "دعاء شكر النعمة", repeat: 1 },
        ]
    },
    {
        id: "quran", label: "أدعية قرآنية", color: "#06b6d4", emoji: "📖",
        icon: <BookOpen size={18} />,
        duas: [
            { id: "q1", arabic: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ", translation: "دعاء آدم وحواء", repeat: 3 },
            { id: "q2", arabic: "رَبِّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي", translation: "دعاء موسى عليه السلام", repeat: 3 },
            { id: "q3", arabic: "لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ", translation: "دعاء يونس عليه السلام", repeat: 7, benefit: "ما دعا بها مسلم إلا استجاب الله له" },
            { id: "q4", arabic: "رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ", translation: "دعاء زكريا عليه السلام", repeat: 1 },
            { id: "q5", arabic: "رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ", repeat: 1 },
            { id: "q6", arabic: "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ", repeat: 1 },
            { id: "q7", arabic: "رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا", repeat: 1 },
            { id: "q8", arabic: "رَبِّ زِدْنِي عِلْمًا", translation: "دعاء طلب العلم", repeat: 3 },
        ]
    },
];

const styles = {
    container: {
        minHeight: '100dvh',
        background: 'linear-gradient(180deg, #0a1f1a 0%, #051510 50%, #030d0a 100%)',
    },
    content: {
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
        fontSize: 'clamp(26px, 6vw, 32px)',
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
    tabsContainer: {
        display: 'flex',
        gap: '8px',
        overflowX: 'auto' as const,
        padding: '4px',
        marginBottom: '20px',
        scrollbarWidth: 'none' as const,
    },
    tab: (active: boolean, color: string) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '12px 16px',
        borderRadius: '14px',
        border: 'none',
        cursor: 'pointer',
        background: active ? color : 'rgba(255,255,255,0.05)',
        color: 'white',
        fontSize: '14px',
        fontWeight: '600',
        whiteSpace: 'nowrap' as const,
        transition: 'all 0.3s ease',
        flexShrink: 0,
    }),
    statsBar: (color: string) => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: `${color}15`,
        border: `1px solid ${color}30`,
        borderRadius: '14px',
        padding: '12px 16px',
        marginBottom: '16px',
    }),
    duaCard: (color: string, isComplete: boolean) => ({
        background: isComplete
            ? `linear-gradient(135deg, ${color}25, ${color}15)`
            : 'rgba(255,255,255,0.03)',
        border: isComplete
            ? `2px solid ${color}50`
            : '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px',
        padding: '20px',
        marginBottom: '14px',
        position: 'relative' as const,
        overflow: 'hidden',
    }),
    duaText: {
        fontSize: 'clamp(18px, 4.5vw, 22px)',
        fontWeight: '500',
        color: 'white',
        lineHeight: '2',
        textAlign: 'right' as const,
        marginBottom: '12px',
    },
    duaTranslation: {
        fontSize: '13px',
        color: 'rgba(255,255,255,0.6)',
        marginBottom: '8px',
    },
    duaBenefit: {
        fontSize: '12px',
        color: 'rgba(255,255,255,0.5)',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
    },
    actionRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '14px',
        borderTop: '1px solid rgba(255,255,255,0.08)',
    },
    iconBtn: (active: boolean = false) => ({
        width: '40px',
        height: '40px',
        borderRadius: '12px',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.08)',
        transition: 'all 0.2s ease',
    }),
    progressSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    progressBar: (color: string) => ({
        width: '60px',
        height: '6px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '10px',
        overflow: 'hidden',
    }),
    progressFill: (color: string, percent: number) => ({
        height: '100%',
        width: `${percent}%`,
        background: color,
        borderRadius: '10px',
        transition: 'width 0.3s ease',
    }),
    readBtn: (color: string, isComplete: boolean) => ({
        padding: '10px 20px',
        borderRadius: '12px',
        border: 'none',
        cursor: 'pointer',
        background: isComplete ? `${color}30` : color,
        color: 'white',
        fontSize: '14px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.2s ease',
    }),
    completeBadge: (color: string) => ({
        position: 'absolute' as const,
        top: '14px',
        left: '14px',
        background: color,
        color: 'white',
        fontSize: '11px',
        fontWeight: '600',
        padding: '4px 10px',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
    }),
};

export default function DuaSection() {
    const [activeCategory, setActiveCategory] = useState(duaData[0].id);
    const [progress, setProgress] = useState<DuaProgress[]>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem("duaProgress");
            return saved ? JSON.parse(saved) : [];
        }
        return [];
    });
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => { localStorage.setItem("duaProgress", JSON.stringify(progress)); }, [progress]);

    const getProgress = useCallback((duaId: string) => progress.find(p => p.id === duaId)?.count || 0, [progress]);

    const incrementProgress = useCallback((duaId: string, maxRepeat: number) => {
        setProgress(prev => {
            const existing = prev.find(p => p.id === duaId);
            if (existing) return prev.map(p => p.id === duaId ? { ...p, count: Math.min(p.count + 1, maxRepeat) } : p);
            return [...prev, { id: duaId, count: 1 }];
        });
    }, []);

    const resetProgress = useCallback((duaId: string) => setProgress(prev => prev.filter(p => p.id !== duaId)), []);

    const copyToClipboard = useCallback(async (text: string, id: string) => {
        try { await navigator.clipboard.writeText(text); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); } catch (err) { console.error("Failed to copy:", err); }
    }, []);

    const activeData = duaData.find(c => c.id === activeCategory) || duaData[0];
    const completedCount = activeData.duas.filter(d => getProgress(d.id) >= d.repeat).length;

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                {/* Header */}
                <div style={styles.header}>
                    <h1 style={styles.title}>🤲 الأدعية والأذكار</h1>
                    <p style={styles.subtitle}>حصّن نفسك بذكر الله</p>
                </div>

                {/* Category Tabs */}
                <div style={styles.tabsContainer}>
                    {duaData.map((category) => (
                        <button
                            key={category.id}
                            onClick={() => setActiveCategory(category.id)}
                            style={styles.tab(activeCategory === category.id, category.color)}
                        >
                            <span>{category.emoji}</span>
                            <span>{category.label}</span>
                        </button>
                    ))}
                </div>

                {/* Stats Bar */}
                <div style={styles.statsBar(activeData.color)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles size={18} color={activeData.color} />
                        <span style={{ color: 'white', fontWeight: '600' }}>{activeData.label}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ color: activeData.color, fontWeight: '700', fontSize: '18px' }}>{completedCount}</span>
                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>/ {activeData.duas.length}</span>
                    </div>
                </div>

                {/* Duas List */}
                {activeData.duas.map((dua) => {
                    const currentProgress = getProgress(dua.id);
                    const isComplete = currentProgress >= dua.repeat;
                    const progressPercent = (currentProgress / dua.repeat) * 100;

                    return (
                        <div key={dua.id} style={styles.duaCard(activeData.color, isComplete)}>
                            {isComplete && (
                                <div style={styles.completeBadge(activeData.color)}>
                                    <Check size={12} />
                                    تم
                                </div>
                            )}

                            <p style={styles.duaText}>{dua.arabic}</p>

                            {dua.translation && (
                                <p style={styles.duaTranslation}>{dua.translation}</p>
                            )}

                            {dua.benefit && (
                                <p style={styles.duaBenefit}>
                                    <Sparkles size={14} color={activeData.color} />
                                    {dua.benefit}
                                </p>
                            )}

                            <div style={styles.actionRow}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        style={styles.iconBtn(copiedId === dua.id)}
                                        onClick={() => copyToClipboard(dua.arabic, dua.id)}
                                    >
                                        {copiedId === dua.id
                                            ? <Check size={18} color="#10b981" />
                                            : <Copy size={18} color="rgba(255,255,255,0.6)" />
                                        }
                                    </button>
                                    <button
                                        style={styles.iconBtn()}
                                        onClick={() => resetProgress(dua.id)}
                                    >
                                        <RotateCcw size={18} color="rgba(255,255,255,0.6)" />
                                    </button>
                                </div>

                                <div style={styles.progressSection}>
                                    <div style={styles.progressBar(activeData.color)}>
                                        <div style={styles.progressFill(activeData.color, progressPercent)} />
                                    </div>
                                    <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', minWidth: '45px', textAlign: 'center' }}>
                                        {currentProgress}/{dua.repeat}
                                    </span>
                                    <button
                                        style={styles.readBtn(activeData.color, isComplete)}
                                        onClick={() => incrementProgress(dua.id, dua.repeat)}
                                        disabled={isComplete}
                                    >
                                        {isComplete ? <Check size={16} /> : 'قراءة'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
