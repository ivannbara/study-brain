import { FileUploader } from '@/components/files/FileUploader';
import { ArrowRight, Book, GraduationCap, Trophy } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const courses = await db.courses.getAll();
  const quizzes = await db.quizzes.getAll();

  // Calculate stats
  const totalQuizzes = quizzes.length;

  return (
    <div className="space-y-10">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">
          Welcome back, Scholar.
        </h2>
        <p className="text-gray-500 mt-2">
          Ready to turn raw knowledge into mastery?
        </p>
      </header>

      {/* Hero Section / Upload */}
      <section className="bg-white border border-gray-200 rounded-2xl p-8 md:p-12">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
              </span>
              AI Course Agent Ready
            </div>

            <h3 className="text-4xl font-bold mb-4 text-gray-900">
              Transform documents into <br />
              <span className="text-sky-600">Mastery.</span>
            </h3>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Upload any PDF or PPTX. Our AI will restructure it into a perfect linear course and challenge you with rigorous, university-level QCMs.
            </p>
          </div>

          <FileUploader />
        </div>
      </section>

      {/* Recent Activity */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Recent Courses</h3>
            <Link href="/library" className="text-sm font-medium text-sky-600 hover:text-sky-700 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid gap-4">
            {courses.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white border border-gray-200 text-center">
                <p className="text-gray-500">No courses yet. Upload a document to get started!</p>
              </div>
            ) : (
              courses.slice(0, 3).map((course) => (
                <Link key={course.id} href={`/courses/${course.id}`} className="block">
                  <div className="group flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-200 hover:border-sky-300 transition-all hover:shadow-md cursor-pointer">
                    <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                      <Book className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 group-hover:text-sky-600 transition-colors">
                        {course.title}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {course.chapters.length} Chapters • {course.sourceFilename}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Stats</h3>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-white border border-gray-200">
              <div className="flex items-center gap-4 mb-2">
                <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                  <Trophy className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-gray-500">Total Courses</span>
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {courses.length}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-gray-200">
              <div className="flex items-center gap-4 mb-2">
                <div className="p-2 bg-sky-100 text-sky-600 rounded-lg">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-gray-500">Quizzes Generated</span>
              </div>
              <div className="text-3xl font-bold text-gray-900">
                {totalQuizzes}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
