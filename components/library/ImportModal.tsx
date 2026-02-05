'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    UploadCloud, CheckCircle2, Loader2, X, FileText, AlertCircle,
    FolderOpen, FolderPlus, Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Topic } from '@/types';

interface UploadedFile {
    file: File;
    status: 'pending' | 'uploading' | 'success' | 'error';
    courseId?: string;
    error?: string;
}

interface ImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    topics: Topic[];
}

export function ImportModal({ isOpen, onClose, topics }: ImportModalProps) {
    const [dragActive, setDragActive] = useState(false);
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [topicChoice, setTopicChoice] = useState<'none' | 'existing' | 'new'>('none');
    const [selectedTopicId, setSelectedTopicId] = useState<string>('');
    const [newTopicName, setNewTopicName] = useState('');
    const router = useRouter();

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setFiles([]);
            setTopicChoice('none');
            setSelectedTopicId('');
            setNewTopicName('');
        }
    }, [isOpen]);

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
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files).map(file => ({
                file,
                status: 'pending' as const
            }));
            setFiles(prev => [...prev, ...newFiles]);
        }
    };

    const removeFile = (fileToRemove: File) => {
        setFiles(prev => prev.filter(f => f.file !== fileToRemove));
    };

    const startUpload = async () => {
        if (files.length === 0) return;

        setIsProcessing(true);
        let topicId: string | null = null;

        // Create new topic if needed
        if (topicChoice === 'new' && newTopicName.trim()) {
            try {
                const topicRes = await fetch('/api/topics', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: newTopicName, courseIds: [] }),
                });
                if (topicRes.ok) {
                    const topic = await topicRes.json();
                    topicId = topic.id;
                }
            } catch (e) {
                console.error('Failed to create topic:', e);
            }
        } else if (topicChoice === 'existing' && selectedTopicId) {
            topicId = selectedTopicId;
        }

        // Process each file
        for (const uploadedFile of files) {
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

        // Auto-close after success (with delay)
        const allSuccess = files.every(f => f.status === 'success');
        if (allSuccess) {
            setTimeout(() => onClose(), 1500);
        }
    };

    if (!isOpen) return null;

    const hasFiles = files.length > 0;
    const canUpload = hasFiles && !isProcessing && (
        topicChoice === 'none' ||
        (topicChoice === 'existing' && selectedTopicId) ||
        (topicChoice === 'new' && newTopicName.trim())
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />

            {/* Modal */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Import Files</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                    {/* Drop Zone */}
                    <div
                        className={cn(
                            "relative rounded-xl border-2 border-dashed transition-all duration-300 overflow-hidden",
                            dragActive
                                ? "border-sky-500 bg-sky-50"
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

                        <div className="flex flex-col items-center justify-center p-6 text-center">
                            <UploadCloud className="w-8 h-8 text-sky-600 mb-2" />
                            <p className="text-sm text-gray-700 font-medium">
                                Drop files here or click to browse
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                PDF, PPTX, DOCX, TXT
                            </p>
                        </div>
                    </div>

                    {/* File List */}
                    {hasFiles && (
                        <div className="space-y-2">
                            {files.map((uploadedFile, index) => (
                                <div
                                    key={uploadedFile.file.name + index}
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
                                            "w-4 h-4",
                                            uploadedFile.status === 'success' ? "text-green-600" :
                                                uploadedFile.status === 'error' ? "text-red-600" : "text-sky-600"
                                        )} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {uploadedFile.file.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {(uploadedFile.file.size / 1024).toFixed(1)} KB
                                        </p>
                                    </div>

                                    {uploadedFile.status === 'uploading' && (
                                        <Loader2 className="w-4 h-4 text-sky-600 animate-spin" />
                                    )}
                                    {uploadedFile.status === 'success' && (
                                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                                    )}
                                    {uploadedFile.status === 'error' && (
                                        <AlertCircle className="w-4 h-4 text-red-600" />
                                    )}

                                    {uploadedFile.status === 'pending' && (
                                        <button
                                            onClick={() => removeFile(uploadedFile.file)}
                                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                                        >
                                            <X className="w-4 h-4 text-gray-400" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Topic Selection */}
                    {hasFiles && !isProcessing && (
                        <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
                            <p className="text-sm font-medium text-gray-700">
                                Add to folder:
                            </p>

                            <div className="space-y-2">
                                {/* No folder */}
                                <label className={cn(
                                    "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors",
                                    topicChoice === 'none' ? "bg-sky-100 border-2 border-sky-500" : "bg-white border border-gray-200 hover:border-gray-300"
                                )}>
                                    <input
                                        type="radio"
                                        name="topicChoice"
                                        checked={topicChoice === 'none'}
                                        onChange={() => setTopicChoice('none')}
                                        className="sr-only"
                                    />
                                    <FolderOpen className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm text-gray-700">No folder (ungrouped)</span>
                                </label>

                                {/* Existing folder */}
                                <label className={cn(
                                    "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors",
                                    topicChoice === 'existing' ? "bg-sky-100 border-2 border-sky-500" : "bg-white border border-gray-200 hover:border-gray-300"
                                )}>
                                    <input
                                        type="radio"
                                        name="topicChoice"
                                        checked={topicChoice === 'existing'}
                                        onChange={() => setTopicChoice('existing')}
                                        className="sr-only"
                                    />
                                    <FolderOpen className="w-4 h-4 text-amber-500" />
                                    <span className="text-sm text-gray-700">Existing folder</span>
                                </label>

                                {topicChoice === 'existing' && (
                                    <select
                                        value={selectedTopicId}
                                        onChange={(e) => setSelectedTopicId(e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded-lg text-sm ml-7"
                                    >
                                        <option value="">Select a folder...</option>
                                        {topics.map(topic => (
                                            <option key={topic.id} value={topic.id}>
                                                {topic.name}
                                            </option>
                                        ))}
                                    </select>
                                )}

                                {/* New folder */}
                                <label className={cn(
                                    "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors",
                                    topicChoice === 'new' ? "bg-sky-100 border-2 border-sky-500" : "bg-white border border-gray-200 hover:border-gray-300"
                                )}>
                                    <input
                                        type="radio"
                                        name="topicChoice"
                                        checked={topicChoice === 'new'}
                                        onChange={() => setTopicChoice('new')}
                                        className="sr-only"
                                    />
                                    <FolderPlus className="w-4 h-4 text-green-500" />
                                    <span className="text-sm text-gray-700">Create new folder</span>
                                </label>

                                {topicChoice === 'new' && (
                                    <input
                                        type="text"
                                        value={newTopicName}
                                        onChange={(e) => setNewTopicName(e.target.value)}
                                        placeholder="Enter folder name..."
                                        className="w-full p-2 border border-gray-300 rounded-lg text-sm ml-7"
                                        autoFocus
                                    />
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={isProcessing}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={startUpload}
                        disabled={!canUpload}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            canUpload
                                ? "bg-sky-600 text-white hover:bg-sky-700"
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                        )}
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <UploadCloud className="w-4 h-4" />
                                Upload {files.length} file{files.length !== 1 ? 's' : ''}
                            </>
                        )}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
