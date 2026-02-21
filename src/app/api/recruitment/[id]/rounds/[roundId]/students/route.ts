// src/app/api/recruitment/[id]/rounds/[roundId]/students/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function PUT(request, { params }) {  // Correct parameter access
    try {
        await dbConnect();
        
        // Get parameters directly from params
        const id = params.id;
        const roundId = params.roundId;
        
        const { students } = await request.json();
        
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
        
        // Update students
        students.forEach(updatedStudent => {
            const studentIndex = round.students.findIndex(
                s => s._id.toString() === updatedStudent._id
            );
            
            if (studentIndex !== -1) {
                // Update status if provided
                if (updatedStudent.status !== undefined) {
                    round.students[studentIndex].status = updatedStudent.status;
                }
                
                // Update score if provided
                if (updatedStudent.score !== undefined) {
                    round.students[studentIndex].score = updatedStudent.score;
                }
                
                // Update feedback if provided
                if (updatedStudent.feedback !== undefined) {
                    round.students[studentIndex].feedback = updatedStudent.feedback;
                }
            }
        });
        
        // Save changes
        await process.save();
        
        return NextResponse.json({
            success: true,
            message: "Students updated successfully"
        });
    } catch (error) {
        console.error("Error updating students:", error);
        return NextResponse.json(
            { success: false, message: "Error updating students", error: error.message },
            { status: 500 }
        );
    }
}
