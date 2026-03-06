import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Drive from "@/models/Drive";
import Company from "@/models/Company";
import mongoose from "mongoose";
import { requireAdmin, requireAuth, safeErrorMessage } from "@/lib/apiAuth";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        const data = await request.json();

        // Validate driveId is provided
        if (!data.driveId) {
            return NextResponse.json(
                { success: false, message: "Drive ID is required" },
                { status: 400 },
            );
        }

        if (!mongoose.Types.ObjectId.isValid(data.driveId)) {
            return NextResponse.json(
                { success: false, message: "Invalid Drive ID" },
                { status: 400 },
            );
        }

        if (!data.formId) {
            return NextResponse.json(
                { success: false, message: "formId is required" },
                { status: 400 },
            );
        }

        if (!mongoose.Types.ObjectId.isValid(data.formId)) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Invalid formId. Please use a valid in-app form ID.",
                },
                { status: 400 },
            );
        }

        // Find the Drive
        const drive = await Drive.findById(data.driveId).populate("company");
        if (!drive) {
            return NextResponse.json(
                { success: false, message: "Drive not found" },
                { status: 404 },
            );
        }

        // Get company data for snapshot
        const companyRecord = await Company.findById(drive.company);
        if (!companyRecord) {
            return NextResponse.json(
                { success: false, message: "Company not found" },
                { status: 404 },
            );
        }

        // Create company snapshot for embedded EOI
        const companySnapshot = {
            name: companyRecord.name,
            website: companyRecord.website,
            linkedinUrl: companyRecord.linkedinUrl,
            address: companyRecord.address,
            description: companyRecord.description,
            industry: companyRecord.industry,
            logo: companyRecord.logo,
        };

        // Add EOI to the Drive
        drive.eoi = {
            company: companySnapshot,
            jobTitle: data.jobTitle || drive.jobTitle,
            type: data.type || drive.type,
            employmentType: data.employmentType || drive.employmentType,
            stipend: data.stipend || drive.stipend,
            ctc: data.ctc || drive.ctc,
            jobDescription: data.jobDescription,
            minimumCgpa: data.minimumCgpa || drive.minCgpa,
            maxBacklogs: data.maxBacklogs || drive.maxBacklogs,
            batches: data.batches || drive.batches,
            deadline: data.deadline,
            formId: data.formId,
            headlineMessage: data.headlineMessage,
            visibilityWindow: data.visibilityWindow,
        };

        await drive.save();

        return NextResponse.json(
            {
                success: true,
                message: "EOI added to Drive successfully",
                data: drive,
            },
            { status: 201 },
        );
    } catch (error: unknown) {
        console.error("Error adding EOI to Drive:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        await dbConnect();

        // Fetch all Drives that have EOI with populated company data
        const drives = await Drive.find({ eoi: { $exists: true, $ne: null } })
            .populate("company")
            .sort({ createdAt: -1 });

        const response = NextResponse.json({
            success: true,
            data: drives,
        });
        response.headers.set(
            "Cache-Control",
            "public, max-age=60, stale-while-revalidate=300",
        );
        return response;
    } catch (error: unknown) {
        console.error("Error fetching Drives with EOI:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}
