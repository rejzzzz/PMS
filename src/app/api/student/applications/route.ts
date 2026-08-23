import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import FormResponse from "@/models/FormResponse";
import Drive from "@/models/Drive";


export async function GET() {
    return NextResponse.json(
        {
            success: false,
            message: "Student applications API is disabled in admin-only mode",
        },
        { status: 403 },
    );

    try {
        await dbConnect();

        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 },
            );
        }

        if (session.user.role !== "student") {
            return NextResponse.json(
                { success: false, message: "Forbidden: Students only" },
                { status: 403 },
            );
        }

        const email = session.user.email;
        const student = await Student.findOne({ email });

        if (!student) {
            return NextResponse.json(
                { success: false, message: "Student profile not found" },
                { status: 404 },
            );
        }

        // Find all form responses by this student
        const formResponses = await FormResponse.find({ student: student._id })
            .populate("formSchema")
            .sort({ submittedAt: -1 });

        // Get all form IDs from responses
        const formIds = formResponses.map(
            (response) => (response.formSchema as any /* eslint-disable-line @typescript-eslint/no-explicit-any */)._id,
        );

        // Find all drives with EOI that use these forms
        const drives = await Drive.find({
            "eoi.formId": { $in: formIds },
        }).populate("company");

        // Map responses to drives with EOI details
        const applications = formResponses.map((response) => {
            const formSchema = response.formSchema as any /* eslint-disable-line @typescript-eslint/no-explicit-any */;
            const drive = drives.find(
                (d) =>
                    d.eoi?.formId?.toString() ===
                    formSchema._id.toString(),
            );

            return {
                _id: response._id,
                submittedAt: response.submittedAt,
                formResponse: {
                    responses: response.responses,
                    formTitle: formSchema.title,
                    formFields: formSchema.fields,
                },
                eoi: drive?.eoi || null,
                drive: drive
                    ? {
                        _id: drive._id,
                        company: drive.company,
                        jobTitle: drive.jobTitle,
                        type: drive.type,
                        status: drive.status,
                    }
                    : null,
            };
        });

        return NextResponse.json({
            success: true,
            data: applications,
        });
    } catch (error) {
        console.error("Error fetching student applications:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Internal Server Error",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}
