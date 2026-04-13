import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";
import { google, forms_v1 } from "googleapis";
import Drive from "@/models/Drive";
import { requireAdmin } from "@/lib/apiAuth";

// Using the proper export async function syntax for App Router API routes
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const { id } = await params;
        await dbConnect();

        if (!id) {
            return NextResponse.json(
                { success: false, message: "Drive ID is required" },
                { status: 400 },
            );
        }

        const drive = await Drive.findById(id).populate("company");

        if (!drive) {
            return NextResponse.json(
                { success: false, message: "Drive not found" },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            data: drive,
        });
    } catch (error) {
        console.error("Error fetching Drive:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching Drive",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const { id } = await params;
        await dbConnect();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid Drive ID" },
                { status: 400 },
            );
        }

        const body = await request.json();

        if (
            body.formId !== undefined &&
            !mongoose.Types.ObjectId.isValid(String(body.formId))
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Invalid formId. Please provide a valid in-app FormSchema ID.",
                },
                { status: 400 },
            );
        }

        // Build update object for Drive.eoi fields
        const updateFields: Record<string, unknown> = {};

        // Map EOI-specific fields to eoi subdocument
        const eoiFields = [
            "jobDescription",
            "deadline",
            "formId",
            "headlineMessage",
            "visibilityWindow",
            "minimumCgpa",
            "maxBacklogs",
            "batches",
            "jobTitle",
            "type",
            "employmentType",
            "stipend",
            "ctc",
        ];

        eoiFields.forEach((field) => {
            if (body[field] !== undefined) {
                updateFields[`eoi.${field}`] = body[field];
            }
        });

        // Handle Drive-level fields
        if (body.status !== undefined) {
            updateFields.status = body.status;
        }

        // Update timestamp
        updateFields.updatedAt = new Date();

        // Find and update the Drive
        const updatedDrive = await Drive.findByIdAndUpdate(
            id,
            { $set: updateFields },
            { new: true, runValidators: true },
        ).populate("company");

        if (!updatedDrive) {
            return NextResponse.json(
                { success: false, message: "Drive not found" },
                { status: 404 },
            );
        }

        // If closing a form and we have a form ID, try to close it in Google Forms
        const formIdValue = updatedDrive.eoi?.formId?.toString();
        if (
            body.status === "completed" &&
            formIdValue &&
            !mongoose.Types.ObjectId.isValid(formIdValue)
        ) {
            try {
                // Set up Google Forms API client
                const auth = new google.auth.GoogleAuth({
                    credentials: {
                        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(
                            /\\n/g,
                            "\n",
                        ),
                    },
                    scopes: ["https://www.googleapis.com/auth/forms"],
                });

                const forms = google.forms({ version: "v1", auth });

                // Try to close the form by updating its settings
                try {
                    const requestBody: forms_v1.Schema$BatchUpdateFormRequest =
                        {
                            requests: [
                                {
                                    updateSettings: {
                                        settings: {
                                            quizSettings: { isQuiz: false },
                                            restrictions: { canSubmit: false },
                                            customClosedFormMessage:
                                                "This form is now closed. The deadline for submissions has passed.",
                                        },
                                        updateMask:
                                            "restrictions.canSubmit,customClosedFormMessage",
                                    },
                                },
                            ],
                        };

                    await forms.forms.batchUpdate({
                        formId: formIdValue,
                        requestBody,
                    });

                    console.log(
                        `Successfully closed Google Form with ID: ${updatedDrive.eoi.formId}`,
                    );
                } catch (formError) {
                    console.error(
                        `Failed to close Google Form with ID ${updatedDrive.eoi.formId}:`,
                        formError,
                    );
                    // Continue anyway - we've already updated the database status
                }
            } catch (googleError) {
                console.error(
                    "Error setting up Google Forms client:",
                    googleError,
                );
            }
        }

        return NextResponse.json({
            success: true,
            message: "Drive updated successfully",
            data: updatedDrive,
        });
    } catch (error) {
        console.error(`Error updating Drive:`, error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to update Drive",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}
