import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import { requireAdmin, safeErrorMessage } from "@/lib/apiAuth";

function normalizeRoll(value: string): string {
    return value.trim().toUpperCase();
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const body = await request.json();
        const raw = Array.isArray(body?.rollNumbers) ? body.rollNumbers : [];

        const normalizedInput = raw
            .map((value: unknown) => (typeof value === "string" ? normalizeRoll(value) : ""))
            .filter(Boolean);

        if (normalizedInput.length === 0) {
            return NextResponse.json(
                { success: false, message: "rollNumbers array is required" },
                { status: 400 },
            );
        }

        const uniqueRolls: string[] = Array.from(new Set(normalizedInput));

        const students = await Student.find(
            { rollNumber: { $in: uniqueRolls } },
            { _id: 1, rollNumber: 1, name: 1, branch: 1, email: 1, cgpa: 1 },
        ).lean();

        const foundByRoll = new Map(
            students.map((student: { rollNumber?: string; [key: string]: unknown }) => [normalizeRoll(student.rollNumber || ""), student]),
        );

        const found = uniqueRolls
            .filter((roll) => foundByRoll.has(roll))
            .map((roll) => foundByRoll.get(roll));

        const missing = uniqueRolls.filter((roll) => !foundByRoll.has(roll));

        return NextResponse.json({
            success: true,
            data: {
                requested: uniqueRolls.length,
                foundCount: found.length,
                missingCount: missing.length,
                found,
                missing,
            },
        });
    } catch (error: unknown) {
        console.error("Error resolving roll numbers:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}
