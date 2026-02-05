'use client';

import ReactMarkdown from 'react-markdown';

export function MarkdownContent({ content }: { content: string }) {
    return (
        <ReactMarkdown
            components={{
                p: ({ children }) => <p className="mb-4 text-gray-800 leading-relaxed">{children}</p>,
                strong: ({ children }) => <strong className="font-bold text-gray-900">{children}</strong>,
                em: ({ children }) => <em className="italic">{children}</em>,
                h1: ({ children }) => <h1 className="text-2xl font-bold text-gray-900 mb-4">{children}</h1>,
                h2: ({ children }) => <h2 className="text-xl font-bold text-gray-900 mb-3">{children}</h2>,
                h3: ({ children }) => <h3 className="text-lg font-bold text-gray-900 mb-2">{children}</h3>,
                ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1">{children}</ol>,
                li: ({ children }) => <li className="text-gray-800">{children}</li>,
                code: ({ children }) => <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-sky-700">{children}</code>,
                blockquote: ({ children }) => <blockquote className="border-l-4 border-sky-300 pl-4 italic text-gray-700 my-4">{children}</blockquote>,
            }}
        >
            {content}
        </ReactMarkdown>
    );
}
