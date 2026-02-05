import fs from 'fs/promises';
import path from 'path';
import { Course, Quiz, Topic } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const COURSES_FILE = path.join(DATA_DIR, 'courses.json');
const QUIZZES_FILE = path.join(DATA_DIR, 'quizzes.json');
const TOPICS_FILE = path.join(DATA_DIR, 'topics.json');

async function ensureDataDir() {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
}

async function readJSON<T>(file: string): Promise<T[]> {
    await ensureDataDir();
    try {
        const data = await fs.readFile(file, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function writeJSON<T>(file: string, data: T[]) {
    await ensureDataDir();
    await fs.writeFile(file, JSON.stringify(data, null, 2));
}

export const db = {
    topics: {
        getAll: () => readJSON<Topic>(TOPICS_FILE),
        getById: async (id: string) => (await readJSON<Topic>(TOPICS_FILE)).find(t => t.id === id),
        create: async (topic: Topic) => {
            const topics = await readJSON<Topic>(TOPICS_FILE);
            topics.push(topic);
            await writeJSON(TOPICS_FILE, topics);
            return topic;
        },
        delete: async (id: string) => {
            const topics = await readJSON<Topic>(TOPICS_FILE);
            const filtered = topics.filter(t => t.id !== id);
            await writeJSON(TOPICS_FILE, filtered);
        }
    },
    courses: {
        getAll: () => readJSON<Course>(COURSES_FILE),
        getById: async (id: string) => (await readJSON<Course>(COURSES_FILE)).find(c => c.id === id),
        getByTopicId: async (topicId: string) => (await readJSON<Course>(COURSES_FILE)).filter(c => c.topicId === topicId),
        create: async (course: Course) => {
            const courses = await readJSON<Course>(COURSES_FILE);
            courses.push(course);
            await writeJSON(COURSES_FILE, courses);
            return course;
        },
        update: async (id: string, updates: Partial<Course>) => {
            const courses = await readJSON<Course>(COURSES_FILE);
            const index = courses.findIndex(c => c.id === id);
            if (index !== -1) {
                courses[index] = { ...courses[index], ...updates };
                await writeJSON(COURSES_FILE, courses);
                return courses[index];
            }
            return null;
        },
        delete: async (id: string) => {
            const courses = await readJSON<Course>(COURSES_FILE);
            const filtered = courses.filter(c => c.id !== id);
            await writeJSON(COURSES_FILE, filtered);
        }
    },
    quizzes: {
        getAll: () => readJSON<Quiz>(QUIZZES_FILE),
        getById: async (id: string) => (await readJSON<Quiz>(QUIZZES_FILE)).find(q => q.id === id),
        create: async (quiz: Quiz) => {
            const quizzes = await readJSON<Quiz>(QUIZZES_FILE);
            quizzes.push(quiz);
            await writeJSON(QUIZZES_FILE, quizzes);
            return quiz;
        },
        update: async (id: string, updates: Partial<Quiz>) => {
            const quizzes = await readJSON<Quiz>(QUIZZES_FILE);
            const index = quizzes.findIndex(q => q.id === id);
            if (index !== -1) {
                quizzes[index] = { ...quizzes[index], ...updates };
                await writeJSON(QUIZZES_FILE, quizzes);
                return quizzes[index];
            }
            return null;
        },
        getByCourseId: async (courseId: string) => (await readJSON<Quiz>(QUIZZES_FILE)).filter(q => q.courseId === courseId)
    }
};
