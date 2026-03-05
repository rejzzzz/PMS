// src/app/api/recruitment/[id]/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function GET(request, { params }) {
    // CORRECTLY destructure params
    try {
        await dbConnect();

        // Await params before accessing properties
        const { id } = await params;

        const process = await RecruitmentProcess.findById(id)
            .populate({ path: "drive", populate: { path: "company" } })
            .populate({
                path: "rounds.students.student",
                model: "Student",
                select: "name email rollNumber cgpa branch gender",
            });

        if (!process) {
            return NextResponse.json(
                { success: false, message: "Recruitment process not found" },
                { status: 404 },
            );
        }

        const response = NextResponse.json({
            success: true,
            data: process,
        });
        response.headers.set(
            "Cache-Control",
            "public, max-age=30, stale-while-revalidate=300",
        );
        return response;
    } catch (error) {
        console.error("Error fetching recruitment process:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching recruitment process",
                error: error.message,
            },
            { status: 500 },
        );
    }
}

// Update a recruitment process
export async function PUT(request, { params }) {
    try {
        const { id } = await params;
        await dbConnect();
        const data = await request.json();

        const process = await RecruitmentProcess.findByIdAndUpdate(
            id,
            { ...data, updatedAt: Date.now() },
            { new: true, runValidators: true },
        );

        if (!process) {
            return NextResponse.json(
                { success: false, message: "Process not found" },
                { status: 404 },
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
            { status: 500 },
        );
    }
}

// Delete a recruitment process
export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        await dbConnect();

        const process = await RecruitmentProcess.findByIdAndDelete(id);

        if (!process) {
            return NextResponse.json(
                { success: false, message: "Process not found" },
                { status: 404 },
            );
        }

        // Also update the drive's tracker back to eoiLive
        const Drive = (await import("@/models/Drive")).default;
        const drive = await Drive.findById(process.drive);
        if (drive && (drive as any).tracker) {
            (drive as any).tracker.currentStageKey = "eoiLive";
            await drive.save();
        }

        return NextResponse.json({
            success: true,
            message: "Recruitment process deleted successfully",
        });
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message: "Error deleting process",
                error: error.message,
            },
            { status: 500 },
        );
    }
}
