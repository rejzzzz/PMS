import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Drive from "@/models/Drive";
import { requireAdmin } from "@/lib/apiAuth";

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Unknown error";
}

export async function POST(
    _request: Request,
    { params }: { params: Promise<{ id: string; roundId: string }> },
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const { id, roundId } = await params;

        const process = await RecruitmentProcess.findById(id);
        if (!process) {
            return NextResponse.json(
                { success: false, message: "Recruitment process not found" },
                { status: 404 },
            );
        }

        const round = process.rounds.id(roundId);
        if (!round) {
            return NextResponse.json(
                { success: false, message: "Round not found" },
                { status: 404 },
            );
        }

        // Ensure only one round is active at a time.
        process.rounds.forEach((candidateRound) => {
            if (candidateRound._id?.toString() !== roundId && candidateRound.status === "active") {
                candidateRound.status = "pending";
            }
        });

        round.status = "active";
        process.status = "active";
        process.currentRound = round.name;

        await process.save();

        if (process.drive) {
            const driveDoc = await Drive.findById(process.drive);
            if (driveDoc?.status === "drive-completed") {
                driveDoc.status = "rounds-started";
                await driveDoc.save();
            }
        }

        return NextResponse.json({
            success: true,
            message: "Round resumed successfully",
            data: process,
        });
    } catch (error: unknown) {
        console.error("Error resuming round:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error resuming round",
                error: getErrorMessage(error),
            },
            { status: 500 },
        );
    }
}
