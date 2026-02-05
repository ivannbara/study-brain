'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, PlayCircle, Pencil, Save, X } from 'lucide-react';
import { Course, ContentBlock } from '@/types';
import { MarkdownContent } from '@/components/content/MarkdownContent';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface CourseReaderClientProps {
    course: Course;
}

export function CourseReaderClient({ course: initialCourse }: CourseReaderClientProps) {
    const [course, setCourse] = useState(initialCourse);
    const [isEditing, setIsEditing] = useState(false);
    const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
    const [editContent, setEditContent] = useState('');
    const [highlightedBlockId, setHighlightedBlockId] = useState<string | null>(null);
    const router = useRouter();

    // Check for hash on mount and highlight the block
    useEffect(() => {
        const hash = window.location.hash.slice(1);
        if (hash) {
            setHighlightedBlockId(hash);
            // Scroll to element
            setTimeout(() => {
                const element = document.getElementById(hash);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 100);
            // Remove highlight after 3 seconds
            setTimeout(() => setHighlightedBlockId(null), 3000);
        }
    }, []);

    const startEditing = (block: ContentBlock) => {
        setEditingBlockId(block.id);
        setEditContent(block.content);
    };

    const saveEdit = async (chapterIndex: number, blockIndex: number) => {
        const updatedCourse = { ...course };
        updatedCourse.chapters[chapterIndex].blocks[blockIndex].content = editContent;

        try {
            const res = await fetch(`/api/courses/${course.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedCourse),
            });

            if (res.ok) {
                setCourse(updatedCourse);
                setEditingBlockId(null);
                router.refresh();
            }
        } catch (error) {
            console.error('Save failed:', error);
        }
    };

    const cancelEdit = () => {
        setEditingBlockId(null);
        setEditContent('');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-32">
            <div className="flex items-center justify-between sticky top-0 bg-white py-4 z-40 border-b border-gray-200 mb-8">
                <div className="flex items-center gap-4">
                    <Link href="/courses" className="p-2 hover:bg-gray-100 rounded-xl transition">
                        <ArrowLeft className="w-5 h-5 text-gray-700" />
                    </Link>
                    <h1 className="text-xl font-bold text-gray-900 truncate max-w-md">{course.title}</h1>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition",
                            isEditing
                                ? "bg-gray-200 text-gray-700"
                                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                        )}
                    >
                        <Pencil className="w-4 h-4" />
                        {isEditing ? 'Done Editing' : 'Edit'}
                    </button>
                    <Link href={`/quizzes/generate?courseId=${course.id}`} className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-medium transition">
                        <PlayCircle className="w-5 h-5" />
                        <span>Generate Quiz</span>
                    </Link>
                </div>
            </div>

            <div className="space-y-12">
                {course.chapters.map((chapter, chapterIndex) => (
                    <section key={chapter.id} className="space-y-6">
                        <h2 className="text-3xl font-bold text-gray-900 pb-4 border-b border-gray-200">
                            {chapter.title}
                        </h2>

                        <div className="space-y-8">
                            {chapter.blocks.map((block, blockIndex) => {
                                const isHighlighted = highlightedBlockId === block.id;
                                const isBlockEditing = editingBlockId === block.id;

                                return (
                                    <div
                                        key={block.id}
                                        id={block.id}
                                        className={cn(
                                            "group relative pl-6 border-l-2 transition-all duration-500 scroll-mt-32",
                                            isHighlighted
                                                ? "border-yellow-400 bg-yellow-50 -ml-4 pl-10 py-4 rounded-r-xl animate-pulse"
                                                : "border-transparent hover:border-sky-400"
                                        )}
                                    >
                                        {/* Anchor Indicator */}
                                        <a
                                            href={`#${block.id}`}
                                            className={cn(
                                                "absolute -left-[9px] top-0 transition-opacity w-4 h-4 rounded-full ring-4 ring-white",
                                                isHighlighted ? "opacity-100 bg-yellow-500" : "opacity-0 group-hover:opacity-100 bg-sky-500"
                                            )}
                                            title="Link to this block"
                                        />

                                        {isBlockEditing ? (
                                            <div className="space-y-3">
                                                <textarea
                                                    value={editContent}
                                                    onChange={(e) => setEditContent(e.target.value)}
                                                    className="w-full min-h-[150px] p-4 border border-gray-300 rounded-xl text-gray-800 focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => saveEdit(chapterIndex, blockIndex)}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700"
                                                    >
                                                        <Save className="w-4 h-4" /> Save
                                                    </button>
                                                    <button
                                                        onClick={cancelEdit}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300"
                                                    >
                                                        <X className="w-4 h-4" /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                {block.type === 'callout' ? (
                                                    <div className={cn(
                                                        "p-6 rounded-2xl",
                                                        isHighlighted ? "bg-yellow-100 border border-yellow-300" : "bg-sky-50 border border-sky-200"
                                                    )}>
                                                        <MarkdownContent content={block.content} />
                                                    </div>
                                                ) : (
                                                    <div className="prose max-w-none text-lg leading-relaxed">
                                                        <MarkdownContent content={block.content} />
                                                    </div>
                                                )}

                                                {isEditing && (
                                                    <button
                                                        onClick={() => startEditing(block)}
                                                        className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                                                    >
                                                        <Pencil className="w-4 h-4 text-gray-600" />
                                                    </button>
                                                )}
                                            </>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
}
