// src/app/api/companies/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Company from "@/models/Company";
import { requireAdmin, safeErrorMessage } from "@/lib/apiAuth";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
    try {
        await dbConnect();
        const company = await Company.findById(params.id);
        if (!company) {
            return NextResponse.json({ success: false, message: "Company not found" }, { status: 404 });
        }
        return NextResponse.json({ success: true, data: company });
    } catch (error: unknown) {
        return NextResponse.json({ success: false, message: safeErrorMessage(error) }, { status: 500 });
    }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        const data = await request.json();

        const allowed = ["name", "website", "linkedinUrl", "address", "description", "industry", "logo"];
        const update: Record<string, unknown> = {};
        for (const key of allowed) {
            if (data[key] !== undefined) update[key] = data[key];
        }
        update.updatedAt = new Date();

        const company = await Company.findByIdAndUpdate(
            params.id,
            { $set: update },
            { new: true, runValidators: true }
        );

        if (!company) {
            return NextResponse.json({ success: false, message: "Company not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: company });
    } catch (error: unknown) {
        return NextResponse.json({ success: false, message: safeErrorMessage(error) }, { status: 500 });
    }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        const company = await Company.findByIdAndDelete(params.id);
        if (!company) {
            return NextResponse.json({ success: false, message: "Company not found" }, { status: 404 });
        }
        return NextResponse.json({ success: true, message: "Company deleted" });
    } catch (error: unknown) {
        return NextResponse.json({ success: false, message: safeErrorMessage(error) }, { status: 500 });
    }
}