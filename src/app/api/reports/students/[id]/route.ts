// src/app/api/reports/students/[id]/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Student from "@/models/Student";
import RecruitmentProcess from "@/models/RecruitmentProcess";

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const { id: studentId } = await params;

        // Get student data
        const student = await (Student as any /* eslint-disable-line @typescript-eslint/no-explicit-any */).findById(studentId);
        if (!student) {
            return NextResponse.json(
                { success: false, message: "Student not found" },
                { status: 404 }
            );
        }

        // Find all rounds the student has been part of
        const recruitmentProcesses = await RecruitmentProcess.find({
            "rounds.students.student": studentId,
        }).populate({ path: "drive", populate: { path: "company" } });

        // Format the report data
        const applications: any /* eslint-disable-line @typescript-eslint/no-explicit-any */[] = [];

        for (const process of recruitmentProcesses) {
            const drive = (process.drive as any /* eslint-disable-line @typescript-eslint/no-explicit-any */) || {};
            const application: any /* eslint-disable-line @typescript-eslint/no-explicit-any */ = {
                processId: process._id,
                companyName: drive?.company?.name,
                jobTitle: drive?.type,
                status: drive?.status,
                createdAt: process.createdAt,
                rounds: [],
            };

            // Add drive details if available
            if (drive) {
                application.employmentType = drive.employmentType;
                application.stipend = drive.stipend;
                application.ctc = drive.ctc;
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
