// src/components/StudentSelector.js
import { useState } from "react";

export default function StudentSelector({ students, onSelectStudent }) {
    const [searchTerm, setSearchTerm] = useState("");
    const normalizedSearch = searchTerm.toLowerCase();

    // Filter students based on search term
    const filteredStudents = students.filter(
        (student) =>
            (student.name || "").toLowerCase().includes(normalizedSearch) ||
            (student.rollNumber || "").toLowerCase().includes(normalizedSearch)
    );

    return (
        <div className="space-y-4">
            <div className="flex items-center space-x-2">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name or roll number"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:ring-2 focus:ring-orange-300 focus:border-orange-400"
                />
            </div>

            {filteredStudents.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-orange-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                    Roll Number
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                    Branch
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                    CGPA
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredStudents.map((student) => (
                                <tr
                                    key={student._id}
                                    className="hover:bg-orange-50 transition-colors"
                                >
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {student.rollNumber}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                        {student.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {student.branch || "N/A"}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {typeof student.cgpa === "number" ? student.cgpa.toFixed(2) : "N/A"}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() =>
                                                onSelectStudent(student._id)
                                            }
                                            className="text-orange-600 hover:text-orange-800 font-medium transition-colors"
                                        >
                                            View Report
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-4 text-gray-600">
                    {students.length === 0
                        ? "No students found. Please add students first."
                        : "No students match your search criteria."}
                </div>
            )}
        </div>
    );
}

