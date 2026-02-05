'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, BookOpen, Trophy, ArrowLeft, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Quiz } from '@/types';

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [quizComplete, setQuizComplete] = useState(false);
    const [missedQuestions, setMissedQuestions] = useState<Array<{ questionText: string; sourceBlockIds: string[] }>>([]);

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
        if (correct) {
            setScore(s => s + 1);
        } else {
            // Track missed question for review links
            setMissedQuestions(prev => [...prev, {
                questionText: currentQuestion.text,
                sourceBlockIds: currentQuestion.sourceBlockIds || []
            }]);
        }
    };

    const handleNext = () => {
        if (currentQuestionIndex < quiz.questions.length - 1) {
            setSelectedOption(null);
            setIsSubmitted(false);
            setCurrentQuestionIndex(i => i + 1);
        } else {
            // Calculate final score including current question
            const finalScore = score + (currentQuestion.options.find(o => o.id === selectedOption)?.isCorrect ? 1 : 0);
            setScore(finalScore);
            setQuizComplete(true);
        }
    };

    const resetQuiz = () => {
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setIsSubmitted(false);
        setScore(0);
        setQuizComplete(false);
        setMissedQuestions([]);
    };

    // Quiz Complete Screen
    if (quizComplete) {
        const percentage = Math.round((score / quiz.questions.length) * 100);
        const isExcellent = percentage >= 80;

        return (
            <div className="max-w-2xl mx-auto py-12">
                <div className="bg-white rounded-3xl p-12 border border-gray-200 shadow-xl text-center">
                    <div className={cn(
                        "w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6",
                        isExcellent ? "bg-green-100" : "bg-gray-100"
                    )}>
                        <Trophy className={cn(
                            "w-12 h-12",
                            isExcellent ? "text-green-600" : "text-gray-600"
                        )} />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h1>
                    <p className="text-gray-600 mb-8">{quiz.title}</p>

                    <div className="text-6xl font-mono font-bold mb-2">
                        <span className={cn(
                            isExcellent ? "text-green-600" : "text-gray-600"
                        )}>{score}</span>
                        <span className="text-gray-400"> / {quiz.questions.length}</span>
                    </div>
                    <p className={cn(
                        "text-xl font-semibold mb-8",
                        isExcellent ? "text-green-600" : "text-gray-600"
                    )}>
                        {percentage}% Correct
                    </p>

                    <p className="text-gray-600 mb-8">
                        {isExcellent ? "Excellent work! You've mastered this material." :
                            "Review the topics below and try again!"}
                    </p>

                    {/* Missed Questions Review Links */}
                    {missedQuestions.length > 0 && (
                        <div className="mb-8 text-left bg-gray-50 rounded-2xl p-6 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Topics to Review ({missedQuestions.length})
                            </h3>
                            <ul className="space-y-3">
                                {missedQuestions.map((missed, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <XCircle className="w-4 h-4 text-red-500 mt-1 flex-shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-700 mb-1">{missed.questionText}</p>
                                            {missed.sourceBlockIds.length > 0 && (
                                                <Link
                                                    href={`/courses/${quiz.courseId}#${missed.sourceBlockIds[0]}`}
                                                    target="_blank"
                                                    className="inline-flex items-center text-sky-600 hover:text-sky-700 text-sm font-medium"
                                                >
                                                    Review in course <ArrowRight className="w-3 h-3 ml-1" />
                                                </Link>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={resetQuiz}
                            className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition"
                        >
                            <RotateCcw className="w-5 h-5" /> Try Again
                        </button>
                        <Link
                            href="/"
                            className="flex items-center gap-2 px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-medium transition"
                        >
                            <ArrowLeft className="w-5 h-5" /> Back to Library
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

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
