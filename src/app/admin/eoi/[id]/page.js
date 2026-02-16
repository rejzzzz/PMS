// src/app/eoi/[id]/page.js
"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import Link from "next/link";
import { toast } from "react-toastify";

export default function ViewEOIPage({ params: paramsPromise }) {
    const params = use(paramsPromise);
    const router = useRouter();
    const [eoi, setEoi] = useState(null);
    const [loading, setLoading] = useState(true);
    const [convertingToProcess, setConvertingToProcess] = useState(false);

    // Extract id to a local variable to avoid the dependency array issue
    const eoiId = params?.id;

    useEffect(() => {
        const fetchEOI = async () => {
            if (!eoiId) return;

            try {
                const res = await fetch(`/api/eoi/${eoiId}`);
                const data = await res.json();

                if (data.success) {
                    setEoi(data.data);
                } else {
                    toast.error(data.message || "Failed to fetch EOI details");
                }
            } catch (error) {
                console.error("Error fetching EOI:", error);
                toast.error("Error loading EOI details");
            } finally {
                setLoading(false);
            }
        };

        fetchEOI();
    }, [eoiId]); // Use the local variable instead of params.id

    const convertToRecruitmentProcess = async () => {
        if (!eoi?._id) return;

        try {
            setConvertingToProcess(true);
            const response = await fetch("/api/recruitment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ eoiId: eoi._id }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Recruitment process created successfully");
                router.push(`/recruitment/${data.data._id}`);
            } else {
                toast.error(data.message || "Failed to create recruitment process");
            }
        } catch (error) {
            console.error("Error creating recruitment process:", error);
            toast.error("An error occurred while creating the recruitment process");
        } finally {
            setConvertingToProcess(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="animate-pulse p-6 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    Loading EOI details...
                </div>
            </Layout>
        );
    }

    if (!eoi) {
        return (
            <Layout>
                <div className="p-6 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
                    EOI not found. It may have been deleted or the ID is
                    incorrect.
                    <div className="mt-4">
                        <Link
                            href="/eoi"
                            className="text-blue-500 hover:underline"
                        >
                            Go back to EOI Management
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                    EOI Details
                </h1>
                <div className="flex space-x-2">
                    <button
                        onClick={() => router.push("/eoi")}
                        className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
                    >
                        Back
                    </button>
                    <button
                        onClick={convertToRecruitmentProcess}
                        disabled={convertingToProcess}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                    >
                        {convertingToProcess
                            ? "Creating..."
                            : "Create Recruitment Process"}
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                            Company & Job Details
                        </h2>
                        <dl className="grid grid-cols-1 gap-4">
                            <div>
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Company Name
                                </dt>
                                <dd className="mt-1 text-lg text-gray-900 dark:text-gray-100">
                                    {eoi.companyName}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Job Title
                                </dt>
                                <dd className="mt-1 text-lg text-gray-900 dark:text-gray-100">
                                    {eoi.jobTitle}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Employment Type
                                </dt>
                                <dd className="mt-1 text-lg text-gray-900 dark:text-gray-100">
                                    {eoi.employmentType || "Not specified"}
                                </dd>
                            </div>
                            {eoi.stipend && (
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Stipend
                                    </dt>
                                    <dd className="mt-1 text-lg text-gray-900 dark:text-gray-100">
                                        {eoi.stipend}
                                    </dd>
                                </div>
                            )}
                            {eoi.ctc && (
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        CTC
                                    </dt>
                                    <dd className="mt-1 text-lg text-gray-900 dark:text-gray-100">
                                        {eoi.ctc}
                                    </dd>
                                </div>
                            )}
                            {eoi.workLocation && (
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Work Location
                                    </dt>
                                    <dd className="mt-1 text-lg text-gray-900 dark:text-gray-100">
                                        {eoi.workLocation}
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                            Application Status
                        </h2>
                        <dl className="grid grid-cols-1 gap-4">
                            <div>
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Form Status
                                </dt>
                                <dd className="mt-1 text-lg">
                                    <span
                                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            eoi.formClosed
                                                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                                : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                        }`}
                                    >
                                        {eoi.formClosed ? "Closed" : "Open"}
                                    </span>
                                </dd>
                            </div>
                            {eoi.formLink && (
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Application Form
                                    </dt>
                                    <dd className="mt-1">
                                        <a
                                            href={eoi.formLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            Open Form
                                        </a>
                                    </dd>
                                </div>
                            )}
                            {eoi.formId && (
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Form ID
                                    </dt>
                                    <dd className="mt-1 text-sm font-mono text-gray-900 dark:text-gray-100">
                                        {eoi.formId}
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </div>
                </div>

                {eoi.jobDescription && (
                    <div className="mt-6">
                        <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-200">
                            Job Description
                        </h2>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                {eoi.jobDescription}
                            </p>
                        </div>
                    </div>
                )}

                {eoi.aboutCompany && (
                    <div className="mt-6">
                        <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-200">
                            About Company
                        </h2>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                {eoi.aboutCompany}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
