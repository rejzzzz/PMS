"use client";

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

interface CompanyReportViewProps {
    company?: { name?: string; industry?: string };
    reportData?: any /* eslint-disable-line @typescript-eslint/no-explicit-any */;
}

export default function CompanyReportView({ company, reportData }: CompanyReportViewProps) {
    const [_activeTab, _setActiveTab] = useState("overview");
    const [selectedBatch, setSelectedBatch] = useState<string | null>(null);

    // Extract data
    const drives = reportData?.drives || [];
    const batchSummary = reportData?.batchSummary || [];

    // Get available batches
    const batches = [...new Set(drives.map(d => d.batch))].sort();
    const activeBatch = selectedBatch || batches[0];

    // Filter drives by selected batch
    const filteredDrives = selectedBatch
        ? drives.filter(d => d.batch === selectedBatch)
        : drives;

    // Calculate aggregate stats for selected batch
    const batchStats = filteredDrives.reduce((acc, drive) => ({
        totalApplicants: acc.totalApplicants + drive.stats.totalApplicants,
        selected: acc.selected + drive.stats.selected,
        rejected: acc.rejected + drive.stats.rejected,
        shortlisted: acc.shortlisted + drive.stats.shortlisted,
        driveCount: acc.driveCount + 1,
    }), { totalApplicants: 0, selected: 0, rejected: 0, shortlisted: 0, driveCount: 0 });

    const pendingCount = Math.max(0, batchStats.totalApplicants - (batchStats.shortlisted + batchStats.rejected + batchStats.selected));

    // Chart 1: Application Status (Pie)
    const statusData = {
        labels: ["Shortlisted", "Rejected", "Selected", "Pending"],
        datasets: [{
            label: "Application Status",
            data: [batchStats.shortlisted, batchStats.rejected, batchStats.selected, pendingCount],
            backgroundColor: ["#10B981", "#EF4444", "#8B5CF6", "#94A3B8"],
            hoverBackgroundColor: ["#059669", "#DC2626", "#7C3AED", "#64748B"],
            borderColor: "#ffffff",
            borderWidth: 2,
        }],
    };

    // Chart 2: Batch-wise Hiring Trends (Bar)
    const batchTrendData = {
        labels: batchSummary.map(b => `Batch ${b.batch}`),
        datasets: [
            {
                label: "Total Applicants",
                data: batchSummary.map(b => b.totalApplicants),
                backgroundColor: "#3B82F6",
            },
            {
                label: "Selected",
                data: batchSummary.map(b => b.selected),
                backgroundColor: "#10B981",
            },
        ],
    };

    // Chart 3: Round Progression (Bar)
    const roundProgression = {};
    filteredDrives.forEach(drive => {
        drive.roundStats?.forEach(round => {
            if (!roundProgression[round.type]) {
                roundProgression[round.type] = {
                    name: round.name,
                    shortlisted: 0,
                    rejected: 0,
                    selected: 0,
                };
            }
            roundProgression[round.type].shortlisted += round.shortlisted;
            roundProgression[round.type].rejected += round.rejected;
            roundProgression[round.type].selected += round.selected;
        });
    });

    const roundKeys = Object.keys(roundProgression);
    const roundProgressionData = {
        labels: roundKeys.map(k => roundProgression[k].name),
        datasets: [
            {
                label: "Shortlisted",
                data: roundKeys.map(k => roundProgression[k].shortlisted),
                backgroundColor: "#10B981",
            },
            {
                label: "Rejected",
                data: roundKeys.map(k => roundProgression[k].rejected),
                backgroundColor: "#EF4444",
            },
            {
                label: "Selected",
                data: roundKeys.map(k => roundProgression[k].selected),
                backgroundColor: "#8B5CF6",
            },
        ],
    };

    // Chart 4: Drive-wise comparison (if multiple drives in batch)
    const driveComparison = {
        labels: filteredDrives.map((d, i) => `Drive ${i + 1}`),
        datasets: [
            {
                label: "Applicants",
                data: filteredDrives.map(d => d.stats.totalApplicants),
                backgroundColor: "#3B82F6",
            },
            {
                label: "Selected",
                data: filteredDrives.map(d => d.stats.selected),
                backgroundColor: "#10B981",
            },
        ],
    };

    return (
        <div className="space-y-6">
            {/* Company Header */}
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                    {company?.name}
                </h2>
                {company?.industry && (
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        <span className="font-medium">Industry:</span> {company.industry}
                    </p>
                )}
            </div>

            {/* Batch Selector */}
            {batches.length > 1 && (
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Select Batch / Year
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {(batches as string[]).map(batch => (
                            <button
                                key={batch}
                                onClick={() => setSelectedBatch(batch)}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeBatch === batch
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
                                    }`}
                            >
                                Batch {batch}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Applicants</h3>
                    <p className="text-3xl font-bold text-gray-800 dark:text-gray-100 mt-2">{batchStats.totalApplicants}</p>
                    <p className="text-xs text-gray-500 mt-1">{batchStats.driveCount} drive(s)</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border-l-4 border-emerald-500">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Selected</h3>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">{batchStats.selected}</p>
                    <p className="text-xs text-gray-500 mt-1">
                        {batchStats.totalApplicants > 0
                            ? ((batchStats.selected / batchStats.totalApplicants) * 100).toFixed(1) + '%'
                            : '0%'}
                    </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border-l-4 border-red-500">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Rejected</h3>
                    <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">{batchStats.rejected}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Shortlisted</h3>
                    <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mt-2">{batchStats.shortlisted}</p>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Status Breakdown */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-6">
                        Status Breakdown
                    </h3>
                    <div className="h-64 flex items-center justify-center">
                        <Pie
                            data={statusData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: { legend: { position: "bottom" } },
                            }}
                        />
                    </div>
                </div>

                {/* Batch-wise Trends */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-6">
                        Batch-wise Hiring Trends
                    </h3>
                    <div className="h-64">
                        <Bar
                            data={batchTrendData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                scales: { y: { beginAtZero: true } },
                                plugins: { legend: { position: "bottom" } },
                            }}
                        />
                    </div>
                </div>

                {/* Round Progression */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-6">
                        Round-wise Progression
                    </h3>
                    <div className="h-64">
                        <Bar
                            data={roundProgressionData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                scales: { y: { beginAtZero: true } },
                                plugins: { legend: { position: "bottom" } },
                            }}
                        />
                    </div>
                </div>

                {/* Drive Comparison (if multiple drives) */}
                {filteredDrives.length > 1 && (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-6">
                            Drive Comparison
                        </h3>
                        <div className="h-64">
                            <Bar
                                data={driveComparison}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    scales: { y: { beginAtZero: true } },
                                    plugins: { legend: { position: "bottom" } },
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Applicants Table */}
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                        Applicants ({filteredDrives.reduce((sum, d) => sum + d.applicants.length, 0)})
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Roll</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Branch</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredDrives.flatMap(d => d.applicants).length > 0 ? (
                                filteredDrives.flatMap(d => d.applicants).map((app, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                            {app.student?.name || "Unknown"}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                                            {app.student?.rollNumber}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                                            {app.student?.branch || "N/A"}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-2 py-1 rounded text-xs font-semibold
                                                ${app.finalStatus === 'selected' ? 'bg-violet-100 text-violet-800' :
                                                    app.finalStatus === 'shortlisted' ? 'bg-green-100 text-green-800' :
                                                        app.finalStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                                                            'bg-gray-100 text-gray-800'}`}>
                                                {app.finalStatus}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                                        No applicants found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
