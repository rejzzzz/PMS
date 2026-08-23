import { useState, useEffect } from "react";
import { toast } from "react-toastify";

interface AddStudentsModalProps {
    isOpen: boolean;
    onClose: () => void;
    processId: string;
    roundId: string;
    onStudentsAdded?: () => void;
}

export default function AddStudentsModal({
    isOpen,
    onClose,
    processId,
    roundId,
    onStudentsAdded,
}: AddStudentsModalProps) {
    const [loading, setLoading] = useState(true);
    const [students, setStudents] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */[]>([]);
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [filters, setFilters] = useState({
        branch: "",
        batch: "",
        minimumCgpa: 5.0,
        placementOpted: true,
    });
    const [addingStudents, setAddingStudents] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [batches, setBatches] = useState<number[]>([]);

    useEffect(() => {
        if (isOpen) {
            fetchBatches();
            fetchStudents();
        } else {
            setSelectedStudents([]);
            setSearchTerm("");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, page, filters]);

    const fetchBatches = async () => {
        try {
            const res = await fetch("/api/students?batches=true");
            const data = await res.json();
            if (data.success) {
                setBatches(data.data);
            }
        } catch (error) {
            console.error("Error fetching batches:", error);
        }
    };

    const fetchStudents = async () => {
        try {
            setLoading(true);

            // Build query parameters
            const queryParams = new URLSearchParams({
                page: String(page),
                limit: "500",
                search: searchTerm,
                branch: filters.branch,
                batch: filters.batch,
                minimumCgpa: String(filters.minimumCgpa),
                placementOpted: String(filters.placementOpted),
            });

            const response = await fetch(`/api/students?${queryParams}`);
            const data = await response.json();

            if (data.success) {
                setStudents(data.data);
                setTotalPages(data.totalPages || 1);
            } else {
                toast.error(data.message || "Failed to fetch students");
            }
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Failed to fetch students");
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(1);
        fetchStudents();
    };

    const toggleStudentSelection = (studentId: string) => {
        setSelectedStudents((prev) => {
            if (prev.includes(studentId)) {
                return prev.filter((id) => id !== studentId);
            } else {
                return [...prev, studentId];
            }
        });
    };

    const selectAll = () => {
        if (selectedStudents.length === students.length) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(students.map((student) => student._id));
        }
    };

    const handleAddStudents = async () => {
        if (selectedStudents.length === 0) {
            toast.info("Please select at least one student");
            return;
        }

        try {
            setAddingStudents(true);

            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/students`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ studentIds: selectedStudents }),
                }
            );

            const data = await response.json();

            if (data.success) {
                toast.success(
                    `Added ${selectedStudents.length} students to the round`
                );
                onStudentsAdded?.();
                onClose();
            } else {
                toast.error(data.message || "Failed to add students");
            }
        } catch (error) {
            console.error("Error adding students:", error);
            toast.error("Failed to add students");
        } finally {
            setAddingStudents(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-[#000]/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                        Add Students to Round
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <svg
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSearch} className="mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div className="md:col-span-2">
                            <input
                                type="text"
                                placeholder="Search by name, email, or roll number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md w-full dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <select
                                value={filters.batch}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        batch: e.target.value,
                                    })
                                }
                                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md w-full dark:bg-gray-700 dark:text-white"
                            >
                                <option value="">All Batches</option>
                                {batches.map((b) => (
                                    <option key={b} value={b}>
                                        {b}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <select
                                value={filters.branch}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        branch: e.target.value,
                                    })
                                }
                                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md w-full dark:bg-gray-700 dark:text-white"
                            >
                                <option value="">All Branches</option>
                                <option value="CSE">CSE</option>
                                <option value="ECE">ECE</option>
                                <option value="CSD">CSD</option>
                                <option value="AI/DS">AI/DS</option>
                            </select>
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 w-full"
                            >
                                Search
                            </button>
                        </div>
                    </div>
                </form>

                <div className="mb-4 flex justify-between items-center">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        Showing {students.length} students
                    </div>

                    <div className="flex space-x-2">
                        <button
                            onClick={selectAll}
                            className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md"
                        >
                            {selectedStudents.length === students.length
                                ? "Deselect All"
                                : "Select All"}
                        </button>

                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-md">
                            {selectedStudents.length} selected
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="animate-pulse p-6 bg-gray-100 dark:bg-gray-700 rounded-lg">
                        Loading students...
                    </div>
                ) : (
                    <>
                        {students.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">
                                <p>No students found.</p>
                                <p className="text-sm mt-2">
                                    {searchTerm
                                        ? "Try adjusting your search."
                                        : "Try different filters."}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="w-12 px-4 py-3"></th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Roll Number
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Name
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Email
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                CGPA
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Branch
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {students.map((student) => (
                                            <tr
                                                key={student._id}
                                                className={
                                                    selectedStudents.includes(
                                                        student._id
                                                    )
                                                        ? "bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20"
                                                        : ""
                                                }
                                                onClick={() =>
                                                    toggleStudentSelection(
                                                        student._id
                                                    )
                                                }
                                            >
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedStudents.includes(
                                                            student._id
                                                        )}
                                                        onChange={() => { }} // Handled by row click
                                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                    />
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                                    {student.rollNumber}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                                    {student.name}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                                    {student.email}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                                    {student.cgpa?.toFixed(2) ||
                                                        "N/A"}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                                                    {student.branch}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center mt-4 space-x-1">
                                <button
                                    onClick={() =>
                                        setPage((p) => Math.max(p - 1, 1))
                                    }
                                    disabled={page === 1}
                                    className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <span className="px-3 py-1">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() =>
                                        setPage((p) =>
                                            Math.min(p + 1, totalPages)
                                        )
                                    }
                                    disabled={page === totalPages}
                                    className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}

                <div className="mt-6 flex justify-end space-x-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleAddStudents}
                        disabled={
                            selectedStudents.length === 0 || addingStudents
                        }
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                    >
                        {addingStudents ? "Adding..." : "Add Selected Students"}
                    </button>
                </div>
            </div>
        </div>
    );
}
