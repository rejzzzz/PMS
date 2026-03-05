// src/app/companies/[id]/page.js
"use client";

import { useState, useEffect, use } from "react";
import { toast } from "react-toastify";
import Layout from "@/components/Layout";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function CompanyDetailsPage({
    params: paramsPromise,
}: {
    params: Promise<{ id: string }>;
}) {
    const params = use(paramsPromise);
    const { id } = params;
    const [company, setCompany] = useState(null);
    const [recruitmentHistory, setRecruitmentHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCompanyDetails();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchCompanyDetails = async () => {
        try {
            setLoading(true);

            // Fetch company details
            const companyRes = await fetch(`/api/companies/${id}`);
            const companyData = await companyRes.json();

            if (!companyData.success) {
                toast.error("Failed to load company details");
                return;
            }

            setCompany(companyData.data);

            // Fetch recruitment history
            const historyRes = await fetch(
                `/api/companies/${id}/recruitment-history`,
            );
            const historyData = await historyRes.json();

            if (historyData.success) {
                setRecruitmentHistory(historyData.data);
            } else {
                toast.error("Failed to load recruitment history");
            }
        } catch (error) {
            console.error("Error fetching company details:", error);
            toast.error("Error loading company information");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProcess = async (driveId) => {
        try {
            const res = await fetch("/api/recruitment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ driveId }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success("Recruitment process created successfully");
                // Refresh the page to show the new process
                window.location.reload();
            } else {
                toast.error(
                    data.message || "Failed to create recruitment process",
                );
            }
        } catch (error) {
            console.error("Error creating recruitment process:", error);
            toast.error("Failed to create recruitment process");
        }
    };

    const handleSyncEOIs = async (companyName) => {
        try {
            toast.info(`Looking for EOIs related to ${companyName}...`);

            const res = await fetch("/api/companies/sync-eois", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ companyName }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message);
                // Refresh the page
                fetchCompanyDetails();
            } else {
                toast.error(data.message || "Failed to find related EOIs");
            }
        } catch (error) {
            console.error("Error syncing EOIs:", error);
            toast.error("Failed to sync related EOIs");
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="animate-pulse p-6 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    Loading company details...
                </div>
            </Layout>
        );
    }

    if (!company) {
        return (
            <Layout>
                <div className="p-6 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg">
                    <h2 className="text-xl font-bold mb-3">
                        Company Not Found
                    </h2>
                    <p>The company you are looking for does not exist.</p>
                    <div className="mt-4">
                        <Link href="/admin/companies">
                            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                Back to Companies
                            </button>
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="mb-6 flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                    {company.name}
                </h1>
                <Link href="/admin/companies">
                    <button className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600">
                        Back to Companies
                    </button>
                </Link>
            </div>

            {/* Company Info Section */}
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                    Company Information
                </h2>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {company.website && (
                        <div>
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Website
                            </dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-200">
                                <a
                                    href={
                                        company.website.startsWith("http")
                                            ? company.website
                                            : `https://${company.website}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline"
                                >
                                    {company.website}
                                </a>
                            </dd>
                        </div>
                    )}

                    {company.linkedinUrl && (
                        <div>
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                LinkedIn
                            </dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-200">
                                <a
                                    href={
                                        company.linkedinUrl.startsWith("http")
                                            ? company.linkedinUrl
                                            : `https://${company.linkedinUrl}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline"
                                >
                                    {company.linkedinUrl}
                                </a>
                            </dd>
                        </div>
                    )}

                    {company.address && (
                        <div className="md:col-span-2">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Address
                            </dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-200">
                                {company.address}
                            </dd>
                        </div>
                    )}

                    {company.description && (
                        <div className="md:col-span-2">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Description
                            </dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-200">
                                {company.description}
                            </dd>
                        </div>
                    )}
                </dl>
            </div>

            {/* Recruitment History Section */}
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                    Recruitment History
                </h2>

                {recruitmentHistory.length === 0 ? (
                    <div className="p-6 text-center">
                        <p className="text-gray-500 dark:text-gray-400 mb-4">
                            No recruitment history found for this company.
                        </p>
                        <div className="flex justify-center">
                            <button
                                onClick={() => handleSyncEOIs(company.name)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                Find Related EOIs
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                        Job Title
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                        CTC/Stipend
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {recruitmentHistory.map((item) => (
                                    <tr key={item._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                            {formatDate(item.createdAt)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                            {item.jobTitle}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                            {item.ctc ||
                                                item.stipend ||
                                                "Not specified"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${item.isEoiOnly
                                                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                                        : item.status ===
                                                            "active"
                                                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                                            : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                                    }`}
                                            >
                                                {item.isEoiOnly
                                                    ? "EOI Only"
                                                    : item.status === "active"
                                                        ? "In Progress"
                                                        : "Completed"}
                                            </span>
                                            <div className="text-xs mt-1 text-gray-500">
                                                Hired: Not yet made
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {!item.isEoiOnly ? (
                                                <Link
                                                    href={`/admin/recruitment/${item._id}`}
                                                >
                                                    <button className="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 rounded-md hover:bg-blue-200 dark:hover:bg-blue-800">
                                                        View Process
                                                    </button>
                                                </Link>
                                            ) : (
                                                <button
                                                    onClick={() =>
                                                        handleCreateProcess(
                                                            item.driveId ||
                                                            item.eoiId,
                                                        )
                                                    }
                                                    className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 rounded-md hover:bg-green-200 dark:hover:bg-green-800"
                                                >
                                                    Create Process
                                                </button>
                                            )}
                                            {(item.driveId || item.eoiId) && (
                                                <Link
                                                    href={`/admin/drives/${item.driveId || item.eoiId}`}
                                                >
                                                    <button className="ml-2 px-3 py-1 bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 rounded-md hover:bg-purple-200 dark:hover:bg-purple-800">
                                                        View Drive
                                                    </button>
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    );
}
