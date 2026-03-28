// src/app/companies/page.js
"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { useCompanies } from "@/context/DataContext";
import { LoadingTable } from "@/components/LoadingSkeleton";
import Layout from "@/components/Layout";
import { useRouter } from "next/navigation";

export default function CompaniesPage() {
    const { data: companies, loading, error } = useCompanies();
    const router = useRouter();
    const [syncLoading, setSyncLoading] = useState(false);

    const handleSyncCompanies = async () => {
        try {
            setSyncLoading(true);
            toast.info("Syncing companies from EOIs...");
            const res = await fetch("/api/companies/sync", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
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

    const handleViewDetails = (companyId) => {
        router.push(`/companies/${companyId}`);
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Companies</h1>
                <button
                    onClick={handleSyncCompanies}
                    disabled={syncLoading || loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                    {syncLoading ? "Syncing..." : "Sync Companies from EOIs"}
                </button>
            </div>

            {loading && <LoadingTable />}

            {error && (
                <div className="p-4 mb-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    <p className="font-semibold">Error loading companies</p>
                    <p className="text-sm">{error?.message}</p>
                </div>
            )}

            {!loading && companies.length === 0 ? (
                <div className="p-8 bg-white rounded-lg shadow text-center">
                    <p className="text-gray-600 mb-4">No companies found</p>
                    <button
                        onClick={handleSyncCompanies}
                        disabled={syncLoading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        Sync from EOIs
                    </button>
                </div>
            ) : (
                !loading && (
                    <div className="bg-white shadow-md rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Company Name
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Website
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Address
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {companies.map((company) => (
                                        <tr
                                            key={company._id}
                                            className="hover:bg-gray-50 transition"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {company.name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {company.website || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {company.address || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <button
                                                    onClick={() =>
                                                        handleViewDetails(
                                                            company._id,
                                                        )
                                                    }
                                                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition"
                                                >
                                                    View
                                                </button>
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
