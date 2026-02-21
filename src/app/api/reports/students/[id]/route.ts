// src/app/api/reports/students/[id]/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import EOI, { IEOI } from "@/models/EOI";

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const studentId = params.id;

        // Get student data
        const student = await (Student as any).findById(studentId);
        if (!student) {
            return NextResponse.json(
                { success: false, message: "Student not found" },
                { status: 404 }
            );
        }

        // Find all rounds the student has been part of
        const recruitmentProcesses = await RecruitmentProcess.find({
            "rounds.students.student": studentId,
        }).populate("eoi");

        // Format the report data
        const applications: any[] = [];

        for (const process of recruitmentProcesses) {
            const application: any = {
                processId: process._id,
                companyName: process.companyName,
                jobTitle: process.jobTitle,
                status: process.status,
                createdAt: process.createdAt,
                rounds: [],
            };

            // Add EOI details if available
            if (process.eoi) {
                const eoiDoc = process.eoi as IEOI;
                application.employmentType = eoiDoc.employmentType;
                application.stipend = eoiDoc.stipend;
                application.ctc = eoiDoc.ctc;
            }

            // Get student's progress through each round
            for (const round of process.rounds) {
                const studentInRound = round.students.find(
                    (s) => s.student.toString() === studentId
                );

                if (studentInRound) {
                    application.rounds.push({
                        roundId: round._id,
                        name: round.name,
                        type: round.type,
                        status: round.status,
                        studentStatus: studentInRound.status,
                        score: studentInRound.score,
                        feedback: studentInRound.feedback,
                    });
                }
            }

            applications.push(application);
        }

        // Add stats summary
        const stats = {
            totalApplications: applications.length,
            shortlisted: applications.filter((a) =>
                a.rounds.some((r) => r.studentStatus === "shortlisted")
            ).length,
            rejected: applications.filter((a) =>
                a.rounds.some((r) => r.studentStatus === "rejected")
            ).length,
            selected: applications.filter((a) =>
                a.rounds.some((r) => r.studentStatus === "selected")
            ).length,
        };

        return NextResponse.json({
            success: true,
            data: {
                applications,
                stats,
            },
        });
    } catch (error) {
        console.error("Error fetching student report:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error fetching student report data",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
