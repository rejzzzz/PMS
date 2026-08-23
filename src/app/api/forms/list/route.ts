import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import FormSchema from "@/models/FormSchema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const driveId = searchParams.get('driveId');
        const templateOnly = searchParams.get("templateOnly") === "true";

        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await dbConnect();

        // Build query
        const query: any /* eslint-disable-line @typescript-eslint/no-explicit-any */ = {};
        if (driveId) {
            query.drive = driveId;
        } else if (templateOnly) {
            // Templates are unlinked forms (not tied to any drive yet)
            query.drive = null;
        }

        // Fetch all form schemas
        // Select only necessary fields to keep payload small
        const forms = await FormSchema.find(query)
            .select("title _id description fields drive isActive createdAt")
            .populate({
                path: "drive",
                populate: { path: "company", select: "name" },
                select: "company batches eoi.deadline",
            })
            .sort({ order: 1, createdAt: -1 });

        return NextResponse.json({ success: true, data: forms });
    } catch (error) {
        console.error("Error fetching form list:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
