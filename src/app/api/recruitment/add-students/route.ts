// src/app/api/recruitment/add-students/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import { requireAdmin, safeErrorMessage } from "@/lib/apiAuth";
import { addStudentsToRound } from "@/lib/recruitmentStudents";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const body = await request.json();
        const { processId, roundId, studentIds } = body;

        const result = await addStudentsToRound({
            processId,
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
        console.error("Error adding students to round:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 }
        );
    }
}
