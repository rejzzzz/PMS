// src/app/api/recruitment/create-drive/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Drive from "@/models/Drive";
import Company from "@/models/Company";
import Student from "@/models/Student";

export async function POST(request) {
    try {
        await dbConnect();
        const { companyId } = await request.json();

        if (!companyId) {
            return NextResponse.json(
                { success: false, message: "Company ID is required" },
                { status: 400 }
            );
        }

        // Fetch the company
        const company = await Company.findById(companyId);
        if (!company) {
            return NextResponse.json(
                { success: false, message: "Company not found" },
                { status: 404 }
            );
        }

        // Try to fetch eligible students
        let eligibleStudents = [];
        try {
            eligibleStudents = await Student.find({
                placementOpted: true,
            });
        } catch (studentError) {
            console.error("Error fetching eligible students:", studentError);
        }

        // Create a Drive
        const drive = new Drive({ company: companyId, status: "active" });
        await drive.save();

        // Create a new recruitment process
        const process = new RecruitmentProcess({
            drive: drive._id,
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
                message: "Recruitment drive created successfully",
                data: process,
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error("Error creating recruitment drive:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error creating recruitment drive",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
