"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import StudentReportView from "@/components/StudentReportView";

import CreateDriveDrawer from "@/components/CreateDriveDrawer";

export default function AdminDashboard() {
    const { data: session, status } = useSession();
    // State for processes
    const [processes, setProcesses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State for statistics
    const [stats, setStats] = useState({
        activeProcesses: 0,
        totalStudents: 0,
        placedStudents: 0,
        placementPercentage: 0,
        averageCtc: 0,
    });

    // State for toggling active/all processes view
    const [showingActive, setShowingActive] = useState(true);

    // State for reports page
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentReport, setStudentReport] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    // Auth is handled by middleware — no client-side redirect needed

    // Fetch EOI data on component mount
    useEffect(() => {
        // Only fetch if admin
        if (status === "authenticated" && session?.user?.role !== "admin")
            return;

        const fetchData = async () => {
            try {
                const driveResponse = await fetch("/api/drive");

                if (!driveResponse.ok) {
                    throw new Error(
                        `HTTP error! status: ${driveResponse.status}`,
                    );
                }
                const driveData = await driveResponse.json();

                if (driveData.success && driveData.data) {
                    const allDrives = driveData.data;
                    const visibleDrives = showingActive
                        ? allDrives.filter((p) => p.status !== "drive-completed")
                        : allDrives;
                    setProcesses(visibleDrives);
                    setStats((prev) => ({
                        ...prev,
                        activeProcesses: allDrives.filter(
                            (p) => p.status !== "drive-completed",
                        ).length,
                    }));
                }

                // Fetch student statistics
                const statsResponse = await fetch("/api/students/stats");
                if (statsResponse.ok) {
                    const statsData = await statsResponse.json();
                    if (statsData.success) {
                        setStats((prev) => ({
                            ...prev,
                            totalStudents: statsData.data.total || 0,
                            placedStudents: statsData.data.placed || 0,
                            placementPercentage: statsData.data.percentage || 0,
                            averageCtc: statsData.data.averageCtc || 0,
                        }));
                    }
                }
            } catch (err) {
                console.error("Error fetching data:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showingActive]); // Add showingActive as a dependency

    // Fetch all students on component mount
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const response = await fetch("/api/students");
                const data = await response.json();
                if (data.success) {
                    setStudents(data.data);
                } else {
                    toast.error("Failed to load students");
                }
            } catch (error) {
                console.error("Error fetching students:", error);
                toast.error("Error loading students");
            }
        };
        fetchStudents();
    }, []);

    // Function to check if deadline has passed
    const isDeadlinePassed = (deadline) => {
        return new Date(deadline) < new Date();
    };

    // Function to format date for display
    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        };
        return new Date(dateString).toLocaleDateString("en-US", options);
    };

    // Function to handle closing a form (would actually call an API)
    const handleCloseForm = async (processId) => {
        // Confirmation dialog
        if (
            !confirm(
                "Are you sure you want to close this form? This will prevent further submissions.",
            )
        ) {
            return; // User canceled
        }

        try {
            // Call API to update status
            const response = await fetch(`/api/eoi/${processId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: "completed",
                    completedAt: new Date().toISOString(),
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to update EOI status");
            }

            // Update local state
            setProcesses((prev) =>
                prev.map((p) =>
                    p._id === processId
                        ? {
                            ...p,
                            status: "completed",
                            completedAt: new Date().toISOString(),
                        }
                        : p,
                ),
            );
        } catch (err) {
            console.error("Error closing form:", err);
            alert("Failed to close the form: " + err.message);
        }
    };

    const handleStatusChange = async (driveId: string, newStatus: string) => {
        try {
            const response = await fetch(`/api/drive/${driveId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!response.ok) {
                throw new Error("Failed to update status");
            }

            setProcesses((prev: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) =>
                prev.map((p: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) =>
                    p._id === driveId ? { ...p, status: newStatus } : p
                )
            );
            toast.success(`Drive status updated to ${newStatus}`);
        } catch (err) {
            console.error("Error updating status:", err);
            toast.error("Failed to update drive status");
        }
    };

    // Function to handle viewing registered students
    const _handleViewRegistered = (processId) => {
        // Navigate to detailed view
        window.location.href = `/eoi/${processId}/registered`;
    };

    // Fetch student report when a student is selected
    const _handleSelectStudent = async (studentId) => {
        setLoading(true);
        setStudentReport(null);

        try {
            const response = await fetch(`/api/reports/students/${studentId}`);
            const data = await response.json();

            if (data.success) {
                setStudentReport(data.data);
                setSelectedStudent(students.find((s) => s._id === studentId));
            } else {
                toast.error(data.message || "Failed to load student report");
            }
        } catch (error) {
            console.error("Error fetching student report:", error);
            toast.error("Error loading report data");
        } finally {
            setLoading(false);
        }
    };


    const refreshDrives = async () => {
        try {
            const driveResponse = await fetch("/api/drive");
            if (driveResponse.ok) {
                const driveData = await driveResponse.json();
                if (driveData.success && driveData.data) {
                    const allDrives = driveData.data;
                    const visibleDrives = showingActive
                        ? allDrives.filter((p: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => p.status !== "drive-completed")
                        : allDrives;
                    setProcesses(visibleDrives);
                    setStats((prev) => ({
                        ...prev,
                        activeProcesses: allDrives.filter(
                            (p: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => p.status !== "drive-completed",
                        ).length,
                    }));
                }
            }
        } catch (err) {
            console.error("Error refreshing drives:", err);
        }
    };

    const handleDrawerSuccess = async () => {
        toast.success("Drive created successfully");
        await refreshDrives();
    };

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                {/* Dashboard Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">
                        {showingActive
                            ? "Active Recruitment Drives"
                            : "All Recruitment Drives"}
                    </h1>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setShowingActive(!showingActive)}
                            className="px-4 py-2 bg-gray-100 text-gray-900 rounded-md hover:bg-gray-200 border border-gray-200 transition-colors"
                        >
                            {showingActive
                                ? "View All Drives"
                                : "View Active Drives"}
                        </button>
                        <button
                            onClick={() => setDrawerOpen(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            Create New Drive
                        </button>
                    </div>
                </div>

                <CreateDriveDrawer
                    isOpen={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    onSuccess={handleDrawerSuccess}
                />

                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <div className="bg-gray-50 shadow-md rounded-lg p-6 border border-gray-100">
                        <div className="text-gray-700 text-sm font-medium">
                            Active Processes
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.activeProcesses}
                        </div>
                    </div>

                    <div className="bg-gray-50 shadow-md rounded-lg p-6 border border-gray-100">
                        <div className="text-gray-700 text-sm font-medium">
                            Total Students
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.totalStudents}
                        </div>
                    </div>

                    <div className="bg-gray-50 shadow-md rounded-lg p-6 border border-gray-100">
                        <div className="text-gray-700 text-sm font-medium">
                            Placed Students
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.placedStudents}
                        </div>
                    </div>

                    <div className="bg-gray-50 shadow-md rounded-lg p-6 border border-gray-100">
                        <div className="text-gray-700 text-sm font-medium">
                            Placement %
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.placementPercentage.toFixed(1)}%
                        </div>
                    </div>

                    <div className="bg-gray-50 shadow-md rounded-lg p-6 border border-gray-100">
                        <div className="text-gray-700 text-sm font-medium">
                            Average CTC
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900">
                            {stats.averageCtc.toFixed(1)} LPA
                        </div>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div
                        className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
                        role="alert"
                    >
                        <strong className="font-bold">Error:</strong>
                        <span className="block sm:inline"> {error}</span>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="flex justify-center items-center p-8">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                    </div>
                )}

                {/* Ongoing Processes Section */}
                {!loading && !error && (
                    <div>
                        <h2 className="text-xl font-semibold mb-4 text-gray-900">
                            Ongoing Drives
                        </h2>
                        {processes.length === 0 ? (
                            <div className="bg-white shadow-md rounded-lg p-8 text-center border border-gray-200">
                                <p className="text-gray-600">
                                    No active recruitment drives found.
                                </p>
                                <button
                                    onClick={() => setDrawerOpen(true)}
                                    className="inline-block mt-4 px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors"
                                >
                                    Create Drive
                                </button>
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
                                                    Company / Position
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Type
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Deadline
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Batches
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                                                >
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {processes.map((process) => (
                                                <tr
                                                    key={process._id}
                                                    className={
                                                        process.status ===
                                                            "completed"
                                                            ? "bg-gray-50"
                                                            : ""
                                                    }
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="font-medium text-gray-900">
                                                            {(process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)
                                                                .company
                                                                ?.name || "N/A"}
                                                        </div>
                                                        <div className="text-sm text-gray-600">
                                                            {(process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)
                                                                .jobTitle ||
                                                                "N/A"}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {(process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)
                                                            .employmentType ||
                                                            "N/A"}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        {(
                                                            process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
                                                        ).eoi?.deadline ? (
                                                            <>
                                                                <div
                                                                    className={`${isDeadlinePassed(
                                                                        (
                                                                            process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
                                                                        )
                                                                            .eoi
                                                                            ?.deadline,
                                                                    )
                                                                        ? "text-red-600"
                                                                        : "text-gray-700"
                                                                        }`}
                                                                >
                                                                    {formatDate(
                                                                        (
                                                                            process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
                                                                        ).eoi
                                                                            ?.deadline,
                                                                    )}
                                                                </div>
                                                                {isDeadlinePassed(
                                                                    (
                                                                        process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
                                                                    ).eoi
                                                                        ?.deadline,
                                                                ) && (
                                                                        <span className="text-xs text-red-600">
                                                                            Passed
                                                                        </span>
                                                                    )}
                                                            </>
                                                        ) : (
                                                            <span className="text-gray-500">
                                                                N/A
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex flex-wrap gap-1">
                                                            {(
                                                                (process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)
                                                                    .batches ||
                                                                []
                                                            ).map((batch) => (
                                                                <span
                                                                    key={batch}
                                                                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 mr-1 mb-1"
                                                                >
                                                                    {batch}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <select
                                                            value={process.status || "drive-created"}
                                                            onChange={(e) => handleStatusChange(process._id, e.target.value)}
                                                            className={`text-xs font-medium rounded px-2.5 py-1 border-0 focus:ring-2 focus:ring-blue-500 cursor-pointer ${
                                                                process.status === "drive-completed" ? "bg-gray-100 text-gray-800" :
                                                                process.status === "eoi-released" ? "bg-blue-100 text-blue-800" :
                                                                process.status === "data-shared" ? "bg-yellow-100 text-yellow-800" :
                                                                process.status === "rounds-started" ? "bg-purple-100 text-purple-800" :
                                                                "bg-green-100 text-green-800"
                                                            }`}
                                                        >
                                                            <option value="drive-created">Drive Created</option>
                                                            <option value="eoi-released">EOI Released</option>
                                                            <option value="data-shared">Data Shared</option>
                                                            <option value="rounds-started">Rounds Started</option>
                                                            <option value="drive-completed">Drive Completed</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                        <Link
                                                            href={`/admin/drive/${process._id}`}
                                                            className="text-indigo-600 hover:text-indigo-800"
                                                        >
                                                            View Drive
                                                        </Link>
                                                        {process.status ===
                                                            "active" &&
                                                            (process as any /* eslint-disable-line @typescript-eslint/no-explicit-any */).eoi && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleCloseForm(
                                                                            process._id,
                                                                        )
                                                                    }
                                                                    className="text-red-600 hover:text-red-800"
                                                                >
                                                                    Close Form
                                                                </button>
                                                            )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Quick Links Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    <Link
                        href="/admin/students"
                        className="group block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-200 border border-gray-100 hover:border-gray-200"
                    >
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">
                            Manage Students{" "}
                            <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                                -&gt;
                            </span>
                        </h2>
                        <p className="text-sm text-gray-700">
                            View and manage student records, eligibility, and
                            placement status.
                        </p>
                    </Link>
                    <Link
                        href="/admin/companies"
                        className="group block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-200 border border-gray-100 hover:border-gray-200"
                    >
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">
                            Manage Companies{" "}
                            <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                                -&gt;
                            </span>
                        </h2>
                        <p className="text-sm text-gray-700">
                            Manage company contacts, job descriptions, and
                            recruitment processes.
                        </p>
                    </Link>
                    <Link
                        href="/admin/reports"
                        className="group block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-200 border border-gray-100 hover:border-gray-200"
                    >
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">
                            Student Placement Reports{" "}
                            <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                                -&gt;
                            </span>
                        </h2>
                        <p className="text-sm text-gray-700">
                            View detailed placement progress for individual
                            students.
                        </p>
                    </Link>
                    <Link
                        href="/admin/admins"
                        className="group block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-200 border border-gray-100 hover:border-gray-200"
                    >
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">
                            Manage Admins{" "}
                            <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                                -&gt;
                            </span>
                        </h2>
                        <p className="text-sm text-gray-700">
                            Add or remove other administrators from controlling the platform.
                        </p>
                    </Link>
                </div>

                {/* Reports Section */}
                

                {loading ? (
                    <div className="bg-white shadow-md rounded-lg p-6 animate-pulse border border-gray-200">
                        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-full mb-3"></div>
                        <div className="h-4 bg-gray-200 rounded w-full mb-3"></div>
                    </div>
                ) : studentReport ? (
                    <StudentReportView
                        student={selectedStudent}
                        reportData={studentReport}
                    />
                ) : (
                    <div className="text-center text-gray-600">
                        Select a student to view their report.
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
                        -webkit-transform: rotate(360deg);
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
