// src/app/api/recruitment/[id]/rounds/[roundId]/students/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Student from "@/models/Student";
import Drive from "@/models/Drive";
import { requireAdmin, isValidObjectId, invalidIdResponse, safeErrorMessage } from "@/lib/apiAuth";
import { addStudentsToRound } from "@/lib/recruitmentStudents";

const ALLOWED_STUDENT_STATUSES = new Set([
    "pending",
    "shortlisted",
    "rejected",
    "selected",
    "no-show",
]);

function parseCompensation(value: unknown): number | undefined {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : undefined;
    }
    if (typeof value !== "string") return undefined;
    const normalized = value.replace(/,/g, "").trim().toLowerCase();
    if (!normalized) return undefined;

    const numericMatch = normalized.match(/-?\d+(\.\d+)?/);
    if (!numericMatch) return undefined;
    const base = parseFloat(numericMatch[0]);
    if (!Number.isFinite(base)) return undefined;

    // Common CTC convention in India: "LPA" means lakhs per annum.
    if (normalized.includes("lpa") || normalized.includes("lac")) {
        return base;
    }
    return base;
}

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; roundId: string }> }
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const { id, roundId } = await params;
        const { studentIds } = await request.json();

        const result = await addStudentsToRound({
            processId: id,
            roundId,
            studentIds,
        });

        if (!result.success) {
            return NextResponse.json(
                { success: false, message: result.message },
                { status: result.status },
            );
        }

        return NextResponse.json({
            success: true,
            message: `Added ${result.addedCount} students to the round`,
            data: { addedCount: result.addedCount },
        });
    } catch (error: unknown) {
        console.error("Error adding students:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; roundId: string }> }
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const { id, roundId } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Process ID");
        if (!isValidObjectId(roundId)) return invalidIdResponse("Round ID");

        const { students } = await request.json();

        if (!students || !Array.isArray(students)) {
            return NextResponse.json(
                { success: false, message: "Students array is required" },
                { status: 400 }
            );
        }

        for (const updatedStudent of students) {
            if (
                updatedStudent?.status !== undefined &&
                !ALLOWED_STUDENT_STATUSES.has(updatedStudent.status)
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `Invalid student status: ${updatedStudent.status}`,
                    },
                    { status: 400 }
                );
            }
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

        // Update students (only allowed fields)
        students.forEach((updatedStudent: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => {
            const studentIndex = round.students.findIndex(
                (s: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => s._id.toString() === updatedStudent._id
            );

            if (studentIndex !== -1) {
                if (updatedStudent.status !== undefined) {
                    round.students[studentIndex].status = updatedStudent.status;
                }
                if (updatedStudent.score !== undefined) {
                    round.students[studentIndex].score = updatedStudent.score;
                }
                if (updatedStudent.feedback !== undefined) {
                    round.students[studentIndex].feedback = updatedStudent.feedback;
                }
            }
        });

        await process.save();

        const placementUpdates = students.filter(
            (updatedStudent: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) =>
                updatedStudent.placed !== undefined ||
                updatedStudent.status === "selected"
        );
        if (placementUpdates.length > 0) {
            const drive = process.drive
                ? await Drive.findById(process.drive).lean()
                : null;
            const driveCtc = parseCompensation(drive?.ctc);
            const driveStipend = parseCompensation(drive?.stipend);

            for (const updatedStudent of placementUpdates) {
                const studentRecord = round.students.find(
                    (s: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => s._id.toString() === updatedStudent._id
                );
                const studentId = studentRecord?.student?.toString?.();
                if (!studentId) continue;

                const shouldMarkPlaced =
                    updatedStudent.placed !== undefined
                        ? !!updatedStudent.placed
                        : updatedStudent.status === "selected";

                const updatePayload: Record<string, unknown> = {
                    placed: shouldMarkPlaced,
                };
                if (shouldMarkPlaced && driveCtc !== undefined) {
                    updatePayload.ctc = driveCtc;
                }
                if (shouldMarkPlaced && driveStipend !== undefined) {
                    updatePayload.stipend = driveStipend;
                }

                await Student.findByIdAndUpdate(studentId, {
                    $set: updatePayload,
                });
            }
        }

        return NextResponse.json({
            success: true,
            message: "Students updated successfully"
        });
    } catch (error: unknown) {
        console.error("Error updating students:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 }
        );
    }
}
