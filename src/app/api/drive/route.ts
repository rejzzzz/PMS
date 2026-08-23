import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Drive from "@/models/Drive";
import Company from "@/models/Company";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import FormResponse from "@/models/FormResponse";
import { requireAdmin, requireAuth, safeErrorMessage } from "@/lib/apiAuth";

function isRoundWithStatus(value: unknown): value is { status?: string } {
    return value !== null && typeof value === "object";
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        const data = await request.json();

        // If admin selected an existing company, use its ID directly
        let companyRecord;
        if (data.companyId) {
            companyRecord = await Company.findById(data.companyId);
            if (!companyRecord) {
                return NextResponse.json(
                    { success: false, message: "Selected company not found" },
                    { status: 404 }
                );
            }
        } else {
            // Find by name or create a new Company
            companyRecord = await Company.findOne({ name: data.companyName });
            if (companyRecord) {
                if (data.website) companyRecord.website = data.website;
                if (data.linkedinUrl) companyRecord.linkedinUrl = data.linkedinUrl;
                if (data.companyAddress) companyRecord.address = data.companyAddress;
                if (data.aboutCompany) companyRecord.description = data.aboutCompany;
                if (data.industry) companyRecord.industry = data.industry;
                if (data.logo) companyRecord.logo = data.logo;
                await companyRecord.save();
            } else {
                companyRecord = new Company({
                    name: data.companyName,
                    website: data.website,
                    linkedinUrl: data.linkedinUrl,
                    address: data.companyAddress,
                    description: data.aboutCompany,
                    industry: data.industry,
                    logo: data.logo,
                });
                await companyRecord.save();
            }
        }

        // Create Drive without EOI
        const drive = new Drive({
            company: companyRecord._id,
            jobTitle: data.jobTitle,
            type: data.type,
            employmentType: data.employmentType,
            stipend: data.stipend,
            ctc: data.ctc,
            minCgpa: data.minCgpa,
            maxBacklogs: data.maxBacklogs,
            batches: data.batches,
            status: "drive-created",
        });
        await drive.save();

        // Populate company data before returning
        await drive.populate("company");

        return NextResponse.json(
            {
                success: true,
                message: "Drive created successfully",
                data: drive,
            },
            { status: 201 },
        );
    } catch (error: unknown) {
        console.error("Error creating Drive:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}

export async function GET(_request: NextRequest) {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        await dbConnect();

        // Fetch all Drives with populated company data
        const drives = await Drive.find({}).populate("company").sort({ createdAt: -1 });

        const driveIds = drives.map((drive) => drive._id);
        const formIds = drives
            .map((drive) => drive.eoi?.formId)
            .filter((formId) => !!formId);

        const [processes, responseStats] = await Promise.all([
            RecruitmentProcess.find({ drive: { $in: driveIds } })
                .select("drive rounds.status")
                .lean(),
            formIds.length > 0
                ? FormResponse.aggregate([
                    { $match: { formSchema: { $in: formIds } } },
                    {
                        $group: {
                            _id: "$formSchema",
                            count: { $sum: 1 },
                            lastSubmittedAt: { $max: "$submittedAt" },
                        },
                    },
                ])
                : [],
        ]);

        const processByDrive = new Map(
            processes.map((process) => [process.drive.toString(), process]),
        );
        const responsesByFormId = new Map(
            responseStats.map((item) => [
                item._id.toString(),
                { count: item.count, lastSubmittedAt: item.lastSubmittedAt },
            ]),
        );

        const enrichedDrives = drives.map((driveDoc) => {
            const drive = driveDoc.toObject();
            const driveId = drive._id.toString();
            const process = processByDrive.get(driveId);

            const rounds = Array.isArray(process?.rounds) ? process.rounds : [];
            const roundsSummary = { pending: 0, active: 0, completed: 0 };
            for (const round of rounds as unknown[]) {
                if (!isRoundWithStatus(round)) {
                    roundsSummary.pending += 1;
                    continue;
                }

                if (round?.status === "active") roundsSummary.active += 1;
                else if (round?.status === "completed")
                    roundsSummary.completed += 1;
                else roundsSummary.pending += 1;
            }

            const formId = drive.eoi?.formId ? drive.eoi.formId.toString() : "";
            const responseMeta = formId
                ? responsesByFormId.get(formId)
                : undefined;

            const hasEOI = !!drive.eoi;
            const recruitmentStarted = !!process;
            const isCompleted = drive.status === "drive-completed";

            let currentStageKey = "driveCreated";
            if (isCompleted) currentStageKey = "completed";
            else if (recruitmentStarted) currentStageKey = "roundsOngoing";
            else if (hasEOI) currentStageKey = "eoiLive";

            return {
                ...drive,
                tracker: {
                    currentStageKey,
                    stages: {
                        driveCreated: true,
                        eoiDrafted: hasEOI,
                        eoiLive: hasEOI,
                        roundsOngoing: recruitmentStarted,
                        completed: isCompleted,
                    },
                    responses: {
                        count: responseMeta?.count || 0,
                        lastSubmittedAt: responseMeta?.lastSubmittedAt || null,
                    },
                    recruitment: {
                        started: recruitmentStarted,
                        processId: process ? process._id.toString() : null,
                        roundsSummary: {
                            ...roundsSummary,
                            total: rounds.length,
                        },
                    },
                },
            };
        });

        const response = NextResponse.json({
            success: true,
            data: enrichedDrives,
        });
        response.headers.set(
            "Cache-Control",
            "no-store, max-age=0",
        );
        return response;
    } catch (error: unknown) {
        console.error("Error fetching Drives:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 },
        );
    }
}
