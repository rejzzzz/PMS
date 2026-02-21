import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import FormSchema from "@/models/FormSchema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { title, description, fields } = body;

        if (!title) {
            return NextResponse.json(
                { success: false, message: "Title is required" },
                { status: 400 }
            );
        }

        await dbConnect();

        // Create new form schema
        const newForm = await FormSchema.create({
            title,
            description,
            fields,
            createdBy: session.user.id, // Optional: if you want to track who created it
        });

        return NextResponse.json({
            success: true,
            message: "Form saved successfully",
            data: newForm,
        });
    } catch (error) {
        console.error("Error saving form:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
