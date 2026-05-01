import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Company from "@/models/Company";
import Drive from "@/models/Drive";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function GET() {
    try {
        await dbConnect();

        // Ensure models are initialized
        void Company;
        void Drive;
        void RecruitmentProcess;

        // Perform an aggregation to gather all companies and their performance stats
        const companiesStats = await Company.aggregate([
            {
                // Join Drives
                $lookup: {
                    from: "drives",
                    localField: "_id",
                    foreignField: "company",
                    as: "drivesData"
                }
            },
            {
                // Join RecruitmentProcesses for those drives
                $lookup: {
                    from: "recruitmentprocesses",
                    localField: "drivesData._id",
                    foreignField: "drive",
                    as: "processesData"
                }
            },
            {
                $project: {
                    _id: 1,
                    name: 1,
                    industry: 1,
                    address: 1,
                    website: 1,
                    linkedinUrl: 1,
                    description: 1,
                    logo: 1,
                    driveCount: { $size: "$drivesData" },
                    // Extract batches from all drives and flatten
                    batchesVisited: {
                        $reduce: {
                            input: "$drivesData.batches",
                            initialValue: [],
                            in: { $setUnion: ["$$value", "$$this"] }
                        }
                    },
                    // Extract job titles
                    rolesOffered: {
                        $reduce: {
                            input: "$drivesData.jobTitle",
                            initialValue: [],
                            in: { $setUnion: ["$$value", ["$$this"]] }
                        }
                    },
                    // Calculate total hired from processesData
                    totalHired: {
                        $sum: {
                            $map: {
                                input: "$processesData",
                                as: "process",
                                in: {
                                    $sum: {
                                        $map: {
                                            input: { $ifNull: ["$$process.rounds", []] },
                                            as: "round",
                                            in: {
                                                $size: {
                                                    $filter: {
                                                        input: { $ifNull: ["$$round.students", []] },
                                                        as: "student",
                                                        cond: {
                                                            $or: [
                                                                { $eq: ["$$student.status", "selected"] },
                                                                { $eq: ["$$student.finalStatus", "selected"] },
                                                            ],
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            {
                $sort: { name: 1 }
            }
        ]);

        return NextResponse.json({ success: true, data: companiesStats }, { status: 200 });
    } catch (error: unknown) {
        console.error("Error fetching company stats:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error." },
            { status: 500 }
        );
    }
}
