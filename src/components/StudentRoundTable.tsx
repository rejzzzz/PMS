// src/components/StudentRoundTable.js
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

export default function StudentRoundTable({
    students: initialStudents,
    processId,
    roundId,
    roundType,
    onRefresh,
    isReadOnly,
    roundStatus,
    futureRounds,
    isFinalRound,
}) {
    const [students, setStudents] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    const [targetRoundId, setTargetRoundId] = useState("");

    useEffect(() => {
        // Initialize targetRoundId with the first future round if available
        if (futureRounds && futureRounds.length > 0) {
            setTargetRoundId(futureRounds[0].id);
        }
    }, [futureRounds]);

    useEffect(() => {
        // Initialize students state from props
        setStudents(initialStudents || []);
    }, [initialStudents]);

    // Status options based on round type
    const getStatusOptions = (roundType) => {
        const finalStage = isFinalRound || roundType === "final";
        switch (roundType) {
            case "resume":
                return ["pending", "shortlisted", "rejected"];
            case "oa":
            case "technical":
            case "hr":
                if (finalStage) {
                    return ["pending", "selected", "rejected", "no-show"];
                }
                return ["pending", "shortlisted", "rejected", "no-show"];
            case "final":
                return ["pending", "selected", "rejected", "no-show"];
            default:
                if (finalStage) {
                    return ["pending", "selected", "rejected", "no-show"];
                }
                return ["pending", "shortlisted", "rejected", "no-show"];
        }
    };

    const STATUS_OPTIONS = getStatusOptions(roundType);

    const handleStatusChange = async (student, newStatus) => {
        try {
            // Update locally first for responsive UI
            const updatedStudents = students.map((s) => {
                if (s._id === student._id) {
                    return { ...s, status: newStatus };
                }
                return s;
            });

            setStudents(updatedStudents);

            // Send update to server
            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/students`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        students: [
                            {
                                _id: student._id,
                                status: newStatus,
                            },
                        ],
                    }),
                },
            );

            const data = await response.json();

            if (!data.success) {
                toast.error(data.message || "Failed to update student status");
                // Revert if failed
                onRefresh();
            }
        } catch (error) {
            console.error("Error updating student status:", error);
            toast.error("Failed to update status");
            onRefresh();
        }
    };

    const _handleScoreChange = (student, score) => {
        const updatedStudents = students.map((s) => {
            if (s._id === student._id) {
                return { ...s, score: isNaN(score) ? undefined : score };
            }
            return s;
        });

        setStudents(updatedStudents);
    };

    const handleFeedbackChange = (student, feedback) => {
        const updatedStudents = students.map((s) => {
            if (s._id === student._id) {
                return { ...s, feedback };
            }
            return s;
        });

        setStudents(updatedStudents);
    };

    const handleSaveChanges = async () => {
        try {
            setIsSaving(true);

            // Only send changed students
            const changedStudents = students.filter((student, index) => {
                const originalStudent = initialStudents[index];
                return (
                    student.status !== originalStudent.status ||
                    student.score !== originalStudent.score ||
                    student.feedback !== originalStudent.feedback
                );
            });

            if (changedStudents.length === 0) {
                toast.info("No changes to save");
                setIsSaving(false);
                return;
            }

            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/students`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        students: changedStudents.map((s) => ({
                            _id: s._id,
                            status: s.status,
                            score: s.score,
                            feedback: s.feedback,
                        })),
                    }),
                },
            );

            const data = await response.json();

            if (data.success) {
                toast.success("Changes saved successfully");
                onRefresh();
            } else {
                toast.error(data.message || "Failed to save changes");
            }
        } catch (error) {
            console.error("Error saving changes:", error);
            toast.error("Failed to save changes");
        } finally {
            setIsSaving(false);
        }
    };

    const handleMarkRoundCompleted = async () => {
        try {
            const confirmed = window.confirm(
                "Are you sure you want to mark this round as completed? This will move shortlisted students to the next round.",
            );

            if (!confirmed) return;

            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/complete`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                },
            );

            const data = await response.json();

            if (data.success) {
                toast.success(data.message);
                // Reload the whole page to reflect the updated status
                window.location.reload();
            } else {
                toast.error(data.message || "Failed to complete round");
            }
        } catch (error) {
            console.error("Error completing round:", error);
            toast.error("Failed to complete the round");
        }
    };

    // Filter students based on search term
    const filteredStudents = students.filter((studentRecord) => {
        const studentData = studentRecord.student || {};
        const searchTermLower = searchTerm.toLowerCase();

        return (
            (studentData.name || "").toLowerCase().includes(searchTermLower) ||
            (studentData.rollNumber || "")
                .toLowerCase()
                .includes(searchTermLower) ||
            (studentData.email || "").toLowerCase().includes(searchTermLower)
        );
    });

    // Toggle selection for bulk actions
    const toggleStudentSelection = (studentId) => {
        setSelectedStudents((prev) => {
            if (prev.includes(studentId)) {
                return prev.filter((id) => id !== studentId);
            } else {
                return [...prev, studentId];
            }
        });
    };

    // Toggle select all
    const toggleSelectAll = () => {
        if (selectAll) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(filteredStudents.map((s) => s._id));
        }
        setSelectAll(!selectAll);
    };

    // Apply bulk action to selected students
    const applyBulkAction = (action) => {
        if (selectedStudents.length === 0) {
            toast.info("No students selected");
            return;
        }

        // Create updated students array with new status
        const updatedStudents = students.map((student) => {
            if (selectedStudents.includes(student._id)) {
                return { ...student, status: action };
            }
            return student;
        });

        // Update local state
        setStudents(updatedStudents);

        // Save changes to server
        saveSelectedStudents(selectedStudents, action);
    };

    // Save selected students with new status
    const saveSelectedStudents = async (selectedIds, newStatus) => {
        try {
            setIsSaving(true);

            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/students`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        students: selectedIds.map((id) => ({
                            _id: id,
                            status: newStatus,
                        })),
                    }),
                },
            );

            const data = await response.json();

            if (data.success) {
                toast.success(
                    `${selectedIds.length} students updated to ${newStatus}`,
                );
                // Clear selection after successful update
                setSelectedStudents([]);
                setSelectAll(false);
                onRefresh();
            } else {
                toast.error(data.message || "Failed to update students");
            }
        } catch (error) {
            console.error("Error updating students:", error);
            toast.error("Failed to update students");
        } finally {
            setIsSaving(false);
        }
    };

    const handleMoveNextRound = async () => {
        if (selectedStudents.length === 0) {
            toast.info("No students selected");
            return;
        }

        if (!targetRoundId) {
            toast.error("Please select a target round");
            return;
        }

        try {
            setIsSaving(true);
            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/move-next`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        studentRecordIds: selectedStudents,
                        targetRoundId: targetRoundId,
                    }),
                },
            );

            const data = await response.json();

            if (data.success) {
                toast.success(data.message);
                setSelectedStudents([]);
                setSelectAll(false);
                onRefresh();
            } else {
                toast.error(data.message || "Failed to move students");
            }
        } catch (error) {
            console.error("Error moving students:", error);
            toast.error("Failed to move students to next round");
        } finally {
            setIsSaving(false);
        }
    };

    const handleMarkPlaced = async () => {
        if (selectedStudents.length === 0) {
            toast.info("No students selected");
            return;
        }

        try {
            setIsSaving(true);
            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/students`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        students: selectedStudents.map((id) => ({
                            _id: id,
                            status: "selected",
                            placed: true,
                        })),
                    }),
                },
            );

            const data = await response.json();
            if (data.success) {
                toast.success(
                    `${selectedStudents.length} students marked as placed`,
                );
                setSelectedStudents([]);
                setSelectAll(false);
                onRefresh();
            } else {
                toast.error(data.message || "Failed to mark placed");
            }
        } catch (error) {
            console.error("Error marking placed:", error);
            toast.error("Failed to mark placed");
        } finally {
            setIsSaving(false);
        }
    };

    const handleResumeRound = async () => {
        try {
            const confirmed = window.confirm(
                "Resume this completed round? You can edit statuses again.",
            );
            if (!confirmed) return;

            const response = await fetch(
                `/api/recruitment/${processId}/rounds/${roundId}/resume`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                },
            );

            const data = await response.json();
            if (data.success) {
                toast.success(data.message || "Round resumed successfully");
                onRefresh();
            } else {
                toast.error(data.message || "Failed to resume round");
            }
        } catch (error) {
            console.error("Error resuming round:", error);
            toast.error("Failed to resume round");
        }
    };

    return (
        <div className="bg-white shadow-md rounded-lg p-6">
            <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-800">
                        Student Status Management
                    </h3>

                    {roundStatus !== "completed" && !isReadOnly && (
                        <button
                            onClick={handleMarkRoundCompleted}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                        >
                            Mark as Completed
                        </button>
                    )}

                    {roundStatus === "completed" && (
                        <button
                            onClick={handleResumeRound}
                            className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700"
                        >
                            Resume Round
                        </button>
                    )}
                </div>

                <div className="flex justify-between items-center">
                    <div className="flex-1 max-w-md">
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        />
                    </div>

                    {!isReadOnly && (
                        <div className="flex space-x-2">
                            <button
                                onClick={handleSaveChanges}
                                disabled={isSaving}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                            >
                                {isSaving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    )}
                </div>

                {selectedStudents.length > 0 && !isReadOnly && (
                    <div className="bg-gray-50 p-3 rounded-md flex flex-wrap items-center gap-2">
                        <span className="text-sm text-gray-600">
                            {selectedStudents.length} students selected
                        </span>

                        {STATUS_OPTIONS.map((status) => (
                            <button
                                key={status}
                                onClick={() => applyBulkAction(status)}
                                className="px-3 py-1 bg-gray-200 text-gray-800 rounded-md text-sm hover:bg-gray-300"
                            >
                                Mark as {status}
                            </button>
                        ))}

                        {isFinalRound && (
                            <button
                                onClick={handleMarkPlaced}
                                disabled={isSaving}
                                className="px-3 py-1 bg-emerald-600 text-white rounded-md text-sm hover:bg-emerald-700 disabled:bg-emerald-400"
                            >
                                Mark as Placed
                            </button>
                        )}

                        {futureRounds && futureRounds.length > 0 && (
                            <div className="flex items-center gap-2 border-l border-gray-300 pl-2">
                                <select
                                    value={targetRoundId}
                                    onChange={(e) =>
                                        setTargetRoundId(e.target.value)
                                    }
                                    className="px-2 py-1 border border-gray-300 rounded-md text-sm bg-white text-gray-900"
                                >
                                    {futureRounds.map((r) => (
                                        <option key={r.id} value={r.id}>
                                            {r.name}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleMoveNextRound}
                                    disabled={isSaving}
                                    className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 disabled:bg-green-400"
                                >
                                    {isSaving ? "Moving..." : `Move to Round`}
                                </button>
                            </div>
                        )}

                        <button
                            onClick={() => setSelectedStudents([])}
                            className="px-3 py-1 bg-red-100 text-red-800 rounded-md text-sm ml-auto hover:bg-red-200"
                        >
                            Clear Selection
                        </button>
                    </div>
                )}

                {filteredStudents.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        No students added to this round yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    {!isReadOnly && (
                                        <th className="w-10 px-4 py-3">
                                            <input
                                                type="checkbox"
                                                checked={selectAll}
                                                onChange={toggleSelectAll}
                                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                        </th>
                                    )}
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Roll Number
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Feedback
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredStudents.map((studentRecord) => {
                                    const studentData =
                                        studentRecord.student || {};
                                    return (
                                        <tr key={studentRecord._id}>
                                            {!isReadOnly && (
                                                <td className="px-4 py-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedStudents.includes(
                                                            studentRecord._id,
                                                        )}
                                                        onChange={() =>
                                                            toggleStudentSelection(
                                                                studentRecord._id,
                                                            )
                                                        }
                                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                    />
                                                </td>
                                            )}
                                            <td className="px-4 py-2 whitespace-nowrap text-gray-900">
                                                {studentData.rollNumber ||
                                                    "Unknown"}
                                            </td>
                                            <td className="px-4 py-2 whitespace-nowrap text-gray-900">
                                                {studentData.name || "Unknown"}
                                            </td>
                                            <td className="px-4 py-2 whitespace-nowrap">
                                                {isReadOnly ? (
                                                    <span
                                                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            studentRecord.status ===
                                                            "shortlisted"
                                                                ? "bg-green-100 text-green-800"
                                                                : studentRecord.status ===
                                                                    "rejected"
                                                                  ? "bg-red-100 text-red-800"
                                                                  : "bg-gray-100 text-gray-800"
                                                        }`}
                                                    >
                                                        {studentRecord.status}
                                                    </span>
                                                ) : (
                                                    <select
                                                        value={
                                                            studentRecord.status
                                                        }
                                                        onChange={(e) =>
                                                            handleStatusChange(
                                                                studentRecord,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="px-2 py-1 border border-gray-300 rounded-md text-sm bg-white text-gray-900"
                                                    >
                                                        {STATUS_OPTIONS.map(
                                                            (status) => (
                                                                <option
                                                                    key={status}
                                                                    value={
                                                                        status
                                                                    }
                                                                    className="bg-white"
                                                                >
                                                                    {status}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                )}
                                            </td>
                                            <td className="px-4 py-2">
                                                {isReadOnly ? (
                                                    <span className="text-gray-900">
                                                        {studentRecord.feedback ||
                                                            "-"}
                                                    </span>
                                                ) : (
                                                    <input
                                                        type="text"
                                                        value={
                                                            studentRecord.feedback ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            handleFeedbackChange(
                                                                studentRecord,
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Add feedback"
                                                        className="w-full px-2 py-1 border border-gray-300 rounded-md text-gray-900"
                                                    />
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
