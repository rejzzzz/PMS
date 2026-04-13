import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Drive from "@/models/Drive";
import { requireAdmin } from "@/lib/apiAuth";
import mongoose from "mongoose";

type LegacyEOIWithFormLink = {
    formLink?: string;
};

type ResultDetail = {
    id: string;
    company?: string;
    formLink?: string;
};

export async function GET() {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await dbConnect();

    try {
        // Find all Drives with EOI that have formLink but no formId
        const drives = await Drive.find({
            "eoi.formLink": { $exists: true, $ne: "" },
            $or: [
                { "eoi.formId": { $exists: false } },
                { "eoi.formId": null },
                { "eoi.formId": "" },
            ],
        }).populate("company");

        let fixedCount = 0;
        let skippedNonObjectId = 0;

        // Extract formId from formLink for each Drive's EOI
        for (const drive of drives) {
            try {
                // Extract form ID from Google form URL
                // Format: https://docs.google.com/forms/d/e/[FORM_ID]/viewform or
                // Format: https://docs.google.com/forms/d/[FORM_ID]/viewform
                let formId = null;

                const eoiWithFormLink = drive.eoi as unknown as LegacyEOIWithFormLink;
                if (eoiWithFormLink?.formLink) {
                    // Try to extract form ID using regex
                    const urlMatch = eoiWithFormLink.formLink.match(
                        /\/d\/(?:e\/)?([a-zA-Z0-9_-]+)/,
                    );
                    if (urlMatch && urlMatch[1]) {
                        formId = urlMatch[1];

                        if (mongoose.Types.ObjectId.isValid(formId)) {
                            // Update the Drive's EOI with a valid in-app ObjectId
                            await Drive.updateOne(
                                { _id: drive._id },
                                { $set: { "eoi.formId": new mongoose.Types.ObjectId(formId) } },
                            );

                            fixedCount++;
                        } else {
                            skippedNonObjectId++;
                        }
                    }
                }
            } catch (err) {
                console.error(`Error processing Drive ${drive._id}:`, err);
            }
        }

        const details: ResultDetail[] = drives.map((d) => {
            const driveWithFormLink = d as unknown as {
                _id: { toString: () => string };
                company?: { name?: string };
                eoi?: LegacyEOIWithFormLink;
            };

            return {
                id: driveWithFormLink._id.toString(),
                company: driveWithFormLink.company?.name,
                formLink: driveWithFormLink.eoi?.formLink,
            };
        });

        return NextResponse.json({
            success: true,
            message: `Fixed ${fixedCount} out of ${drives.length} Drives with missing form IDs (skipped ${skippedNonObjectId} non-ObjectId values)`,
            details,
            skippedNonObjectId,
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
