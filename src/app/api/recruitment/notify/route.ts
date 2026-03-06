import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import nodemailer from "nodemailer";
import { emailConfig, validateEmailConfig } from "@/lib/emailConfig";
import { IStudent } from "@/models/Student";
import { requireAdmin, safeErrorMessage } from "@/lib/apiAuth";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        // Check email configuration
        if (!validateEmailConfig()) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Email configuration is incomplete - check EMAIL_PASS",
                },
                { status: 500 }
            );
        }

        const body = await request.json();
        const { processId, roundId, template, subject, shortlistedOnly } = body;

        console.log("Received notification request:", {
            processId,
            roundId,
            subject,
        });

        if (!processId || !roundId || !template || !subject) {
            return NextResponse.json(
                { success: false, message: "Missing required fields" },
                { status: 400 }
            );
        }

        // Find the process and round
        const process = await RecruitmentProcess.findById(processId).populate({
            path: "rounds.students.student",
            select: "name email",
        });

        if (!process) {
            return NextResponse.json(
                { success: false, message: "Recruitment process not found" },
                { status: 404 }
            );
        }

        const round = process.rounds.id(roundId);
        if (!round) {
            return NextResponse.json(
                { success: false, message: "Round not found" },
                { status: 404 }
            );
        }

        // Filter students based on shortlisted flag
        const studentsToNotify = shortlistedOnly
            ? round.students.filter((s) => s.status === "shortlisted")
            : round.students;

        if (studentsToNotify.length === 0) {
            return NextResponse.json(
                { success: false, message: "No students to notify" },
                { status: 400 }
            );
        }

        console.log(`Found ${studentsToNotify.length} students to notify`);

        // Set up transporter for sending emails
        const transporter = nodemailer.createTransport({
            host: emailConfig.host,
            port: emailConfig.port,
            secure: emailConfig.secure,
            auth: {
                user: emailConfig.user,
                pass: emailConfig.password,
            },
        });

        // Verify SMTP connection before proceeding
        try {
            await transporter.verify();
            console.log("SMTP connection verified successfully");
        } catch (verifyError) {
            console.error("SMTP verification failed:", verifyError);
            const errMsg = verifyError instanceof Error ? verifyError.message : "Unknown error";
            return NextResponse.json(
                {
                    success: false,
                    message: "Email server connection failed",
                    error: errMsg,
                },
                { status: 500 }
            );
        }

        // Format the date for the email
        const roundDate = round.scheduledAt
            ? new Date(round.scheduledAt).toLocaleString()
            : "To be announced";

        // Send emails
        let sentCount = 0;

        for (const studentRecord of studentsToNotify) {
            const student = studentRecord.student as IStudent;
            if (!student || !student.email) {
                console.log("Skipping student with no email");
                continue;
            }

            // Replace template placeholders
            const emailBody = template
                .replace(/{{studentName}}/g, student.name || "Student")
                .replace(/{{roundDate}}/g, roundDate);

            // Format as HTML
            const htmlContent = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    ${emailBody
                    .split("\n\n")
                    .map((para) => `<p>${para.replace(/\n/g, "<br>")}</p>`)
                    .join("")}
                </div>
            `;

            try {
                // Target email address
                const targetEmail = emailConfig.testMode
                    ? emailConfig.user
                    : student.email;

                // Log before sending
                console.log(`Sending email to ${targetEmail}`);

                // Send the email
                await transporter.sendMail({
                    from: `"Placement Cell" <${emailConfig.user}>`,
                    to: targetEmail,
                    subject: subject,
                    html: htmlContent,
                });

                studentRecord.notified = true;
                sentCount++;
                console.log(`Email sent to ${targetEmail}`);
            } catch (emailError) {
                console.error("Error sending individual email:", emailError);
                // Continue with other emails
            }
        }

        // Save notification status
        await process.save();

        return NextResponse.json({
            success: true,
            message: `Sent ${sentCount} notification emails successfully`,
        });
    } catch (error: unknown) {
        console.error("Error sending notifications:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 }
        );
    }
}
