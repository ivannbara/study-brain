export interface ContentBlock {
    id: string;
    type: 'text' | 'image' | 'callout' | 'table';
    content: string; // Markdown supported
    keywords?: string[];
}

export interface Checkpoint {
    id: string;
    title: string;
    blocks: ContentBlock[];
}

export interface Topic {
    id: string;
    name: string;
    createdAt: string;
    courseIds: string[];
}

export interface Course {
    id: string;
    topicId?: string;
    title: string;
    sourceFilename: string;
    createdAt: string;
    status?: 'uploading' | 'ready' | 'error';
    chapters: Checkpoint[];
}

export interface Option {
    id: string; // 'A', 'B', 'C', 'D'
    text: string;
    isCorrect: boolean;
}

export interface Question {
    id: string;
    text: string;
    options: Option[];
    explanation: string;
    sourceBlockIds: string[]; // Deep linking
}

export interface Quiz {
    id: string;
    courseId: string;
    topicId?: string;
    title: string;
    difficulty: 'Introductory' | 'Knowledge Check' | 'Test';
    status?: 'generating' | 'ready' | 'error';
    questions: Question[];
}

export interface AnswerResult {
    questionId: string;
    selectedOptionId: string;
    isCorrect: boolean;
    timeSpentSeconds: number;
}

export interface Result {
    id: string;
    quizId: string;
    userId: string;
    date: string;
    score: number;
    answers: AnswerResult[];
}
