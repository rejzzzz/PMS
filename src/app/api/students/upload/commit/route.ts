import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import { requireAdmin } from "@/lib/apiAuth";
import {
    IMPORTABLE_STUDENT_FIELDS,
    REQUIRED_STUDENT_FIELDS,
    castStudentFieldValue,
    parseCSV,
    parseMapping,
    toSafeMessage,
    type ImportableStudentField,
} from "../csvUtils";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ success: false, message: "No file uploaded" }, { status: 400 });
        }

        if (!file.name.endsWith(".csv")) {
            return NextResponse.json({ success: false, message: "Only .csv files are accepted" }, { status: 400 });
        }

        const mapping = parseMapping(formData.get("mapping"));
        console.log("[students/import] commit start", {
            file: file.name,
            mappingKeys: Object.keys(mapping),
        });
        const unmappedRequired = REQUIRED_STUDENT_FIELDS.filter((field) => !mapping[field]);
        if (unmappedRequired.length > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Please map all required fields: ${unmappedRequired.join(", ")}`,
                    requiredFields: REQUIRED_STUDENT_FIELDS,
                },
                { status: 400 },
            );
        }

        const text = await file.text();
        const rows = parseCSV(text);
        console.log("[students/import] csv parsed", { totalRowsInclHeader: rows.length });

        if (rows.length < 2) {
            return NextResponse.json(
                { success: false, message: "CSV must have a header row and at least one data row" },
                { status: 400 },
            );
        }

        const headers = rows[0].map((h) => h.trim());
        const headerIndexByName = new Map<string, number>();
        headers.forEach((header, idx) => headerIndexByName.set(header, idx));
        console.log("[students/import] headers", { headers });

        const dataRows = rows.slice(1);
        const results = {
            total: dataRows.length,
            inserted: 0,
            skipped: 0,
            errors: [] as { row: number; rollNumber?: string; message: string }[],
        };

        await dbConnect();

        const BATCH_SIZE = 50;
        for (let i = 0; i < dataRows.length; i += BATCH_SIZE) {
            const batchRows = dataRows.slice(i, i + BATCH_SIZE);
            const documents: Record<string, unknown>[] = [];
            const documentRowNumbers: number[] = [];

            for (let j = 0; j < batchRows.length; j++) {
                const row = batchRows[j];
                const csvRowNumber = i + j + 2;

                try {
                    const studentData: Record<string, unknown> = {};

                    for (const field of IMPORTABLE_STUDENT_FIELDS) {
                        const mappedHeader = mapping[field as ImportableStudentField];
                        if (!mappedHeader) continue;

                        const headerIndex = headerIndexByName.get(mappedHeader);
                        if (headerIndex === undefined) continue;

                        const raw = row[headerIndex] ?? "";
                        const casted = castStudentFieldValue(field, raw);
                        if (casted !== undefined) {
                            studentData[field] = casted;
                        }
                    }

                    const missingRequiredValues = REQUIRED_STUDENT_FIELDS.filter((field) => {
                        const value = studentData[field];
                        return value === undefined || value === null || value === "";
                    });

                    if (missingRequiredValues.length > 0) {
                        results.skipped++;
                        results.errors.push({
                            row: csvRowNumber,
                            rollNumber: typeof studentData.rollNumber === "string" ? studentData.rollNumber : undefined,
                            message: `Missing required values: ${missingRequiredValues.join(", ")}`,
                        });
                        continue;
                    }

                    documents.push(studentData);
                    documentRowNumbers.push(csvRowNumber);
                } catch (error: unknown) {
                    results.skipped++;
                    results.errors.push({ row: csvRowNumber, message: toSafeMessage(error) });
                }
            }

            if (documents.length === 0) continue;
            console.log("[students/import] batch prepared", {
                batchStartRow: i + 2,
                documents: documents.length,
                sample: documents[0],
            });

            try {
                const insertedDocs = await Student.insertMany(documents, {
                    ordered: false,
                });
                results.inserted += insertedDocs.length;
                console.log("[students/import] batch inserted", {
                    batchStartRow: i + 2,
                    inserted: insertedDocs.length,
                });
            } catch (error: unknown) {
                const importError = error as {
                    insertedDocs?: unknown[];
                    writeErrors?: Array<{ index: number; errmsg?: string }>;
                    validationErrors?: unknown[];
                    errors?: Record<string, unknown>;
                };
                let accountedFailures = 0;

                if (importError.insertedDocs) {
                    results.inserted += importError.insertedDocs.length;
                }
                console.log("[students/import] batch insert error", {
                    batchStartRow: i + 2,
                    insertedDocs: importError.insertedDocs?.length || 0,
                    writeErrors: importError.writeErrors?.length || 0,
                    validationErrors: importError.validationErrors?.length || 0,
                    hasGenericErrors: !!importError.errors,
                    message: toSafeMessage(error),
                });

                if (importError.writeErrors) {
                    for (const writeErr of importError.writeErrors) {
                        const failedDoc = documents[writeErr.index] as Record<string, unknown> | undefined;
                        const csvRowNumber = documentRowNumbers[writeErr.index] ?? i + writeErr.index + 2;

                        results.skipped++;
                        results.errors.push({
                            row: csvRowNumber,
                            rollNumber: typeof failedDoc?.rollNumber === "string" ? failedDoc.rollNumber : undefined,
                            message: writeErr.errmsg?.includes("duplicate key")
                                ? "Duplicate: student with this roll number or email already exists"
                                : writeErr.errmsg || "Insert failed",
                        });
                        accountedFailures++;
                    }
                }

                if (importError.validationErrors) {
                    for (const valErr of importError.validationErrors) {
                        results.skipped++;
                        results.errors.push({
                            row: i + 2,
                            message: toSafeMessage(valErr),
                        });
                        accountedFailures++;
                    }
                }

                // Fallback for validation error shapes not covered above.
                if (importError.errors && Object.keys(importError.errors).length > 0) {
                    const message = Object.values(importError.errors)
                        .map((err) => toSafeMessage(err))
                        .join("; ");
                    const fallbackFailures = Math.max(1, documents.length - accountedFailures);
                    results.skipped += fallbackFailures;
                    results.errors.push({
                        row: i + 2,
                        message: message || "Validation failed for one or more rows in this batch",
                    });
                    accountedFailures += fallbackFailures;
                }

                // Absolute fallback so the UI never shows "0 inserted" with no explanation.
                if (accountedFailures === 0) {
                    const fallbackFailures = documents.length;
                    results.skipped += fallbackFailures;
                    results.errors.push({
                        row: i + 2,
                        message: toSafeMessage(error) || "Batch insert failed",
                    });
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: `Uploaded ${results.inserted} of ${results.total} students`,
            results,
        });
    } catch (error: unknown) {
        console.error("[students/import] fatal", toSafeMessage(error));
        return NextResponse.json({ success: false, message: toSafeMessage(error) }, { status: 500 });
    }
}
