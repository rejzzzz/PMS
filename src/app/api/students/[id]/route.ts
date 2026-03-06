import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import { requireAuth, isValidObjectId, invalidIdResponse, safeErrorMessage } from "@/lib/apiAuth";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        const { id } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Student ID");

        await dbConnect();

        const student = await Student.findById(id).populate(
            "offers.company",
        );

        if (!student) {
            return NextResponse.json(
                { success: false, message: "Student not found" },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            data: student,
        });
    } catch (error: unknown) {
        console.error("Error fetching student details:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}
