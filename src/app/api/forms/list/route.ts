import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import FormSchema from "@/models/FormSchema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await dbConnect();

        // Fetch all form schemas
        // Select only necessary fields to keep payload small
        const forms = await FormSchema.find({})
            .select("title _id description fields")
            .sort({ createdAt: -1 });

        return NextResponse.json({ success: true, data: forms });
    } catch (error) {
        console.error("Error fetching form list:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
