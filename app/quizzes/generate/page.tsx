'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, Suspense } from 'react';
import { Loader2, BrainCircuit, BookOpen, GraduationCap, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

type DifficultyLevel = 'Introductory' | 'Knowledge Check' | 'Test';

const difficulties: { level: DifficultyLevel; label: string; description: string; questions: string; color: string; bgColor: string; borderColor: string; icon: typeof BookOpen }[] = [
    {
        level: 'Introductory',
        label: 'Introductory',
        description: 'Easy to normal questions for beginners',
        questions: '8 questions',
        color: 'text-green-700',
        bgColor: 'bg-green-50 hover:bg-green-100',
        borderColor: 'border-green-500',
        icon: BookOpen,
    },
    {
        level: 'Knowledge Check',
        label: 'Knowledge Check',
        description: 'Hard questions to test your understanding',
        questions: '5 questions',
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-50 hover:bg-yellow-100',
        borderColor: 'border-yellow-500',
        icon: GraduationCap,
    },
    {
        level: 'Test',
        label: 'Test',
        description: 'Extreme difficulty exam simulation',
        questions: '15+ questions',
        color: 'text-red-700',
        bgColor: 'bg-red-50 hover:bg-red-100',
        borderColor: 'border-red-500',
        icon: Trophy,
    },
];

function GenerateQuizContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const courseId = searchParams.get('courseId');
    const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState(false);

    const handleGenerate = async () => {
        if (!courseId || !selectedDifficulty) return;

        setIsGenerating(true);
        setError(false);

        try {
            const res = await fetch('/api/quiz/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ courseId, difficulty: selectedDifficulty }),
            });

            if (!res.ok) throw new Error('Failed');

            const quiz = await res.json();
            router.push(`/quizzes/${quiz.id}`);
        } catch (err) {
            setError(true);
            setIsGenerating(false);
        }
    };

    if (isGenerating) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <div className="relative mb-8">
                    <div className="absolute inset-0 bg-sky-500/20 blur-xl rounded-full" />
                    <BrainCircuit className="w-20 h-20 text-sky-600 relative z-10 animate-pulse" />
                </div>

                <h2 className="text-3xl font-bold mb-4 text-gray-900">
                    The Examiner is thinking...
                </h2>
                <p className="text-gray-600 max-w-md mx-auto flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating {selectedDifficulty} quiz...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <div className="p-4 bg-red-100 rounded-full mb-4">
                    <BrainCircuit className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-red-600">Generation Failed</h2>
                <p className="text-gray-500 mt-2">Could not generate a quiz for this course.</p>
                <button
                    onClick={() => setError(false)}
                    className="mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto py-8">
            <div className="text-center mb-8">
                <div className="inline-flex p-3 bg-sky-100 rounded-xl mb-4">
                    <BrainCircuit className="w-8 h-8 text-sky-600" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Generate Quiz</h1>
                <p className="text-gray-600">Select a difficulty level for your quiz</p>
            </div>

            <div className="space-y-4 mb-8">
                {difficulties.map((diff) => {
                    const isSelected = selectedDifficulty === diff.level;
                    const Icon = diff.icon;

                    return (
                        <button
                            key={diff.level}
                            onClick={() => setSelectedDifficulty(diff.level)}
                            className={cn(
                                "w-full text-left p-6 rounded-2xl border-2 transition-all duration-200",
                                diff.bgColor,
                                isSelected ? diff.borderColor : "border-transparent"
                            )}
                        >
                            <div className="flex items-start gap-4">
                                <div className={cn("p-3 rounded-xl", isSelected ? "bg-white" : "bg-white/50")}>
                                    <Icon className={cn("w-6 h-6", diff.color)} />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className={cn("text-lg font-bold", diff.color)}>{diff.label}</h3>
                                        <span className={cn("text-sm font-medium", diff.color)}>{diff.questions}</span>
                                    </div>
                                    <p className="text-gray-600 text-sm">{diff.description}</p>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            <button
                onClick={handleGenerate}
                disabled={!selectedDifficulty}
                className="w-full py-4 bg-sky-600 hover:bg-sky-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-colors"
            >
                Generate Quiz
            </button>
        </div>
    );
}

export default function GenerateQuizPage() {
    return (
        <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-sky-600" /></div>}>
            <GenerateQuizContent />
        </Suspense>
    );
}
