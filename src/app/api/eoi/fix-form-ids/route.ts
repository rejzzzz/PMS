import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";

// Get the EOI model
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const EOI: any =
    mongoose.models.EOI ||
    mongoose.model(
        "EOI",
        new mongoose.Schema({
            companyName: String,
            jobTitle: String,
            type: String,
            deadline: Date,
            formLink: String,
            formId: String,
            batches: [String],
            status: String,
            createdAt: Date,
            completedAt: Date,
        })
    );

export async function GET() {
    await dbConnect();

    try {
        // Find all EOIs with formLink but no formId
        const eois = await EOI.find({
            formLink: { $exists: true, $ne: "" },
            $or: [
                { formId: { $exists: false } },
                { formId: null },
                { formId: "" },
            ],
        });

        let fixedCount = 0;

        // Extract formId from formLink for each EOI
        for (const eoi of eois) {
            try {
                // Extract form ID from Google form URL
                // Format: https://docs.google.com/forms/d/e/[FORM_ID]/viewform or
                // Format: https://docs.google.com/forms/d/[FORM_ID]/viewform
                let formId = null;

                if (eoi.formLink) {
                    // Try to extract form ID using regex
                    const urlMatch = eoi.formLink.match(
                        /\/d\/(?:e\/)?([a-zA-Z0-9_-]+)/
                    );
                    if (urlMatch && urlMatch[1]) {
                        formId = urlMatch[1];

                        // Update the EOI with the extracted formId
                        await EOI.updateOne(
                            { _id: eoi._id },
                            { $set: { formId: formId } }
                        );

                        fixedCount++;
                    }
                }
            } catch (err) {
                console.error(`Error processing EOI ${eoi._id}:`, err);
            }
        }

        return NextResponse.json({
            success: true,
            message: `Fixed ${fixedCount} out of ${eois.length} EOIs with missing form IDs`,
            details: eois.map((e) => ({
                id: e._id,
                companyName: e.companyName,
                formLink: e.formLink,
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
            { status: 500 }
        );
    }
}
