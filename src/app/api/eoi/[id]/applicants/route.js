// src/app/api/eoi/[id]/applicants/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import EOI from "@/models/EOI";
import Student from "@/models/Student"; // Add this missing import

export async function GET(request, { params }) {
    // CORRECTLY destructure params
    try {
        await dbConnect();

        const id = params.id;

        // Find the EOI
        const eoi = await EOI.findById(id);
        if (!eoi) {
            return NextResponse.json(
                { success: false, message: "EOI not found" },
                { status: 404 }
            );
        }

        // Since we're not using Google Forms, fetch potential applicants directly from MongoDB
        // You can filter students based on criteria from the EOI (branch, CGPA, etc.)
        const applicants = await Student.find({
            // Example criteria - adjust based on your actual data model
            placementOpted: true,
            cgpa: { $gte: eoi.minimumCgpa || 6.5 },
        }).select("name email rollNumber cgpa branch gender");

        const response = NextResponse.json({
            success: true,
            data: applicants,
        });
        response.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return response;
    } catch (error) {
        console.error("Error fetching EOI applicants:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching applicants",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
