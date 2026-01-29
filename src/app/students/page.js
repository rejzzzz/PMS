"use client"; // Mark this as a Client Component

import { useState } from "react";
import Layout from "@/components/Layout";
import AddStudentModal from "@/components/AddStudentModal";
import { useStudents } from "@/context/DataContext";
import { LoadingTable } from "@/components/LoadingSkeleton";

export default function StudentsPage() {
    // Use context hook instead of manual fetch
    const { data: students, loading, error, refresh: refreshStudents } = useStudents();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const [studentToEdit, setStudentToEdit] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedBatch, setSelectedBatch] = useState("All");
    const [selectedBranch, setSelectedBranch] = useState("All");

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Get unique batches and branches for filters
    const uniqueBatches = ["All", ...[...new Set(students.map(s => s.passingOutYear).filter(Boolean))].sort((a, b) => b - a)];
    const uniqueBranches = ["All", ...[...new Set(students.map(s => s.branch).filter(Boolean))].sort()];


    // Add a function to handle search
    const handleSearch = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1); // Reset to first page when searching
    };
    
    // Handlers for filters
    const handleBatchChange = (e) => {
        setSelectedBatch(e.target.value);
        setCurrentPage(1);
    }

    const handleBranchChange = (e) => {
        setSelectedBranch(e.target.value);
        setCurrentPage(1);
    }

    // Filter and paginate the students
    const filteredStudents = students.filter(
        (student) => {
            const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesBatch = selectedBatch === "All" || student.passingOutYear?.toString() === selectedBatch.toString();
            const matchesBranch = selectedBranch === "All" || student.branch === selectedBranch;

            return matchesSearch && matchesBatch && matchesBranch;
        }
    );

    // Calculate pagination
    const indexOfLastStudent = currentPage * itemsPerPage;
    const indexOfFirstStudent = indexOfLastStudent - itemsPerPage;
    const currentStudents = filteredStudents.slice(
        indexOfFirstStudent,
        indexOfLastStudent
    );
    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

    // Pagination controls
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

    const goToPage = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    // --- Handlers for Modal ---
    const handleAddStudentClick = () => {
        setIsModalOpen(true);
        setSubmitError(null); // Clear previous submission errors when opening
    };

    const handleCloseModal = () => {
        if (!isSubmitting) {
            // Prevent closing while submitting
            setIsModalOpen(false);
            setStudentToEdit(null); // Clear the student being edited
        }
    };

    // Function to handle the edit button click
    const handleEditClick = (student) => {
        setStudentToEdit(student);
        setIsModalOpen(true); // Open the modal with student data
    };

    // --- Handler for Form Submission (will call API) ---
    const handleAddStudentSubmit = async (studentData) => {
        setIsSubmitting(true);
        setSubmitError(null);
        console.log("Submitting student data:", studentData); // Log data being sent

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
                // Use message from API response if available
                throw new Error(
                    result.message || `HTTP error! status: ${response.status}`
                );
            }

            // Refresh student list from context after successful add/update
            refreshStudents();
            handleCloseModal(); // Close modal on success
        } catch (e) {
            setSubmitError(e.message); // Display error message
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Handler for Deleting a Student ---
    const handleDeleteStudent = async (student) => {
        if (!confirm(`Are you sure you want to delete ${student.name}?`)) {
            return;
        }

        setIsDeleting(true);
        setDeleteError(null);

        try {
            const response = await fetch(
                `/api/students?rollNumber=${encodeURIComponent(
                    student.rollNumber
                )}&email=${encodeURIComponent(student.email)}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (data.success) {
                // Refresh student list from context after successful delete
                refreshStudents();
            } else {
                setDeleteError(data.message || "Failed to delete student");
            }
        } catch (error) {
            setDeleteError("An unexpected error occurred");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                    Manage Students
                </h1>
                {/* Updated Button - Will trigger modal */}
                <button
                    onClick={handleAddStudentClick}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                >
                    Add Student
                </button>
            </div>

            {/* Filters Area */}
            <div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Search Input */}
                <div className="md:col-span-2">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={handleSearch}
                        placeholder="Search by name or roll number"
                        className="px-4 py-2 border rounded-md w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                </div>
                
                {/* Batch Selector */}
                <div>
                     <select
                        value={selectedBatch}
                        onChange={handleBatchChange}
                        className="w-full px-4 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {uniqueBatches.map(batch => (
                            <option key={batch} value={batch}>
                                {batch === "All" ? "All Batches" : batch}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Branch Selector */}
                <div>
                    <select
                        value={selectedBranch}
                        onChange={handleBranchChange}
                        className="w-full px-4 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                         {uniqueBranches.map(branch => (
                            <option key={branch} value={branch}>
                                {branch === "All" ? "All Branches" : branch}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Display general fetch error */}
            {error && (
                <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 rounded">
                    <strong>Error loading students:</strong> {error?.message || "Unknown error"}
                </div>
            )}

            {/* Display submission error */}
            {submitError && !isModalOpen && (
                <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 rounded">
                    <strong>Error:</strong> {submitError}
                </div>
            )}

            {/* Display deletion error */}
            {deleteError && (
                <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded my-4">
                    <strong>Error:</strong> {deleteError}
                </div>
            )}

            {/* Student Table Area */}
            {loading && <LoadingTable />}

            {!loading && (
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Roll Number
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Name
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Branch
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Gender
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Passing Year
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    CGPA
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Backlogs
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Email
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Mobile
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Opted?
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    PET T-1
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    SLP Only
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    ON/OFF
                                </th>
                                <th
                                    scope="col"
                                    className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                >
                                    Placed?
                                </th>
                                <th scope="col" className="relative px-2 py-2">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {currentStudents.length > 0 ? (
                                currentStudents.map((student) => (
                                    <tr
                                        key={student._id || student.rollNumber}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-700"
                                    >
                                        <td className="px-2 py-2 whitespace-nowrap text-xs font-medium text-gray-900 dark:text-white">
                                            {student.rollNumber}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-700 dark:text-gray-300">
                                            {student.name}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                                            {student.branch}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                                            {student.gender}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                                            {student.passingOutYear}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 text-center">
                                            {student.cgpa?.toFixed(2)}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 text-center">
                                            {student.backlogs ?? 0}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 truncate max-w-[120px]">
                                            {student.email}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                                            {student.mobile}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 text-center">
                                            {student.placementOpted
                                                ? "Yes"
                                                : "No"}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 text-center">
                                            {student.petT1 ? "Yes" : "No"}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 text-center">
                                            {student.slpOnly ? "Yes" : "No"}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                                            {student.onOff}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-xs text-center">
                                            {student.placed ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                                    Yes
                                                </span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                                    No
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-right text-xs font-medium">
                                            <button
                                                onClick={() =>
                                                    handleEditClick(student)
                                                }
                                                className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-2"
                                                disabled={isDeleting}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDeleteStudent(student)
                                                }
                                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                                disabled={isDeleting}
                                            >
                                                {isDeleting
                                                    ? "Delete"
                                                    : "Delete"}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="15" // Updated to match the number of columns
                                        className="px-4 py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                                    >
                                        No students found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Pagination Controls */}
                    <div className="flex justify-between items-center mt-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                        <button
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span>
                            Page {currentPage} of {totalPages}
                        </span>
                        <button
                            onClick={nextPage}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Add Student Modal */}
            <AddStudentModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSubmit={handleAddStudentSubmit}
                isSubmitting={isSubmitting}
                submitError={submitError}
                studentData={studentToEdit} // Pass the selected student data
            />
        </Layout>
    );
}
