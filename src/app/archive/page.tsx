"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Layout from "@/components/Layout";

export default function ArchivePage() {
    const [processes, setProcesses] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch all EOI data
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch all EOIs including old ones
                const response = await fetch("/api/eoi?includeOld=true");

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();

                if (data.success && data.data) {
                    setProcesses(data.data);
                }
            } catch (err) {
                console.error("Error fetching data:", err);
                setError(err instanceof Error ? err.message : "Unknown error");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Function to format date for display
    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "short",
            day: "numeric",
        };
        return new Date(dateString).toLocaleDateString("en-US", options);
    };

    const handleCloseForm = async (processId: string) => {
        try {
            // Confirm before closing
            if (
                !confirm(
                    "Are you sure you want to close this form? Students will no longer be able to submit responses."
                )
            ) {
                return;
            }

            // Call API to update status
            const response = await fetch(`/api/eoi/${processId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "completed" }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to close form");
            }

            // Update local state
            setProcesses((prev) =>
                prev.map((p) =>
                    p._id === processId
                        ? {
                            ...p,
                            status: "completed",
                            completedAt: new Date().toISOString(),
                        }
                        : p
                )
            );

            alert("Form closed successfully!");
        } catch (err) {
            console.error("Error closing form:", err);
            alert(`Failed to close form: ${err instanceof Error ? err.message : "Unknown error"}`);
        }
    };

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                        All Recruitment Drives Archive
                    </h1>
                    <Link href="/" legacyBehavior>
                        <a className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                            Back to Dashboard
                        </a>
                    </Link>
                </div>

                {/* Error message */}
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 dark:bg-red-900 dark:text-red-100">
                        <p>{error}</p>
                    </div>
                )}

                {/* Loading indicator */}
                {loading && (
                    <div className="flex justify-center items-center p-8">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12"></div>
                    </div>
                )}

                {/* Process List */}
                {!loading && processes.length > 0 ? (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                        >
                                            Company / Position
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                        >
                                            Type
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                        >
                                            Deadline
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                        >
                                            Status
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                        >
                                            Form Link
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                        >
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {processes.map((process) => (
                                        <tr
                                            key={process._id}
                                            className={
                                                process.status === "completed"
                                                    ? "bg-gray-50 dark:bg-gray-700/50"
                                                    : ""
                                            }
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    {process.drive?.company?.name || process.companyName}
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    {process.drive?.jobTitle || process.jobTitle}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                {process.drive?.type || process.type}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="text-gray-500 dark:text-gray-400">
                                                    {formatDate(
                                                        process.deadline
                                                    )}
                                                </div>
                                                {process.status ===
                                                    "completed" &&
                                                    process.completedAt && (
                                                        <div className="text-xs text-gray-400 dark:text-gray-500">
                                                            Completed:{" "}
                                                            {formatDate(
                                                                process.completedAt
                                                            )}
                                                        </div>
                                                    )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${process.status ===
                                                        "active"
                                                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                                                        : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                                                        }`}
                                                >
                                                    {process.status === "active"
                                                        ? "Active"
                                                        : "Completed"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                                {process.formLink ? (
                                                    <a
                                                        href={process.formLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline"
                                                    >
                                                        Open Form
                                                    </a>
                                                ) : (
                                                    <span>No form</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <Link
                                                    href={`/eoi/${process._id}/responses`}
                                                >
                                                    <span className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 cursor-pointer">
                                                        View Responses
                                                    </span>
                                                </Link>
                                                {process.status ===
                                                    "active" && (
                                                        <button
                                                            onClick={() =>
                                                                handleCloseForm(
                                                                    process._id
                                                                )
                                                            }
                                                            className="ml-4 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
                                                        >
                                                            Close Form
                                                        </button>
                                                    )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : !loading ? (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
                        <p className="text-gray-500 dark:text-gray-400">
                            No recruitment drives found.
                        </p>
                    </div>
                ) : null}
            </div>

            <style jsx>{`
                .loader {
                    border-top-color: #3498db;
                    -webkit-animation: spinner 1.5s linear infinite;
                    animation: spinner 1.5s linear infinite;
                }

                @-webkit-keyframes spinner {
                    0% {
                        -webkit-transform: rotate(0deg);
                    }
                    100% {
                        -webkit-transform: rotate(360deg);
                    }
                }

                @keyframes spinner {
                    0% {
                        transform: rotate(0deg);
                    }
                    100% {
                        transform: rotate(360deg);
                    }
                }
            `}</style>
        </Layout>
    );
}
