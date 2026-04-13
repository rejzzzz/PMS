
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import RecruitmentProcess from "@/models/RecruitmentProcess";

interface StudentDoc {
    _id: { toString: () => string };
}

interface RoundStudentRecord {
    student: { toString: () => string };
    status?: string;
}

interface ProcessRound {
    name?: string;
    createdAt?: Date | string;
    students: RoundStudentRecord[];
}

interface ProcessDoc {
    _id: unknown;
    rounds: ProcessRound[];
    drive?: unknown;
    updatedAt?: Date | string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object";
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Internal Server Error";
}

export async function GET() {
    return NextResponse.json(
        {
            success: false,
            message: "Student dashboard API is disabled in admin-only mode",
        },
        { status: 403 },
    );

    try {
        await dbConnect();

        // Authenticate user
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        // Optional: strict role check
        if (session.user.role !== "student") {
            // Decide if admins can see this. They probably should for debugging, but user said "viewable by ONLY students"
            // Let's restrict it strictly as requested.
            // Actually admins might need to see "what a student sees", but let's stick to the request.
            return NextResponse.json(
                { success: false, message: "Forbidden: Students only" },
                { status: 403 }
            );
        }

        const email = session.user.email;

        // Find student profile
        const student = (await Student.findOne({ email })) as StudentDoc | null;

        if (!student) {
            return NextResponse.json(
                { success: false, message: "Student profile not found" },
                { status: 404 }
            );
        }

        // Find all recruitment processes where this student is involved
        // We look for processes where any round has this student in its students list
        const applications = (await RecruitmentProcess.find({
            "rounds.students.student": student._id,
        })
            .populate({ path: "drive", populate: { path: "company" } })
            .sort({ updatedAt: -1 })) as unknown as ProcessDoc[];

        // Process applications to extract relevant status
        const applicationData = applications.map((app) => {
            // Find the latest round the student is in
            // Logic: sort rounds by date/sequence? Rounds are usually in order in the array.
            // We want the *last* round where the student appears.

            let currentRoundName = "Unknown";
            let currentStatus = "Unknown";
            let roundDate = null;

            // Iterate rounds in reverse to find the latest
            for (let i = app.rounds.length - 1; i >= 0; i--) {
                const round = app.rounds[i];
                const studentRecord = round.students.find(s => s.student.toString() === student._id.toString());

                if (studentRecord) {
                    currentRoundName = round.name;
                    currentStatus = studentRecord.status;
                    roundDate = round.createdAt; // or round.scheduledAt
                    break;
                }
            }

            const drive = isRecord(app.drive) ? app.drive : {};
            const driveCompany = isRecord(drive.company) ? drive.company : {};
            const companyName = typeof driveCompany.name === "string" ? driveCompany.name : "";
            const driveType = typeof drive.type === "string" ? drive.type : "";

            return {
                _id: app._id,
                eoi: {
                    companyName,
                    jobTitle: driveType,
                },
                currentRound: currentRoundName,
                status: currentStatus,
                createdAt: roundDate || app.updatedAt,
            };
        });

        return NextResponse.json({
            success: true,
            data: {
                profile: student,
                applications: applicationData,
            },
        });

    } catch (error: unknown) {
        console.error("Error in student dashboard API:", error);
        return NextResponse.json(
            { success: false, message: "Internal Server Error", error: getErrorMessage(error) },
            { status: 500 }
        );
    }
}
