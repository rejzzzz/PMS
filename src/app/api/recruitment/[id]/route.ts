// src/app/api/recruitment/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import { requireAuth, requireAdmin, isValidObjectId, invalidIdResponse, safeErrorMessage } from "@/lib/apiAuth";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const { id } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Process ID");

        await dbConnect();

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

        return NextResponse.json({
            success: true,
            data: process,
        });
    } catch (error: unknown) {
        console.error("Error fetching recruitment process:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}

// Update a recruitment process
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const { id } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Process ID");

        await dbConnect();
        const data = await request.json();

        // Whitelist allowed update fields
        const allowedFields = ["status", "currentRound", "notes"];
        const sanitizedData: Record<string, any /* eslint-disable-line @typescript-eslint/no-explicit-any */> = { updatedAt: Date.now() };
        for (const key of allowedFields) {
            if (data[key] !== undefined) sanitizedData[key] = data[key];
        }

        const process = await RecruitmentProcess.findByIdAndUpdate(
            id,
            sanitizedData,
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
    } catch (error: unknown) {
        console.error("Error updating process:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}

// Delete a recruitment process
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const { id } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Process ID");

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
        if (drive && (drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */).tracker) {
            (drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */).tracker.currentStageKey = "eoiLive";
            await drive.save();
        }

        return NextResponse.json({
            success: true,
            message: "Recruitment process deleted successfully",
        });
    } catch (error: unknown) {
        console.error("Error deleting process:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}
