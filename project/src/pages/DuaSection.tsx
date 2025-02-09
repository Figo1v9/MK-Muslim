"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DuaCard } from "./dua/dua-card";
import type { DuaProgress } from "./dua/types";
import { useToast } from "@/hooks/use-toast";
import { Sun, Moon, Shield } from "lucide-react";

const duaData = [
    {
        id: "morning",
        label: "أذكار الصباح",
        color: "bg-[#10a877] text-white",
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
        color: "bg-[#08164a] text-white",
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
        color: "bg-[#0a4a36] text-white",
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
    const { toast } = useToast();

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
            const newCount = (existing?.count || 0) + 1;

            if (newCount === maxRepeat) {
                toast({
                    title: "أحسنت!",
                    description: "لقد أكملت هذا الذكر",
                    className: "bg-[#10a877] text-white",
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
            className: "bg-[#172525] text-white",
        });
    };

    const copyToClipboard = async (text: string, id: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        } catch (err) {
            console.error("Failed to copy text: ", err);
            toast({
                title: "خطأ",
                description: "فشل نسخ النص",
                variant: "destructive",
                className: "bg-red-700 text-white",
            });
        }
    };

    return (
        <div className="bg-[#172525] min-h-screen p-4">
            <h1 className="text-2xl font-bold text-center mb-6 text-white">الأدعية المأثورة</h1>

            <Card className="p-4 bg-[#052e2e] border-none rounded-xl shadow-lg">
                <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
                    <TabsList className="flex w-full p-1 bg-[#172525] rounded-lg gap-1">
                        {duaData.map((category) => (
                            <TabsTrigger
                                key={category.id}
                                value={category.id}
                                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                                    activeCategory === category.id 
                                    ? category.color
                                    : 'text-white hover:bg-white/10'
                                }`}
                            >
                                {category.icon}
                                <span className="whitespace-nowrap">{category.label}</span>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {duaData.map((category) => (
                        <TabsContent
                            key={category.id}
                            value={category.id}
                            className="mt-4 focus-visible:outline-none"
                        >
                            <ScrollArea className="h-[70vh] pr-4">
                                <div className="space-y-4">
                                    {category.duas.map((dua) => (
                                        <DuaCard
                                            key={dua.id}
                                            dua={dua}
                                            color={category.color}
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
