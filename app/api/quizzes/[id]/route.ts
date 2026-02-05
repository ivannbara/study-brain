import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const QUIZZES_FILE = path.join(DATA_DIR, 'quizzes.json');

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const quiz = await db.quizzes.getById(id);

    if (!quiz) {
        return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    return NextResponse.json(quiz);
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Read all quizzes
        const data = await fs.readFile(QUIZZES_FILE, 'utf-8');
        const quizzes = JSON.parse(data);

        // Filter out the quiz
        const filtered = quizzes.filter((q: { id: string }) => q.id !== id);

        // Write back
        await fs.writeFile(QUIZZES_FILE, JSON.stringify(filtered, null, 2));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete error:', error);
        return NextResponse.json({ error: 'Failed to delete quiz' }, { status: 500 });
    }
}
