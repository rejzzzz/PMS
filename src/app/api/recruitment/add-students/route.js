// src/app/api/recruitment/[id]/rounds/[roundId]/add-students/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function POST(request, context) {
    try {
        await dbConnect();

        const id = context.params.id;
        const roundId = context.params.roundId;
        const { studentIds } = await request.json();

        if (
            !studentIds ||
            !Array.isArray(studentIds) ||
            studentIds.length === 0
        ) {
            return NextResponse.json(
                { success: false, message: "Valid student IDs required" },
                { status: 400 }
            );
        }

        // Find the recruitment process
        const process = await RecruitmentProcess.findById(id);
        if (!process) {
            return NextResponse.json(
                { success: false, message: "Recruitment process not found" },
                { status: 404 }
            );
        }

        // Find the round
        const round = process.rounds.id(roundId);
        if (!round) {
            return NextResponse.json(
                { success: false, message: "Round not found" },
                { status: 404 }
            );
        }

        // Add students to the round
        let addedCount = 0;

        for (const studentId of studentIds) {
            // Check if student is already in this round
            const alreadyInRound = round.students.some(
                (s) => s.student && s.student.toString() === studentId
            );

            if (!alreadyInRound) {
                round.students.push({
                    student: studentId,
                    status: "pending",
                    notified: false,
                });
                addedCount++;
            }
        }

        if (addedCount > 0) {
            await process.save();
        }

        return NextResponse.json({
            success: true,
            message: `Added ${addedCount} students to the round`,
            data: { addedCount },
        });
    } catch (error) {
        console.error("Error adding students to round:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error adding students to round",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
