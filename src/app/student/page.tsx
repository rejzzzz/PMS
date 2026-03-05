"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

interface EOI {
    companyName?: string;
    jobTitle?: string;
    drive?: {
        company?: { name: string };
        jobTitle?: string;
        type?: string;
    };
}

interface Application {
    _id: string;
    status: string;
    currentRound?: string;
    createdAt: string;
    eoi?: EOI;
}

export default function StudentDashboard() {
    const { data: session, status } = useSession();
    const [processes, setProcesses] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // State for statistics
    const [stats, setStats] = useState({
        totalApplied: 0,
        pending: 0,
        shortlisted: 0,
        rejected: 0,
        placed: 0,
    });

    // Add a useEffect to redirect if not authenticated or if admin
    useEffect(() => {
        if (status === "unauthenticated") {
            window.location.href = "/login";
        } else if (
            status === "authenticated" &&
            session?.user?.role === "admin"
        ) {
            window.location.href = "/";
        }
    }, [status, session]);

    // Fetch data on component mount
    useEffect(() => {
        const fetchData = async () => {
            // Only fetch if authenticated as student
            if (status !== "authenticated" || session?.user?.role !== "student")
                return;

            try {
                // Fetch student dashboard data
                const response = await fetch("/api/student/dashboard");

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(
                        errorData.message ||
                            `HTTP error! status: ${response.status}`,
                    );
                }

                const data = await response.json();

                if (data.success && data.data) {
                    const { applications } = data.data;

                    // Set active processes (applications that are not completed/rejected)
                    // Note: This logic might need adjustment based on how "active" is defined for a student
                    const activeApps = applications.filter(
                        (app: Application) =>
                            app.status === "active" || app.status === "applied",
                    );
                    setProcesses(activeApps);

                    // Calculate stats
                    const totalApplied = applications.length;
                    const pending = applications.filter(
                        (app: Application) =>
                            app.status === "applied" ||
                            app.status === "shortlisted",
                    ).length;
                    const shortlisted = applications.filter(
                        (app: Application) => app.status === "shortlisted",
                    ).length;
                    const rejected = applications.filter(
                        (app: Application) => app.status === "rejected",
                    ).length;
                    const placed = applications.filter(
                        (app: Application) =>
                            app.status === "offered" || app.status === "placed",
                    ).length;

                    setStats({
                        totalApplied,
                        pending,
                        shortlisted,
                        rejected,
                        placed,
                    });
                }
            } catch (err: any) {
                console.error("Error fetching data:", err);
                setError(err.message || "An unknown error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [status, session]);

    // Function to format date for display
    const formatDate = (dateString: string | Date | undefined) => {
        if (!dateString) return "N/A";
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        };
        return new Date(dateString).toLocaleDateString("en-US", options);
    };

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                {/* Dashboard Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Student Dashboard
                    </h1>
                    <Link
                        href="/student/applications"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                        View My Applications
                    </Link>
                </div>

                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-blue-50 shadow-md rounded-lg p-6 border border-blue-100">
                        <div className="text-blue-700 text-sm font-medium">
                            Total Applied
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.totalApplied || 0}
                        </div>
                    </div>

                    <div className="bg-yellow-50 shadow-md rounded-lg p-6 border border-yellow-100">
                        <div className="text-yellow-700 text-sm font-medium">
                            Pending / Shortlisted
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {(stats.pending || 0) + (stats.shortlisted || 0)}
                        </div>
                    </div>

                    <div className="bg-red-50 shadow-md rounded-lg p-6 border border-red-100">
                        <div className="text-red-700 text-sm font-medium">
                            Rejected
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.rejected || 0}
                        </div>
                    </div>

                    <div className="bg-green-50 shadow-md rounded-lg p-6 border border-green-100">
                        <div className="text-green-700 text-sm font-medium">
                            Placed / Offered
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.placed || 0}
                        </div>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div
                        className={`${error.includes("Student profile not found") ? "bg-yellow-50 border-yellow-400 text-yellow-700" : "bg-red-100 border-red-400 text-red-700"} border px-4 py-3 rounded relative`}
                        role="alert"
                    >
                        {error.includes("Student profile not found") ? (
                            <div>
                                <strong className="font-bold">
                                    Profile Not Setup:
                                </strong>
                                <span className="block sm:inline">
                                    {" "}
                                    Your student profile has not been created in
                                    the database yet. Please contact the
                                    administrator to import your details.
                                </span>
                            </div>
                        ) : (
                            <div>
                                <strong className="font-bold">Error:</strong>
                                <span className="block sm:inline">
                                    {" "}
                                    {error}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="flex justify-center items-center p-8">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                    </div>
                )}

                {/* Applications Section */}
                {!loading && !error && (
                    <div>
                        <h2 className="text-xl font-semibold mb-4 text-gray-900">
                            Your Applications
                        </h2>
                        {processes.length === 0 ? (
                            <div className="bg-white shadow-md rounded-lg p-8 text-center border border-gray-200">
                                <p className="text-gray-600">
                                    You haven&apos;t applied to any companies
                                    yet.
                                </p>
                            </div>
                        ) : (
                            <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Company / Role
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Current Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Round
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Date Applied
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {processes.map(
                                                (app: Application) => (
                                                    <tr key={app._id}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="font-medium text-gray-900">
                                                                {app.eoi?.drive
                                                                    ?.company
                                                                    ?.name ||
                                                                    app.eoi
                                                                        ?.companyName ||
                                                                    "Unknown Company"}
                                                            </div>
                                                            <div className="text-sm text-gray-600">
                                                                {app.eoi?.drive
                                                                    ?.jobTitle ||
                                                                    app.eoi
                                                                        ?.drive
                                                                        ?.type ||
                                                                    app.eoi
                                                                        ?.jobTitle ||
                                                                    "Unknown Role"}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span
                                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                    app.status ===
                                                                        "placed" ||
                                                                    app.status ===
                                                                        "offered"
                                                                        ? "bg-green-100 text-green-800"
                                                                        : app.status ===
                                                                            "rejected"
                                                                          ? "bg-red-100 text-red-800"
                                                                          : app.status ===
                                                                              "shortlisted"
                                                                            ? "bg-yellow-100 text-yellow-800"
                                                                            : "bg-blue-100 text-blue-800"
                                                                }`}
                                                            >
                                                                {app.status
                                                                    .charAt(0)
                                                                    .toUpperCase() +
                                                                    app.status.slice(
                                                                        1,
                                                                    )}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                            {app.currentRound ||
                                                                "Initial Application"}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                            {formatDate(
                                                                app.createdAt,
                                                            )}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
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
                        transform: rotate(360deg);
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
