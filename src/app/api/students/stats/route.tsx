import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Unknown error";
}

export async function GET() {
    try {
        await dbConnect();

        // Count total students
        const totalStudents = await Student.countDocuments();

        // Count placed students
        const placedStudents = await Student.countDocuments({ placed: true });

        // Calculate percentage
        const percentage =
            totalStudents > 0 ? (placedStudents / totalStudents) * 100 : 0;

        return NextResponse.json({
            success: true,
            data: {
                total: totalStudents,
                placed: placedStudents,
                percentage: percentage,
            },
        });
    } catch (error: unknown) {
        console.error("Error fetching student stats:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Internal Server Error",
                error: getErrorMessage(error),
            },
            { status: 500 }
        );
    }
}
