// src/app/api/recruitment/[id]/rounds/[roundId]/complete/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Drive from "@/models/Drive";
import nodemailer from "nodemailer";
import { emailConfig, validateEmailConfig } from "@/lib/emailConfig";

export async function POST(request, { params }) {
    try {
        await dbConnect();

        // Fix: Access params directly
        const id = params.id;
        const roundId = params.roundId;

        console.log(`Completing round: ${roundId} in process: ${id}`);

        // Find the recruitment process
        const process = await RecruitmentProcess.findById(id)
            .populate({ path: "drive", populate: { path: "company" } })
            .populate({ path: "rounds.students.student", select: "name email rollNumber" });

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
        const currentRoundIndex = process.rounds.findIndex(
            r => r._id.toString() === roundId
        );

        const isLastRound = currentRoundIndex === process.rounds.length - 1;

        if (isLastRound) {
            // This is the last round, mark the drive as completed
            if (process.drive) {
                const driveDoc = await Drive.findById(process.drive);
                if (driveDoc) {
                    driveDoc.status = "completed";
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

            // Move shortlisted students to next round
            const shortlistedStudents = round.students.filter(s => s.status === "shortlisted");

            for (const shortlistedStudent of shortlistedStudents) {
                // Check if already in next round
                const alreadyInNextRound = nextRound.students.some(
                    s => s.student?._id && shortlistedStudent.student?._id &&
                        s.student._id.toString() === shortlistedStudent.student._id.toString()
                );

                if (!alreadyInNextRound && shortlistedStudent.student?._id) {
                    nextRound.students.push({
                        student: shortlistedStudent.student._id,
                        status: "pending",
                        notified: false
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
            { success: false, message: "Error completing round", error: error.message },
            { status: 500 }
        );
    }
}

// Helper function to send emails to shortlisted students moving to next round
async function sendPromotionEmails(process, currentRound, nextRound, shortlistedStudents) {
    try {
        // Set up transporter
        const transporter = nodemailer.createTransport({
            host: emailConfig.host,
            port: emailConfig.port,
            secure: emailConfig.secure,
            auth: {
                user: emailConfig.user,
                pass: emailConfig.password
            }
        });

        const drive = (process.drive as any) || {};
        const companyName = drive?.company?.name || "Company";
        const jobTitle = drive?.type || "Position";

        // Send emails
        for (const studentRecord of shortlistedStudents) {
            const student = studentRecord.student;
            if (!student || !student.email) continue;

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
async function sendFinalEmails(process, finalRound) {
    try {
        // Set up transporter
        const transporter = nodemailer.createTransport({
            host: emailConfig.host,
            port: emailConfig.port,
            secure: emailConfig.secure,
            auth: {
                user: emailConfig.user,
                pass: emailConfig.password
            }
        });

        const drive = (process.drive as any) || {};
        const companyName = drive?.company?.name || "Company";
        const jobTitle = drive?.type || "Position";

        // Get selected students
        const selectedStudents = finalRound.students.filter(s => s.status === "shortlisted" || s.status === "selected");

        // Send emails
        for (const studentRecord of selectedStudents) {
            const student = studentRecord.student;
            if (!student || !student.email) continue;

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
