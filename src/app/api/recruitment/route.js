// src/app/api/recruitment/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import EOI from "@/models/EOI";
import Company from "@/models/Company";
import Student from "@/models/Student";

export async function GET() {
    try {
        await dbConnect();
        const processes = await RecruitmentProcess.find({}).sort({
            createdAt: -1,
        });

        const response = NextResponse.json({
            success: true,
            data: processes,
        });
        response.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return response;
    } catch (error) {
        console.error("Error fetching recruitment processes:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching recruitment processes",
                error: error.message,
            },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const { eoiId } = await request.json();

        if (!eoiId) {
            return NextResponse.json(
                { success: false, message: "EOI ID is required" },
                { status: 400 }
            );
        }

        // Check if EOI exists
        const eoi = await EOI.findById(eoiId);
        if (!eoi) {
            return NextResponse.json(
                { success: false, message: "EOI not found" },
                { status: 404 }
            );
        }

        // Check if a recruitment process already exists for this EOI
        const existingProcess = await RecruitmentProcess.findOne({
            eoi: eoiId,
        });
        if (existingProcess) {
            return NextResponse.json({
                success: true,
                message: "Recruitment process already exists",
                data: existingProcess,
            });
        }

        // Extract company data from EOI and add to companies collection
        try {
            const companyData = {
                name: eoi.companyName,
                website: eoi.website || "",
                linkedinUrl: eoi.linkedinUrl || "",
                address: eoi.companyAddress || "",
                description: eoi.aboutCompany || "",
            };

            // Create or update company
            await Company.findOneAndUpdate(
                { name: companyData.name },
                { $set: companyData },
                { upsert: true, new: true }
            );
        } catch (companyError) {
            console.error("Error updating company:", companyError);
            // Continue with process creation even if company update fails
        }

        // Try to fetch eligible students
        let eligibleStudents = [];
        try {
            // Fetch placement-opted students
            eligibleStudents = await Student.find({
                placementOpted: true,
                // Add other criteria if needed
            });

            console.log(`Found ${eligibleStudents.length} eligible students`);
        } catch (studentError) {
            console.error("Error fetching eligible students:", studentError);
            // Continue even without students
        }

        // Create a new recruitment process
        const process = new RecruitmentProcess({
            eoi: eoiId,
            companyName: eoi.companyName,
            jobTitle: eoi.jobTitle,
            status: "active",
            rounds: [
                {
                    name: "Resume Shortlisting",
                    type: "resume",
                    status: "pending",
                    students: eligibleStudents.map((student) => ({
                        student: student._id,
                        status: "pending",
                        notified: false,
                    })),
                },
            ],
        });

        await process.save();

        return NextResponse.json(
            {
                success: true,
                message: "Recruitment process created successfully",
                data: process,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating recruitment process:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error creating recruitment process",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
