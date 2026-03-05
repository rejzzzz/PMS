import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import FormSchema from "@/models/FormSchema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        await dbConnect();

        const form = await FormSchema.findById(id).populate({
            path: "drive",
            populate: { path: "company", select: "name" },
            select: "company batches eoi.deadline status",
        });

        if (!form) {
            return NextResponse.json(
                { success: false, message: "Form not found" },
                { status: 404 },
            );
        }

        return NextResponse.json({ success: true, data: form });
    } catch (error) {
        console.error("Error fetching form:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 },
        );
    }
}

export async function DELETE(request, { params }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 },
            );
        }

        const { id } = params;
        await dbConnect();

        const form = await FormSchema.findByIdAndDelete(id);

        if (!form) {
            return NextResponse.json(
                { success: false, message: "Form not found" },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            message: "Form deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting form:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 },
        );
    }
}

export async function PATCH(request, { params }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 },
            );
        }

        const { id } = params;
        const body = await request.json();
        await dbConnect();

        const form = await FormSchema.findByIdAndUpdate(id, body, {
            new: true,
        });

        if (!form) {
            return NextResponse.json(
                { success: false, message: "Form not found" },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            message: "Form updated successfully",
            data: form,
        });
    } catch (error) {
        console.error("Error updating form:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 },
        );
    }
}
