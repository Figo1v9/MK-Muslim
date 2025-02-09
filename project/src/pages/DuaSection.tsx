"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sun, Moon, Shield, Copy, RotateCcw } from "lucide-react";
import type { DuaProgress } from "./types";

const duaData = [
    {
        id: "morning",
        label: "أذكار الصباح",
        color: "bg-[#10a877]",
        icon: <Sun className="w-4 h-4" />,
        duas: [
            {
                id: "morning-dua-1",
                arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...",
                translation: "آية الكرسي",
                repeat: 1,
                benefit: "من قالها حين يصبح أجير من الجن حتى يمسى",
            }
        ]
    },
    {
        id: "evening",
        label: "أذكار المساء",
        color: "bg-[#08164a]",
        icon: <Moon className="w-4 h-4" />,
        duas: [
            {
                id: "evening-dua-1",
                arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...",
                translation: "آية الكرسي",
                repeat: 1,
                benefit: "من قالها حين يمسى أجير من الجن حتى يصبح"
            }
        ]
    },
    {
        id: "protection",
        label: "أذكار الحماية",
        color: "bg-[#0a4a36]",
        icon: <Shield className="w-4 h-4" />,
        duas: [
            {
                id: "protection-dua-1",
                arabic: "اللهم إني أسالك من فضلك ورحمتك، فإنَّه لا يملكها إلا أنت.",
                translation: "اللهم إني أسالك من فضلك ورحمتك",
                repeat: 1,
                benefit: "دعاء طلب الفضل والرحمة",
            }
        ]
    },
];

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

    useEffect(() => {
        localStorage.setItem("duaProgress", JSON.stringify(progress));
    }, [progress]);

    const getProgress = (duaId: string) => {
        const duaProgress = progress.find(p => p.id === duaId);
        return duaProgress?.count || 0;
    };

    const incrementProgress = (duaId: string, maxRepeat: number = 1) => {
        setProgress(prev => {
            const existing = prev.find(p => p.id === duaId);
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
    };

    const copyToClipboard = async (text: string, id: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        } catch (err) {
            console.error("Failed to copy text: ", err);
        }
    };

    return (
        <div className="flex flex-col h-screen bg-[#172525]">
            {/* Fixed Header */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-[#172525] shadow-lg">
                <h1 className="text-2xl font-bold text-center py-4 text-white">الأدعية المأثورة</h1>
                
                {/* Fixed Tabs */}
                <div className="px-4 pb-4">
                    <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
                        <TabsList className="flex w-full p-1 bg-[#052e2e] rounded-lg gap-1">
                            {duaData.map((category) => (
                                <TabsTrigger
                                    key={category.id}
                                    value={category.id}
                                    className={`flex-1 flex items-center justify-center gap-2 px-2 py-2 text-sm font-medium rounded-md transition-all ${
                                        activeCategory === category.id 
                                        ? category.color + ' text-white'
                                        : 'text-white hover:bg-white/10'
                                    }`}
                                >
                                    {category.icon}
                                    <span className="whitespace-nowrap">{category.label}</span>
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {/* Content Area - Pushed down by fixed header height */}
            <div className="flex-1 pt-28 pb-4 px-4">
                <Tabs value={activeCategory} className="w-full h-full">
                    {duaData.map((category) => (
                        <TabsContent
                            key={category.id}
                            value={category.id}
                            className="h-full focus-visible:outline-none"
                        >
                            <ScrollArea className="h-full">
                                <div className="space-y-4 pb-4">
                                    {category.duas.map((dua) => {
                                        const currentProgress = getProgress(dua.id);
                                        return (
                                            <div
                                                key={dua.id}
                                                className="bg-[#052e2e] rounded-lg p-4 space-y-4"
                                            >
                                                {/* Arabic Text */}
                                                <div className="text-right space-y-2">
                                                    <p className="text-xl text-white leading-relaxed"
                                                       style={{ fontFamily: 'traditional-arabic, serif' }}>
                                                        {dua.arabic}
                                                    </p>
                                                </div>

                                                {/* Translation */}
                                                <div className="text-right">
                                                    <p className="text-gray-300">
                                                        {dua.translation}
                                                    </p>
                                                </div>

                                                {/* Benefit */}
                                                <div className="text-right">
                                                    <p className="text-gray-400 text-sm">
                                                        {dua.benefit}
                                                    </p>
                                                </div>

                                                {/* Progress and Actions */}
                                                <div className="flex items-center justify-between pt-2">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => copyToClipboard(dua.arabic, dua.id)}
                                                            className="p-2 rounded-full hover:bg-white/10 transition-colors"
                                                        >
                                                            <Copy className="w-5 h-5 text-white" />
                                                        </button>
                                                        <button
                                                            onClick={() => resetProgress(dua.id)}
                                                            className="p-2 rounded-full hover:bg-white/10 transition-colors"
                                                        >
                                                            <RotateCcw className="w-5 h-5 text-white" />
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        <span className="text-white">
                                                            {currentProgress} / {dua.repeat}
                                                        </span>
                                                        <button
                                                            onClick={() => incrementProgress(dua.id, dua.repeat)}
                                                            className={`px-4 py-2 rounded-lg transition-colors ${category.color} text-white`}
                                                            disabled={currentProgress >= dua.repeat}
                                                        >
                                                            قراءة
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </ScrollArea>
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </div>
    );
}
