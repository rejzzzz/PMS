import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import Drive from "@/models/Drive";
import Company from "@/models/Company";
import { requireAdmin } from "@/lib/apiAuth";

function getCompanyObjectId(value: unknown): string | null {
    if (value && typeof value === "object" && "_id" in value) {
        const companyRef = (value as { _id?: { toString: () => string } })._id;
        return companyRef ? companyRef.toString() : null;
    }

    return null;
}

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const { id } = await params;
        await dbConnect();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid Drive ID" },
                { status: 400 },
            );
        }

        const drive = await Drive.findById(id).populate("company");
        if (!drive) {
            return NextResponse.json(
                { success: false, message: "Drive not found" },
                { status: 404 },
            );
        }

        return NextResponse.json({ success: true, data: drive });
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch drive",
                error: error instanceof Error ? error.message : "Unknown error",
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

        const { id } = await params;
        await dbConnect();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid Drive ID" },
                { status: 400 },
            );
        }

        const body = await request.json();
        const drive = await Drive.findById(id).populate("company");
        if (!drive) {
            return NextResponse.json(
                { success: false, message: "Drive not found" },
                { status: 404 },
            );
        }

        const companyId = getCompanyObjectId(drive.company);
        const company = companyId ? await Company.findById(companyId) : null;
        if (!company) {
            return NextResponse.json(
                { success: false, message: "Company not found" },
                { status: 404 },
            );
        }

        if (body.companyName !== undefined) company.name = body.companyName;
        if (body.website !== undefined) company.website = body.website;
        if (body.linkedinUrl !== undefined)
            company.linkedinUrl = body.linkedinUrl;
        if (body.companyAddress !== undefined)
            company.address = body.companyAddress;
        if (body.aboutCompany !== undefined)
            company.description = body.aboutCompany;
        await company.save();

        if (body.jobTitle !== undefined) drive.jobTitle = body.jobTitle;
        if (body.type !== undefined) drive.type = body.type;
        if (body.employmentType !== undefined)
            drive.employmentType = body.employmentType;
        if (body.stipend !== undefined) drive.stipend = body.stipend;
        if (body.ctc !== undefined) drive.ctc = body.ctc;
        if (body.minCgpa !== undefined) drive.minCgpa = body.minCgpa;
        if (body.maxBacklogs !== undefined) drive.maxBacklogs = body.maxBacklogs;
        if (body.batches !== undefined) drive.batches = body.batches;
        if (body.status !== undefined) drive.status = body.status;

        if (drive.eoi) {
            if (body.jobTitle !== undefined) drive.eoi.jobTitle = body.jobTitle;
            if (body.type !== undefined) drive.eoi.type = body.type;
            if (body.employmentType !== undefined)
                drive.eoi.employmentType = body.employmentType;
            if (body.stipend !== undefined) drive.eoi.stipend = body.stipend;
            if (body.ctc !== undefined) drive.eoi.ctc = body.ctc;
            if (body.minCgpa !== undefined) drive.eoi.minimumCgpa = body.minCgpa;
            if (body.maxBacklogs !== undefined)
                drive.eoi.maxBacklogs = body.maxBacklogs;
            if (body.batches !== undefined) drive.eoi.batches = body.batches;

            drive.eoi.company = {
                name: company.name,
                website: company.website,
                linkedinUrl: company.linkedinUrl,
                address: company.address,
                description: company.description,
                industry: company.industry,
                logo: company.logo,
            };
        }

        drive.updatedAt = new Date();
        await drive.save();
        await drive.populate("company");

        return NextResponse.json({
            success: true,
            message: "Drive updated successfully",
            data: drive,
        });
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message: "Failed to update drive",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}
