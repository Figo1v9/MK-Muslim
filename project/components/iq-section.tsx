"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
}

const questions: Question[] = [
  {
    id: 1,
    text: "أكمل النمط: 2, 4, 8, 16, ...",
    options: ["24", "32", "30", "28"],
    correctAnswer: 1,
  },
  {
    id: 2,
    text: "إذا كان اليوم الثلاثاء، فما هو اليوم بعد 100 يوم؟",
    options: ["الثلاثاء", "الأربعاء", "الخميس", "الجمعة"],
    correctAnswer: 0,
  },
  // Add more questions
];

export function IqSection() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (answerIndex: number) => {
    if (questions[currentQuestion].correctAnswer === answerIndex) {
      setScore(score + 1);
    }

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResult(true);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowResult(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">اختبار الذكاء</h1>

      <Card className="p-6">
        {!showResult ? (
          <div className="space-y-4">
            <p className="text-lg mb-4">
              السؤال {currentQuestion + 1} من {questions.length}
            </p>
            <p className="text-xl mb-6">{questions[currentQuestion].text}</p>
            <div className="grid grid-cols-1 gap-4">
              {questions[currentQuestion].options.map((option, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full text-right"
                  onClick={() => handleAnswer(index)}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold mb-4">النتيجة النهائية</h2>
            <p className="text-xl">
              لقد حصلت على {score} من {questions.length}
            </p>
            <p className="text-lg">
              نسبة ذكائك: {((score / questions.length) * 100).toFixed(0)}%
            </p>
            <Button onClick={restartQuiz}>إعادة الاختبار</Button>
          </div>
        )}
      </Card>
    </div>
  );
}