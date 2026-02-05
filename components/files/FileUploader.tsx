'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle2, Loader2, X, FileText, AlertCircle, FolderPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface UploadedFile {
    file: File;
    status: 'pending' | 'uploading' | 'success' | 'error';
    courseId?: string;
    error?: string;
}

export function FileUploader() {
    const [dragActive, setDragActive] = useState(false);
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const router = useRouter();

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const newFiles = Array.from(e.dataTransfer.files).map(file => ({
                file,
                status: 'pending' as const
            }));
            setFiles(prev => [...prev, ...newFiles]);
            processFiles(newFiles);
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files).map(file => ({
                file,
                status: 'pending' as const
            }));
            setFiles(prev => [...prev, ...newFiles]);
            processFiles(newFiles);
        }
    };

    const processFiles = async (newFiles: UploadedFile[]) => {
        setIsProcessing(true);
        let topicId: string | null = null;

        // If multiple files, create a topic first
        if (newFiles.length > 1) {
            try {
                const topicRes = await fetch('/api/topics', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: `Upload ${new Date().toLocaleDateString()}`,
                        courseIds: []
                    }),
                });
                if (topicRes.ok) {
                    const topic = await topicRes.json();
                    topicId = topic.id;
                }
            } catch (e) {
                console.error('Failed to create topic:', e);
            }
        }

        // Process each file
        for (const uploadedFile of newFiles) {
            setFiles(prev => prev.map(f =>
                f.file === uploadedFile.file ? { ...f, status: 'uploading' } : f
            ));

            try {
                const formData = new FormData();
                formData.append('file', uploadedFile.file);
                if (topicId) {
                    formData.append('topicId', topicId);
                }

                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    const err = await response.json();
                    throw new Error(err.error || 'Upload failed');
                }

                const course = await response.json();

                setFiles(prev => prev.map(f =>
                    f.file === uploadedFile.file
                        ? { ...f, status: 'success', courseId: course.id }
                        : f
                ));
            } catch (error) {
                setFiles(prev => prev.map(f =>
                    f.file === uploadedFile.file
                        ? { ...f, status: 'error', error: String(error) }
                        : f
                ));
            }
        }

        setIsProcessing(false);
        router.refresh();
    };

    const removeFile = (fileToRemove: File) => {
        setFiles(prev => prev.filter(f => f.file !== fileToRemove));
    };

    const hasFiles = files.length > 0;

    return (
        <div className="w-full max-w-2xl mx-auto space-y-4">
            <div
                className={cn(
                    "relative group rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out overflow-hidden",
                    dragActive
                        ? "border-sky-500 bg-sky-50 scale-[1.02]"
                        : "border-gray-300 bg-gray-50 hover:border-sky-400",
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    onChange={handleChange}
                    accept=".pdf,.docx,.pptx,.txt"
                    multiple
                    disabled={isProcessing}
                />

                <div className="relative z-10 flex flex-col items-center justify-center p-8 text-center">
                    <div className="p-4 rounded-full bg-sky-100 mb-4 group-hover:scale-110 transition-transform duration-300">
                        <UploadCloud className="w-8 h-8 text-sky-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                        Upload your course materials
                    </h3>
                    <p className="text-gray-600 text-sm">
                        Drag & drop PDF, PPTX, or DOCX files here, or click to browse.
                    </p>
                    <p className="text-sky-600 text-xs mt-2 flex items-center gap-1">
                        <FolderPlus className="w-3 h-3" />
                        Multiple files will be grouped into a Topic
                    </p>
                </div>
            </div>

            {/* File List */}
            {hasFiles && (
                <div className="space-y-2">
                    <AnimatePresence>
                        {files.map((uploadedFile, index) => (
                            <motion.div
                                key={uploadedFile.file.name + index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                className={cn(
                                    "flex items-center gap-3 p-3 bg-white border rounded-xl",
                                    uploadedFile.status === 'error' ? "border-red-200" : "border-gray-200"
                                )}
                            >
                                <div className={cn(
                                    "p-2 rounded-lg",
                                    uploadedFile.status === 'success' ? "bg-green-100" :
                                        uploadedFile.status === 'error' ? "bg-red-100" : "bg-sky-100"
                                )}>
                                    <FileText className={cn(
                                        "w-5 h-5",
                                        uploadedFile.status === 'success' ? "text-green-600" :
                                            uploadedFile.status === 'error' ? "text-red-600" : "text-sky-600"
                                    )} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {uploadedFile.file.name}
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        {uploadedFile.status === 'error'
                                            ? uploadedFile.error
                                            : `${(uploadedFile.file.size / 1024).toFixed(1)} KB`}
                                    </p>
                                </div>

                                {uploadedFile.status === 'uploading' && (
                                    <Loader2 className="w-5 h-5 text-sky-600 animate-spin" />
                                )}
                                {uploadedFile.status === 'success' && (
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                )}
                                {uploadedFile.status === 'error' && (
                                    <AlertCircle className="w-5 h-5 text-red-600" />
                                )}

                                <button
                                    onClick={() => removeFile(uploadedFile.file)}
                                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                                    disabled={uploadedFile.status === 'uploading'}
                                >
                                    <X className="w-4 h-4 text-gray-400" />
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
