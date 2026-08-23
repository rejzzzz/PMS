// src/components/StudentReportView.js
import { useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function StudentReportView({ student, reportData }) {
    const [activeTab, setActiveTab] = useState("overview");
    const { applications, stats } = reportData;

    // Format data for charts
    const pendingCount = Math.max(0, stats.totalApplications - (stats.shortlisted + stats.rejected + stats.selected));

    const applicationStatusData = {
        labels: ["Shortlisted", "Rejected", "Selected", "Pending"],
        datasets: [
            {
                label: "Application Status",
                data: [
                    stats.shortlisted,
                    stats.rejected,
                    stats.selected,
                    pendingCount,
                ],
                backgroundColor: [
                    "#10B981", // Emerald
                    "#EF4444", // Red
                    "#8B5CF6", // Violet
                    "#94A3B8", // Slate
                ],
                hoverBackgroundColor: [
                    "#059669",
                    "#DC2626",
                    "#7C3AED",
                    "#64748B",
                ],
                borderColor: "#ffffff",
                borderWidth: 2,
            },
        ],
    };

    // Format data for round progression pie chart
    const roundProgressionData = {
        labels: [
            "Resume Shortlisted",
            "OA Cleared",
            "Technical Cleared",
            "HR Cleared",
            "Final Selection",
        ],
        datasets: [
            {
                label: "Rounds Cleared",
                data: [
                    applications.filter((a) =>
                        a.rounds.some(
                            (r) =>
                                r.type === "resume" &&
                                r.studentStatus === "shortlisted"
                        )
                    ).length,
                    applications.filter((a) =>
                        a.rounds.some(
                            (r) =>
                                r.type === "oa" &&
                                r.studentStatus === "shortlisted"
                        )
                    ).length,
                    applications.filter((a) =>
                        a.rounds.some(
                            (r) =>
                                r.type === "technical" &&
                                r.studentStatus === "shortlisted"
                        )
                    ).length,
                    applications.filter((a) =>
                        a.rounds.some(
                            (r) =>
                                r.type === "hr" &&
                                r.studentStatus === "shortlisted"
                        )
                    ).length,
                    applications.filter((a) =>
                        a.rounds.some(
                            (r) =>
                                r.type === "final" &&
                                r.studentStatus === "selected"
                        )
                    ).length,
                ],
                backgroundColor: [
                    "#F97316", // Orange
                    "#6B7280", // Gray
                    "#A855F7", // Purple
                    "#EAB308", // Yellow
                    "#14B8A6", // Teal
                ],
                hoverBackgroundColor: [
                    "#EA580C",
                    "#4B5563",
                    "#9333EA",
                    "#CA8A04",
                    "#0D9488",
                ],
                borderColor: "#ffffff",
                borderWidth: 2,
            },
        ],
    };

    // Format data for Employment Type Bar Chart
    const employmentTypes = [...new Set(applications.map((a) => a.employmentType || "Other"))];
    const employmentTypeData = {
        labels: employmentTypes,
        datasets: [
            {
                label: "Applications by Type",
                data: employmentTypes.map((type) =>
                    applications.filter((a) => (a.employmentType || "Other") === type).length
                ),
                backgroundColor: "#6366F1", // Indigo
                hoverBackgroundColor: "#4F46E5",
                borderRadius: 6,
            },
        ],
    };

    return (
        <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
            {/* Student Information Header */}
            <div className="px-6 py-4 border-b border-gray-200 bg-orange-50">
                <h2 className="text-2xl font-bold text-gray-900">
                    {student?.name || "Unknown"} ({student?.rollNumber || "N/A"})
                </h2>
                <div className="flex flex-wrap gap-4 mt-2">
                    <p className="text-gray-700">
                        <span className="font-medium">Branch:</span>{" "}
                        {student?.branch || "N/A"}
                    </p>
                    <p className="text-gray-700">
                        <span className="font-medium">CGPA:</span>{" "}
                        {typeof student?.cgpa === "number" ? student.cgpa.toFixed(2) : "N/A"}
                    </p>
                    <p className="text-gray-700">
                        <span className="font-medium">Batch:</span>{" "}
                        {student?.passingOutYear || "N/A"}
                    </p>
                    <p className="text-gray-700">
                        <span className="font-medium">Placement Status:</span>{" "}
                        {student?.placed ? "Placed" : "Not Placed"}
                    </p>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-gray-200">
                <button
                    className={`px-6 py-3 text-sm font-medium ${activeTab === "overview"
                        ? "border-b-2 border-orange-500 text-orange-600"
                        : "text-gray-600 hover:text-gray-800"
                        }`}
                    onClick={() => setActiveTab("overview")}
                >
                    Overview
                </button>
                <button
                    className={`px-6 py-3 text-sm font-medium ${activeTab === "applications"
                        ? "border-b-2 border-orange-500 text-orange-600"
                        : "text-gray-600 hover:text-gray-800"
                        }`}
                    onClick={() => setActiveTab("applications")}
                >
                    Applications
                </button>
                <button
                    className={`px-6 py-3 text-sm font-medium ${activeTab === "analytics"
                        ? "border-b-2 border-orange-500 text-orange-600"
                        : "text-gray-600 hover:text-gray-800"
                        }`}
                    onClick={() => setActiveTab("analytics")}
                >
                    Analytics
                </button>
            </div>

            {/* Tab Content */}
            <div className="p-6">
                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div className="space-y-8">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-orange-50 p-6 rounded-xl shadow-sm border-l-4 border-blue-500 border-y border-r border-orange-100">
                                <h3 className="text-sm font-medium text-gray-700">Total Applications</h3>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalApplications}</p>
                            </div>
                            <div className="bg-orange-50 p-6 rounded-xl shadow-sm border-l-4 border-emerald-500 border-y border-r border-orange-100">
                                <h3 className="text-sm font-medium text-gray-700">Shortlisted</h3>
                                <p className="text-3xl font-bold text-emerald-600 mt-2">{stats.shortlisted}</p>
                            </div>
                            <div className="bg-orange-50 p-6 rounded-xl shadow-sm border-l-4 border-red-500 border-y border-r border-orange-100">
                                <h3 className="text-sm font-medium text-gray-700">Rejected</h3>
                                <p className="text-3xl font-bold text-red-600 mt-2">{stats.rejected}</p>
                            </div>
                            <div className="bg-orange-50 p-6 rounded-xl shadow-sm border-l-4 border-violet-500 border-y border-r border-orange-100">
                                <h3 className="text-sm font-medium text-gray-700">Selected</h3>
                                <p className="text-3xl font-bold text-violet-600 mt-2">{stats.selected}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Status Breakdown Chart */}
                            <div className="p-6 bg-white rounded-xl shadow-lg border border-orange-100 flex flex-col items-center">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6 self-start">
                                    Status Breakdown
                                </h3>
                                <div className="w-full max-w-xs h-64">
                                    <Pie
                                        data={applicationStatusData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            cutout: "70%",
                                            plugins: {
                                                legend: {
                                                    onClick: null, // Disable click to toggle
                                                    position: "bottom",
                                                    labels: {
                                                        padding: 20,
                                                        usePointStyle: true,
                                                        pointStyle: "circle",
                                                        color: "#374151"
                                                    },
                                                },
                                            },
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Summary Text */}
                            <div className="p-6 bg-white rounded-xl shadow-lg border border-orange-100">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                    Quick Summary
                                </h3>
                                <div className="space-y-4 text-gray-700">
                                    <p className="flex justify-between items-center">
                                        <span className="font-medium text-gray-900">Conversion Rate:</span>
                                        <span className="font-bold text-lg">
                                            {stats.totalApplications > 0
                                                ? ((stats.selected / stats.totalApplications) * 100).toFixed(1) + '%'
                                                : '0%'}
                                        </span>
                                    </p>
                                    <p className="flex justify-between items-center">
                                        <span className="font-medium text-gray-900">Active Applications:</span>
                                        <span className="font-bold text-lg text-emerald-600">{stats.shortlisted}</span>
                                    </p>
                                    <div className="pt-4 mt-4 border-t border-gray-200">
                                        <p className="text-sm leading-relaxed">
                                            This student has applied to <span className="font-semibold text-gray-900">{stats.totalApplications}</span> companies.
                                            Currently, they have cleared rounds in <span className="font-semibold text-emerald-600">{stats.shortlisted}</span> processes
                                            and have faced rejection in <span className="font-semibold text-red-600">{stats.rejected}</span>.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Applications Tab */}
                {activeTab === "applications" && (
                    <div className="space-y-6">
                        {applications.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-orange-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Company
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Job Title
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Type
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Current Round
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {applications.map((app) => {
                                            const lastRound =
                                                app.rounds[
                                                app.rounds.length - 1
                                                ] || {};
                                            return (
                                                <tr
                                                    key={app.processId}
                                                    className="hover:bg-orange-50 transition-colors"
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {app.drive?.company?.name || app.companyName}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {app.drive?.type || app.jobTitle}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {app.employmentType ||
                                                            "N/A"}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {lastRound?.name ||
                                                            "N/A"}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        <span
                                                            className={`px-2 py-1 rounded-full text-xs font-medium ${lastRound?.studentStatus ===
                                                                "shortlisted"
                                                                ? "bg-green-100 text-green-800"
                                                                : lastRound?.studentStatus ===
                                                                    "rejected"
                                                                    ? "bg-red-100 text-red-800"
                                                                    : lastRound?.studentStatus ===
                                                                        "selected"
                                                                        ? "bg-purple-100 text-purple-800"
                                                                        : "bg-gray-100 text-gray-800"
                                                                }`}
                                                        >
                                                            {lastRound?.studentStatus ||
                                                                "N/A"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-600">
                                No applications found for this student.
                            </div>
                        )}

                        <div className="bg-white p-6 rounded-lg border border-orange-100">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                Application History
                            </h3>

                            {applications.map((app) => (
                                <div
                                    key={app.processId}
                                    className="mb-6 pb-6 border-b border-gray-200 last:border-0 last:mb-0 last:pb-0"
                                >
                                    <h4 className="text-md font-medium text-gray-900 mb-2">
                                        {app.drive?.company?.name || app.companyName} - {app.drive?.type || app.jobTitle}
                                    </h4>

                                    <div className="relative">
                                        <div className="absolute left-4 top-0 w-0.5 h-full bg-orange-200"></div>

                                        {app.rounds.map((round, _index) => (
                                            <div
                                                key={round.roundId}
                                                className="relative pl-10 pb-6 last:pb-0"
                                            >
                                                <div className="flex items-center mb-1">
                                                    <div
                                                        className={`absolute left-4 -translate-x-1/2 w-2.5 h-2.5 rounded-full ${round.studentStatus ===
                                                            "shortlisted" ||
                                                            round.studentStatus ===
                                                            "selected"
                                                            ? "bg-green-500"
                                                            : round.studentStatus ===
                                                                "rejected"
                                                                ? "bg-red-500"
                                                                : "bg-gray-500"
                                                            }`}
                                                    ></div>
                                                    <h5 className="text-sm font-medium text-gray-900">
                                                        {round.name}
                                                    </h5>
                                                </div>

                                                <div className="ml-2">
                                                    <p className="text-xs text-gray-700">
                                                        Status:
                                                        <span
                                                            className={`ml-1 ${round.studentStatus ===
                                                                "shortlisted" ||
                                                                round.studentStatus ===
                                                                "selected"
                                                                ? "text-green-600"
                                                                : round.studentStatus ===
                                                                    "rejected"
                                                                    ? "text-red-600"
                                                                    : "text-gray-600"
                                                                }`}
                                                        >
                                                            {
                                                                round.studentStatus
                                                            }
                                                        </span>
                                                    </p>
                                                    {round.score && (
                                                        <p className="text-xs text-gray-700">
                                                            Score: {round.score}
                                                        </p>
                                                    )}
                                                    {round.feedback && (
                                                        <p className="text-xs text-gray-700">
                                                            Feedback:{" "}
                                                            {round.feedback}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Analytics Tab */}
                {activeTab === "analytics" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Application Status */}
                        <div className="p-6 bg-white rounded-xl shadow-lg border border-orange-100 flex flex-col items-center">
                            <h3 className="text-lg font-semibold text-gray-900 mb-6 self-start">
                                Application Status Distribution
                            </h3>
                            <div className="w-full max-w-xs h-64">
                                <Pie
                                    data={applicationStatusData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                onClick: null,
                                                position: "bottom",
                                                labels: {
                                                    padding: 20,
                                                    usePointStyle: true,
                                                    pointStyle: "circle",
                                                    color: "#374151"
                                                },
                                            },
                                        },
                                    }}
                                />
                            </div>
                        </div>

                        {/* Round Progression */}
                        <div className="p-6 bg-white rounded-xl shadow-lg border border-orange-100 flex flex-col items-center">
                            <h3 className="text-lg font-semibold text-gray-900 mb-6 self-start">
                                Round Progression
                            </h3>
                            <div className="w-full max-w-xs h-64">
                                <Pie
                                    data={roundProgressionData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                onClick: null,
                                                position: "bottom",
                                                labels: {
                                                    padding: 20,
                                                    usePointStyle: true,
                                                    pointStyle: "circle",
                                                    color: "#374151"
                                                },
                                            },
                                        },
                                    }}
                                />
                            </div>
                        </div>

                        {/* Employment Type Distribution */}
                        <div className="col-span-1 md:col-span-2 p-6 bg-white rounded-xl shadow-lg border border-orange-100">
                            <h3 className="text-lg font-semibold text-gray-900 mb-6">
                                Applications by Employment Type
                            </h3>
                            <div className="w-full h-64">
                                <Bar
                                    data={employmentTypeData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                display: false,
                                            },
                                        },
                                        scales: {
                                            y: {
                                                beginAtZero: true,
                                                ticks: {
                                                    stepSize: 1,
                                                    color: "#374151"
                                                },
                                                grid: {
                                                    color: "#e5e7eb"
                                                }
                                            },
                                            x: {
                                                ticks: {
                                                    color: "#374151"
                                                },
                                                grid: {
                                                    display: false
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
