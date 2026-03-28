import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";

export async function DELETE(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user?.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
        if (!id) {
            return NextResponse.json(
                { success: false, message: "Admin ID is required" },
                { status: 400 }
            );
        }

        await dbConnect();

        // Find existing admin first to prevent deletion of dev accounts
        const adminToDelete = await Admin.findById(id);
        if (!adminToDelete) {
            return NextResponse.json(
                { success: false, message: "Admin not found" },
                { status: 404 }
            );
        }

        // Prevent deletion of dev accounts if needed - hardcoded for safety
        const protectedEmails = ["devrejwanul@gmail.com", "rejwanul.h23@iiits.in"];
        if (protectedEmails.includes(adminToDelete.email)) {
            return NextResponse.json(
                { success: false, message: "This system admin cannot be deleted" },
                { status: 403 }
            );
        }

        // Deleting oneself is also generally not a good idea, except specifically
        if (adminToDelete.email === session.user?.email) {
            return NextResponse.json(
                { success: false, message: "You cannot delete yourself" },
                { status: 400 }
            );
        }

        await Admin.findByIdAndDelete(id);

        return NextResponse.json({
            success: true,
            message: "Admin deleted successfully",
        });
    } catch (error: unknown) {
        console.error("Error deleting admin:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error deleting admin",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
