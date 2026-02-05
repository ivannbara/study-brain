'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    FolderOpen, FolderClosed, Book, BrainCircuit, ChevronRight, ChevronDown,
    Pencil, Check, X, Trash2, FolderInput, Plus, Search, Loader2, AlertTriangle, Upload
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Topic, Course, Quiz } from '@/types';
import { ImportModal } from './ImportModal';

interface LibraryClientProps {
    topics: Topic[];
    courses: Course[];
    quizzes: Quiz[];
}

export function LibraryClient({ topics, courses, quizzes }: LibraryClientProps) {
    const router = useRouter();
    const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set(topics.map(t => t.id)));
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingType, setEditingType] = useState<'topic' | 'course' | null>(null);
    const [editValue, setEditValue] = useState('');
    const [showMoveMenu, setShowMoveMenu] = useState<string | null>(null);
    const [moveSearchQuery, setMoveSearchQuery] = useState('');
    const [showImportModal, setShowImportModal] = useState(false);
    const moveMenuRef = useRef<HTMLDivElement>(null);

    // Close move menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (moveMenuRef.current && !moveMenuRef.current.contains(e.target as Node)) {
                setShowMoveMenu(null);
                setMoveSearchQuery('');
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Group courses by topicId
    const coursesByTopic = courses.reduce((acc, course) => {
        const key = course.topicId || 'ungrouped';
        if (!acc[key]) acc[key] = [];
        acc[key].push(course);
        return acc;
    }, {} as Record<string, Course[]>);

    // Group quizzes by topicId (via course)
    const quizzesByTopic = quizzes.reduce((acc, quiz) => {
        const course = courses.find(c => c.id === quiz.courseId);
        const key = course?.topicId || 'ungrouped';
        if (!acc[key]) acc[key] = [];
        acc[key].push(quiz);
        return acc;
    }, {} as Record<string, Quiz[]>);

    const ungroupedCourses = coursesByTopic['ungrouped'] || [];
    const ungroupedQuizzes = quizzesByTopic['ungrouped'] || [];

    const toggleTopic = (topicId: string) => {
        setExpandedTopics(prev => {
            const next = new Set(prev);
            if (next.has(topicId)) {
                next.delete(topicId);
            } else {
                next.add(topicId);
            }
            return next;
        });
    };

    const startEditing = (id: string, type: 'topic' | 'course', currentValue: string) => {
        setEditingId(id);
        setEditingType(type);
        setEditValue(currentValue);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditingType(null);
        setEditValue('');
    };

    const saveEdit = async () => {
        if (!editingId || !editingType || !editValue.trim()) return;

        try {
            const endpoint = editingType === 'topic'
                ? `/api/topics/${editingId}`
                : `/api/courses/${editingId}`;

            await fetch(endpoint, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: editValue, title: editValue }),
            });

            cancelEditing();
            router.refresh();
        } catch (error) {
            console.error('Failed to save:', error);
        }
    };

    const moveCourse = async (courseId: string, newTopicId: string | null) => {
        try {
            await fetch(`/api/courses/${courseId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topicId: newTopicId }),
            });
            setShowMoveMenu(null);
            setMoveSearchQuery('');
            router.refresh();
        } catch (error) {
            console.error('Failed to move:', error);
        }
    };

    const deleteTopic = async (topicId: string) => {
        if (!confirm('Delete this folder? Courses inside will become ungrouped.')) return;
        try {
            await fetch(`/api/topics/${topicId}`, { method: 'DELETE' });
            router.refresh();
        } catch (error) {
            console.error('Failed to delete:', error);
        }
    };

    const deleteCourse = async (courseId: string) => {
        if (!confirm('Delete this course?')) return;
        try {
            await fetch(`/api/courses/${courseId}`, { method: 'DELETE' });
            router.refresh();
        } catch (error) {
            console.error('Failed to delete:', error);
        }
    };

    const deleteQuiz = async (quizId: string) => {
        if (!confirm('Delete this quiz?')) return;
        try {
            await fetch(`/api/quizzes/${quizId}`, { method: 'DELETE' });
            router.refresh();
        } catch (error) {
            console.error('Failed to delete quiz:', error);
        }
    };

    const createTopic = async () => {
        const name = prompt('Enter folder name:');
        if (!name?.trim()) return;
        try {
            await fetch('/api/topics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, courseIds: [] }),
            });
            router.refresh();
        } catch (error) {
            console.error('Failed to create topic:', error);
        }
    };

    // Filtered topics for move menu
    const filteredTopics = topics.filter(topic =>
        topic.name.toLowerCase().includes(moveSearchQuery.toLowerCase())
    );

    const renderMoveMenu = (course: Course) => (
        <div
            ref={moveMenuRef}
            className="absolute right-0 top-8 bg-white border border-gray-200 rounded-xl shadow-2xl z-[100] w-[220px] overflow-hidden"
            style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}
        >
            {/* Search Input */}
            <div className="p-2 border-b border-gray-100">
                <div className="flex items-center gap-2 px-2 py-1.5 bg-gray-50 rounded-lg">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search folders..."
                        value={moveSearchQuery}
                        onChange={(e) => setMoveSearchQuery(e.target.value)}
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            </div>

            {/* Options */}
            <div className="max-h-[200px] overflow-y-auto py-1">
                <button
                    onClick={() => moveCourse(course.id, null)}
                    className={cn(
                        "w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2",
                        !course.topicId ? "text-sky-600 bg-sky-50" : "text-gray-700"
                    )}
                >
                    <FolderOpen className="w-4 h-4 text-gray-400" />
                    Ungrouped
                </button>
                {filteredTopics.map(topic => (
                    <button
                        key={topic.id}
                        onClick={() => moveCourse(course.id, topic.id)}
                        className={cn(
                            "w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2",
                            course.topicId === topic.id ? "text-sky-600 bg-sky-50" : "text-gray-700"
                        )}
                    >
                        <FolderClosed className="w-4 h-4 text-amber-500" />
                        {topic.name}
                    </button>
                ))}
                {filteredTopics.length === 0 && moveSearchQuery && (
                    <p className="px-3 py-2 text-sm text-gray-400 italic">No folders match "{moveSearchQuery}"</p>
                )}
            </div>
        </div>
    );

    const renderQuizItem = (quiz: Quiz) => {
        const isGenerating = quiz.status === 'generating';
        const isError = quiz.status === 'error';

        return (
            <div
                key={quiz.id}
                className={cn(
                    "group flex items-center gap-2 py-1.5 px-2 rounded hover:bg-gray-50",
                    isGenerating && "animate-pulse bg-violet-50",
                    isError && "bg-red-50"
                )}
            >
                {isGenerating ? (
                    <Loader2 className="w-3.5 h-3.5 text-violet-500 animate-spin" />
                ) : isError ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                ) : (
                    <BrainCircuit className="w-3.5 h-3.5 text-violet-500" />
                )}

                {isGenerating ? (
                    <span className="flex-1 text-sm text-violet-600 italic truncate">
                        {quiz.title}
                    </span>
                ) : (
                    <Link
                        href={`/quizzes/${quiz.id}`}
                        className="flex-1 text-sm text-gray-600 hover:text-sky-600 truncate"
                    >
                        {isError ? `Failed: ${quiz.title}` : quiz.title}
                    </Link>
                )}

                <span className={cn(
                    "text-xs px-1.5 py-0.5 rounded font-medium",
                    quiz.difficulty === 'Introductory' && "bg-green-100 text-green-700",
                    quiz.difficulty === 'Knowledge Check' && "bg-yellow-100 text-yellow-700",
                    quiz.difficulty === 'Test' && "bg-red-100 text-red-700"
                )}>
                    {quiz.difficulty}
                </span>

                <button
                    onClick={() => deleteQuiz(quiz.id)}
                    className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete quiz"
                >
                    <Trash2 className="w-3 h-3" />
                </button>
            </div>
        );
    };

    const renderCourseItem = (course: Course) => {
        const isEditing = editingId === course.id && editingType === 'course';
        const courseQuizzes = quizzes.filter(q => q.courseId === course.id);
        const isUploading = course.status === 'uploading';
        const isError = course.status === 'error';

        return (
            <div key={course.id} className="group">
                <div className={cn(
                    "flex items-center gap-2 py-2 px-3 rounded-lg transition-colors",
                    isUploading && "animate-pulse bg-sky-50",
                    isError && "bg-red-50",
                    !isUploading && !isError && "hover:bg-gray-50"
                )}>
                    {isUploading ? (
                        <Loader2 className="w-4 h-4 text-sky-500 flex-shrink-0 animate-spin" />
                    ) : isError ? (
                        <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    ) : (
                        <Book className="w-4 h-4 text-sky-500 flex-shrink-0" />
                    )}

                    {isEditing ? (
                        <div className="flex-1 flex items-center gap-2">
                            <input
                                type="text"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') saveEdit();
                                    if (e.key === 'Escape') cancelEditing();
                                }}
                            />
                            <button onClick={saveEdit} className="p-1 text-green-600 hover:bg-green-50 rounded">
                                <Check className="w-4 h-4" />
                            </button>
                            <button onClick={cancelEditing} className="p-1 text-gray-400 hover:bg-gray-100 rounded">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ) : isUploading ? (
                        <span className="flex-1 text-sm text-sky-600 italic truncate">
                            {course.title}
                        </span>
                    ) : (
                        <>
                            <Link href={`/courses/${course.id}`} className="flex-1 text-sm text-gray-800 hover:text-sky-600 truncate">
                                {isError ? `Error: ${course.title}` : course.title}
                            </Link>

                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => startEditing(course.id, 'course', course.title)}
                                    className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                                    title="Rename"
                                >
                                    <Pencil className="w-3.5 h-3.5" />
                                </button>

                                <div className="relative">
                                    <button
                                        onClick={() => {
                                            setShowMoveMenu(showMoveMenu === course.id ? null : course.id);
                                            setMoveSearchQuery('');
                                        }}
                                        className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                                        title="Move to folder"
                                    >
                                        <FolderInput className="w-3.5 h-3.5" />
                                    </button>

                                    {showMoveMenu === course.id && renderMoveMenu(course)}
                                </div>

                                <button
                                    onClick={() => deleteCourse(course.id)}
                                    className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                                    title="Delete"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </>
                    )}
                </div>

                {/* Quizzes for this course */}
                {courseQuizzes.length > 0 && (
                    <div className="ml-6 border-l border-gray-200 pl-3">
                        {courseQuizzes.map(renderQuizItem)}
                    </div>
                )}
            </div>
        );
    };

    const renderTopicFolder = (topic: Topic) => {
        const isExpanded = expandedTopics.has(topic.id);
        const isEditing = editingId === topic.id && editingType === 'topic';
        const topicCourses = coursesByTopic[topic.id] || [];

        return (
            <div key={topic.id} className="border border-gray-200 rounded-xl bg-white">
                {/* Folder Header */}
                <div className="group flex items-center gap-2 p-4 bg-amber-50 border-b border-amber-100">
                    <button onClick={() => toggleTopic(topic.id)} className="flex-shrink-0">
                        {isExpanded ? (
                            <ChevronDown className="w-5 h-5 text-amber-600" />
                        ) : (
                            <ChevronRight className="w-5 h-5 text-amber-600" />
                        )}
                    </button>

                    {isExpanded ? (
                        <FolderOpen className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    ) : (
                        <FolderClosed className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    )}

                    {isEditing ? (
                        <div className="flex-1 flex items-center gap-2">
                            <input
                                type="text"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') saveEdit();
                                    if (e.key === 'Escape') cancelEditing();
                                }}
                            />
                            <button onClick={saveEdit} className="p-1 text-green-600 hover:bg-green-50 rounded">
                                <Check className="w-4 h-4" />
                            </button>
                            <button onClick={cancelEditing} className="p-1 text-gray-400 hover:bg-gray-100 rounded">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <>
                            <button onClick={() => toggleTopic(topic.id)} className="flex-1 text-left">
                                <span className="font-semibold text-gray-900">{topic.name}</span>
                                <span className="ml-2 text-sm text-gray-500">({topicCourses.length} courses)</span>
                            </button>

                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => startEditing(topic.id, 'topic', topic.name)}
                                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-white rounded"
                                    title="Rename folder"
                                >
                                    <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => deleteTopic(topic.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                                    title="Delete folder"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </>
                    )}
                </div>

                {/* Folder Contents */}
                {isExpanded && (
                    <div className="p-3 space-y-1">
                        {topicCourses.length === 0 ? (
                            <p className="text-sm text-gray-400 italic py-2 px-3">No courses in this folder</p>
                        ) : (
                            topicCourses.map(renderCourseItem)
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Library</h1>
                    <p className="text-gray-600">Organize your courses and quizzes into folders.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={createTopic}
                        className="flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition-colors font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        New Folder
                    </button>
                    <button
                        onClick={() => setShowImportModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition-colors font-medium"
                    >
                        <Upload className="w-4 h-4" />
                        Import
                    </button>
                </div>
            </header>

            {/* Folders */}
            <div className="space-y-4">
                {topics.map(renderTopicFolder)}
            </div>

            {/* Ungrouped Section */}
            {(ungroupedCourses.length > 0 || ungroupedQuizzes.length > 0) && (
                <div className="border border-dashed border-gray-300 rounded-xl bg-gray-50 p-4">
                    <h2 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <Book className="w-4 h-4" />
                        Ungrouped
                    </h2>
                    <div className="space-y-1">
                        {ungroupedCourses.map(renderCourseItem)}
                    </div>
                </div>
            )}

            {topics.length === 0 && ungroupedCourses.length === 0 && (
                <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                    <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">Your library is empty</p>
                    <button
                        onClick={() => setShowImportModal(true)}
                        className="text-sky-600 hover:text-sky-700 font-medium"
                    >
                        Import files to get started
                    </button>
                </div>
            )}

            <ImportModal
                isOpen={showImportModal}
                onClose={() => setShowImportModal(false)}
                topics={topics}
            />
        </div>
    );
}
