"use client";

import { useState, useRef, useCallback } from "react";
import { FiUpload, FiX, FiFile, FiDownload, FiAlertCircle, FiCheckCircle } from "react-icons/fi";

interface UploadResult {
    total: number;
    inserted: number;
    skipped: number;
    errors: { row: number; rollNumber?: string; message: string }[];
}

interface CSVUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CSVUploadModal({ isOpen, onClose, onSuccess }: CSVUploadModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [result, setResult] = useState<UploadResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const reset = useCallback(() => {
        setFile(null);
        setResult(null);
        setError(null);
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, []);

    const handleClose = () => {
        if (uploading) return;
        reset();
        onClose();
    };

    const handleFileSelect = (selectedFile: File) => {
        if (!selectedFile.name.endsWith(".csv")) {
            setError("Please select a .csv file");
            return;
        }
        setFile(selectedFile);
        setError(null);
        setResult(null);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) handleFileSelect(droppedFile);
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setError(null);
        setResult(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch("/api/students/upload", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                setError(data.message || "Upload failed");
                if (data.requiredColumns) {
                    setError(
                        `${data.message}\n\nRequired: ${data.requiredColumns.join(", ")}\nAll supported: ${data.allColumns.join(", ")}`,
                    );
                }
                return;
            }

            setResult(data.results);

            if (data.results.inserted > 0) {
                onSuccess();
            }
        } catch (err: any) {
            setError(err.message || "An error occurred during upload");
        } finally {
            setUploading(false);
        }
    };

    const downloadTemplate = () => {
        const headers = [
            "rollNumber", "name", "passingOutYear", "branch", "gender", "caste",
            "cgpa", "backlogs", "mobile", "email", "placementOpted",
            "eligibilityStatus", "attendance",
        ];
        const sampleRow = [
            "S001", "John Doe", "2026", "CSE", "Male", "General",
            "8.5", "0", "9876543210", "s001@iiits.in", "true", "Yes", "90",
        ];

        const csv = [headers.join(","), sampleRow.join(",")].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "students_template.csv";
        a.click();
        window.URL.revokeObjectURL(url);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000]/40 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">Import Students from CSV</h2>
                    <button
                        onClick={handleClose}
                        disabled={uploading}
                        className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
                    >
                        <FiX size={22} />
                    </button>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {/* Template download */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm text-blue-800 mb-2">
                            <strong>Required columns:</strong> rollNumber, name, passingOutYear, branch, cgpa, mobile, email
                        </p>
                        <p className="text-sm text-blue-700 mb-3">
                            Optional: gender, caste, backlogs, placementOpted, eligibilityStatus, attendance
                        </p>
                        <button
                            onClick={downloadTemplate}
                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                        >
                            <FiDownload size={14} />
                            Download Template
                        </button>
                    </div>

                    {/* Drop zone */}
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
                            dragOver
                                ? "border-blue-500 bg-blue-50"
                                : file
                                    ? "border-green-400 bg-green-50"
                                    : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                        }`}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv"
                            className="hidden"
                            onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFileSelect(f);
                            }}
                        />
                        {file ? (
                            <div className="flex items-center justify-center gap-3">
                                <FiFile className="text-green-600" size={24} />
                                <div className="text-left">
                                    <p className="text-sm font-medium text-gray-800">{file.name}</p>
                                    <p className="text-xs text-gray-500">
                                        {(file.size / 1024).toFixed(1)} KB — Click to change
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
                                <FiUpload className="mx-auto text-gray-400 mb-3" size={32} />
                                <p className="text-sm text-gray-600">
                                    Drag & drop a CSV file here, or <span className="text-blue-600 font-medium">browse</span>
                                </p>
                            </>
                        )}
                    </div>

                    {/* Error display */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                            <div className="flex items-start gap-2">
                                <FiAlertCircle className="text-red-500 mt-0.5 shrink-0" size={18} />
                                <pre className="text-sm text-red-700 whitespace-pre-wrap font-sans">{error}</pre>
                            </div>
                        </div>
                    )}

                    {/* Results display */}
                    {result && (
                        <div className="space-y-3">
                            <div className={`rounded-lg p-4 ${result.inserted > 0 ? "bg-green-50 border border-green-200" : "bg-yellow-50 border border-yellow-200"}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <FiCheckCircle className={result.inserted > 0 ? "text-green-600" : "text-yellow-600"} size={18} />
                                    <span className="font-medium text-gray-800">Upload Complete</span>
                                </div>
                                <div className="text-sm text-gray-700 space-y-1">
                                    <p>Total rows: <strong>{result.total}</strong></p>
                                    <p>Successfully inserted: <strong className="text-green-700">{result.inserted}</strong></p>
                                    {result.skipped > 0 && (
                                        <p>Skipped/failed: <strong className="text-red-600">{result.skipped}</strong></p>
                                    )}
                                </div>
                            </div>

                            {/* Row-level errors */}
                            {result.errors.length > 0 && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-h-40 overflow-y-auto">
                                    <p className="text-sm font-medium text-red-800 mb-2">Row errors:</p>
                                    <ul className="text-xs text-red-700 space-y-1">
                                        {result.errors.slice(0, 20).map((err, i) => (
                                            <li key={i}>
                                                <strong>Row {err.row}</strong>
                                                {err.rollNumber && ` (${err.rollNumber})`}: {err.message}
                                            </li>
                                        ))}
                                        {result.errors.length > 20 && (
                                            <li className="italic">...and {result.errors.length - 20} more errors</li>
                                        )}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
                    <button
                        onClick={handleClose}
                        disabled={uploading}
                        className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        {result ? "Close" : "Cancel"}
                    </button>
                    {!result && (
                        <button
                            onClick={handleUpload}
                            disabled={!file || uploading}
                            className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {uploading ? (
                                <>
                                    <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <FiUpload size={14} />
                                    Upload
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
