"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import AddStudentModal from "@/components/AddStudentModal";
import CSVUploadModal from "@/components/CSVUploadModal";
import StudentFilters from "@/components/StudentFilters";
import { LoadingTable } from "@/components/LoadingSkeleton";
import { FiDownload, FiUpload, FiFilter } from "react-icons/fi";

interface FilterState {
    search: string;
    batch: string;
    branches: string[];
    minCgpa: string;
    maxCgpa: string;
    maxBacklogs: string;
    genders: string[];
    placementOpted: string;
    eligibilityStatus: string;
    minAttendance: string;
    placed: string;
    onOff: string;
    slpOnly: boolean;
    fteOnly: boolean;
    minCtc: string;
    maxCtc: string;
    minStipend: string;
    maxStipend: string;
    hasOffers: boolean;
    minOffers: string;
    offer2: boolean;
    petT1: boolean;
    petT2: boolean;
    petT3: boolean;
    lorApplied: boolean;
}

const initialFilters: FilterState = {
    search: "",
    batch: "All",
    branches: [],
    minCgpa: "",
    maxCgpa: "",
    maxBacklogs: "",
    genders: [],
    placementOpted: "",
    eligibilityStatus: "",
    minAttendance: "",
    placed: "",
    onOff: "All",
    slpOnly: false,
    fteOnly: false,
    minCtc: "",
    maxCtc: "",
    minStipend: "",
    maxStipend: "",
    hasOffers: false,
    minOffers: "",
    offer2: false,
    petT1: false,
    petT2: false,
    petT3: false,
    lorApplied: false,
};

export default function StudentsPage() {
    const [students, setStudents] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [studentToEdit, setStudentToEdit] = useState(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);

    // Separate temporary filters (being edited) from applied filters (used for API call)
    const [tempFilters, setTempFilters] = useState<FilterState>(initialFilters);
    const [appliedFilters, setAppliedFilters] =
        useState<FilterState>(initialFilters);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalStudents, setTotalStudents] = useState(0);
    const [uniqueBatches, setUniqueBatches] = useState<(string | number)[]>([
        "All",
    ]);
    const [showFilters, setShowFilters] = useState(false);

    const itemsPerPage = 50;

    const activeFilterCount = Object.entries(appliedFilters).filter(([key, value]) => {
        if (key === "search" || key === "batch") return false;
        if (Array.isArray(value)) return value.length > 0;
        if (typeof value === "boolean") return value === true;
        if (typeof value === "string") return value !== "" && value !== "All";
        return false;
    }).length;

    // Fetch students with filters
    const fetchStudents = async () => {
        setLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();

            // Add all filter parameters using appliedFilters
            if (appliedFilters.search)
                params.append("search", appliedFilters.search);
            if (appliedFilters.batch !== "All")
                params.append("batch", appliedFilters.batch);
            if (appliedFilters.branches.length > 0)
                params.append("branches", appliedFilters.branches.join(","));
            if (appliedFilters.minCgpa)
                params.append("minCgpa", appliedFilters.minCgpa);
            if (appliedFilters.maxCgpa)
                params.append("maxCgpa", appliedFilters.maxCgpa);
            if (appliedFilters.maxBacklogs)
                params.append("maxBacklogs", appliedFilters.maxBacklogs);
            if (appliedFilters.genders.length > 0)
                params.append("genders", appliedFilters.genders.join(","));
            if (appliedFilters.placementOpted)
                params.append("placementOpted", appliedFilters.placementOpted);
            if (
                appliedFilters.eligibilityStatus !== "" &&
                appliedFilters.eligibilityStatus !== "All"
            ) {
                params.append(
                    "eligibilityStatus",
                    appliedFilters.eligibilityStatus,
                );
            }
            if (appliedFilters.minAttendance)
                params.append("minAttendance", appliedFilters.minAttendance);
            if (appliedFilters.placed)
                params.append("placed", appliedFilters.placed);
            if (appliedFilters.onOff !== "All")
                params.append("onOff", appliedFilters.onOff);
            if (appliedFilters.slpOnly) params.append("slpOnly", "true");
            if (appliedFilters.fteOnly) params.append("fteOnly", "true");
            if (appliedFilters.minCtc)
                params.append("minCtc", appliedFilters.minCtc);
            if (appliedFilters.maxCtc)
                params.append("maxCtc", appliedFilters.maxCtc);
            if (appliedFilters.minStipend)
                params.append("minStipend", appliedFilters.minStipend);
            if (appliedFilters.maxStipend)
                params.append("maxStipend", appliedFilters.maxStipend);
            if (appliedFilters.hasOffers) params.append("hasOffers", "true");
            if (appliedFilters.minOffers)
                params.append("minOffers", appliedFilters.minOffers);
            if (appliedFilters.offer2) params.append("offer2", "true");
            if (appliedFilters.petT1) params.append("petT1", "true");
            if (appliedFilters.petT2) params.append("petT2", "true");
            if (appliedFilters.petT3) params.append("petT3", "true");
            if (appliedFilters.lorApplied) params.append("lorApplied", "true");

            params.append("page", currentPage.toString());
            params.append("limit", itemsPerPage.toString());
            params.append("sortBy", "rollNumber");
            params.append("sortOrder", "asc");

            const response = await fetch(`/api/students?${params.toString()}`);
            const data = await response.json();

            if (data.success) {
                setStudents(data.data || []);
                setTotalPages(data.pagination?.pages || 1);
                setTotalStudents(data.pagination?.total || 0);
            } else {
                setError(data.message || "Failed to fetch students");
            }
        } catch (err: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
            setError(
                err.message || "An error occurred while fetching students",
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch unique batches for filter dropdown
    const fetchBatches = async () => {
        try {
            const response = await fetch("/api/students?batches=true");
            const data = await response.json();
            if (data.success && data.data.length > 0) {
                const batches = data.data; // already sorted desc
                setUniqueBatches(["All", ...batches]);

                // Default to latest batch
                const latestBatch = String(batches[0]);
                const newFilters = { ...initialFilters, batch: latestBatch };
                setTempFilters(newFilters);
                setAppliedFilters(newFilters);
            }
        } catch (err) {
            console.error("Error fetching batches:", err);
        }
    };

    useEffect(() => {
        fetchBatches();
    }, []);

    useEffect(() => {
        fetchStudents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [appliedFilters, currentPage]);

    const handleTempFilterChange = (newFilters: FilterState) => {
        setTempFilters(newFilters);
    };

    const handleApplyFilters = () => {
        setAppliedFilters(tempFilters);
        setCurrentPage(1);
    };

    const handleResetFilters = () => {
        setTempFilters(initialFilters);
        setAppliedFilters(initialFilters);
        setCurrentPage(1);
    };

    const handleBatchChange = (batch: string) => {
        const newFilters = { ...tempFilters, batch };
        setTempFilters(newFilters);
        setAppliedFilters(newFilters);
        setCurrentPage(1);
    };

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    // --- Handlers for Modal ---
    const handleAddStudentClick = () => {
        setIsModalOpen(true);
        setSubmitError(null);
    };

    const handleCloseModal = () => {
        if (!isSubmitting) {
            setIsModalOpen(false);
            setStudentToEdit(null);
        }
    };

    // --- Handler for Form Submission ---
    const handleAddStudentSubmit = async (studentData: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => {
        setIsSubmitting(true);
        setSubmitError(null);

        try {
            const response = await fetch("/api/students", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(studentData),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || `HTTP error! status: ${response.status}`,
                );
            }

            fetchStudents();
            handleCloseModal();
        } catch (e: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
            setSubmitError(e.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Handler for Deleting a Student ---
    const _handleDeleteStudent = async (student: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => {
        if (!confirm(`Are you sure you want to delete ${student.name}?`)) {
            return;
        }

        setDeleteError(null);

        try {
            const response = await fetch(
                `/api/students?rollNumber=${encodeURIComponent(
                    student.rollNumber,
                )}&email=${encodeURIComponent(student.email)}`,
                {
                    method: "DELETE",
                },
            );

            const data = await response.json();

            if (data.success) {
                fetchStudents();
            } else {
                setDeleteError(data.message || "Failed to delete student");
            }
        } catch (_error) {
            setDeleteError("An unexpected error occurred");
        }
    };

    // Export to CSV
    const handleExport = () => {
        const headers = [
            "Roll Number",
            "Name",
            "Email",
            "Mobile",
            "Branch",
            "CGPA",
            "Backlogs",
            "Batch",
            "Placed",
            "CTC",
            "Stipend",
        ];

        const csvData = students.map((s) => [
            s.rollNumber,
            s.name,
            s.email,
            s.mobile,
            s.branch,
            s.cgpa,
            s.backlogs || 0,
            s.passingOutYear,
            s.placed ? "Yes" : "No",
            s.ctc || "",
            s.stipend || "",
        ]);

        const csv = [
            headers.join(","),
            ...csvData.map((row) => row.join(",")),
        ].join("\n");

        const blob = new Blob([csv], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `students_${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Manage Students
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        {totalStudents} student{totalStudents !== 1 ? "s" : ""}{" "}
                        found
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleExport}
                        disabled={students.length === 0}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <FiDownload />
                        Export CSV
                    </button>
                    <button
                        onClick={() => setIsCSVModalOpen(true)}
                        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 flex items-center gap-2"
                    >
                        <FiUpload />
                        Import CSV
                    </button>
                    <button
                        onClick={handleAddStudentClick}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        Add Student
                    </button>
                </div>
            </div>

            {/* Unified Quick Filters Bar */}
            <div className="bg-white shadow rounded-lg p-4 mb-6 flex flex-col sm:flex-row items-center gap-4">
                {/* Search */}
                <div className="flex-1 w-full relative">
                    <input
                        type="text"
                        value={tempFilters.search}
                        placeholder="Search by Name, Roll Number, or Email... (Press Enter to search)"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={(e) => {
                            setTempFilters({ ...tempFilters, search: e.target.value });
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleApplyFilters();
                            }
                        }}
                    />
                    <div className="absolute left-3 top-2.5 text-gray-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                </div>

                {/* Batch */}
                <div className="w-full sm:w-48 flex-shrink-0">
                    <select
                        value={tempFilters.batch}
                        onChange={(e) => handleBatchChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="All">All Batches</option>
                        {uniqueBatches.filter((b) => b !== "All").map((batch) => (
                            <option key={String(batch)} value={String(batch)}>{batch}</option>
                        ))}
                    </select>
                </div>

                {/* Advanced Filters Button */}
                <button
                    onClick={() => setShowFilters(true)}
                    className="w-full sm:w-auto px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 font-medium transition-colors flex items-center justify-center gap-2 flex-shrink-0 relative"
                >
                    <FiFilter />
                    Advanced Filters
                    {activeFilterCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold rounded-full h-5 min-w-[1.25rem] flex items-center justify-center px-1 shadow-sm">
                            {activeFilterCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Slide-out Drawer for Advanced Filters */}
            {/* Overlay */}
            {showFilters && (
                <div 
                    className="fixed inset-0 bg-[#000]/50 z-40 transition-opacity duration-300"
                    onClick={() => setShowFilters(false)}
                />
            )}
            
            {/* Drawer Panel */}
            <div 
                className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
                    showFilters ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <StudentFilters
                    filters={tempFilters}
                    onFilterChange={handleTempFilterChange}
                    onReset={handleResetFilters}
                    uniqueBatches={uniqueBatches}
                    onApply={handleApplyFilters}
                    onClose={() => setShowFilters(false)}
                />
            </div>

            {/* Display errors */}
            {error && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    <strong>Error loading students:</strong> {error}
                </div>
            )}

            {submitError && !isModalOpen && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    <strong>Error:</strong> {submitError}
                </div>
            )}

            {deleteError && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded my-4">
                    <strong>Error:</strong> {deleteError}
                </div>
            )}

            {/* Student Table */}
            {loading && <LoadingTable />}

            {!loading && (
                <div className="bg-white shadow rounded-lg overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Roll Number
                                </th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Branch
                                </th>
                                <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    CGPA
                                </th>
                                <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Batch
                                </th>
                                <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Placed
                                </th>
                                <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    CTC (LPA)
                                </th>
                                <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Stipend (₹/mo)
                                </th>
                                <th className="relative px-3 py-3">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {students.length > 0 ? (
                                students.map((student) => (
                                    <tr
                                        key={student._id || student.rollNumber}
                                        className="hover:bg-gray-50"
                                    >
                                        <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {student.rollNumber}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700">
                                            {student.name}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                                            {student.email}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                                            {student.branch}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500 text-center">
                                            {student.cgpa?.toFixed(2)}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500 text-center">
                                            {student.passingOutYear}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-center">
                                            {student.placed ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    Yes
                                                </span>
                                            ) : student.onOff === "Conditional" ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800" title="Placed Off-Campus - Allowed in Drives">
                                                    Conditional
                                                </span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                    No
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500 text-center">
                                            {student.ctc
                                                ? student.ctc
                                                : "-"}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500 text-center">
                                            {student.stipend
                                                ? `₹${student.stipend.toLocaleString()}`
                                                : "-"}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                                            <a
                                                href={`/admin/students/${student._id}`}
                                                className="text-blue-600 hover:text-blue-900"
                                            >
                                                View
                                            </a>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={10}
                                        className="px-4 py-8 text-center text-sm text-gray-500"
                                    >
                                        No students found matching the filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="flex justify-between items-center px-4 py-4 border-t border-gray-200">
                            <div className="text-sm text-gray-700">
                                Showing page {currentPage} of {totalPages} (
                                {totalStudents} total)
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={prevPage}
                                    disabled={currentPage === 1}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={nextPage}
                                    disabled={currentPage === totalPages}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Add Student Modal */}
            <AddStudentModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSubmit={handleAddStudentSubmit}
                isSubmitting={isSubmitting}
                submitError={submitError}
                studentData={studentToEdit}
            />

            {/* CSV Upload Modal */}
            <CSVUploadModal
                isOpen={isCSVModalOpen}
                onClose={() => setIsCSVModalOpen(false)}
                onSuccess={fetchStudents}
            />
        </Layout>
    );
}
