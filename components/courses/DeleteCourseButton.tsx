'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function DeleteCourseButton({ courseId }: { courseId: string }) {
    const router = useRouter();

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm('Delete this course? This cannot be undone.')) return;

        try {
            const res = await fetch(`/api/courses/${courseId}`, { method: 'DELETE' });
            if (res.ok) {
                router.refresh();
            }
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    return (
        <button
            onClick={handleDelete}
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="Delete course"
        >
            <Trash2 className="w-4 h-4" />
        </button>
    );
}
