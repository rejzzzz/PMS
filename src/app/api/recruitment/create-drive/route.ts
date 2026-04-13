import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/apiAuth";

export async function POST() {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    return NextResponse.json(
        {
            success: false,
            message:
                "Deprecated endpoint. Use POST /api/drive to create a drive, then POST /api/recruitment with driveId.",
        },
        { status: 410 },
    );
}
