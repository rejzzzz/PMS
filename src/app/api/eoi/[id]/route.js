import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";
import { google } from "googleapis";
import EOI from "@/models/EOI"; // Directly import the model

// Using the proper export async function syntax for App Router API routes
export async function GET(request, { params }) {
    try {
        await dbConnect();

        // Access id directly from the params object provided by Next.js
        const id = params.id;

        if (!id) {
            return NextResponse.json(
                { success: false, message: "EOI ID is required" },
                { status: 400 }
            );
        }

        const eoi = await EOI.findById(id);

        if (!eoi) {
            return NextResponse.json(
                { success: false, message: "EOI not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: eoi,
        });
    } catch (error) {
        console.error("Error fetching EOI:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching EOI",
                error: error.message,
            },
            { status: 500 }
        );
    }
}

export async function PATCH(request, { params }) {
    try {
        await dbConnect();

        const { id } = params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid EOI process ID" },
                { status: 400 }
            );
        }

        const body = await request.json();

        // Get EOI model
        const EOI = mongoose.models.EOI;

        // Find and update the EOI
        const updatedEOI = await EOI.findByIdAndUpdate(
            id,
            {
                $set: {
                    ...body,
                    // If setting status to completed, add completion timestamp
                    ...(body.status === "completed"
                        ? { completedAt: new Date() }
                        : {}),
                },
            },
            { new: true, runValidators: true }
        );

        if (!updatedEOI) {
            return NextResponse.json(
                { success: false, message: "EOI process not found" },
                { status: 404 }
            );
        }

        // If closing a form and we have a form ID, try to close it in Google Forms
        if (body.status === "completed" && updatedEOI.formId) {
            try {
                // Set up Google Forms API client
                const auth = new google.auth.GoogleAuth({
                    credentials: {
                        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(
                            /\\n/g,
                            "\n"
                        ),
                    },
                    scopes: ["https://www.googleapis.com/auth/forms"],
                });

                const forms = google.forms({ version: "v1", auth });

                // Try to close the form by updating its settings
                try {
                    // This only works with direct format IDs not prefixed ones
                    await forms.forms.batchUpdate({
                        formId: updatedEOI.formId,
                        requestBody: {
                            requests: [
                                {
                                    updateSettings: {
                                        settings: {
                                            quizSettings: {
                                                isQuiz: false,
                                            },
                                            restrictions: {
                                                canSubmit: false, // Close form submissions
                                            },
                                            customClosedFormMessage:
                                                "This form is now closed. The deadline for submissions has passed.",
                                        },
                                        updateMask:
                                            "restrictions.canSubmit,customClosedFormMessage",
                                    },
                                },
                            ],
                        },
                    });

                    console.log(
                        `Successfully closed Google Form with ID: ${updatedEOI.formId}`
                    );
                } catch (formError) {
                    console.error(
                        `Failed to close Google Form with ID ${updatedEOI.formId}:`,
                        formError
                    );
                    // Continue anyway - we've already updated the database status
                }
            } catch (googleError) {
                console.error(
                    "Error setting up Google Forms client:",
                    googleError
                );
            }
        }

        return NextResponse.json({
            success: true,
            message: "EOI process updated successfully",
            data: updatedEOI,
        });
    } catch (error) {
        console.error(`Error updating EOI process:`, error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to update EOI process",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
