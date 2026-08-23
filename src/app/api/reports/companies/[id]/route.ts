import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Company from "@/models/Company";
import RecruitmentProcess from "@/models/RecruitmentProcess";

import { IStudent } from "@/models/Student";

type ApplicantEntry = {
    student: IStudent;
    finalStatus: string;
    roundsCleared: string[];
};

type DriveEntry = {
    driveId: string;
    batch: string;
    createdAt: Date | undefined;
    applicants: Map<string, ApplicantEntry>;
    roundStats: Record<string, { name: string; type: string; totalApplicants: number; shortlisted: number; rejected: number; selected: number; pending: number }>;
};

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const { id: companyId } = await params;

        const company = await Company.findById(companyId);
        if (!company) {
            return NextResponse.json(
                { success: false, message: "Company not found" },
                { status: 404 }
            );
        }

        // Find all drives/processes for this company
        const processes = await RecruitmentProcess.find({}).populate('drive').populate({
            path: 'rounds.students.student',
            model: 'Student'
        }).sort({ createdAt: -1 });

        // Filter to only processes from drives belonging to this company
        const companyProcesses = processes.filter(p => p.drive && (p.drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */).company?.toString() === companyId);

        // Group data by drive (driveId) and batch
        const driveDataMap = new Map<string, DriveEntry>();

        companyProcesses.forEach(process => {
            const driveId = (process.drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)?._id?.toString() || process._id.toString();
            const drive = process.drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */;

            // Get batch from Drive
            const batch = drive?.batches?.[0] || new Date(process.createdAt).getFullYear().toString();

            if (!driveDataMap.has(driveId)) {
                driveDataMap.set(driveId, {
                    driveId: driveId,
                    batch: batch,
                    createdAt: process.createdAt,
                    applicants: new Map(),
                    roundStats: {},
                });
            }

            const driveData = driveDataMap.get(driveId);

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

                    const studentId = (record.student as unknown as IStudent)._id.toString();

                    // Track unique applicants per drive
                    if (!driveData.applicants.has(studentId)) {
                        driveData.applicants.set(studentId, {
                            student: record.student as unknown as IStudent,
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

                    // Update final status for this drive only (avoid global "placed" leakage across drives)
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
        const batchSummary: Record<string, { batch: string; totalApplicants: number; selected: number; shortlisted: number; rejected: number; driveCount: number }> = {};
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
