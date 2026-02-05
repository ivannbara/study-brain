import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Course } from '@/types';
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const COURSES_FILE = path.join(DATA_DIR, 'courses.json');

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await db.courses.delete(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete error:', error);
        return NextResponse.json({ error: 'Failed to delete course' }, { status: 500 });
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const updates = await req.json();

        // Read all courses
        const data = await fs.readFile(COURSES_FILE, 'utf-8');
        const courses: Course[] = JSON.parse(data);

        // Find and update the course
        const index = courses.findIndex(c => c.id === id);
        if (index === -1) {
            return NextResponse.json({ error: 'Course not found' }, { status: 404 });
        }

        // Apply partial updates
        if (updates.title) courses[index].title = updates.title;
        if (updates.topicId !== undefined) courses[index].topicId = updates.topicId || undefined;
        if (updates.chapters) courses[index].chapters = updates.chapters;

        // Write back
        await fs.writeFile(COURSES_FILE, JSON.stringify(courses, null, 2));

        return NextResponse.json(courses[index]);
    } catch (error) {
        console.error('Update error:', error);
        return NextResponse.json({ error: 'Failed to update course' }, { status: 500 });
    }
}
