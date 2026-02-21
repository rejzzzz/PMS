// src/app/api/recruitment/[id]/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function GET(request, { params }) {
    // CORRECTLY destructure params
    try {
        await dbConnect();

        // Access the ID directly from params
        const id = params.id;

        const process = await RecruitmentProcess.findById(id).populate({
            path: "rounds.students.student",
            model: "Student",
            select: "name email rollNumber cgpa branch gender",
        });

        if (!process) {
            return NextResponse.json(
                { success: false, message: "Recruitment process not found" },
                { status: 404 }
            );
        }

        const response = NextResponse.json({
            success: true,
            data: process,
        });
        response.headers.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=300');
        return response;
    } catch (error) {
        console.error("Error fetching recruitment process:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching recruitment process",
                error: error.message,
            },
            { status: 500 }
        );
    }
}

// Update a recruitment process
export async function PUT(request, { params }) {
    try {
        const { id } = params;
        await dbConnect();
        const data = await request.json();

        const process = await RecruitmentProcess.findByIdAndUpdate(
            id,
            { ...data, updatedAt: Date.now() },
            { new: true, runValidators: true }
        );

        if (!process) {
            return NextResponse.json(
                { success: false, message: "Process not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Process updated successfully",
            data: process,
        });
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message: "Error updating process",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
