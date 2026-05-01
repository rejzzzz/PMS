import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/apiAuth";
import {
    IMPORTABLE_STUDENT_FIELDS,
    REQUIRED_STUDENT_FIELDS,
    parseCSV,
    suggestMapping,
    toSafeMessage,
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

        const text = await file.text();
        const rows = parseCSV(text);

        if (rows.length < 2) {
            return NextResponse.json(
                { success: false, message: "CSV must have a header row and at least one data row" },
                { status: 400 },
            );
        }

        const headers = rows[0].map((h) => h.trim());
        const dataRows = rows.slice(1);
        const maxPreviewRows = Math.min(10, dataRows.length);

        return NextResponse.json({
            success: true,
            preview: {
                headers,
                sampleRows: dataRows.slice(0, maxPreviewRows),
                totalRows: dataRows.length,
                requiredFields: REQUIRED_STUDENT_FIELDS,
                supportedFields: IMPORTABLE_STUDENT_FIELDS,
                suggestedMapping: suggestMapping(headers),
            },
        });
    } catch (error: unknown) {
        return NextResponse.json({ success: false, message: toSafeMessage(error) }, { status: 500 });
    }
}
