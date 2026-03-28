// src/app/api/companies/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Company from "@/models/Company";
import { requireAuth, requireAdmin, safeErrorMessage } from "@/lib/apiAuth";

export async function GET() {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        await dbConnect();
        const companies = await Company.find({}).sort({ name: 1 });

        const response = NextResponse.json({
            success: true,
            data: companies,
        });
        response.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return response;
    } catch (error: unknown) {
        console.error("Error fetching companies:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        const data = await request.json();

        // Whitelist allowed fields
        const allowedFields = ["name", "website", "linkedinUrl", "address", "description", "industry", "logo"];
        const sanitizedData: Record<string, unknown> = {};
        for (const key of allowedFields) {
            if (data[key] !== undefined) sanitizedData[key] = data[key];
        }

        const company = new Company(sanitizedData);
        await company.save();

        return NextResponse.json(
            {
                success: true,
                message: "Company created successfully",
                data: company,
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error("Error creating company:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 }
        );
    }
}
