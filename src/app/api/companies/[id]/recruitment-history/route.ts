// src/app/api/companies/[id]/recruitment-history/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Drive from "@/models/Drive";
import Company from "@/models/Company";

export async function GET(request, { params }) {
    try {
        await dbConnect();

        // Await params to get the id
        const { id } = await params;

        // Find the company by ID
        const company = await Company.findById(id);

        if (!company) {
            return NextResponse.json(
                { success: false, message: "Company not found" },
                { status: 404 }
            );
        }

        console.log(`Looking for recruitment history for company: ${company.name}`);

        // Find all drives for this company then find processes for those drives
        const drives = await Drive.find({ company: id });
        const driveIds = drives.map(d => d._id);

        // Find processes by drive
        const processes = await RecruitmentProcess.find({
            drive: { $in: driveIds }
        }).populate({ path: "drive", populate: { path: "company" } }).sort({ createdAt: -1 });

        // Get additional information from drives
        const enhancedProcesses = [];

        for (const process of processes) {
            try {
                const drive = process.drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */;

                enhancedProcesses.push({
                    _id: process._id,
                    companyName: drive?.company?.name,
                    jobTitle: drive?.type,
                    status: drive?.status,
                    createdAt: process.createdAt,
                    updatedAt: process.updatedAt,
                    roundsCount: process.rounds?.length || 0,
                    ctc: drive?.ctc || null,
                    stipend: drive?.stipend || null,
                    employmentType: drive?.employmentType || null,
                });
            } catch (error) {
                console.error(`Error processing process ${process._id}:`, error);
                const drive = (process.drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */) || {};
                enhancedProcesses.push({
                    _id: process._id,
                    companyName: drive.company?.name,
                    jobTitle: drive.type,
                    status: drive.status,
                    createdAt: process.createdAt,
                    updatedAt: process.updatedAt,
                    roundsCount: process.rounds?.length || 0
                });
            }
        }

        return NextResponse.json({
            success: true,
            data: enhancedProcesses
        });
    } catch (error) {
        console.error("Error fetching company recruitment history:", error);
        return NextResponse.json(
            { success: false, message: "Error fetching recruitment history", error: error.message },
            { status: 500 }
        );
    }
}