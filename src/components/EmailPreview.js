"use client";

import { useState } from "react";

export default function EmailPreview({ subject, htmlContent }) {
    const [view, setView] = useState("rendered"); // 'rendered' or 'source'

    return (
        <div className="flex flex-col h-full">
            <div className="flex mb-2">
                <button
                    onClick={() => setView("rendered")}
                    className={`px-3 py-1 text-sm ${
                        view === "rendered"
                            ? "border-b-2 border-blue-500 text-blue-600"
                            : "text-gray-500"
                    }`}
                >
                    Rendered View
                </button>
                <button
                    onClick={() => setView("source")}
                    className={`px-3 py-1 text-sm ${
                        view === "source"
                            ? "border-b-2 border-blue-500 text-blue-600"
                            : "text-gray-500"
                    }`}
                >
                    Source View
                </button>
            </div>

            {/* Subject */}
            <div className="mb-4">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Subject:
                </div>
                <div className="bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-200 dark:border-gray-700">
                    {subject}
                </div>
            </div>

            {/* Body */}
            <div className="overflow-y-auto flex-grow">
                {view === "rendered" ? (
                    <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded border border-gray-200 dark:border-gray-700">
                        <div
                            dangerouslySetInnerHTML={{
                                __html: formatPreviewContent(htmlContent),
                            }}
                            className="prose prose-sm max-w-none dark:prose-invert"
                        />
                    </div>
                ) : (
                    <textarea
                        value={htmlContent}
                        readOnly
                        className="w-full h-full min-h-[400px] p-2 font-mono text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-200"
                    />
                )}
            </div>
        </div>
    );
}

// Format content for preview only
function formatPreviewContent(content) {
    if (!content) return "";

    let fullContent = content;
    let formatted = "";
    let beforeTable = "";
    let tableHtml = "";
    let afterTable = "";

    // Find the table section
    const tableRegex =
        /\*\*Job description:\*\*\n\n\| Company Name \|.*?\|\n\| --- \|.*?\|\n([\s\S]*?)(?=\n\n\*\*Thanks|\n\n$|$)/;
    const tableMatch = fullContent.match(tableRegex);

    if (tableMatch) {
        // Split content
        const tableStart = fullContent.indexOf("**Job description:**");
        beforeTable = fullContent.substring(0, tableStart);

        const tableFullText = tableMatch[0];
        const tableEnd = tableStart + tableFullText.length;

        afterTable = fullContent.substring(tableEnd);

        // Format before table
        beforeTable = beforeTable
            .replace(/\n\n/g, "<br><br>")
            .replace(/\n(?!\n)/g, "<br>")
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(
                /\[(.*?)\]\((.*?)\)/g,
                '<a href="$2" class="text-blue-500 hover:underline">$1</a>'
            );

        // Format table
        const tableSection = tableMatch[0];
        const tableHeader = "**Job description:**";
        const tableContent = tableSection.substring(tableHeader.length).trim();

        // Extract table rows
        const tableLines = tableContent
            .split("\n")
            .filter((line) => line.trim());

        // Build table HTML
        tableHtml = "<br><strong>Job description:</strong><br><br>";
        tableHtml += '<table class="border-collapse w-full my-4">';

        // Skip the header row and separator row
        let startRow = 0;
        for (let i = 0; i < tableLines.length; i++) {
            if (tableLines[i].includes("| --- |")) {
                startRow = i + 1;
                break;
            }
        }

        // Process actual data rows
        for (let i = startRow; i < tableLines.length; i++) {
            const line = tableLines[i];
            const cells = line.split("|").filter((cell) => cell.trim());

            if (cells.length >= 2) {
                tableHtml += "<tr>";
                tableHtml += `<th class="border p-2 bg-gray-50 dark:bg-gray-700 text-left">${cells[0].trim()}</th>`;
                tableHtml += `<td class="border p-2">${cells[1].trim()}</td>`;
                tableHtml += "</tr>";
            }
        }

        tableHtml += "</table>";

        // Format after table
        afterTable = afterTable
            .replace(/\n\n/g, "<br><br>")
            .replace(/\n(?!\n)/g, "<br>")
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(
                /\[(.*?)\]\((.*?)\)/g,
                '<a href="$2" class="text-blue-500 hover:underline">$1</a>'
            );

        // Combine all parts
        formatted = beforeTable + tableHtml + afterTable;
    } else {
        // No table, just format the whole content
        formatted = fullContent
            .replace(/\n\n/g, "<br><br>")
            .replace(/\n(?!\n)/g, "<br>")
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(
                /\[(.*?)\]\((.*?)\)/g,
                '<a href="$2" class="text-blue-500 hover:underline">$1</a>'
            );
    }

    return formatted;
}
