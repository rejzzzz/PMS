// src/app/eoi/page.js
"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import Link from "next/link";
import { toast } from "react-toastify";
import { useEOIs } from "@/context/DataContext";
import { LoadingTable } from "@/components/LoadingSkeleton";
import { useRouter } from "next/navigation";

export default function EOIPage() {
    const { data: eois, loading, error } = useEOIs();
    const router = useRouter();
    const [convertingId, setConvertingId] = useState(null);

    const convertToRecruitment = async (eoiId) => {
        try {
            setConvertingId(eoiId);
            const response = await fetch("/api/recruitment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ eoiId }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Recruitment process created successfully");
                router.push(`/recruitment/${data.data._id}`);
            } else {
                toast.error(
                    data.message || "Failed to create recruitment process"
                );
            }
        } catch (error) {
            console.error("Error creating recruitment process:", error);
            toast.error(
                "An error occurred while creating the recruitment process"
            );
        } finally {
            setConvertingId(null);
        }
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                    EOI Management
                </h1>
                <Link href="/create-eoi">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                        Create New EOI
                    </button>
                </Link>
            </div>

            {loading && <LoadingTable />}

            {error && (
                <div className="p-4 mb-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 rounded-lg">
                    <p className="font-semibold">Error loading EOIs</p>
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {!loading && eois.length === 0 ? (
                <div className="p-8 bg-white dark:bg-gray-800 rounded-lg shadow text-center">
                    <p className="text-gray-600 dark:text-gray-400 mb-4">No EOIs found</p>
                    <Link href="/create-eoi">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                            Create your first EOI
                        </button>
                    </Link>
                </div>
            ) : (
                !loading && (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Company
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Job Title
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Form Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {eois.map((eoi) => (
                                        <tr key={eoi._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                                                {eoi.companyName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                                {eoi.jobTitle}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                                {eoi.status || "Draft"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span
                                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        eoi.formClosed
                                                            ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                                            : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                                    }`}
                                                >
                                                    {eoi.formClosed
                                                        ? "Closed"
                                                        : "Open"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="flex space-x-2">
                                                    <Link
                                                        href={`/eoi/${eoi._id}`}
                                                    >
                                                        <button className="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 rounded-md hover:bg-blue-200 dark:hover:bg-blue-800 transition">
                                                            View
                                                        </button>
                                                    </Link>
                                                    <button
                                                        onClick={() =>
                                                            convertToRecruitment(
                                                                eoi._id
                                                            )
                                                        }
                                                        disabled={convertingId === eoi._id}
                                                        className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 rounded-md hover:bg-green-200 dark:hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                                                    >
                                                        {convertingId === eoi._id ? "Creating..." : "Create Process"}
                                                    </button>
                                                </div>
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
