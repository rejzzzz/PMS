"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import Link from "next/link";

export default function FixFormsPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleFixForms = async () => {
        setLoading(true);
        setResult(null);
        setError(null);

        try {
            const response = await fetch("/api/eoi/fix-ids");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fix form IDs");
            }

            setResult(data);
        } catch (err) {
            console.error("Error fixing forms:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        Fix Form IDs
                    </h1>
                    <Link
                        href="/"
                        className="px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-white rounded-md hover:bg-gray-300"
                    >
                        Back to Dashboard
                    </Link>
                </div>

                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                    <p className="mb-6 text-gray-700 dark:text-gray-300">
                        This utility will fix EOIs with missing form IDs by
                        extracting them from form links. This repair is needed
                        when you see &quot;No form ID associated with this
                        EOI&quot; errors.
                    </p>

                    <button
                        onClick={handleFixForms}
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 disabled:opacity-50"
                    >
                        {loading ? "Fixing..." : "Fix Form IDs"}
                    </button>

                    {error && (
                        <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                            <p className="font-medium">Error:</p>
                            <p>{error}</p>
                        </div>
                    )}

                    {result && (
                        <div className="mt-4">
                            <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
                                <p className="font-medium">{result.message}</p>
                                <p className="mt-1">
                                    Processed {result.results?.processed || 0}{" "}
                                    EOIs, fixed {result.results?.fixed || 0}{" "}
                                    missing form IDs
                                </p>
                            </div>

                            {result.results?.details?.length > 0 && (
                                <div className="mt-4 border rounded overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Company Name
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Job Title
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Extracted Form ID
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {result.results.details.map(
                                                (eoi) => (
                                                    <tr key={eoi.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {eoi.drive?.company?.name || "N/A"}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {eoi.drive?.jobTitle || "N/A"}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                                            {eoi.extracted}
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
