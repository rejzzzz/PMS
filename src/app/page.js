"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Layout from "@/components/Layout";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-toastify";
import StudentReportView from "@/components/StudentReportView";
import StudentSelector from "@/components/StudentSelector";

export default function AdminDashboard() {
    const { user, logout } = useAuth();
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

    // Add a useEffect to redirect if not authenticated
    useEffect(() => {
        if (!user && typeof window !== "undefined") {
            window.location.href = "/login";
        }
    }, [user]);

    // Fetch EOI data on component mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch EOIs based on current view setting
                const eoiResponse = await fetch(
                    `/api/eoi?includeOld=${!showingActive}`
                );

                if (!eoiResponse.ok) {
                    throw new Error(
                        `HTTP error! status: ${eoiResponse.status}`
                    );
                }
                const eoiData = await eoiResponse.json();

                if (eoiData.success && eoiData.data) {
                    setProcesses(eoiData.data);
                    setStats((prev) => ({
                        ...prev,
                        activeProcesses: eoiData.data.filter(
                            (p) => p.status === "active"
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
    const formatDate = (dateString) => {
        const options = {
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
                "Are you sure you want to close this form? This will prevent further submissions."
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
                        : p
                )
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

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                {/* Dashboard Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                        {showingActive
                            ? "Active Placement Processes"
                            : "All Placement Processes"}
                    </h1>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setShowingActive(!showingActive)}
                            className="px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                            {showingActive
                                ? "View All EOIs"
                                : "View Active EOIs"}
                        </button>
                        <Link 
                            href="/create-eoi" 
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                        >
                            Create New EOI
                        </Link>
                    </div>
                </div>

                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                        <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                            Active Processes
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                            {stats.activeProcesses}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                        <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                            Total Students
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                            {stats.totalStudents}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                        <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                            Placed Students
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                            {stats.placedStudents}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                        <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                            Placement %
                        </div>
                        <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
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
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">
                            Ongoing EOI Processes
                        </h2>
                        {processes.length === 0 ? (
                            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
                                <p className="text-gray-500 dark:text-gray-400">
                                    No active placement processes found.
                                </p>
                                <Link href="/create-eoi" legacyBehavior>
                                    <a className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                        Create EOI
                                    </a>
                                </Link>
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                                >
                                                    Company / Position
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                                >
                                                    Type
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                                >
                                                    Deadline
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                                >
                                                    Batches
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                                >
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                            {processes.map((process) => (
                                                <tr
                                                    key={process._id}
                                                    className={
                                                        process.status ===
                                                        "completed"
                                                            ? "bg-gray-50 dark:bg-gray-700/50"
                                                            : ""
                                                    }
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="font-medium text-gray-900 dark:text-white">
                                                            {
                                                                process.companyName
                                                            }
                                                        </div>
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                                            {
                                                                process.jobDesignation
                                                            }
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {process.employmentType}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        <div
                                                            className={`${
                                                                isDeadlinePassed(
                                                                    process.deadline
                                                                )
                                                                    ? "text-red-500 dark:text-red-400"
                                                                    : "text-gray-500 dark:text-gray-400"
                                                            }`}
                                                        >
                                                            {formatDate(
                                                                process.deadline
                                                            )}
                                                        </div>
                                                        {isDeadlinePassed(
                                                            process.deadline
                                                        ) && (
                                                            <span className="text-xs text-red-500 dark:text-red-400">
                                                                Passed
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex flex-wrap gap-1">
                                                            {process.applicableBranches
                                                                ? // If we have branch information
                                                                  process.batches.flatMap(
                                                                      (
                                                                          batch
                                                                      ) => {
                                                                          // Get applicable branches
                                                                          const branches =
                                                                              Object.keys(
                                                                                  process.applicableBranches
                                                                              ).filter(
                                                                                  (
                                                                                      branch
                                                                                  ) =>
                                                                                      process
                                                                                          .applicableBranches[
                                                                                          branch
                                                                                      ]
                                                                              );

                                                                          // Create a tag for each batch+branch combination
                                                                          return branches.map(
                                                                              (
                                                                                  branch
                                                                              ) => (
                                                                                  <span
                                                                                      key={`${batch}-${branch}`}
                                                                                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 mr-1 mb-1"
                                                                                  >
                                                                                      {
                                                                                          batch
                                                                                      }{" "}
                                                                                      {
                                                                                          branch
                                                                                      }
                                                                                  </span>
                                                                              )
                                                                          );
                                                                      }
                                                                  )
                                                                : // Fallback to just showing batch years if no branch info
                                                                  process.batches.map(
                                                                      (
                                                                          batch
                                                                      ) => (
                                                                          <span
                                                                              key={
                                                                                  batch
                                                                              }
                                                                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 mr-1 mb-1"
                                                                          >
                                                                              {
                                                                                  batch
                                                                              }
                                                                          </span>
                                                                      )
                                                                  )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span
                                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                process.status ===
                                                                "active"
                                                                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                                                                    : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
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
                                                            href={`/eoi/${process._id}/responses`}
                                                            className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                        >
                                                            View Responses
                                                        </Link>
                                                        {process.status ===
                                                            "active" && (
                                                            <button
                                                                onClick={() =>
                                                                    handleCloseForm(
                                                                        process._id
                                                                    )
                                                                }
                                                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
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
                    <Link href="/students" legacyBehavior>
                        <a className="group block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow duration-200 border border-gray-200 dark:border-gray-700">
                            <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
                                Manage Students{" "}
                                <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                                    -&gt;
                                </span>
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                View and manage student records, eligibility,
                                and placement status.
                            </p>
                        </a>
                    </Link>
                    <Link href="/companies" legacyBehavior>
                        <a className="group block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow duration-200 border border-gray-200 dark:border-gray-700">
                            <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
                                Manage Companies{" "}
                                <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                                    -&gt;
                                </span>
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Manage company contacts, job descriptions, and
                                recruitment processes.
                            </p>
                        </a>
                    </Link>
                    <Link href="/reports" legacyBehavior>
                        <a className="group block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow duration-200 border border-gray-200 dark:border-gray-700">
                            <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
                                Student Placement Reports{" "}
                                <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                                    -&gt;
                                </span>
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                View detailed placement progress for individual
                                students.
                            </p>
                        </a>
                    </Link>
                </div>

                {/* Reports Section */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mt-8">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                        Select a Student
                    </h2>
                    <StudentSelector
                        students={students}
                        onSelectStudent={handleSelectStudent}
                    />
                </div>

                {loading ? (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 animate-pulse">
                        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-3"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-3"></div>
                    </div>
                ) : studentReport ? (
                    <StudentReportView
                        student={selectedStudent}
                        reportData={studentReport}
                    />
                ) : (
                    <div className="text-center text-gray-500 dark:text-gray-400">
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
