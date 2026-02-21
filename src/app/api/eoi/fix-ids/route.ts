import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";

// Extract form ID from Google form URL - handle both formats
function extractFormId(formLink: string) {
    if (!formLink) return null;

    // Try to match the prefixed format (e/...)
    let prefixMatch = formLink.match(/\/forms\/d\/e\/([a-zA-Z0-9_-]+)\//);
    if (prefixMatch && prefixMatch[1]) {
        return {
            viewId: prefixMatch[1],
            editId: null, // We don't have this yet
            format: "prefixed",
        };
    }

    // Try to match the direct format
    let directMatch = formLink.match(/\/forms\/d\/([a-zA-Z0-9_-]+)/);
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
        await dbConnect();

        // Get EOI model (use existing model if available)
        const EOI = mongoose.models.EOI || mongoose.model("EOI");

        // Find all EOIs with formLink but no formId
        const eois = await EOI.find({
            formLink: { $exists: true, $ne: "" },
        });

        const results = {
            total: eois.length,
            processed: 0,
            fixed: 0,
            details: [],
        };

        for (const eoi of eois) {
            try {
                if (eoi.formLink) {
                    const extractedIds = extractFormId(eoi.formLink);

                    if (extractedIds) {
                        // Store the most useful ID (edit ID is preferred for API access)
                        const formId =
                            extractedIds.editId || extractedIds.viewId;

                        if (formId) {
                            await EOI.updateOne(
                                { _id: eoi._id },
                                {
                                    $set: {
                                        formId: formId,
                                        formIdFormat: extractedIds.format,
                                    },
                                }
                            );
                            results.fixed++;
                        }
                    }
                }
            } catch (err) {
                console.error(`Error processing EOI ${eoi._id}:`, err);
            }
        }

        return NextResponse.json({
            success: true,
            message: `Fixed ${results.fixed} out of ${results.total} EOIs`,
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
            { status: 500 }
        );
    }
}
