"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import Link from "next/link";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// Standard column names mapping
const COLUMN_NAMES = {
    "Roll Number": ["roll", "number", "roll number", "id"],
    "Full Name": ["name", "full name"],
    Email: ["email", "email address", "mail"],
    Branch: ["branch", "department"],
    CGPA: ["cgpa", "gpa", "grade", "current cgpa"],
    Backlogs: ["backlog", "backlogs", "number of backlogs"],
    "Resume Link": ["resume", "cv", "resume link"],
    "Why Interested": ["why", "interest", "interested"],
    Consent: ["consent", "agree", "confirm"],
    "Submission Time": ["submission", "time", "date"],
};

// Add this function to generate the responses URL
function getGoogleFormResponsesUrl(formId, format) {
    if (!formId) return null;

    // For direct format IDs, we can link directly to responses
    if (format === "direct" || formId.length < 40) {
        return `https://docs.google.com/forms/d/${formId}/edit#responses`;
    }

    // For prefixed format, we can only link to the form itself
    return `https://docs.google.com/forms/d/e/${formId}/viewform`;
}

export default function FormResponsesPage({
    params: paramsPromise,
}: {
    params: Promise<{ id: string }>;
}) {
    const params = use(paramsPromise);
    const router = useRouter();
    const { id } = params as { id: string };

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [eoiData, setEoiData] = useState(null);
    const [responses, setResponses] = useState([]);
    const [downloadingExcel, setDownloadingExcel] = useState(false);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Process responses for better column names
    const [processedResponses, setProcessedResponses] = useState([]);
    const [columnOrder, setColumnOrder] = useState([
        "Submission Time",
        "Roll Number",
        "Full Name",
        "Email",
        "Branch",
        "CGPA",
        "Backlogs",
        "Resume Link",
        "Why Interested",
        "Consent",
    ]);

    // Fetch EOI data and form responses
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch the EOI details
                console.log("Fetching EOI data for ID:", id);
                const eoiResponse = await fetch(`/api/eoi/${id}`);

                if (!eoiResponse.ok) {
                    const errorData = await eoiResponse.json();
                    throw new Error(
                        errorData.message ||
                            `Failed to fetch EOI details: ${eoiResponse.statusText}`,
                    );
                }

                const eoiResult = await eoiResponse.json();
                console.log("EOI data received:", eoiResult);

                if (!eoiResult.data) {
                    throw new Error("No EOI data returned from API");
                }

                setEoiData(eoiResult.data);

                // Get the form ID from drive.eoi
                const formId = eoiResult.data.eoi?.formId;
                console.log("Form ID from Drive EOI data:", formId);

                if (!formId) {
                    console.error("No form ID found in Drive EOI data");
                    setError(
                        "This Drive has no EOI or form ID. Please create an EOI first or run the Fix Form IDs tool.",
                    );
                    return;
                }

                // Fetch responses using the form ID
                console.log("Fetching responses for form ID:", formId);
                const responsesResponse = await fetch(
                    `/api/forms/responses/${formId}`,
                );

                if (!responsesResponse.ok) {
                    if (responsesResponse.status === 404) {
                        console.log("No responses found for this form");
                        setResponses([]);
                        return;
                    }

                    if (responsesResponse.status === 403) {
                        const errorData = await responsesResponse.json();
                        setError(
                            <div>
                                <p>
                                    Permission denied accessing form responses.
                                </p>
                                <p className="mt-2">
                                    Please share the Google Form with this
                                    service account email:
                                </p>
                                <p className="font-mono bg-gray-100 dark:bg-gray-900 p-2 my-2 rounded text-sm select-all">
                                    {errorData.serviceAccount}
                                </p>
                                <ol className="list-decimal ml-5 mt-2">
                                    <li>Open the form in Google Forms</li>
                                    <li>
                                        Click the three dots (⋮) menu in the top
                                        right
                                    </li>
                                    <li>
                                        Select &quot;Add collaborators&quot;
                                    </li>
                                    <li>
                                        Enter the service account email above
                                    </li>
                                    <li>Give &quot;Editor&quot; access</li>
                                    <li>Click &quot;Done&quot;</li>
                                    <li>Return to this page and refresh</li>
                                </ol>
                            </div>,
                        );
                        return;
                    }

                    throw new Error(
                        `Failed to fetch form responses: ${responsesResponse.statusText}`,
                    );
                }

                const responsesData = await responsesResponse.json();
                console.log("Form responses received:", responsesData);
                setResponses(responsesData.responses || []);
            } catch (err) {
                console.error("Error in fetchData:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Process responses for better column names
    useEffect(() => {
        if (responses.length > 0) {
            // Map column IDs to better names based on content
            const newColumnOrder = ["Submission Time"];
            const mappedResponses = responses.map((response) => {
                const newResponse = {
                    "Submission Time": response["Submission Time"],
                };

                // Process each column
                Object.entries(response).forEach(([key, value]) => {
                    if (key === "Submission Time") return;

                    // Try to identify the column type
                    let columnType = identifyColumnType(key, value);

                    // Ensure no duplicate column names
                    if (newColumnOrder.includes(columnType)) {
                        columnType = `${columnType} (${key.substring(0, 4)})`;
                    }

                    // Add to the new response
                    newResponse[columnType] = value;

                    // Add to column order if not already included
                    if (!newColumnOrder.includes(columnType)) {
                        newColumnOrder.push(columnType);
                    }
                });

                return newResponse;
            });

            setProcessedResponses(mappedResponses);
            setColumnOrder(newColumnOrder);
        }
    }, [responses]);

    // Helper function to identify column type based on content
    const identifyColumnType = (columnId, value) => {
        // Check content first
        const lowerValue = String(value).toLowerCase();

        // Specific patterns
        if (lowerValue.includes("@")) return "Email";
        if (lowerValue.match(/^s\d{12}$/i)) return "Roll Number"; // IIITS roll number format
        if (lowerValue.match(/^\d+(\.\d+)?$/)) return "CGPA";
        if (lowerValue === "i agree") return "Consent";
        if (["cse", "ece", "ai/ds"].includes(lowerValue)) return "Branch";
        if (
            lowerValue.includes("drive.google.com") ||
            lowerValue.includes("/cv/") ||
            lowerValue.includes("resume")
        ) {
            return "Resume Link";
        }

        // Try to match by column ID for common questions
        for (const [name, keywords] of Object.entries(COLUMN_NAMES)) {
            const lowerColumnId = columnId.toLowerCase();
            if (keywords.some((keyword) => lowerColumnId.includes(keyword))) {
                return name;
            }
        }

        // If all else fails, use a shortened column ID
        return columnId.substring(0, 8);
    };

    // Handle Excel download
    const handleDownloadExcel = () => {
        if (processedResponses.length === 0) {
            alert("No responses to download");
            return;
        }

        setDownloadingExcel(true);

        try {
            // Create worksheet from processed responses
            const worksheet = XLSX.utils.json_to_sheet(processedResponses);

            // Set column order
            worksheet["!cols"] = columnOrder.map(() => ({ wch: 20 })); // Set width for each column

            // Create workbook and add the worksheet
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Responses");

            // Generate Excel file
            const excelBuffer = XLSX.write(workbook, {
                bookType: "xlsx",
                type: "array",
            });
            const data = new Blob([excelBuffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });

            // Save file
            const fileName = `${(eoiData as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)?.company?.name || "Drive"}_Responses_${new Date().toISOString().split("T")[0]}.xlsx`;
            saveAs(data, fileName);
        } catch (err) {
            console.error("Error generating Excel:", err);
            alert("Failed to generate Excel file");
        } finally {
            setDownloadingExcel(false);
        }
    };

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = processedResponses.slice(
        indexOfFirstItem,
        indexOfLastItem,
    );

    // Change page
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                        Form Responses
                    </h1>
                    <div className="flex gap-2">
                        <button
                            onClick={() => router.back()}
                            className="px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                            Back
                        </button>

                        {eoiData && eoiData.eoi?.formId && (
                            <a
                                href={getGoogleFormResponsesUrl(
                                    eoiData.eoi.formId,
                                    "direct",
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                Open in Google Forms
                            </a>
                        )}

                        {processedResponses.length > 0 && (
                            <button
                                onClick={handleDownloadExcel}
                                disabled={downloadingExcel}
                                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {downloadingExcel
                                    ? "Downloading..."
                                    : "Download Excel"}
                            </button>
                        )}
                    </div>
                </div>

                {/* Error display */}
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 dark:bg-red-900 dark:text-red-100">
                        {typeof error === "string" ? <p>{error}</p> : error}
                        {typeof error === "string" &&
                            error.includes("form ID") && (
                                <div className="mt-2">
                                    <Link
                                        href="/tools/fix-forms"
                                        className="text-red-700 dark:text-red-300 underline"
                                    >
                                        Go to Form Repair Tool
                                    </Link>
                                </div>
                            )}
                    </div>
                )}

                {/* Loading indicator */}
                {loading && (
                    <div className="flex justify-center items-center p-8">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                    </div>
                )}

                {/* EOI Details */}
                {!loading && eoiData && (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mb-6">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">
                            {(eoiData as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)?.drive?.company?.name} -{" "}
                            {(eoiData as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)?.drive?.type || ""}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600 dark:text-gray-300">
                            <div>
                                <span className="font-medium text-gray-700 dark:text-gray-200">
                                    Type:
                                </span>{" "}
                                {eoiData.type}
                            </div>
                            <div>
                                <span className="font-medium text-gray-700 dark:text-gray-200">
                                    Deadline:
                                </span>{" "}
                                {new Date(eoiData.deadline).toLocaleString()}
                            </div>
                            <div>
                                <span className="font-medium text-gray-700 dark:text-gray-200">
                                    Form Link:
                                </span>{" "}
                                <a
                                    href={eoiData.formLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 hover:underline"
                                >
                                    View Form
                                </a>
                            </div>
                            <div>
                                <span className="font-medium text-gray-700 dark:text-gray-200">
                                    Batches:
                                </span>{" "}
                                {Array.isArray(eoiData.batches)
                                    ? eoiData.batches.join(", ")
                                    : ""}
                            </div>
                            {/* Show formId for reference */}
                            <div className="md:col-span-2 text-xs bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                <span className="font-mono">
                                    Form ID: {eoiData.formId || "Not available"}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Responses count */}
                {!loading && !error && processedResponses.length > 0 && (
                    <div className="flex justify-between items-center">
                        <div className="text-gray-600 dark:text-gray-300">
                            {processedResponses.length} responses received
                        </div>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="pageSize"
                                className="text-sm text-gray-600 dark:text-gray-300"
                            >
                                Show:
                            </label>
                            <select
                                id="pageSize"
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* Responses Table */}
                {!loading && !error && processedResponses.length > 0 ? (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        {columnOrder.map((header) => (
                                            <th
                                                key={header}
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                            >
                                                {header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {currentItems.map((response, index) => (
                                        <tr
                                            key={index}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700"
                                        >
                                            {columnOrder.map((column) => (
                                                <td
                                                    key={`${column}-${index}`}
                                                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400"
                                                >
                                                    {column === "Resume Link" &&
                                                    response[column] &&
                                                    response[column].includes(
                                                        "http",
                                                    ) ? (
                                                        <a
                                                            href={
                                                                response[column]
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-500 hover:underline"
                                                        >
                                                            View Resume
                                                        </a>
                                                    ) : column === "Email" &&
                                                      response[column] &&
                                                      response[column].includes(
                                                          "@",
                                                      ) ? (
                                                        <a
                                                            href={`mailto:${response[column]}`}
                                                            className="text-blue-500 hover:underline"
                                                        >
                                                            {response[column]}
                                                        </a>
                                                    ) : (
                                                        response[column] || "-"
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {processedResponses.length > itemsPerPage && (
                            <div className="px-6 py-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                <div className="text-sm text-gray-700 dark:text-gray-300">
                                    Showing{" "}
                                    <span className="font-medium">
                                        {indexOfFirstItem + 1}
                                    </span>{" "}
                                    to{" "}
                                    <span className="font-medium">
                                        {Math.min(
                                            indexOfLastItem,
                                            processedResponses.length,
                                        )}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-medium">
                                        {processedResponses.length}
                                    </span>{" "}
                                    responses
                                </div>

                                <div className="flex space-x-1">
                                    {/* Previous button */}
                                    <button
                                        onClick={() =>
                                            setCurrentPage((prev) =>
                                                Math.max(prev - 1, 1),
                                            )
                                        }
                                        disabled={currentPage === 1}
                                        className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        &lt;
                                    </button>

                                    {/* Page numbers */}
                                    {[
                                        ...Array(
                                            Math.ceil(
                                                processedResponses.length /
                                                    itemsPerPage,
                                            ),
                                        ).keys(),
                                    ].map((number) => (
                                        <button
                                            key={number + 1}
                                            onClick={() => paginate(number + 1)}
                                            className={`px-3 py-1 border ${
                                                currentPage === number + 1
                                                    ? "bg-blue-50 dark:bg-blue-900 border-blue-500 dark:border-blue-500 text-blue-600 dark:text-blue-300"
                                                    : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                                            } rounded-md text-sm font-medium`}
                                        >
                                            {number + 1}
                                        </button>
                                    ))}

                                    {/* Next button */}
                                    <button
                                        onClick={() =>
                                            setCurrentPage((prev) =>
                                                Math.min(
                                                    prev + 1,
                                                    Math.ceil(
                                                        processedResponses.length /
                                                            itemsPerPage,
                                                    ),
                                                ),
                                            )
                                        }
                                        disabled={
                                            currentPage ===
                                            Math.ceil(
                                                processedResponses.length /
                                                    itemsPerPage,
                                            )
                                        }
                                        className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        &gt;
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : !loading && !error ? (
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
                        <p className="text-gray-500 dark:text-gray-400">
                            No responses submitted yet.
                        </p>
                    </div>
                ) : null}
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
