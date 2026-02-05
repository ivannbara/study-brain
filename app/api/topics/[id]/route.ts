import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Topic } from '@/types';
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const TOPICS_FILE = path.join(DATA_DIR, 'topics.json');

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await db.topics.delete(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete error:', error);
        return NextResponse.json({ error: 'Failed to delete topic' }, { status: 500 });
    }
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const topic = await db.topics.getById(id);

    if (!topic) {
        return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    return NextResponse.json(topic);
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { name } = await req.json();

        // Read all topics
        const data = await fs.readFile(TOPICS_FILE, 'utf-8');
        const topics: Topic[] = JSON.parse(data);

        // Find and update
        const index = topics.findIndex(t => t.id === id);
        if (index === -1) {
            return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        }

        if (name) topics[index].name = name;

        // Write back
        await fs.writeFile(TOPICS_FILE, JSON.stringify(topics, null, 2));

        return NextResponse.json(topics[index]);
    } catch (error) {
        console.error('Update error:', error);
        return NextResponse.json({ error: 'Failed to update topic' }, { status: 500 });
    }
}
