import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import { CourseReaderClient } from '@/components/courses/CourseReaderClient';

export const dynamic = 'force-dynamic';

export default async function CourseReaderPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const course = await db.courses.getById(id);

    if (!course) {
        notFound();
    }

    return <CourseReaderClient course={course} />;
}
