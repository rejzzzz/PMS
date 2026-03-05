import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import FormResponse from "@/models/FormResponse";
import FormSchema from "@/models/FormSchema";
import Student from "@/models/Student";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request, { params }) {
    try {
        const { id } = await params; // This is the formId (FormSchema _id)

        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 },
            );
        }

        await dbConnect();

        // 1. Fetch the Form Schema to get the questions/fields
        const form = await FormSchema.findById(id);
        if (!form) {
            return NextResponse.json(
                { success: false, message: "Form not found" },
                { status: 404 },
            );
        }

        // 2. Fetch all responses for this form
        const responses = await FormResponse.find({ formSchema: id })
            .populate("student", "name email rollNumber")
            .sort({ createdAt: -1 });

        return NextResponse.json({
            success: true,
            form: {
                title: form.title,
                fields: form.fields,
            },
            responses: responses,
        });
    } catch (error) {
        console.error("Error fetching form responses:", error);
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 },
        );
    }
}
