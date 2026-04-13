// src/app/api/recruitment/[id]/rounds/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import { requireAdmin } from "@/lib/apiAuth";

// Change from PUT to POST to match your client code
export async function POST(request, { params }) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const id = params.id;
        const roundData = await request.json();

        // Validate required fields
        if (!roundData.name) {
            return NextResponse.json(
                { success: false, message: "Round name is required" },
                { status: 400 }
            );
        }

        const process = await RecruitmentProcess.findById(id);
        if (!process) {
            return NextResponse.json(
                { success: false, message: "Process not found" },
                { status: 404 }
            );
        }

        // Add the new round
        process.rounds.push(roundData);
        await process.save();

        return NextResponse.json(
            {
                success: true,
                message: "Round added successfully",
                data: process.rounds[process.rounds.length - 1],
            },
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message: "Error adding round",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
