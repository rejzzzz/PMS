import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Drive from "@/models/Drive";

export async function GET() {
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

        // Extract formId from formLink for each Drive's EOI
        for (const drive of drives) {
            try {
                // Extract form ID from Google form URL
                // Format: https://docs.google.com/forms/d/e/[FORM_ID]/viewform or
                // Format: https://docs.google.com/forms/d/[FORM_ID]/viewform
                let formId = null;

                const eoiAny = drive.eoi as any;
                if (eoiAny?.formLink) {
                    // Try to extract form ID using regex
                    const urlMatch = eoiAny.formLink.match(
                        /\/d\/(?:e\/)?([a-zA-Z0-9_-]+)/,
                    );
                    if (urlMatch && urlMatch[1]) {
                        formId = urlMatch[1];

                        // Update the Drive's EOI with the extracted formId
                        await Drive.updateOne(
                            { _id: drive._id },
                            { $set: { "eoi.formId": formId } },
                        );

                        fixedCount++;
                    }
                }
            } catch (err) {
                console.error(`Error processing Drive ${drive._id}:`, err);
            }
        }

        return NextResponse.json({
            success: true,
            message: `Fixed ${fixedCount} out of ${drives.length} Drives with missing form IDs`,
            details: drives.map((d: any) => ({
                id: d._id,
                company: d.company?.name,
                formLink: d.eoi?.formLink,
            })),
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
