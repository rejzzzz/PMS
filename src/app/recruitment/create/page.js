// src/app/recruitment/create/page.js
"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Layout from "@/components/Layout";

export default function CreateRecruitmentProcess() {
    const router = useRouter();

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-2xl font-bold mb-6">
                    Create Recruitment Process
                </h1>

                <Suspense fallback={<div>Loading parameters...</div>}>
                    <RecruitmentProcessForm />
                </Suspense>
            </div>
        </Layout>
    );
}

// Extract the part using useSearchParams into a separate client component
function RecruitmentProcessForm() {
    const searchParams = useSearchParams();
    const eoiId = searchParams.get("eoiId");

    const [loading, setLoading] = useState(true);
    const [eoiData, setEoiData] = useState(null);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        companyName: "",
        jobTitle: "",
        employmentType: "",
    });

    useEffect(() => {
        const fetchEOIData = async () => {
            if (!eoiId) {
                setError("No EOI ID provided");
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(`/api/eoi/${eoiId}`);
                const data = await res.json();

                if (data.success && data.data) {
                    setEoiData(data.data);
                    setFormData({
                        companyName: data.data.companyName || "",
                        jobTitle: data.data.jobTitle || "",
                        employmentType: data.data.type || "",
                    });
                } else {
                    setError("Failed to load EOI data");
                }
            } catch (err) {
                setError("An error occurred while fetching EOI data");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchEOIData();
    }, [eoiId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const process = {
                eoi: eoiId,
                companyName: formData.companyName,
                jobTitle: formData.jobTitle,
                employmentType: formData.employmentType,
                // Add initial resume shortlisting round
                rounds: [
                    {
                        name: "Resume Shortlisting",
                        description: "Initial resume screening round",
                        status: "pending",
                    },
                ],
            };

            const res = await fetch("/api/recruitment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(process),
            });

            const data = await res.json();

            if (data.success) {
                router.push(`/recruitment/${data.data._id}`);
            } else {
                setError(
                    data.message || "Failed to create recruitment process"
                );
            }
        } catch (err) {
            setError("An error occurred while creating the process");
            console.error(err);
        }
    };

    if (loading) {
        return (
            <div className="animate-pulse p-6 bg-gray-100 dark:bg-gray-700 rounded-lg">
                Loading...
            </div>
        );
    }

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                    Create Recruitment Process
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    This will set up the recruitment process for your EOI
                </p>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Company Name
                            </label>
                            <input
                                type="text"
                                name="companyName"
                                value={formData.companyName}
                                onChange={handleChange}
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Job Title
                            </label>
                            <input
                                type="text"
                                name="jobTitle"
                                value={formData.jobTitle}
                                onChange={handleChange}
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Employment Type
                            </label>
                            <select
                                name="employmentType"
                                value={formData.employmentType}
                                onChange={handleChange}
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="">Select Type</option>
                                <option value="SLP+FTE">
                                    SLP+FTE (Performance Based)
                                </option>
                                <option value="SLP Only">SLP Only</option>
                                <option value="FTE Only">FTE Only</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-6 bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                        <h3 className="mb-2 font-medium">
                            Process Information
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            A new recruitment process will be created with an
                            initial &quot;Resume Shortlisting&quot; round. You
                            can add more rounds after creation.
                        </p>
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Create Process
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
