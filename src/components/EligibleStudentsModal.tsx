// src/components/EligibleStudentsModal.js
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

export default function EligibleStudentsModal({
    isOpen,
    onClose,
    processId,
    roundId,
    onStudentsAdded,
}) {
    const [loading, setLoading] = useState(true);
    const [students, setStudents] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [addingStudents, setAddingStudents] = useState(false);

    const [branchFilter, setBranchFilter] = useState("");
    const [batchFilter, setBatchFilter] = useState("");
    const [uniqueBatches, setUniqueBatches] = useState([]);

    useEffect(() => {
        if (isOpen) {
            fetchEligibleStudents();
        } else {
            // Reset selection when modal closes
            setSelectedStudents([]);
            setSearchTerm("");
            setBranchFilter("");
            setBatchFilter("");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, processId, roundId]);

    const fetchEligibleStudents = async () => {
        try {
            setLoading(true);
            const response = await fetch("/api/recruitment/eligible-students", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ processId, roundId }),
            });

            const data = await response.json();

            if (data.success) {
                setStudents(data.data);
                // Extract unique batches from strictly the eligible students
                const batches = [...new Set(data.data.map((s: { passingOutYear: number }) => s.passingOutYear).filter(Boolean))].sort((a: number, b: number) => b - a);
                setUniqueBatches(batches);
            } else {
                toast.error(
                    data.message || "Failed to fetch eligible students"
                );
            }
        } catch (error) {
            console.error("Error fetching eligible students:", error);
            toast.error("Failed to fetch eligible students");
        } finally {
            setLoading(false);
        }
    };

    const toggleStudentSelection = (studentId) => {
        setSelectedStudents((prev) => {
            if (prev.includes(studentId)) {
                return prev.filter((id) => id !== studentId);
            } else {
                return [...prev, studentId];
            }
        });
    };

    const selectAll = () => {
        if (selectedStudents.length === filteredStudents.length) {
            // If all filtered are selected, deselect all
            setSelectedStudents([]);
        } else {
            // Select all currently filtered
            setSelectedStudents(filteredStudents.map((student) => student._id));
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
                    body: JSON.stringify({
                        studentIds: selectedStudents,
                    }),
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
            toast.error("Failed to add students to the round");
        } finally {
            setAddingStudents(false);
        }
    };

    const filteredStudents = students.filter(
        (student) => {
            const matchesSearch = student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesBranch = branchFilter ? student.branch === branchFilter : true;
            const matchesBatch = batchFilter ? String(student.passingOutYear) === batchFilter : true;

            return matchesSearch && matchesBranch && matchesBatch;
        }
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-[#000]/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                        Eligible Students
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

                <div className="mb-4 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex gap-2 flex-grow flex-wrap">
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md flex-1 min-w-[200px]"
                        />
                        <select
                            value={batchFilter}
                            onChange={(e) => setBatchFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md"
                        >
                            <option value="">All Batches</option>
                            {uniqueBatches.map(b => (
                                <option key={b} value={String(b)}>{b}</option>
                            ))}
                        </select>
                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md"
                        >
                            <option value="">All Branches</option>
                            <option value="CSE">CSE</option>
                            <option value="ECE">ECE</option>
                            <option value="CSD">CSD</option>
                            <option value="AI/DS">AI/DS</option>
                        </select>
                    </div>

                    <div className="flex space-x-2">
                        <button
                            onClick={selectAll}
                            className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md whitespace-nowrap"
                        >
                            {selectedStudents.length === filteredStudents.length && filteredStudents.length > 0
                                ? "Deselect All"
                                : "Select All Filtered"}
                        </button>

                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-md whitespace-nowrap">
                            {selectedStudents.length} selected
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="animate-pulse p-6 bg-gray-100 dark:bg-gray-700 rounded-lg">
                        Loading eligible students...
                    </div>
                ) : (
                    <>
                        {filteredStudents.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">
                                <p>No eligible students found.</p>
                                <p className="text-sm mt-2">
                                    {searchTerm
                                        ? "Try adjusting your search."
                                        : "All eligible students may already be added to this round."}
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
                                        {filteredStudents.map((student) => (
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
                                                    {student.branch || "N/A"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
