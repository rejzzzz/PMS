import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import { requireAuth, safeErrorMessage } from "@/lib/apiAuth";

export async function GET() {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        await dbConnect();

        // Get all distinct passing out years, sorted ascending
        const years: number[] = await Student.distinct("passingOutYear");
        const sorted = years.filter(Boolean).sort((a, b) => a - b);

        return NextResponse.json({ success: true, data: sorted });
    } catch (error: unknown) {
        console.error("Error fetching batches:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 }
        );
    }
}
