"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import StudentReportView from "@/components/StudentReportView";
import StudentSelector from "@/components/StudentSelector";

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
    });

    // State for toggling active/all processes view
    const [showingActive, setShowingActive] = useState(true);

    // State for reports page
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentReport, setStudentReport] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creatingDrive, setCreatingDrive] = useState(false);
    const [createError, setCreateError] = useState("");
    const [createFormData, setCreateFormData] = useState({
        companyName: "",
        jobTitle: "",
        batch: "",
    });

    // Add a useEffect to redirect if not authenticated or if student
    useEffect(() => {
        if (status === "unauthenticated" && typeof window !== "undefined") {
            window.location.href = "/login";
        } else if (
            status === "authenticated" &&
            session?.user?.role === "student"
        ) {
            window.location.href = "/student";
        }
    }, [status, session]);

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
                        ? allDrives.filter((p) => p.status === "active")
                        : allDrives;
                    setProcesses(visibleDrives);
                    setStats((prev) => ({
                        ...prev,
                        activeProcesses: allDrives.filter(
                            (p) => p.status === "active",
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

    // Function to handle viewing registered students
    const handleViewRegistered = (processId) => {
        // Navigate to detailed view
        window.location.href = `/eoi/${processId}/registered`;
    };

    // Fetch student report when a student is selected
    const handleSelectStudent = async (studentId) => {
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

    const handleCreateDrive = async (e: React.FormEvent) => {
        e.preventDefault();
        if (
            !createFormData.companyName.trim() ||
            !createFormData.jobTitle.trim() ||
            !createFormData.batch.trim()
        ) {
            return;
        }

        setCreatingDrive(true);
        setCreateError("");

        try {
            const res = await fetch("/api/drive", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    companyName: createFormData.companyName.trim(),
                    jobTitle: createFormData.jobTitle.trim(),
                    batches: [createFormData.batch.trim()],
                    type: "Internship",
                    minCgpa: 0,
                    maxBacklogs: 999,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(
                    data.message || data.error || "Failed to create drive",
                );
            }

            const driveResponse = await fetch("/api/drive");
            if (driveResponse.ok) {
                const driveData = await driveResponse.json();
                if (driveData.success && driveData.data) {
                    const allDrives = driveData.data;
                    const visibleDrives = showingActive
                        ? allDrives.filter((p) => p.status === "active")
                        : allDrives;
                    setProcesses(visibleDrives);
                    setStats((prev) => ({
                        ...prev,
                        activeProcesses: allDrives.filter(
                            (p) => p.status === "active",
                        ).length,
                    }));
                }
            }

            setCreateFormData({ companyName: "", jobTitle: "", batch: "" });
            setShowCreateForm(false);
            toast.success("Drive created successfully");
        } catch (err) {
            setCreateError(err.message || "Failed to create drive");
        } finally {
            setCreatingDrive(false);
        }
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
                            onClick={() => {
                                setShowCreateForm((prev) => !prev);
                                setCreateError("");
                            }}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                        >
                            {showCreateForm ? "Cancel" : "Create New Drive"}
                        </button>
                    </div>
                </div>

                {showCreateForm && (
                    <div className="bg-white shadow-md rounded-lg border border-gray-200 p-4">
                        <form
                            onSubmit={handleCreateDrive}
                            className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
                        >
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Company Name
                                </label>
                                <input
                                    type="text"
                                    value={createFormData.companyName}
                                    onChange={(e) =>
                                        setCreateFormData((prev) => ({
                                            ...prev,
                                            companyName: e.target.value,
                                        }))
                                    }
                                    className="w-full border rounded px-3 py-2"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Job Title
                                </label>
                                <input
                                    type="text"
                                    value={createFormData.jobTitle}
                                    onChange={(e) =>
                                        setCreateFormData((prev) => ({
                                            ...prev,
                                            jobTitle: e.target.value,
                                        }))
                                    }
                                    className="w-full border rounded px-3 py-2"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Batch
                                </label>
                                <input
                                    type="text"
                                    value={createFormData.batch}
                                    onChange={(e) =>
                                        setCreateFormData((prev) => ({
                                            ...prev,
                                            batch: e.target.value,
                                        }))
                                    }
                                    className="w-full border rounded px-3 py-2"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={creatingDrive}
                                className="h-10 bg-blue-600 text-white px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-300"
                            >
                                {creatingDrive ? "Creating..." : "Create Drive"}
                            </button>
                        </form>
                        {createError && (
                            <p className="text-sm text-red-600 mt-2">
                                {createError}
                            </p>
                        )}
                    </div>
                )}

                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                                    onClick={() => {
                                        setShowCreateForm(true);
                                        setCreateError("");
                                    }}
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
                                                            {(process as any)
                                                                .company
                                                                ?.name || "N/A"}
                                                        </div>
                                                        <div className="text-sm text-gray-600">
                                                            {(process as any)
                                                                .jobTitle ||
                                                                "N/A"}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {(process as any)
                                                            .employmentType ||
                                                            "N/A"}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        {(
                                                            process as any
                                                        ).eoi?.deadline ? (
                                                            <>
                                                                <div
                                                                    className={`${isDeadlinePassed(
                                                                        (
                                                                            process as any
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
                                                                            process as any
                                                                        ).eoi
                                                                            ?.deadline,
                                                                    )}
                                                                </div>
                                                                {isDeadlinePassed(
                                                                    (
                                                                        process as any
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
                                                                (process as any)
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
                                                        <span
                                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${process.status ===
                                                                "active"
                                                                ? "bg-green-100 text-green-800"
                                                                : "bg-gray-100 text-gray-800"
                                                                }`}
                                                        >
                                                            {process.status ===
                                                                "active"
                                                                ? "Active"
                                                                : "Completed"}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                        <Link
                                                            href={`/admin/drives/${process._id}`}
                                                            className="text-indigo-600 hover:text-indigo-800"
                                                        >
                                                            View Drive
                                                        </Link>
                                                        {process.status ===
                                                            "active" &&
                                                            (process as any).eoi && (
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
                        href="/companies"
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
                        href="/reports"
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
                <div className="bg-white shadow-md rounded-lg p-6 mt-8 border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        Select a Student
                    </h2>
                    <StudentSelector
                        students={students}
                        onSelectStudent={handleSelectStudent}
                    />
                </div>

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
