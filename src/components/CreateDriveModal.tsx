"use client";

import { useState } from "react";

interface CreateDriveModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const BATCHES = ["2021", "2022", "2023", "2024", "2025"];

export default function CreateDriveModal({
    isOpen,
    onClose,
    onSuccess,
}: CreateDriveModalProps) {
    const [formData, setFormData] = useState({
        companyName: "",
        jobTitle: "",
        batches: [] as string[],
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isValid =
        formData.companyName &&
        formData.jobTitle &&
        formData.batches.length > 0;

    const handleBatchToggle = (batch: string) => {
        setFormData((prev) => ({
            ...prev,
            batches: prev.batches.includes(batch)
                ? prev.batches.filter((b) => b !== batch)
                : [...prev.batches, batch],
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;

        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/drive", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    type: "Internship",
                    minCgpa: 0,
                    maxBacklogs: 999,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(
                    data.message || data.error || "Failed to create drive",
                );
            }

            setFormData({ companyName: "", jobTitle: "", batches: [] });
            onSuccess();
            onClose();
        } catch (err: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-[#000]/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Create New Drive</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">
                            Company Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.companyName}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    companyName: e.target.value,
                                })
                            }
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">
                            Job Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.jobTitle}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    jobTitle: e.target.value,
                                })
                            }
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">
                            Batches <span className="text-red-500">*</span>{" "}
                            (select at least one)
                        </label>
                        <div className="flex flex-wrap gap-3">
                            {BATCHES.map((batch) => (
                                <label
                                    key={batch}
                                    className="flex items-center"
                                >
                                    <input
                                        type="checkbox"
                                        checked={formData.batches.includes(
                                            batch,
                                        )}
                                        onChange={() =>
                                            handleBatchToggle(batch)
                                        }
                                        className="mr-2"
                                    />
                                    {batch}
                                </label>
                            ))}
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 p-2 bg-red-100 text-red-700 rounded text-sm">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border rounded hover:bg-gray-100"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!isValid || loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating..." : "Create Drive"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
