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

        const companyUpdate: Record<string, unknown> = {};
        if (body.companyName !== undefined) companyUpdate.name = body.companyName;
        if (body.website !== undefined) companyUpdate.website = body.website;
        if (body.linkedinUrl !== undefined) companyUpdate.linkedinUrl = body.linkedinUrl;
        if (body.companyAddress !== undefined) companyUpdate.address = body.companyAddress;
        if (body.aboutCompany !== undefined) companyUpdate.description = body.aboutCompany;

        if (Object.keys(companyUpdate).length > 0) {
            await Company.findByIdAndUpdate(company._id, { $set: companyUpdate });
            // Refresh company object so local reference has latest data for eoi
            Object.assign(company, companyUpdate);
        }

        const driveUpdate: Record<string, unknown> = { updatedAt: new Date() };
        if (body.jobTitle !== undefined) driveUpdate.jobTitle = body.jobTitle;
        if (body.type !== undefined) driveUpdate.type = body.type;
        if (body.employmentType !== undefined) driveUpdate.employmentType = body.employmentType;
        if (body.stipend !== undefined) driveUpdate.stipend = body.stipend;
        if (body.ctc !== undefined) driveUpdate.ctc = body.ctc;
        if (body.minCgpa !== undefined) driveUpdate.minCgpa = body.minCgpa;
        if (body.maxBacklogs !== undefined) driveUpdate.maxBacklogs = body.maxBacklogs;
        if (body.batches !== undefined) driveUpdate.batches = body.batches;
        if (body.status !== undefined) driveUpdate.status = body.status;

        // Note: we check if drive.eoi OR drive.get("eoi") exists
        const oldDrive = await Drive.findById(id);
        if (oldDrive && oldDrive.eoi) {
            if (body.jobTitle !== undefined) driveUpdate["eoi.jobTitle"] = body.jobTitle;
            if (body.type !== undefined) driveUpdate["eoi.type"] = body.type;
            if (body.employmentType !== undefined) driveUpdate["eoi.employmentType"] = body.employmentType;
            if (body.stipend !== undefined) driveUpdate["eoi.stipend"] = body.stipend;
            if (body.ctc !== undefined) driveUpdate["eoi.ctc"] = body.ctc;
            if (body.minCgpa !== undefined) driveUpdate["eoi.minimumCgpa"] = body.minCgpa;
            if (body.maxBacklogs !== undefined) driveUpdate["eoi.maxBacklogs"] = body.maxBacklogs;
            if (body.batches !== undefined) driveUpdate["eoi.batches"] = body.batches;

            // Update company snapshot inside eoi
            if (Object.keys(companyUpdate).length > 0) {
                driveUpdate["eoi.company.name"] = company.name;
                driveUpdate["eoi.company.website"] = company.website;
                driveUpdate["eoi.company.linkedinUrl"] = company.linkedinUrl;
                driveUpdate["eoi.company.address"] = company.address;
                driveUpdate["eoi.company.description"] = company.description;
                driveUpdate["eoi.company.industry"] = company.industry;
                driveUpdate["eoi.company.logo"] = company.logo;
            }
        }

        const updatedDrive = await Drive.findByIdAndUpdate(
            id,
            { $set: driveUpdate },
            { new: true, runValidators: false }
        ).populate("company");

        return NextResponse.json({
            success: true,
            message: "Drive updated successfully",
            data: updatedDrive,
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
