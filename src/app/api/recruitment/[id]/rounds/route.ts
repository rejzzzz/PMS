// src/app/api/recruitment/[id]/rounds/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import {
    requireAdmin,
    isValidObjectId,
    invalidIdResponse,
    safeErrorMessage,
} from "@/lib/apiAuth";

const ALLOWED_ROUND_TYPES = new Set([
    "resume",
    "oa",
    "technical",
    "hr",
    "final",
    "custom",
]);

type RoundCreatePayload = {
    name?: string;
    description?: string;
    scheduledAt?: string;
    location?: string;
    type?: string;
    roundType?: string;
};

type RoundRenamePayload = {
    roundId?: string;
    name?: string;
};

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const { id } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Process ID");

        const payload = (await request.json()) as RoundCreatePayload;
        const name = typeof payload.name === "string" ? payload.name.trim() : "";

        if (!name) {
            return NextResponse.json(
                { success: false, message: "Round name is required" },
                { status: 400 },
            );
        }

        const resolvedTypeRaw =
            typeof payload.type === "string" && payload.type.trim().length > 0
                ? payload.type.trim()
                : typeof payload.roundType === "string" &&
                    payload.roundType.trim().length > 0
                  ? payload.roundType.trim()
                  : "custom";

        if (!ALLOWED_ROUND_TYPES.has(resolvedTypeRaw)) {
            return NextResponse.json(
                { success: false, message: `Invalid round type: ${resolvedTypeRaw}` },
                { status: 400 },
            );
        }

        const newRound: Record<string, unknown> = {
            name,
            type: resolvedTypeRaw,
            status: "pending",
        };

        if (
            typeof payload.description === "string" &&
            payload.description.trim().length > 0
        ) {
            newRound.description = payload.description.trim();
        }

        if (
            typeof payload.location === "string" &&
            payload.location.trim().length > 0
        ) {
            newRound.location = payload.location.trim();
        }

        if (
            typeof payload.scheduledAt === "string" &&
            payload.scheduledAt.trim().length > 0
        ) {
            const parsedDate = new Date(payload.scheduledAt);
            if (Number.isNaN(parsedDate.getTime())) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid scheduled date",
                    },
                    { status: 400 },
                );
            }
            newRound.scheduledAt = parsedDate;
        }

        const process = await RecruitmentProcess.findById(id);
        if (!process) {
            return NextResponse.json(
                { success: false, message: "Process not found" },
                { status: 404 },
            );
        }

        process.rounds.push(newRound as any /* eslint-disable-line @typescript-eslint/no-explicit-any */);
        await process.save();

        return NextResponse.json(
            {
                success: true,
                message: "Round added successfully",
                data: process.rounds[process.rounds.length - 1],
            },
            { status: 201 },
        );
    } catch (error: unknown) {
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const { id } = await params;
        if (!isValidObjectId(id)) return invalidIdResponse("Process ID");

        const payload = (await request.json()) as RoundRenamePayload;
        const roundId =
            typeof payload.roundId === "string" ? payload.roundId.trim() : "";
        const name = typeof payload.name === "string" ? payload.name.trim() : "";

        if (!roundId || !isValidObjectId(roundId)) {
            return NextResponse.json(
                { success: false, message: "Valid roundId is required" },
                { status: 400 },
            );
        }

        if (!name) {
            return NextResponse.json(
                { success: false, message: "Round name is required" },
                { status: 400 },
            );
        }

        const process = await RecruitmentProcess.findById(id);
        if (!process) {
            return NextResponse.json(
                { success: false, message: "Process not found" },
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

        round.name = name;
        await process.save();

        return NextResponse.json({
            success: true,
            message: "Round renamed successfully",
            data: round,
        });
    } catch (error: unknown) {
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}
