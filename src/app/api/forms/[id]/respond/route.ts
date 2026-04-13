import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import dbConnect from "@/lib/dbConnect";
import FormResponse from "@/models/FormResponse";
import FormSchema from "@/models/FormSchema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import EOI from "@/models/EOI";
import { isValidObjectId, invalidIdResponse, safeErrorMessage } from "@/lib/apiAuth";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    return NextResponse.json(
        {
            success: false,
            message: "Form submission is disabled in admin-only mode",
        },
        { status: 403 },
    );

    try {
        const { id } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Form ID");

        const body = await request.json();
        const { answers } = body;

        if (!answers || Object.keys(answers).length === 0) {
            return NextResponse.json(
                { success: false, message: "No answers provided" },
                { status: 400 },
            );
        }

        await dbConnect();

        // Check if form exists
        const form = await FormSchema.findById(id);
        if (!form) {
            return NextResponse.json(
                { success: false, message: "Form not found" },
                { status: 404 },
            );
        }

        if (form.isActive === false) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This form is currently closed for responses.",
                },
                { status: 403 },
            );
        }

        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized. Please login." },
                { status: 401 },
            );
        }

        // Transform answers map to responses array
        const formattedResponses = Object.entries(answers).map(
            ([key, value]) => ({
                fieldId: parseInt(key),
                response: value,
            }),
        );

        try {
            await FormResponse.create({
                formSchema: id, // Changed from formId to match schema
                student: session.user.id, // Changed from studentId to match schema
                responses: formattedResponses, // Changed from answers to match schema
            });

            // --- LINKING LOGIC START ---
            let process = null;

            if (form.drive) {
                // Form is linked to a drive directly (new flow)
                process = await RecruitmentProcess.findOne({
                    drive: form.drive,
                });
            } else {
                // Fallback for older forms that don't have a drive set
                const eoi = await EOI.findOne({ formId: id });
                if (eoi) {
                    process = await RecruitmentProcess.findOne({
                        eoi: eoi._id,
                    });
                }
            }

            if (process) {
                // 3. Add student to the first round (usually "Applied" or "Resume Shortlisting")
                // We assume the first round is the entry point.

                if (process.rounds && process.rounds.length > 0) {
                    const firstRound = process.rounds[0];

                    // Check if student is already in this round
                    const alreadyApplied = firstRound.students.some(
                        (s) => s.student.toString() === session.user.id,
                    );

                    if (!alreadyApplied) {
                        firstRound.students.push({
                            student: new Types.ObjectId(session.user.id),
                            status: "pending", // Initial status
                            score: 0,
                            feedback: "Applied via Form",
                            notified: false,
                        });

                        await process.save();
                    }
                }
            }
            // --- LINKING LOGIC END ---

            return NextResponse.json({
                success: true,
                message: "Response submitted successfully",
            });
        } catch (dbError) {
            // Handle duplicate submission error
            if (dbError.code === 11000) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "You have already submitted this form.",
                    },
                    { status: 400 },
                );
            }
            throw dbError;
        }
    } catch (error: unknown) {
        console.error("Error submitting response:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}
