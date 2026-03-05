// src/app/recruitment/page.js
"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { useProcesses } from "@/context/DataContext";
import { LoadingTable } from "@/components/LoadingSkeleton";
import Layout from "@/components/Layout";
import Link from "next/link";

export default function RecruitmentProcessesPage() {
    const { data: processes, loading, error, refresh } = useProcesses();
    const [syncLoading, setSyncLoading] = useState(false);
    const [creatingProcessId, setCreatingProcessId] = useState<string | null>(
        null,
    );

    const handleSyncCompanies = async () => {
        try {
            setSyncLoading(true);
            toast.info("Syncing companies from EOIs...");

            const res = await fetch("/api/companies/sync", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message);
            } else {
                toast.error(data.message || "Failed to sync companies");
            }
        } catch (error) {
            console.error("Error syncing companies:", error);
            toast.error("Failed to sync companies: Network error");
        } finally {
            setSyncLoading(false);
        }
    };

    const handleCreateProcess = async (driveId: string) => {
        try {
            setCreatingProcessId(driveId);
            const response = await fetch("/api/recruitment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ driveId }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Recruitment process created successfully");
                refresh(); // Refresh the processes list
            } else {
                toast.error(
                    data.message || "Failed to create recruitment process",
                );
            }
        } catch (error) {
            console.error("Error creating recruitment process:", error);
            toast.error(
                "An error occurred while creating the recruitment process",
            );
        } finally {
            setCreatingProcessId(null);
        }
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">
                    Recruitment Processes
                </h1>
                <div className="flex space-x-2">
                    <button
                        onClick={handleSyncCompanies}
                        disabled={syncLoading || loading}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                    >
                        {syncLoading ? "Syncing..." : "Sync Companies"}
                    </button>
                    <Link href="/admin/drives">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                            Manage Drives
                        </button>
                    </Link>
                </div>
            </div>

            {loading && <LoadingTable />}

            {error && (
                <div className="p-4 mb-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    <p className="font-semibold">Error loading processes</p>
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {!loading && processes.length === 0 ? (
                <div className="p-8 bg-white rounded-lg shadow text-center">
                    <p className="text-gray-600 mb-4">
                        No recruitment processes found.
                    </p>
                    <Link
                        href="/admin/drives"
                        className="text-blue-500 hover:underline"
                    >
                        Go to Drive management to create a process
                    </Link>
                </div>
            ) : (
                !loading && (
                    <div className="bg-white shadow-md rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Company
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Job Title
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Rounds
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {processes.map((process) => (
                                        <tr
                                            key={process._id}
                                            className="hover:bg-gray-50 transition"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {(process as any).drive?.company
                                                    ?.name || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {(process as any).drive
                                                    ?.jobTitle ||
                                                    (process as any).drive
                                                        ?.type ||
                                                    "N/A"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span
                                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        process.status ===
                                                        "active"
                                                            ? "bg-green-100 text-green-800"
                                                            : "bg-blue-100 text-blue-800"
                                                    }`}
                                                >
                                                    {process.status === "active"
                                                        ? "Active"
                                                        : "Completed"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {process.rounds
                                                    ? process.rounds.length
                                                    : 0}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <Link
                                                    href={`/admin/recruitment/${process._id}`}
                                                >
                                                    <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition">
                                                        Manage
                                                    </button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            )}
        </Layout>
    );
}
