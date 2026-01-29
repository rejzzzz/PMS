// src/app/api/companies/[id]/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Company from "@/models/Company";

export async function GET(request, { params }) {
    try {
        await dbConnect();
        
        const company = await Company.findById(params.id);
        
        if (!company) {
            return NextResponse.json(
                { success: false, message: "Company not found" },
                { status: 404 }
            );
        }
        
        return NextResponse.json({
            success: true,
            data: company
        });
    } catch (error) {
        console.error("Error fetching company details:", error);
        return NextResponse.json(
            { success: false, message: "Error fetching company details", error: error.message },
            { status: 500 }
        );
    }
}