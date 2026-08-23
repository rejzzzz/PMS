import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";

import { requireAdmin, requireAuth, safeErrorMessage } from "@/lib/apiAuth";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth();
        if (auth.error) return auth.error;

        await dbConnect();

        const searchParams = request.nextUrl.searchParams;

        // Lightweight endpoint to get distinct batch years
        if (searchParams.get("batches") === "true") {
            const batches = await Student.distinct("passingOutYear");
            const sortedBatches = batches
                .filter((b: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => b != null)
                .sort((a: number, b: number) => b - a);
            return NextResponse.json({ success: true, data: sortedBatches });
        }

        // Build query object based on filters
        const query: any /* eslint-disable-line @typescript-eslint/no-explicit-any */ = {};

        // Text search filters
        const search = searchParams.get("search");
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { rollNumber: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
            ];
        }

        // Academic filters
        const batch = searchParams.get("batch");
        if (batch && batch !== "All") {
            query.passingOutYear = parseInt(batch);
        }

        const branches = searchParams.get("branches");
        if (branches && branches !== "All") {
            const branchArray = branches.split(",");
            query.branch = { $in: branchArray };
        }

        const minCgpa = searchParams.get("minCgpa");
        const maxCgpa = searchParams.get("maxCgpa");
        if (minCgpa || maxCgpa) {
            query.cgpa = {};
            if (minCgpa) query.cgpa.$gte = parseFloat(minCgpa);
            if (maxCgpa) query.cgpa.$lte = parseFloat(maxCgpa);
        }

        const maxBacklogs = searchParams.get("maxBacklogs");
        if (maxBacklogs) {
            query.backlogs = { $lte: parseInt(maxBacklogs) };
        }

        // Demographics filters
        const genders = searchParams.get("genders");
        if (genders) {
            const genderArray = genders.split(",");
            query.gender = { $in: genderArray };
        }

        

        // Eligibility filters
        const placementOpted = searchParams.get("placementOpted");
        if (placementOpted === "true") {
            query.placementOpted = true;
        } else if (placementOpted === "false") {
            query.placementOpted = false;
        }

        const eligibilityStatus = searchParams.get("eligibilityStatus");
        if (eligibilityStatus && eligibilityStatus !== "All") {
            query.eligibilityStatus = eligibilityStatus;
        }

        const minAttendance = searchParams.get("minAttendance");
        if (minAttendance) {
            query.attendance = { $gte: parseFloat(minAttendance) };
        }

        // Placement status filters
        const placed = searchParams.get("placed");
        if (placed === "true") {
            query.placed = true;
        } else if (placed === "false") {
            query.placed = false;
        }

        const onOff = searchParams.get("onOff");
        if (onOff && onOff !== "All") {
            query.onOff = onOff;
        }

        const slpOnly = searchParams.get("slpOnly");
        if (slpOnly === "true") {
            query.slpOnly = true;
        }

        const fteOnly = searchParams.get("fteOnly");
        if (fteOnly === "true") {
            query.fteOnly = true;
        }

        // Compensation filters
        const minCtc = searchParams.get("minCtc");
        const maxCtc = searchParams.get("maxCtc");
        if (minCtc || maxCtc) {
            query.ctc = {};
            if (minCtc) query.ctc.$gte = parseFloat(minCtc);
            if (maxCtc) query.ctc.$lte = parseFloat(maxCtc);
        }

        const minStipend = searchParams.get("minStipend");
        const maxStipend = searchParams.get("maxStipend");
        if (minStipend || maxStipend) {
            query.stipend = {};
            if (minStipend) query.stipend.$gte = parseFloat(minStipend);
            if (maxStipend) query.stipend.$lte = parseFloat(maxStipend);
        }

        // Offer filters
        const hasOffers = searchParams.get("hasOffers");
        if (hasOffers === "true") {
            query["offers.0"] = { $exists: true };
        }

        const minOffers = searchParams.get("minOffers");
        if (minOffers) {
            query.$expr = {
                $gte: [
                    { $size: { $ifNull: ["$offers", []] } },
                    parseInt(minOffers),
                ],
            };
        }

        const offer2 = searchParams.get("offer2");
        if (offer2 === "true") {
            query.offer2 = true;
        }

        // PET filters
        const petT1 = searchParams.get("petT1");
        if (petT1 === "true") {
            query["petStatuses.t1"] = true;
        }

        const petT2 = searchParams.get("petT2");
        if (petT2 === "true") {
            query["petStatuses.t2"] = true;
        }

        const petT3 = searchParams.get("petT3");
        if (petT3 === "true") {
            query["petStatuses.t3"] = true;
        }

        // Other filters
        const lorApplied = searchParams.get("lorApplied");
        if (lorApplied === "true") {
            query.lorApplied = true;
        }

        // Sorting
        const sortBy = searchParams.get("sortBy") || "rollNumber";
        const sortOrder = searchParams.get("sortOrder") === "desc" ? -1 : 1;
        const sort: any /* eslint-disable-line @typescript-eslint/no-explicit-any */ = { [sortBy]: sortOrder };

        // Pagination
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "50");
        const skip = (page - 1) * limit;

        // Execute query
        const students = await Student.find(query)
            .populate("offers.company", "name industry")
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean();

        const total = await Student.countDocuments(query);

        return NextResponse.json({
            success: true,
            data: students,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error: unknown) {
        console.error("Error fetching students:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();
        const body = await request.json();

        // Whitelist allowed fields
        const allowedFields = [
            "rollNumber", "name", "passingOutYear", "branch", "gender",
            "cgpa", "backlogs", "mobile", "email", "placementOpted", "petStatuses",
            "eligibility", "eligibilityStatus", "attendance", "slpOnly", "onOff",
            "stipend", "slpFte", "fteOnly", "ctc", "placed", "offer2", "slpNoc",
            "ctc2", "lorApplied", "offers",
        ];
        const sanitizedBody: Record<string, any /* eslint-disable-line @typescript-eslint/no-explicit-any */> = {};
        for (const key of allowedFields) {
            if (body[key] !== undefined) sanitizedBody[key] = body[key];
        }

        const student = await Student.create(sanitizedBody);

        return NextResponse.json({
            success: true,
            data: student,
            message: "Student created successfully",
        });
    } catch (error: unknown) {
        console.error("Error creating student:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        const searchParams = request.nextUrl.searchParams;
        const rollNumber = searchParams.get("rollNumber");
        const email = searchParams.get("email");

        if (!rollNumber || !email) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Roll number and email are required",
                },
                { status: 400 },
            );
        }

        const result = await Student.deleteOne({ rollNumber, email });

        if (result.deletedCount === 0) {
            return NextResponse.json(
                { success: false, message: "Student not found" },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            message: "Student deleted successfully",
        });
    } catch (error: unknown) {
        console.error("Error deleting student:", error);
        return NextResponse.json(
            { success: false, message: safeErrorMessage(error) },
            { status: 500 },
        );
    }
}
