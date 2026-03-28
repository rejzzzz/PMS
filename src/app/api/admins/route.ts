import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Unknown error";
}

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user?.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await dbConnect();
        const admins = await Admin.find({}).sort({ createdAt: -1 });

        return NextResponse.json({
            success: true,
            data: admins,
        });
    } catch (error: unknown) {
        console.error("Error fetching admins:", error);
        return NextResponse.json(
            { success: false, message: "Error fetching admins", error: getErrorMessage(error) },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user?.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { email } = body;

        if (!email) {
            return NextResponse.json(
                { success: false, message: "Email is required" },
                { status: 400 }
            );
        }

        await dbConnect();

        const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });
        if (existingAdmin) {
            return NextResponse.json(
                { success: false, message: "Admin with this email already exists" },
                { status: 400 }
            );
        }

        const admin = new Admin({
            email: email.toLowerCase(),
            role: "admin",
        });

        await admin.save();

        return NextResponse.json({
            success: true,
            data: admin,
            message: "Admin created successfully"
        }, { status: 201 });

    } catch (error: unknown) {
        console.error("Error creating admin:", error);
        return NextResponse.json(
            { success: false, message: "Error creating admin", error: getErrorMessage(error) },
            { status: 500 }
        );
    }
}
