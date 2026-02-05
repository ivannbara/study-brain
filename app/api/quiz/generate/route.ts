import { NextRequest, NextResponse } from 'next/server';
import { SYSTEM_PROMPTS } from '@/lib/ai/prompts';
import { generateObject } from 'ai';
import { createVertex } from '@ai-sdk/google-vertex';
import { z } from 'zod';
import { db } from '@/lib/db';
import { Quiz } from '@/types';
import path from 'path';

// Initialize Vertex AI with service account
const vertex = createVertex({
    project: 'project-180869b1-3e08-4705-ab1',
    location: 'us-central1',
    googleAuthOptions: {
        keyFile: path.join(process.cwd(), 'service-account.json'),
    },
});

const QuizSchema = z.object({
    title: z.string(),
    difficulty: z.enum(['Introductory', 'Knowledge Check', 'Test']),
    questions: z.array(z.object({
        id: z.string().optional(),
        text: z.string(),
        options: z.array(z.object({
            id: z.string(),
            text: z.string(),
            isCorrect: z.boolean()
        })),
        explanation: z.string(),
        sourceBlockIds: z.array(z.string())
    }))
});

export async function POST(req: NextRequest) {
    let quizId: string | null = null;

    try {
        const { courseId, difficulty } = await req.json();

        // 1. Fetch Course Context
        const course = await db.courses.getById(courseId);
        if (!course) {
            return NextResponse.json({ error: 'Course not found' }, { status: 404 });
        }

        // Generate ID upfront for placeholder
        quizId = crypto.randomUUID();

        // Create placeholder quiz immediately
        const placeholderQuiz: Quiz = {
            id: quizId,
            courseId,
            topicId: course.topicId,
            title: `Generating quiz for: ${course.title}`,
            difficulty: difficulty || 'Knowledge Check',
            status: 'generating',
            questions: [],
        };
        await db.quizzes.create(placeholderQuiz);

        // 2. Prepare Context for AI
        const context = JSON.stringify(course.chapters);

        // 3. Determine prompt based on difficulty
        let promptInstruction = '';
        let questionCount = 0;

        switch (difficulty) {
            case 'Introductory':
                promptInstruction = 'Create an Introductory level quiz with 8 Easy/Normal questions suitable for beginners.';
                questionCount = 8;
                break;
            case 'Knowledge Check':
                promptInstruction = 'Create a Knowledge Check quiz with 5 Hard questions that test deep understanding.';
                questionCount = 5;
                break;
            case 'Test':
                promptInstruction = 'Create a Test level exam with 15 Extreme difficulty questions simulating a real exam.';
                questionCount = 15;
                break;
            default:
                promptInstruction = 'Create a quiz with 5 hard questions.';
                questionCount = 5;
        }

        // 4. Generate Quiz with Vertex AI
        const { object: quizData } = await generateObject({
            model: vertex('gemini-2.5-flash'),
            schema: QuizSchema,
            system: SYSTEM_PROMPTS.EXAMINER,
            prompt: `${promptInstruction} \n\nCourse Content to quiz on: \n\n${context.substring(0, 100000)}`,
        });

        // 5. Update placeholder with real data
        const updatedQuiz = await db.quizzes.update(quizId, {
            title: quizData.title,
            status: 'ready',
            questions: quizData.questions.map(q => ({
                ...q,
                id: q.id || crypto.randomUUID()
            }))
        });

        return NextResponse.json(updatedQuiz);

    } catch (error) {
        console.error('Quiz Generation Error:', error);
        // Update placeholder to error state if it was created
        if (quizId) {
            await db.quizzes.update(quizId, { status: 'error' });
        }
        return NextResponse.json({ error: 'Internal Server Error', details: String(error) }, { status: 500 });
    }
}
