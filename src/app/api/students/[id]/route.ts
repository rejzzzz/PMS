import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";

export async function GET(request, { params }) {
    try {
        await dbConnect();

        const student = await Student.findById(params.id).populate(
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
    } catch (error) {
        console.error("Error fetching student details:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching student details",
                error: error.message,
            },
            { status: 500 },
        );
    }
}
