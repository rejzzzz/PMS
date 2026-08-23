import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import { requireAdmin, safeErrorMessage } from "@/lib/apiAuth";

/**
 * Expected CSV columns (header row must match these names exactly):
 *   rollNumber, name, email
 *
 * Optional columns (will be set to defaults if missing):
 *   passingOutYear, branch, gender, cgpa, backlogs, mobile,
 *   placementOpted, eligibilityStatus, attendance
 */

const REQUIRED_COLUMNS = [
    "rollNumber",
    "name",
    "email",
];

const ALL_COLUMNS = [
    "rollNumber", "name", "passingOutYear", "branch", "gender",
    "cgpa", "backlogs", "mobile", "email", "placementOpted",
    "eligibilityStatus", "attendance",
];

function parseCSV(text: string): string[][] {
    const lines = text
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .split("\n")
        .filter((line) => line.trim() !== "");

    return lines.map((line) => {
        const row: string[] = [];
        let current = "";
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (inQuotes) {
                if (char === '"' && line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else if (char === '"') {
                    inQuotes = false;
                } else {
                    current += char;
                }
            } else {
                if (char === '"') {
                    inQuotes = true;
                } else if (char === ",") {
                    row.push(current.trim());
                    current = "";
                } else {
                    current += char;
                }
            }
        }
        row.push(current.trim());
        return row;
    });
}

function rowToStudent(headers: string[], row: string[]): Record<string, any /* eslint-disable-line @typescript-eslint/no-explicit-any */> {
    const obj: Record<string, any /* eslint-disable-line @typescript-eslint/no-explicit-any */> = {};

    headers.forEach((header, index) => {
        const value = row[index] ?? "";
        if (!value) return;

        switch (header) {
            case "passingOutYear":
            case "backlogs":
                obj[header] = parseInt(value, 10);
                break;
            case "cgpa":
            case "attendance":
                obj[header] = parseFloat(value);
                break;
            case "placementOpted":
                obj[header] = value.toLowerCase() === "true" || value === "1" || value.toLowerCase() === "yes";
                break;
            default:
                obj[header] = value;
        }
    });

    return obj;
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json(
                { success: false, message: "No file uploaded" },
                { status: 400 },
            );
        }

        if (!file.name.endsWith(".csv")) {
            return NextResponse.json(
                { success: false, message: "Only .csv files are accepted" },
                { status: 400 },
            );
        }

        const text = await file.text();
        const rows = parseCSV(text);

        if (rows.length < 2) {
            return NextResponse.json(
                { success: false, message: "CSV must have a header row and at least one data row" },
                { status: 400 },
            );
        }

        // Normalize headers (trim whitespace)
        const headers = rows[0].map((h) => h.trim());

        // Validate required columns exist
        const missingColumns = REQUIRED_COLUMNS.filter((col) => !headers.includes(col));
        if (missingColumns.length > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Missing required columns: ${missingColumns.join(", ")}`,
                    requiredColumns: REQUIRED_COLUMNS,
                    allColumns: ALL_COLUMNS,
                },
                { status: 400 },
            );
        }

        // Filter headers to only allowed columns
        const validHeaders = headers.filter((h) => ALL_COLUMNS.includes(h));

        await dbConnect();

        const dataRows = rows.slice(1);
        const results = {
            total: dataRows.length,
            inserted: 0,
            skipped: 0,
            errors: [] as { row: number; rollNumber?: string; message: string }[],
        };

        // Process in batches of 50 for performance
        const BATCH_SIZE = 50;
        for (let i = 0; i < dataRows.length; i += BATCH_SIZE) {
            const batch = dataRows.slice(i, i + BATCH_SIZE);
            const documents: Record<string, any /* eslint-disable-line @typescript-eslint/no-explicit-any */>[] = [];

            for (let j = 0; j < batch.length; j++) {
                const rowIndex = i + j + 2; // +2 for 1-indexed + header row
                const row = batch[j];

                try {
                    const studentData = rowToStudent(validHeaders, row);

                    // Quick validation before attempting insert
                    if (!studentData.rollNumber || !studentData.name || !studentData.email) {
                        results.errors.push({
                            row: rowIndex,
                            rollNumber: studentData.rollNumber,
                            message: "Missing required fields: rollNumber, name, or email",
                        });
                        results.skipped++;
                        continue;
                    }

                    documents.push(studentData);
                } catch (err: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
                    results.errors.push({
                        row: rowIndex,
                        message: err.message || "Failed to parse row",
                    });
                    results.skipped++;
                }
            }

            if (documents.length > 0) {
                try {
                    // Use insertMany with ordered:false so it continues past errors
                    const insertResult = await Student.insertMany(documents, {
                        ordered: false,
                        rawResult: true,
                    });
                    results.inserted += (insertResult as any /* eslint-disable-line @typescript-eslint/no-explicit-any */).insertedCount || 0;
                } catch (err: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
                    // With ordered:false, some documents may have been inserted
                    if (err.insertedDocs) {
                        results.inserted += err.insertedDocs.length;
                    }

                    // Collect individual write errors
                    if (err.writeErrors) {
                        for (const writeErr of err.writeErrors) {
                            const failedDoc = documents[writeErr.index];
                            results.errors.push({
                                row: i + writeErr.index + 2,
                                rollNumber: failedDoc?.rollNumber,
                                message: writeErr.errmsg?.includes("duplicate key")
                                    ? `Duplicate: student with this roll number or email already exists`
                                    : writeErr.errmsg || "Insert failed",
                            });
                            results.skipped++;
                        }
                    }

                    // Handle validation errors from insertMany
                    if (err.validationErrors) {
                        for (const valErr of err.validationErrors) {
                            results.errors.push({
                                row: i + 2,
                                message: safeErrorMessage(valErr),
                            });
                            results.skipped++;
                        }
                    }
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: `Uploaded ${results.inserted} of ${results.total} students`,
            results,
        });
    } catch (error: unknown) {
        console.error("Error uploading students CSV:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}
