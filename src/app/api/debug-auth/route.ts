import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";
import { requireAdmin } from "@/lib/apiAuth";

export async function GET() {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        const session = auth.session;

        await dbConnect();

        // Check all admins in the collection
        const allAdmins = await Admin.find({}).select("email role");

        // Specifically check for the problematic email
        const targetEmail = "rejwanul.h23@iiits.in";
        const adminCheck = await Admin.findOne({ email: targetEmail });

        return NextResponse.json({
            session: session
                ? {
                    email: session.user?.email,
                    role: session.user?.role,
                    id: session.user?.id,
                    name: session.user?.name,
                }
                : null,
            adminCheck: {
                email: targetEmail,
                foundInAdminCollection: !!adminCheck,
                adminDoc: adminCheck,
            },
            allAdmins: allAdmins,
            totalAdminsInDB: allAdmins.length,
        });
    } catch (error) {
        console.error("Debug auth error:", error);
        return NextResponse.json(
            { error: String(error) },
            { status: 500 }
        );
    }
}
