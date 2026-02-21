import { useState } from "react";

interface BulkActionBarProps {
    selectedStudents: string[];
    onBulkAction: (action: string, students: string[]) => void;
}

export default function BulkActionBar({ selectedStudents, onBulkAction }: BulkActionBarProps) {
    const [action, setAction] = useState("");

    const handleAction = () => {
        if (!action) return;
        onBulkAction(action, selectedStudents);
        setAction("");
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">
                {selectedStudents.length} students selected
            </span>
            <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-md"
            >
                <option value="">Select Action</option>
                <option value="shortlist">Mark as Shortlisted</option>
                <option value="reject">Mark as Rejected</option>
                <option value="pending">Mark as Pending</option>
                <option value="notify">Send Notification</option>
            </select>
            <button
                onClick={handleAction}
                disabled={!action}
                className="px-3 py-1 bg-blue-600 text-white rounded-md disabled:opacity-50"
            >
                Apply
            </button>
        </div>
    );
}
