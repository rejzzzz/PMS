// src/app/api/companies/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Company from "@/models/Company";

export async function GET() {
    try {
        await dbConnect();
        const companies = await Company.find({}).sort({ name: 1 });

        const response = NextResponse.json({
            success: true,
            data: companies,
        });
        response.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return response;
    } catch (error) {
        console.error("Error fetching companies:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching companies",
                error: error.message,
            },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const data = await request.json();

        const company = new Company(data);
        await company.save();

        return NextResponse.json(
            {
                success: true,
                message: "Company created successfully",
                data: company,
            },
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message: "Error creating company",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
