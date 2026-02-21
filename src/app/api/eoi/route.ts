import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";

// Create Schema if it doesn't exist
// In your EOI Schema
const EOISchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    jobTitle: String,
    type: String,
    deadline: Date,
    formLink: String,
    formId: String,
    batches: [String],
    status: { type: String, enum: ["active", "completed"], default: "active" },
    minCgpa: String,
    maxBacklogs: String,
    createdAt: { type: Date, default: Date.now },
    completedAt: { type: Date }, // Add this field
});

// Get or create the model
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const EOI: any = mongoose.models.EOI || mongoose.model("EOI", EOISchema);

// Define Company Schema
const CompanySchema = new mongoose.Schema({
    name: { type: String, required: true },
    website: String,
    linkedinUrl: String,
    address: String,
    description: String,
    contacts: [
        {
            name: String,
            designation: String,
            email: String,
            phone: String,
            isPrimary: Boolean,
        },
    ],
});

// Get or create the Company model
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Company: any = mongoose.models.Company || mongoose.model("Company", CompanySchema);

export async function POST(request: NextRequest) {
    try {
        await dbConnect();
        const data = await request.json();

        // Create the EOI
        const eoi = new EOI(data);
        await eoi.save();

        // Extract company info and create/update company record
        const companyData = {
            name: data.companyName,
            website: data.website || "",
            linkedinUrl: data.linkedinUrl || "",
            address: data.companyAddress || "",
            description: data.aboutCompany || "",
            contacts: [],
        };

        // Add contact if available
        if (data.contactName || data.contactEmail) {
            companyData.contacts.push({
                name: data.contactName || "HR Contact",
                designation: data.contactDesignation || "Recruiter",
                email: data.contactEmail || "",
                phone: data.contactPhone || "",
                isPrimary: true,
            });
        }

        // Create or update company
        await Company.findOneAndUpdate(
            { name: companyData.name },
            { $set: companyData },
            { upsert: true, new: true }
        );

        return NextResponse.json(
            {
                success: true,
                message: "EOI created successfully",
                data: eoi,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating EOI process:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to create EOI process",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        // Get URL params
        const url = new URL(request.url);
        const status = url.searchParams.get("status");
        const includeOld = url.searchParams.get("includeOld") === "true";

        // Create base query
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let query: any = {};

        // Filter by status if provided
        if (status) {
            query.status = status;
        }

        // Exclude completed EOIs older than 2 days unless explicitly requested
        if (!includeOld) {
            const twoDaysAgo = new Date();
            twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

            query = {
                $or: [
                    { status: "active" }, // Include all active EOIs
                    {
                        status: "completed",
                        completedAt: { $gt: twoDaysAgo }, // Only include recent completed EOIs
                    },
                ],
            };
        }

        // Fetch EOI processes
        const processes = await EOI.find(query).sort({ createdAt: -1 });

        const response = NextResponse.json({
            success: true,
            data: processes,
        });
        response.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return response;
    } catch (error) {
        console.error("Error fetching EOI processes:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch EOI processes",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
