// src/app/api/recruitment/add-students/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import { requireAdmin, isValidObjectId, invalidIdResponse, safeErrorMessage } from "@/lib/apiAuth";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const body = await request.json();
        const { processId, roundId, studentIds } = body;

        if (!processId || !isValidObjectId(processId)) {
            return invalidIdResponse("Process ID");
        }
        if (!roundId || !isValidObjectId(roundId)) {
            return invalidIdResponse("Round ID");
        }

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

        // Validate all student IDs
        for (const sid of studentIds) {
            if (!isValidObjectId(sid)) {
                return NextResponse.json(
                    { success: false, message: `Invalid student ID: ${sid}` },
                    { status: 400 }
                );
            }
        }

        // Find the recruitment process
        const process = await RecruitmentProcess.findById(processId);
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
                (s: any) => s.student && s.student.toString() === studentId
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
    } catch (error: unknown) {
        console.error("Error adding students to round:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 }
        );
    }
}
