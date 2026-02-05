import { db } from '@/lib/db';
import { LibraryClient } from '@/components/library/LibraryClient';

export const dynamic = 'force-dynamic';

export default async function LibraryPage() {
    const topics = await db.topics.getAll();
    const courses = await db.courses.getAll();
    const quizzes = await db.quizzes.getAll();

    return <LibraryClient topics={topics} courses={courses} quizzes={quizzes} />;
}
