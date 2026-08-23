import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Unknown error";
}

// GET /api/admins — list all admins (admin only)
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
        // Never return password field
        const admins = await Admin.find({}).sort({ createdAt: -1 });

        return NextResponse.json({ success: true, data: admins });
    } catch (error: unknown) {
        console.error("Error fetching admins:", error);
        return NextResponse.json(
            { success: false, message: "Error fetching admins", error: getErrorMessage(error) },
            { status: 500 }
        );
    }
}

// POST /api/admins — create a new admin (admin only)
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
        const { username, email, password } = body;

        if (!username || !email || !password) {
            return NextResponse.json(
                { success: false, message: "username, email, and password are all required" },
                { status: 400 }
            );
        }

        await dbConnect();

        const existing = await Admin.findOne({
            $or: [
                { email: email.toLowerCase() },
                { username: username.toLowerCase() },
            ],
        });

        if (existing) {
            return NextResponse.json(
                { success: false, message: "Admin with this email or username already exists" },
                { status: 409 }
            );
        }

        const admin = new Admin({
            username: username.toLowerCase(),
            email: email.toLowerCase(),
            password, // hashed by pre-save hook
            role: "admin",
        });

        await admin.save();

        // Don't return password
        const { password: __password, ...safeAdmin } = admin.toObject();

        return NextResponse.json(
            { success: true, data: safeAdmin, message: "Admin created successfully" },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error("Error creating admin:", error);
        return NextResponse.json(
            { success: false, message: "Error creating admin", error: getErrorMessage(error) },
            { status: 500 }
        );
    }
}
