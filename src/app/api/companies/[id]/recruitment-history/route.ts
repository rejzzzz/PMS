// src/app/api/companies/[id]/recruitment-history/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import EOI from "@/models/EOI";
import Company from "@/models/Company"; // Add this missing import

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
        
        // First try the precise match
        let processes = await RecruitmentProcess.find({ 
            companyName: company.name 
        }).sort({ createdAt: -1 });
        
        // If nothing found, try case-insensitive match
        if (processes.length === 0) {
            processes = await RecruitmentProcess.find({ 
                companyName: { $regex: new RegExp('^' + company.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') }
            }).sort({ createdAt: -1 });
            console.log(`Using case-insensitive match, found ${processes.length} processes`);
        }

        // If still nothing, let's look for related EOIs
        if (processes.length === 0) {
            console.log("No recruitment processes found, looking for related EOIs");
            const eois = await EOI.find({ 
                companyName: { $regex: new RegExp(company.name, 'i') }
            });
            
            console.log(`Found ${eois.length} related EOIs for ${company.name}`);
            
            // For debugging, log the company names from all processes
            const allProcesses = await RecruitmentProcess.find({}).select('companyName');
            console.log("All company names in RecruitmentProcess collection:", 
                allProcesses.map(p => p.companyName));
        }
        
        // Get additional information from EOIs
        const enhancedProcesses = [];
        
        for (const process of processes) {
            try {
                // Find matching EOI
                const eoi = await EOI.findById(process.eoi);
                
                enhancedProcesses.push({
                    _id: process._id,
                    eoiId: process.eoi,
                    companyName: process.companyName,
                    jobTitle: process.jobTitle,
                    status: process.status,
                    createdAt: process.createdAt,
                    updatedAt: process.updatedAt,
                    roundsCount: process.rounds?.length || 0,
                    // Add EOI specific information
                    ctc: eoi?.ctc || null,
                    stipend: eoi?.stipend || null,
                    employmentType: eoi?.employmentType || null,
                    jobDescription: eoi?.jobDescription || null,
                });
            } catch (error) {
                console.error(`Error processing process ${process._id}:`, error);
                // Still include basic info if EOI can't be found
                enhancedProcesses.push({
                    _id: process._id,
                    companyName: process.companyName,
                    jobTitle: process.jobTitle,
                    status: process.status,
                    createdAt: process.createdAt,
                    updatedAt: process.updatedAt,
                    roundsCount: process.rounds?.length || 0
                });
            }
        }
        
        // If no recruitment processes found, try to get EOIs directly
        if (enhancedProcesses.length === 0) {
            const eois = await EOI.find({ 
                companyName: { $regex: new RegExp(company.name, 'i') }
            }).sort({ createdAt: -1 });
            
            // Add EOIs as potential opportunities
            eois.forEach(eoi => {
                enhancedProcesses.push({
                    _id: eoi._id, // Using EOI ID since there's no process
                    eoiId: eoi._id,
                    companyName: eoi.companyName,
                    jobTitle: eoi.jobTitle,
                    status: "pending", // Mark as pending since no process exists
                    createdAt: eoi.createdAt,
                    updatedAt: eoi.updatedAt,
                    roundsCount: 0,
                    ctc: eoi.ctc || null,
                    stipend: eoi.stipend || null,
                    employmentType: eoi.employmentType || null,
                    jobDescription: eoi.jobDescription || null,
                    isEoiOnly: true // Flag to indicate this is just an EOI with no process
                });
            });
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