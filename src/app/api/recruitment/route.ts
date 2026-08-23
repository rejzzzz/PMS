// src/app/api/recruitment/route.ts
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Drive from "@/models/Drive";
import { requireAuth, requireAdmin, safeErrorMessage } from "@/lib/apiAuth";

type DriveTracker = {
    tracker?: {
        currentStageKey?: string;
    };
};

export async function GET(_request: NextRequest) {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        await dbConnect();
        const processes = await RecruitmentProcess.find({})
            .populate({ path: "drive", populate: { path: "company" } })
            .sort({ createdAt: -1 });

        const response = NextResponse.json({
            success: true,
            data: processes,
        });
        response.headers.set(
            "Cache-Control",
            "no-store, max-age=0",
        );
        return response;
    } catch (error: unknown) {
        console.error("Error fetching recruitment processes:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        const { driveId } = await request.json();

        if (!driveId) {
            return NextResponse.json(
                { success: false, message: "Drive ID is required" },
                { status: 400 },
            );
        }

        // Check if Drive exists
        const drive = await Drive.findById(driveId);
        if (!drive) {
            return NextResponse.json(
                { success: false, message: "Drive not found" },
                { status: 404 },
            );
        }

        // Check if a recruitment process already exists for this drive
        const existingProcess = await RecruitmentProcess.findOne({
            drive: driveId,
        });
        if (existingProcess) {
            return NextResponse.json({
                success: true,
                message: "Recruitment process already exists",
                data: existingProcess,
            });
        }

        // Get students who applied via EOI form
        let eligibleStudents = [];
        try {
            // Check if drive has an EOI with a form
            const formIdValue = drive.eoi?.formId?.toString();
            if (
                drive.eoi &&
                formIdValue &&
                mongoose.Types.ObjectId.isValid(formIdValue)
            ) {
                // Import FormResponse model
                const FormResponse = (await import("@/models/FormResponse"))
                    .default;

                // Find all students who submitted the EOI form
                const formResponses = await FormResponse.find({
                    formSchema: formIdValue,
                }).populate("student");

                // Extract student IDs from form responses
                eligibleStudents = formResponses
                    .filter((response) => response.student) // Filter out any null students
                    .map((response) => response.student);

                console.log(
                    `Found ${eligibleStudents.length} students who applied via EOI form`,
                );
            } else {
                console.log(
                    "No valid in-app EOI form found for this drive, starting with empty student list",
                );
            }
        } catch (studentError) {
            console.error("Error fetching students who applied:", studentError);
            // Continue even without students
        }

        // Create a new recruitment process
        const process = new RecruitmentProcess({
            drive: driveId,
            status: "active",
            currentRound: "Resume Shortlisting",
            rounds: [
                {
                    name: "Resume Shortlisting",
                    type: "resume",
                    status: "pending",
                    students: eligibleStudents.map((student) => ({
                        student: student._id,
                        status: "pending",
                        notified: false,
                    })),
                },
            ],
        });

        await process.save();

        // Update the drive's tracker to show "roundsOngoing" stage
        const driveWithTracker = drive as unknown as DriveTracker;
        if (!driveWithTracker.tracker) {
            driveWithTracker.tracker = {};
        }
        driveWithTracker.tracker.currentStageKey = "roundsOngoing";
        await drive.save();

        return NextResponse.json(
            {
                success: true,
                message: "Recruitment process created successfully",
                data: process,
            },
            { status: 201 },
        );
    } catch (error: unknown) {
        console.error("Error creating recruitment process:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}
