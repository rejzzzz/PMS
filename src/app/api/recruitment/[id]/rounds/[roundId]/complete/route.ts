// src/app/api/recruitment/[id]/rounds/[roundId]/complete/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Drive from "@/models/Drive";
import nodemailer from "nodemailer";
import { emailConfig, validateEmailConfig } from "@/lib/emailConfig";
import { requireAdmin } from "@/lib/apiAuth";

type StudentStatus = "pending" | "shortlisted" | "rejected" | "selected" | "no-show";
type StudentId = { toString: () => string };

interface PopulatedStudent {
    _id?: StudentId;
    name?: string;
    email?: string;
}

interface StudentRecord {
    student?: PopulatedStudent | StudentId;
    status?: StudentStatus;
    notified?: boolean;
}

interface Round {
    _id?: { toString: () => string };
    name: string;
    status?: "pending" | "active" | "completed";
    scheduledAt?: Date | string;
    students: StudentRecord[];
}

interface ProcessDoc {
    drive?: unknown;
    status?: "active" | "completed";
    currentRound?: string;
    notes?: string;
    rounds: {
        id: (roundId: string) => Round | null;
        findIndex: (predicate: (round: Round) => boolean) => number;
        length: number;
        [index: number]: Round;
    };
    save: () => Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object";
}

function isPopulatedStudent(student: StudentRecord["student"]): student is PopulatedStudent {
    return isRecord(student) && ("email" in student || "name" in student || "_id" in student);
}

function getStudentId(student: StudentRecord["student"]): string | null {
    if (!student) {
        return null;
    }

    if (isPopulatedStudent(student) && student._id) {
        return student._id.toString();
    }

    if (typeof student.toString === "function") {
        return student.toString();
    }

    return null;
}

function getDriveMetadata(drive: unknown): { companyName: string; jobTitle: string } {
    if (!isRecord(drive)) {
        return { companyName: "Company", jobTitle: "Position" };
    }

    const company = isRecord(drive.company) ? drive.company : null;
    const companyName =
        typeof company?.name === "string" && company.name.trim().length > 0
            ? company.name
            : "Company";

    const jobTitle =
        typeof drive.type === "string" && drive.type.trim().length > 0
            ? drive.type
            : typeof drive.jobTitle === "string" && drive.jobTitle.trim().length > 0
                ? drive.jobTitle
                : "Position";

    return { companyName, jobTitle };
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Unknown error";
}

export async function POST(
    _request: Request,
    { params }: { params: Promise<{ id: string; roundId: string }> },
) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        // Fix: Await params (Next.js 15)
        const { id, roundId } = await params;

        console.log(`Completing round: ${roundId} in process: ${id}`);

        // Find the recruitment process
        const process = (await RecruitmentProcess.findById(id)
            .populate({ path: "drive", populate: { path: "company" } })
            .populate({
                path: "rounds.students.student",
                select: "name email rollNumber",
            })) as unknown as ProcessDoc | null;

        if (!process) {
            return NextResponse.json(
                { success: false, message: "Recruitment process not found" },
                { status: 404 }
            );
        }

        // Find the round
        const round = process.rounds.id(roundId);
        if (!round) {
            return NextResponse.json(
                { success: false, message: "Round not found" },
                { status: 404 }
            );
        }

        // Mark round as completed
        round.status = "completed";

        // Find current round index and check if it's the last round
        const currentRoundIndex = process.rounds.findIndex((candidateRound) => {
            const candidateRoundId = candidateRound._id?.toString();
            return candidateRoundId === roundId;
        });

        const isLastRound = currentRoundIndex === process.rounds.length - 1;

        if (isLastRound) {
            process.status = "completed";
            process.currentRound = round.name;

            // This is the last round, mark the drive as completed
            if (process.drive) {
                const driveDoc = await Drive.findById(process.drive);
                if (driveDoc) {
                    driveDoc.status = "drive-completed";
                    await driveDoc.save();
                }
            }

            // Send final selection emails
            if (validateEmailConfig()) {
                try {
                    await sendFinalEmails(process, round);
                } catch (emailError) {
                    console.error("Error sending final emails:", emailError);
                }
            }
        } else {
            // Not the last round, set next round to active
            process.rounds[currentRoundIndex + 1].status = "active";

            // Get the next round
            const nextRound = process.rounds[currentRoundIndex + 1];
            process.status = "active";
            process.currentRound = nextRound.name;

            // Move shortlisted students to next round
            const shortlistedStudents = round.students.filter(
                (studentRecord) => studentRecord.status === "shortlisted",
            );

            for (const shortlistedStudent of shortlistedStudents) {
                const shortlistedStudentId = getStudentId(shortlistedStudent.student);
                if (!shortlistedStudentId) {
                    continue;
                }

                // Check if already in next round
                const alreadyInNextRound = nextRound.students.some(
                    (studentRecord) => getStudentId(studentRecord.student) === shortlistedStudentId,
                );

                if (!alreadyInNextRound) {
                    nextRound.students.push({
                        student: { toString: () => shortlistedStudentId },
                        status: "pending",
                        notified: false,
                    });
                }
            }

            // Send promotion emails
            if (validateEmailConfig()) {
                try {
                    await sendPromotionEmails(process, round, nextRound, shortlistedStudents);
                } catch (emailError) {
                    console.error("Error sending promotion emails:", emailError);
                }
            }
        }

        // Save changes
        await process.save();

        return NextResponse.json({
            success: true,
            message: isLastRound ?
                "Process completed successfully" :
                "Round completed and students moved to next round",
            data: process
        });
    } catch (error) {
        console.error("Error completing round:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Error completing round",
                error: getErrorMessage(error),
            },
            { status: 500 },
        );
    }
}

// Helper function to send emails to shortlisted students moving to next round
async function sendPromotionEmails(
    process: ProcessDoc,
    _currentRound: Round,
    nextRound: Round,
    shortlistedStudents: StudentRecord[],
) {
    try {
        // Set up transporter
        const transporter = nodemailer.createTransport({
            host: emailConfig.host,
            port: emailConfig.port,
            secure: emailConfig.secure,
            auth: {
                user: emailConfig.user,
                pass: emailConfig.password,
            },
        });

        const { companyName, jobTitle } = getDriveMetadata(process.drive);

        // Send emails
        for (const studentRecord of shortlistedStudents) {
            const student = studentRecord.student;
            if (!isPopulatedStudent(student) || !student.email) continue;

            const emailHtml = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2>Congratulations ${student.name || "Student"}!</h2>
                    <p>You have been shortlisted for the next round (${nextRound.name}) in the recruitment process for ${companyName} - ${jobTitle}.</p>
                    ${nextRound.scheduledAt ?
                    `<p>This round is scheduled for: <strong>${new Date(nextRound.scheduledAt).toLocaleString()}</strong></p>` :
                    '<p>Details about the timing and location will be communicated shortly.</p>'
                }
                    <p>Please prepare accordingly and check your email regularly for further updates.</p>
                    <p>Best regards,<br>Placement Cell</p>
                </div>
            `;

            // Target email - use test mode if enabled
            const targetEmail = emailConfig.testMode ? emailConfig.user : student.email;

            await transporter.sendMail({
                from: `"Placement Cell" <${emailConfig.user}>`,
                to: targetEmail,
                subject: `Shortlisted for ${nextRound.name} - ${companyName}`,
                html: emailHtml,
            });

            studentRecord.notified = true;
        }
    } catch (error) {
        console.error("Error sending promotion emails:", error);
        throw error; // Re-throw to handle in parent function
    }
}

// Helper function to send final emails when process is completed
async function sendFinalEmails(process: ProcessDoc, finalRound: Round) {
    try {
        // Set up transporter
        const transporter = nodemailer.createTransport({
            host: emailConfig.host,
            port: emailConfig.port,
            secure: emailConfig.secure,
            auth: {
                user: emailConfig.user,
                pass: emailConfig.password,
            },
        });

        const { companyName, jobTitle } = getDriveMetadata(process.drive);

        // Get selected students
        const selectedStudents = finalRound.students.filter(
            (studentRecord) =>
                studentRecord.status === "shortlisted" ||
                studentRecord.status === "selected",
        );

        // Send emails
        for (const studentRecord of selectedStudents) {
            const student = studentRecord.student;
            if (!isPopulatedStudent(student) || !student.email) continue;

            const emailHtml = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2>Congratulations ${student.name || "Student"}!</h2>
                    <p>We are pleased to inform you that you have been <strong>selected</strong> for the position of ${jobTitle} at ${companyName}.</p>
                    <p>This is a significant achievement, and we are proud of your success.</p>
                    <p>Please visit the placement cell office to complete further formalities and receive additional information about your offer.</p>
                    <p>Best regards,<br>Placement Cell</p>
                </div>
            `;

            // Target email - use test mode if enabled
            const targetEmail = emailConfig.testMode ? emailConfig.user : student.email;

            await transporter.sendMail({
                from: `"Placement Cell" <${emailConfig.user}>`,
                to: targetEmail,
                subject: `🎉 Congratulations! Selected for ${jobTitle} at ${companyName}`,
                html: emailHtml,
            });

            studentRecord.notified = true;
        }
    } catch (error) {
        console.error("Error sending final emails:", error);
        throw error; // Re-throw to handle in parent function
    }
}
