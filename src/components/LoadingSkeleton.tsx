// src/components/LoadingSkeleton.js
export function LoadingTable() {
    return (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
            <div className="animate-pulse">
                {/* Header */}
                <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 flex space-x-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-24"></div>
                    ))}
                </div>
                {/* Rows */}
                {[1, 2, 3, 4, 5].map((row) => (
                    <div key={row} className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex space-x-4">
                        {[1, 2, 3, 4, 5].map((col) => (
                            <div key={col} className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function LoadingCard() {
    return (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 animate-pulse space-y-4">
            <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                ))}
            </div>
        </div>
    );
}

export function LoadingGrid() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <LoadingCard key={i} />
            ))}
        </div>
    );
}
