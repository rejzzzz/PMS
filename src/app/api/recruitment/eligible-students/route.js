// src/app/api/recruitment/eligible-students/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function POST(request) {
    try {
        await dbConnect();
        const { processId, roundId } = await request.json();

        if (!processId || !roundId) {
            return NextResponse.json(
                { success: false, message: "Process ID and Round ID are required" },
                { status: 400 }
            );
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

        // Get current student IDs in this round (to exclude them)
        const currentStudentIds = round.students.map(s => s.student.toString());

        // Get all students with placement opted = true
        // Filter by criteria like CGPA, branch, etc.
        const eligibleStudents = await Student.find({
            // Only include students who aren't already in this round
            _id: { $nin: currentStudentIds },
            // Add your eligibility criteria here - these are examples
            placementOpted: { $ne: false }, // if you have this field
            cgpa: { $gte: 5.0 }, // minimum CGPA
            // Add other criteria as needed based on your student model
        }).select('name email rollNumber cgpa branch');

        return NextResponse.json({
            success: true,
            data: eligibleStudents
        });
    } catch (error) {
        console.error("Error fetching eligible students:", error);
        return NextResponse.json(
            { success: false, message: "Error fetching eligible students", error: error.message },
            { status: 500 }
        );
    }
}
