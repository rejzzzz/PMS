// src/app/api/recruitment/[id]/rounds/[roundId]/move-next/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import { requireAdmin } from "@/lib/apiAuth";

export async function POST(request, { params }) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        
        const id = params.id;
        const roundId = params.roundId;
        const { studentRecordIds, targetRoundId } = await request.json(); // IDs of student records and target round
        
        if (!studentRecordIds || !Array.isArray(studentRecordIds) || studentRecordIds.length === 0) {
            return NextResponse.json(
                { success: false, message: "No students selected" },
                { status: 400 }
            );
        }

        if (!targetRoundId) {
            return NextResponse.json(
                { success: false, message: "No target round specified" },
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
        
        // Find the current round
        const currentRound = process.rounds.id(roundId);
        if (!currentRound) {
            return NextResponse.json(
                { success: false, message: "Round not found" },
                { status: 404 }
            );
        }

        // Find the target round
        const targetRound = process.rounds.id(targetRoundId);
        if (!targetRound) {
            return NextResponse.json(
                { success: false, message: "Target round not found" },
                { status: 404 }
            );
        }

        // Ensure target round is at least active or something if it's the next one 
        // Or just let it be pending.
        if (targetRound.status === 'pending') {
            targetRound.status = 'active';
        }

        process.status = "active";
        process.currentRound = targetRound.name;

        let movedCount = 0;

        for (const recordId of studentRecordIds) {
            const studentRecord = currentRound.students.id(recordId);
            if (!studentRecord) continue;

            // Mark as shortlisted in current round if not already
            if (studentRecord.status !== "shortlisted" && studentRecord.status !== "selected") {
                studentRecord.status = "shortlisted";
            }

            // Check if already in target round
            const studentId = studentRecord.student.toString();
            const alreadyInTargetRound = targetRound.students.some(
                s => s.student.toString() === studentId
            );
            
            if (!alreadyInTargetRound) {
                targetRound.students.push({
                    student: studentId,
                    status: "pending",
                    notified: false
                });
                movedCount++;
            }
        }
        
        // Save changes
        await process.save();
        
        return NextResponse.json({
            success: true,
            message: `Successfully moved ${movedCount} students to ${targetRound.name}`
        });
    } catch (error) {
        console.error("Error moving students to next round:", error);
        return NextResponse.json(
            { success: false, message: "Error moving students", error: error.message },
            { status: 500 }
        );
    }
}
