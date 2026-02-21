import { NextResponse } from "next/server";
import { Types } from "mongoose";
import dbConnect from "@/lib/dbConnect";
import FormResponse from "@/models/FormResponse";
import FormSchema from "@/models/FormSchema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import EOI from "@/models/EOI"; // Ensure EOI is imported if needed for queries

export async function POST(request, { params }) {
    try {
        const { id } = params; // This is the formId
        const body = await request.json();
        const { answers } = body;

        if (!answers || Object.keys(answers).length === 0) {
            return NextResponse.json(
                { success: false, message: "No answers provided" },
                { status: 400 }
            );
        }

        await dbConnect();

        // Check if form exists
        const form = await FormSchema.findById(id);
        if (!form) {
            return NextResponse.json(
                { success: false, message: "Form not found" },
                { status: 404 }
            );
        }

        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized. Please login." },
                { status: 401 }
            );
        }

        // Transform answers map to responses array
        const formattedResponses = Object.entries(answers).map(([key, value]) => ({
            fieldId: parseInt(key),
            response: value
        }));

        try {
            await FormResponse.create({
                formSchema: id, // Changed from formId to match schema
                student: session.user.id, // Changed from studentId to match schema
                responses: formattedResponses, // Changed from answers to match schema
            });

            // --- LINKING LOGIC START ---
            // 1. Find the EOI that uses this form
            // The 'id' here is the FormSchema _id.
            // In EOI model, 'formId' is currently storing the Google Form ID string or possibly the internal ID depending on how it was saved.
            // However, our internal FormBuilder forms are referenced by their FormSchema _id.
            // Let's assume EOI might store this in a way we can query, or we have to find the process that uses this form.

            // Actually, we need to know which RecruitmentProcess is linked to this Form.
            // EOI has 'formLink' and 'formId'. If we used the internal builder, 'formId' might be the FormSchema _id.
            // Let's check if there is an EOI where formId === id (or potentially other matches if logic varies).

            // Correction: The CreateEOI page saves `formId` as `data.formId`. 
            // When creating internal forms, `formId` returned is the `_id` of FormSchema.

            const eoi = await EOI.findOne({ formId: id });

            if (eoi) {
                // 2. Find the RecruitmentProcess linked to this EOI
                // Note: EOI model has 'recruitmentProcess' field, but it might not be populated or might be the other way around in some logic. 
                // RecruitmentProcess has 'eoi' field.

                let process = await RecruitmentProcess.findOne({ eoi: eoi._id });

                if (process) {
                    // 3. Add student to the first round (usually "Applied" or "Resume Shortlisting")
                    // We assume the first round is the entry point.

                    if (process.rounds && process.rounds.length > 0) {
                        const firstRound = process.rounds[0];

                        // Check if student is already in this round
                        const alreadyApplied = firstRound.students.some(
                            (s) => s.student.toString() === session.user.id
                        );

                        if (!alreadyApplied) {
                            firstRound.students.push({
                                student: new Types.ObjectId(session.user.id),
                                status: "pending", // Initial status
                                score: 0,
                                feedback: "Applied via Form",
                                notified: false
                            });

                            await process.save();
                        }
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
                    { success: false, message: "You have already submitted this form." },
                    { status: 400 }
                );
            }
            throw dbError;
        }
    } catch (error) {
        console.error("Error submitting response:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
