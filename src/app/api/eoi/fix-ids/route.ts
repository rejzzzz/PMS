import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Drive from "@/models/Drive";
import { requireAdmin } from "@/lib/apiAuth";
import mongoose from "mongoose";

type LegacyEOIWithFormLink = {
    formLink?: string;
};

// Extract form ID from Google form URL - handle both formats
function extractFormId(formLink: string) {
    if (!formLink) return null;

    // Try to match the prefixed format (e/...)
    const prefixMatch = formLink.match(/\/forms\/d\/e\/([a-zA-Z0-9_-]+)\//);
    if (prefixMatch && prefixMatch[1]) {
        return {
            viewId: prefixMatch[1],
            editId: null, // We don't have this yet
            format: "prefixed",
        };
    }

    // Try to match the direct format
    const directMatch = formLink.match(/\/forms\/d\/([a-zA-Z0-9_-]+)/);
    if (directMatch && directMatch[1]) {
        return {
            viewId: null, // We don't have the prefixed ID
            editId: directMatch[1],
            format: "direct",
        };
    }

    return null;
}

export async function GET() {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        // Find all Drives with EOI that have formLink
        const drives = await Drive.find({
            "eoi.formLink": { $exists: true, $ne: "" },
        }).populate("company");

        const results = {
            total: drives.length,
            processed: 0,
            fixed: 0,
            skippedNonObjectId: 0,
            details: [] as any /* eslint-disable-line @typescript-eslint/no-explicit-any */[],
        };

        for (const drive of drives) {
            try {
                const eoiWithFormLink = drive.eoi as unknown as LegacyEOIWithFormLink;
                if (eoiWithFormLink?.formLink) {
                    const extractedIds = extractFormId(eoiWithFormLink.formLink);

                    if (extractedIds) {
                        // Store the most useful ID (edit ID is preferred for API access)
                        const formId =
                            extractedIds.editId || extractedIds.viewId;

                        if (formId && mongoose.Types.ObjectId.isValid(formId)) {
                            await Drive.updateOne(
                                { _id: drive._id },
                                {
                                    $set: {
                                        "eoi.formId": new mongoose.Types.ObjectId(formId),
                                    },
                                },
                            );
                            results.fixed++;
                        } else if (formId) {
                            results.skippedNonObjectId++;
                        }
                    }
                }
                results.processed++;
            } catch (err) {
                console.error(`Error processing Drive ${drive._id}:`, err);
            }
        }

        return NextResponse.json({
            success: true,
            message: `Fixed ${results.fixed} out of ${results.total} Drives`,
            results,
        });
    } catch (error) {
        console.error("Error fixing form IDs:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fixing form IDs",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}
