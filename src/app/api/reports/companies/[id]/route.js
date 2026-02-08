import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Company from "@/models/Company";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Student from "@/models/Student";

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const companyId = params.id;

        const company = await Company.findById(companyId);
        if (!company) {
            return NextResponse.json(
                { success: false, message: "Company not found" },
                { status: 404 }
            );
        }

        // Find all drives/processes for this company
        const processes = await RecruitmentProcess.find({
            companyName: company.name
        }).populate({
            path: 'rounds.students.student',
            model: 'Student'
        }).populate('eoi').sort({ createdAt: -1 });

        // Group data by drive (driveId) and batch
        const driveDataMap = new Map();

        processes.forEach(process => {
            const driveKey = process.driveId || process._id.toString();
            
            // Determine batch: from process.batch -> EOI batches -> year from createdAt
            let batch = process.batch;
            if (!batch && process.eoi?.batches?.length > 0) {
                batch = process.eoi.batches[0];
            }
            if (!batch) {
                batch = new Date(process.createdAt).getFullYear().toString();
            }
            
            if (!driveDataMap.has(driveKey)) {
                driveDataMap.set(driveKey, {
                    driveId: driveKey,
                    batch: batch,
                    createdAt: process.createdAt,
                    applicants: new Map(),
                    roundStats: {},
                });
            }

            const driveData = driveDataMap.get(driveKey);

            // Process each round
            process.rounds.forEach(round => {
                // Initialize round stats if not exists
                if (!driveData.roundStats[round.type]) {
                    driveData.roundStats[round.type] = {
                        name: round.name,
                        type: round.type,
                        totalApplicants: 0,
                        shortlisted: 0,
                        rejected: 0,
                        selected: 0,
                        pending: 0,
                    };
                }

                round.students.forEach(record => {
                    if (!record.student) return;
                    
                    const studentId = record.student._id.toString();
                    
                    // Track unique applicants per drive
                    if (!driveData.applicants.has(studentId)) {
                        driveData.applicants.set(studentId, {
                            student: record.student,
                            finalStatus: 'pending',
                            roundsCleared: [],
                        });
                    }
                    
                    const applicant = driveData.applicants.get(studentId);
                    
                    // Track round progression
                    if (record.status === 'shortlisted') {
                        if (!applicant.roundsCleared.includes(round.type)) {
                            applicant.roundsCleared.push(round.type);
                        }
                    }
                    
                    // Update final status (priority: selected > rejected > shortlisted > pending)
                    if (record.status === 'selected') {
                        applicant.finalStatus = 'selected';
                    } else if (record.status === 'rejected' && applicant.finalStatus !== 'selected') {
                        applicant.finalStatus = 'rejected';
                    } else if (record.status === 'shortlisted' && applicant.finalStatus === 'pending') {
                        applicant.finalStatus = 'shortlisted';
                    }

                    // Update round statistics
                    const stats = driveData.roundStats[round.type];
                    stats.totalApplicants = Math.max(stats.totalApplicants, 
                        round.students.length);
                    
                    if (record.status === 'shortlisted') {
                        stats.shortlisted++;
                    } else if (record.status === 'rejected') {
                        stats.rejected++;
                    } else if (record.status === 'selected') {
                        stats.selected++;
                    } else {
                        stats.pending++;
                    }
                });
            });
        });

        // Convert to array and compute final stats per drive
        const drives = Array.from(driveDataMap.values()).map(drive => {
            const applicantsArray = Array.from(drive.applicants.values());
            
            return {
                driveId: drive.driveId,
                batch: drive.batch,
                createdAt: drive.createdAt,
                stats: {
                    totalApplicants: applicantsArray.length,
                    selected: applicantsArray.filter(a => a.finalStatus === 'selected').length,
                    rejected: applicantsArray.filter(a => a.finalStatus === 'rejected').length,
                    shortlisted: applicantsArray.filter(a => a.finalStatus === 'shortlisted').length,
                },
                applicants: applicantsArray,
                roundStats: Object.values(drive.roundStats),
            };
        });

        // Compute batch-wise summary for charts
        const batchSummary = {};
        drives.forEach(drive => {
            const batch = drive.batch;
            if (!batchSummary[batch]) {
                batchSummary[batch] = {
                    batch,
                    totalApplicants: 0,
                    selected: 0,
                    shortlisted: 0,
                    rejected: 0,
                    driveCount: 0,
                };
            }
            batchSummary[batch].totalApplicants += drive.stats.totalApplicants;
            batchSummary[batch].selected += drive.stats.selected;
            batchSummary[batch].shortlisted += drive.stats.shortlisted;
            batchSummary[batch].rejected += drive.stats.rejected;
            batchSummary[batch].driveCount += 1;
        });

        return NextResponse.json({
            success: true,
            data: {
                company,
                drives,
                batchSummary: Object.values(batchSummary).sort((a, b) => 
                    a.batch.localeCompare(b.batch)
                ),
            },
        });

    } catch (error) {
        console.error("Error fetching company report:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching company report",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
