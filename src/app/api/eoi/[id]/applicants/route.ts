import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Drive from "@/models/Drive";
import Student from "@/models/Student";

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;

    try {
        await dbConnect();

        // Find the Drive
        const drive = await Drive.findById(id).populate("company");
        if (!drive) {
            return NextResponse.json(
                { success: false, message: "Drive not found" },
                { status: 404 },
            );
        }

        // Get eligibility criteria from drive.eoi
        const minimumCgpa = drive.eoi?.minimumCgpa || drive.minCgpa || 6.5;
        const maxBacklogs = drive.eoi?.maxBacklogs || drive.maxBacklogs;
        const eligibleBatches = drive.eoi?.batches || drive.batches || [];

        // Build query for eligible students
        const query: Record<string, unknown> = {
            placementOpted: true,
            cgpa: { $gte: minimumCgpa },
        };

        // Filter by batches if specified
        if (eligibleBatches.length > 0) {
            const batchYears = eligibleBatches
                .map((batch) => Number.parseInt(String(batch), 10))
                .filter((year) => Number.isFinite(year));

            if (batchYears.length > 0) {
                query.passingOutYear = { $in: batchYears };
            }
        }

        // Filter by backlogs if specified
        if (maxBacklogs !== undefined) {
            query.backlogs = { $lte: maxBacklogs };
        }

        const applicants = await Student.find(query).select(
            "name email rollNumber cgpa branch passingOutYear gender backlogs",
        );

        const response = NextResponse.json({
            success: true,
            data: applicants,
        });
        response.headers.set(
            "Cache-Control",
            "public, max-age=60, stale-while-revalidate=300",
        );
        return response;
    } catch (error) {
        console.error("Error fetching Drive applicants:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching applicants",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}
