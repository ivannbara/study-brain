import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Topic } from '@/types';

export async function POST(req: NextRequest) {
    try {
        const { name, courseIds } = await req.json();

        const topic: Topic = {
            id: crypto.randomUUID(),
            name: name || 'Untitled Topic',
            createdAt: new Date().toISOString(),
            courseIds: courseIds || [],
        };

        await db.topics.create(topic);
        return NextResponse.json(topic);
    } catch (error) {
        console.error('Create topic error:', error);
        return NextResponse.json({ error: 'Failed to create topic' }, { status: 500 });
    }
}

export async function GET() {
    const topics = await db.topics.getAll();
    return NextResponse.json(topics);
}
