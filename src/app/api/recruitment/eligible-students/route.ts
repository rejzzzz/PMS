// src/app/api/recruitment/eligible-students/route.js
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function POST(request) {
    try {
        await dbConnect();
        const { processId, roundId } = await request.json();

        if (!processId || !roundId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Process ID and Round ID are required",
                },
                { status: 400 },
            );
        }

        // Find the recruitment process
        const process =
            await RecruitmentProcess.findById(processId).populate("drive");
        if (!process) {
            return NextResponse.json(
                { success: false, message: "Recruitment process not found" },
                { status: 404 },
            );
        }

        // Find the round
        const round = process.rounds.id(roundId);
        if (!round) {
            return NextResponse.json(
                { success: false, message: "Round not found" },
                { status: 404 },
            );
        }

        // Get current student IDs in this round (to exclude them)
        const currentStudentIds = round.students.map((s) =>
            s.student.toString(),
        );

        // Get students who applied via EOI form
        let eligibleStudents = [];

        try {
            const drive = process.drive as {
                eoi?: { formId?: { toString: () => string } };
            };
            const formIdValue = drive?.eoi?.formId?.toString();

            // Check if drive has an EOI with a form
            if (formIdValue && mongoose.Types.ObjectId.isValid(formIdValue)) {
                // Import FormResponse model
                const FormResponse = (await import("@/models/FormResponse"))
                    .default;

                // Find all students who submitted the EOI form
                const formResponses = await FormResponse.find({
                    formSchema: formIdValue,
                }).populate("student", "name email rollNumber cgpa branch");

                // Extract students who aren't already in this round
                eligibleStudents = formResponses
                    .filter(
                        (response) =>
                            response.student &&
                            !currentStudentIds.includes(
                                response.student._id.toString(),
                            ),
                    )
                    .map((response) => response.student);

                console.log(
                    `Found ${eligibleStudents.length} students who applied via EOI and aren't in the round yet`,
                );
            } else {
                console.log("No valid in-app EOI form found for this drive");
            }
        } catch (error) {
            console.error("Error fetching students who applied:", error);
        }

        return NextResponse.json({
            success: true,
            data: eligibleStudents,
        });
    } catch (error) {
        console.error("Error fetching eligible students:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching eligible students",
                error: error.message,
            },
            { status: 500 },
        );
    }
}
