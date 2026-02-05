'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Quiz } from '@/types';

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [score, setScore] = useState(0);

    useEffect(() => {
        fetch(`/api/quizzes/${id}`)
            .then(res => res.json())
            .then(data => setQuiz(data));
    }, [id]);

    if (!quiz) return <div className="p-12 text-center text-gray-800">Loading Assessment...</div>;

    const currentQuestion = quiz.questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;

    const handleOptionSelect = (id: string) => {
        if (isSubmitted) return;
        setSelectedOption(id);
    };

    const handleSubmit = () => {
        setIsSubmitted(true);
        const correct = currentQuestion.options.find(o => o.id === selectedOption)?.isCorrect;
        if (correct) setScore(s => s + 1);
    };

    const handleNext = () => {
        setSelectedOption(null);
        setIsSubmitted(false);
        if (currentQuestionIndex < quiz.questions.length - 1) {
            setCurrentQuestionIndex(i => i + 1);
        } else {
            alert(`Quiz Complete! Score: ${score + (currentQuestion.options.find(o => o.id === selectedOption)?.isCorrect ? 1 : 0)}/${quiz.questions.length}`);
        }
    };

    return (
        <div className="max-w-3xl mx-auto py-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{quiz.title}</h1>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider">
                            {quiz.difficulty}
                        </span>
                        <span className="text-sm text-gray-600">
                            Question {currentQuestionIndex + 1} of {quiz.questions.length}
                        </span>
                    </div>
                </div>
                <div className="text-xl font-mono font-bold text-sky-600">
                    {score} / {quiz.questions.length}
                </div>
            </header>

            <div className="space-y-8">
                {/* Question Card - WHITE BACKGROUND */}
                <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg">
                    <h2 className="text-xl font-semibold mb-8 leading-relaxed text-gray-900">
                        {currentQuestion.text}
                    </h2>

                    <div className="space-y-3">
                        {currentQuestion.options.map((option) => {
                            const checkState = isSubmitted
                                ? option.isCorrect
                                    ? 'correct'
                                    : option.id === selectedOption ? 'wrong' : 'neutral'
                                : selectedOption === option.id ? 'selected' : 'neutral';

                            return (
                                <button
                                    key={option.id}
                                    onClick={() => handleOptionSelect(option.id)}
                                    disabled={isSubmitted}
                                    className={cn(
                                        "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group",
                                        checkState === 'neutral' && "border-gray-200 hover:border-sky-300 hover:bg-gray-50",
                                        checkState === 'selected' && "border-sky-500 bg-sky-50",
                                        checkState === 'correct' && "border-green-500 bg-green-50",
                                        checkState === 'wrong' && "border-red-500 bg-red-50 opacity-50"
                                    )}
                                >
                                    <span className={cn(
                                        "font-medium text-gray-800",
                                        checkState === 'selected' && "text-sky-700",
                                        checkState === 'correct' && "text-green-700",
                                    )}>{option.text}</span>

                                    {checkState === 'correct' && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                                    {checkState === 'wrong' && <XCircle className="w-5 h-5 text-red-600" />}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Feedback / Deep Link Box */}
                {isSubmitted && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <BookOpen className="w-24 h-24 text-sky-600" />
                            </div>

                            <h3 className="font-bold text-sky-900 flex items-center gap-2 mb-2">
                                <AlertTriangle className="w-5 h-5" />
                                Professor Cortex Explanation
                            </h3>

                            <p className="text-sky-800 mb-6 leading-relaxed">
                                {currentQuestion.explanation}
                            </p>

                            {/* DEEP LINK */}
                            {currentQuestion.sourceBlockIds && currentQuestion.sourceBlockIds.length > 0 && (
                                <Link
                                    href={`/courses/${quiz.courseId}#${currentQuestion.sourceBlockIds[0]}`}
                                    target="_blank"
                                    className="inline-flex items-center bg-white text-sky-700 px-4 py-2 rounded-lg text-sm font-medium border border-sky-300 hover:shadow-md transition-all"
                                >
                                    View Source Material <ArrowRight className="w-4 h-4 ml-1" />
                                </Link>
                            )}
                        </div>

                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={handleNext}
                                className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
                            >
                                {isLastQuestion ? 'Finish Exam' : 'Next Question'} <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}

                {!isSubmitted && (
                    <div className="flex justify-end mt-8">
                        <button
                            onClick={handleSubmit}
                            disabled={!selectedOption}
                            className="bg-sky-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Submit Answer
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
