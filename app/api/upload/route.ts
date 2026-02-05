import { NextRequest, NextResponse } from 'next/server';
import { SYSTEM_PROMPTS } from '@/lib/ai/prompts';
import { generateObject } from 'ai';
import { createVertex } from '@ai-sdk/google-vertex';
import { z } from 'zod';
// @ts-ignore
// @ts-ignore
// @ts-ignore
import PDFParser from 'pdf2json';

// Extract text from PDF using pdf2json
async function extractTextFromPDF(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
        const pdfParser = new PDFParser(null, true);

        pdfParser.on("pdfParser_dataError", (errData: any) => {
            reject(new Error(errData.parserError));
        });

        pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
            try {
                // Determine if we have simple text or need to dig deeper
                // pdf2json output format: { formImage: { Pages: [ { Texts: [ { R: [ { T: "encoded text" } ] } ] } ] } }
                // The "1" in constructor means "text only" roughly, but it gives raw text content in 'RawText' usually?
                // actually constructor(context, 1) enables text parsing.

                // Let's use the RawText content which is simpler if available, 
                // but pdf2json usually returns an object.
                // We'll extract text from the pages.

                // Using the raw parser output:
                const text = pdfParser.getRawTextContent();
                resolve(text);
            } catch (e) {
                reject(e);
            }
        });

        pdfParser.parseBuffer(buffer);
    });
}
import JSZip from 'jszip';
import { db } from '@/lib/db';
import { Course } from '@/types';
import path from 'path';

// Initialize Vertex AI with service account
const vertex = createVertex({
    project: 'project-180869b1-3e08-4705-ab1',
    location: 'us-central1',
    googleAuthOptions: {
        keyFile: path.join(process.cwd(), 'service-account.json'),
    },
});

// Define the schema for the AI response
const ContentBlockSchema = z.object({
    id: z.string(),
    type: z.enum(['text', 'image', 'callout', 'table']),
    content: z.string(),
    keywords: z.array(z.string()).optional(),
});

const CheckpointSchema = z.object({
    id: z.string(),
    title: z.string(),
    blocks: z.array(ContentBlockSchema),
});

const CourseSchema = z.object({
    title: z.string(),
    chapters: z.array(CheckpointSchema),
});

// Extract text from PPTX using JSZip
async function extractTextFromPPTX(buffer: Buffer): Promise<string> {
    const zip = await JSZip.loadAsync(buffer);
    const texts: string[] = [];

    // PPTX slides are in ppt/slides/slide1.xml, slide2.xml, etc.
    const slideFiles = Object.keys(zip.files)
        .filter(name => name.startsWith('ppt/slides/slide') && name.endsWith('.xml'))
        .sort();

    for (const slideFile of slideFiles) {
        const content = await zip.files[slideFile].async('string');
        // Extract text between <a:t> tags (PowerPoint text elements)
        const textMatches = content.match(/<a:t>([^<]*)<\/a:t>/g);
        if (textMatches) {
            const slideTexts = textMatches.map(match =>
                match.replace(/<a:t>|<\/a:t>/g, '').trim()
            ).filter(t => t.length > 0);
            texts.push(slideTexts.join(' '));
        }
    }

    return texts.join('\n\n');
}

// Extract text from DOCX using JSZip
async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
    const zip = await JSZip.loadAsync(buffer);
    const docFile = zip.files['word/document.xml'];

    if (!docFile) return '';

    const content = await docFile.async('string');
    // Extract text between <w:t> tags (Word text elements)
    const textMatches = content.match(/<w:t[^>]*>([^<]*)<\/w:t>/g);
    if (!textMatches) return '';

    return textMatches
        .map(match => match.replace(/<w:t[^>]*>|<\/w:t>/g, ''))
        .join(' ');
}

export async function POST(req: NextRequest) {
    let courseId: string | null = null;

    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const topicId = formData.get('topicId') as string | null;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // Generate ID upfront so we can create placeholder
        courseId = crypto.randomUUID();

        // Create placeholder course immediately
        const placeholderCourse: Course = {
            id: courseId,
            topicId: topicId || undefined,
            title: `Processing: ${file.name}`,
            sourceFilename: file.name,
            createdAt: new Date().toISOString(),
            status: 'uploading',
            chapters: [],
        };
        await db.courses.create(placeholderCourse);

        // 1. Extract Text based on file type
        let text = '';
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const fileName = file.name.toLowerCase();

        console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${buffer.length}`);

        if (file.type === 'application/pdf' || fileName.endsWith('.pdf')) {
            try {
                text = await extractTextFromPDF(buffer);
                console.log(`PDF extracted: ${text.length} chars`);
            } catch (pdfError) {
                console.error('PDF Parse Error:', pdfError);
                await db.courses.update(courseId, { status: 'error', title: `Error: ${file.name}` });
                return NextResponse.json({
                    error: 'Failed to parse PDF file',
                    details: String(pdfError)
                }, { status: 400 });
            }
        } else if (fileName.endsWith('.pptx') || file.type.includes('presentation')) {
            text = await extractTextFromPPTX(buffer);
            console.log(`PPTX extracted: ${text.length} chars`);
        } else if (fileName.endsWith('.docx') || file.type.includes('wordprocessingml')) {
            text = await extractTextFromDOCX(buffer);
            console.log(`DOCX extracted: ${text.length} chars`);
        } else if (fileName.endsWith('.txt') || file.type === 'text/plain') {
            text = buffer.toString('utf-8');
        } else {
            text = buffer.toString('utf-8');
        }

        console.log(`Final text length: ${text.length}, preview: ${text.substring(0, 200)}`);

        if (!text || text.trim().length < 10) {
            await db.courses.update(courseId, { status: 'error', title: `Error: ${file.name}` });
            return NextResponse.json({
                error: 'Could not extract sufficient text from file',
                details: `Extracted ${text?.length || 0} characters. Preview: "${text?.substring(0, 500)}"`
            }, { status: 400 });
        }

        // Truncate for token limits
        const truncatedText = text.substring(0, 50000);

        // 2. AI Restructuring with Vertex AI
        const { object: courseStructure } = await generateObject({
            model: vertex('gemini-2.5-flash'),
            schema: CourseSchema,
            system: SYSTEM_PROMPTS.COURSE_CREATOR,
            prompt: `Here is the document text: \n\n${truncatedText}`,
        });

        // Update placeholder with real data
        const updatedCourse = await db.courses.update(courseId, {
            ...courseStructure,
            status: 'ready',
        });

        return NextResponse.json(updatedCourse);

    } catch (error) {
        console.error('Upload error:', error);
        // Update placeholder to error state if it was created
        if (courseId) {
            await db.courses.update(courseId, { status: 'error' });
        }
        return NextResponse.json({ error: 'Internal Server Error', details: String(error) }, { status: 500 });
    }
}
