// src/components/AddStudentsToRoundModal.js
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

export default function AddStudentsToRoundModal({
  isOpen,
  onClose,
  processId,
  roundId,
  onStudentsAdded
}) {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [filters, setFilters] = useState({
      branch: "",
      batch: "",
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [addingStudents, setAddingStudents] = useState(false);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    if (isOpen) {
      fetchBatches();
      fetchStudents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, page, filters, appliedSearch]);

  useEffect(() => {
    if (!isOpen) return;
    const timeoutId = setTimeout(() => {
      if (page !== 1) {
        setPage(1);
      }
      setAppliedSearch(searchTerm.trim());
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, isOpen, page]);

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

      // Build query parameters for student search
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: "500", // Allow large bulk selects
        search: appliedSearch,
        placementOpted: "true",
        ...(filters.branch && { branch: filters.branch }),
        ...(filters.batch && { batch: filters.batch })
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
      toast.error("Error loading students");
    } finally {
      setLoading(false);
    }
  };

  const toggleStudentSelection = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  };

  const selectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(student => student._id));
    }
  };

  const handleAddStudents = async () => {
    if (selectedStudents.length === 0) {
      toast.info("Please select at least one student");
      return;
    }

    try {
      setAddingStudents(true);

      const response = await fetch(`/api/recruitment/${processId}/rounds/${roundId}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentIds: selectedStudents })
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Added ${selectedStudents.length} students to the round`);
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
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            Add Students to Round
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <input
                type="text"
                placeholder="Search by name, email or roll no..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <select
                  value={filters.batch}
                  onChange={(e) => setFilters({ ...filters, batch: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
              >
                  <option value="">All Batches</option>
                  {batches.map((b) => (
                      <option key={b} value={b}>{b}</option>
                  ))}
              </select>
            </div>
            <div>
              <select
                  value={filters.branch}
                  onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
              >
                  <option value="">All Branches</option>
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="CSD">CSD</option>
                  <option value="AI/DS">AI/DS</option>
              </select>
            </div>
            <div className="md:col-span-1 flex items-center text-sm text-gray-500 dark:text-gray-400">
              Auto search
            </div>
          </div>
        </div>

        <div className="min-h-[420px] flex-1 overflow-hidden">
          {loading ? (
            <div className="animate-pulse p-6 bg-gray-100 dark:bg-gray-700 rounded-lg">
              Loading students...
            </div>
          ) : (
            <>
            <div className="mb-2 flex justify-between items-center">
              <span className="text-sm text-gray-500">
                {students.length} students found
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={selectAll}
                  className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md text-sm"
                >
                  {selectedStudents.length === students.length ? "Deselect All" : "Select All"}
                </button>
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-md text-sm">
                  {selectedStudents.length} selected
                </span>
              </div>
            </div>

            <div className="overflow-x-auto overflow-y-auto max-h-[42vh] border border-gray-200 dark:border-gray-700 rounded-lg">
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
                      className={selectedStudents.includes(student._id) ?
                        "bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20" : ""}
                      onClick={() => toggleStudentSelection(student._id)}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(student._id)}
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
                        {student.cgpa?.toFixed(2) || "N/A"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                        {student.branch}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-4 space-x-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="px-3 py-1">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
            </>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky bottom-0 flex justify-between items-center space-x-2">
          <span className="text-sm text-gray-600 dark:text-gray-300">
            {selectedStudents.length} student(s) selected
          </span>
          <div className="flex space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md"
          >
            Cancel
          </button>
          <button
            onClick={handleAddStudents}
            disabled={selectedStudents.length === 0 || addingStudents}
            className="px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50"
          >
            {addingStudents ? "Adding..." : "Complete Selection"}
          </button>
          </div>
        </div>
      </div>
    </div>
  );
}
