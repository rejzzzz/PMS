import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { requireAdmin, safeErrorMessage } from "@/lib/apiAuth";

export async function POST(request: NextRequest) {
    try {
        const adminAuth = await requireAdmin();
        if (adminAuth.error) return adminAuth.error;

        const body = await request.json();

        // Validate request body
        if (!body.companyName || !body.jobDesignation) {
            return NextResponse.json(
                { success: false, message: "Missing required fields" },
                { status: 400 }
            );
        }

        // Setup Google Forms API
        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(
                    /\\n/g,
                    "\n"
                ),
            },
            scopes: [
                "https://www.googleapis.com/auth/forms",
                "https://www.googleapis.com/auth/drive",
            ],
        });

        const forms = google.forms({
            version: "v1",
            auth,
        });

        const drive = google.drive({
            version: "v3",
            auth,
        });

        // Extract form info from request body
        const {
            companyName,
            jobDesignation,
            employmentType,
            minCgpa = "7.0",
            maxBacklogs = "0",
            deadline,
            __applicableBranches = {},
        } = body;

        // Create form title and description
        const formTitle = `${companyName} - ${jobDesignation} (${employmentType}) Registration`;
        const formDescription = `Registration form for ${companyName} - ${jobDesignation} (${employmentType})
Deadline: ${new Date(deadline).toLocaleString()}
Minimum CGPA Required: ${minCgpa}
Maximum Backlogs Allowed: ${maxBacklogs}

Please fill all required fields accurately. Your details will be shared with ${companyName} for recruitment purposes.`;

        try {
            // First create an empty form with only the title
            const form = await forms.forms.create({
                requestBody: {
                    info: {
                        title: formTitle,
                    },
                },
            });

            const formId = form.data.formId;
            console.log("Created form ID:", formId);

            // Now update with description and add form questions
            await forms.forms.batchUpdate({
                formId,
                requestBody: {
                    requests: [
                        // Update the form description
                        {
                            updateFormInfo: {
                                info: {
                                    description: formDescription,
                                },
                                updateMask: "description",
                            },
                        },
                        // Add a text question - Roll Number
                        {
                            createItem: {
                                item: {
                                    title: "Roll Number",
                                    description:
                                        "Enter your college roll number",
                                    questionItem: {
                                        question: {
                                            required: true,
                                            textQuestion: {},
                                        },
                                    },
                                },
                                location: { index: 0 },
                            },
                        },
                        // Add a text question - Full Name
                        {
                            createItem: {
                                item: {
                                    title: "Full Name",
                                    questionItem: {
                                        question: {
                                            required: true,
                                            textQuestion: {},
                                        },
                                    },
                                },
                                location: { index: 1 },
                            },
                        },
                        // Add a text question - Email
                        {
                            createItem: {
                                item: {
                                    title: "Email Address",
                                    questionItem: {
                                        question: {
                                            required: true,
                                            textQuestion: {},
                                        },
                                    },
                                },
                                location: { index: 2 },
                            },
                        },
                        // Add a multiple choice question - Branch
                        {
                            createItem: {
                                item: {
                                    title: "Branch",
                                    questionItem: {
                                        question: {
                                            required: true,
                                            choiceQuestion: {
                                                type: "RADIO",
                                                options: [
                                                    { value: "CSE" },
                                                    { value: "ECE" },
                                                    { value: "AI/DS" },
                                                ],
                                            },
                                        },
                                    },
                                },
                                location: { index: 3 },
                            },
                        },
                        // Add a text question - CGPA
                        {
                            createItem: {
                                item: {
                                    title: "Current CGPA",
                                    description: `Minimum required CGPA: ${minCgpa}`,
                                    questionItem: {
                                        question: {
                                            required: true,
                                            textQuestion: {},
                                        },
                                    },
                                },
                                location: { index: 4 },
                            },
                        },
                        // Add a text question - Backlogs
                        {
                            createItem: {
                                item: {
                                    title: "Number of Backlogs",
                                    description: `Maximum allowed backlogs: ${maxBacklogs}`,
                                    questionItem: {
                                        question: {
                                            required: true,
                                            textQuestion: {},
                                        },
                                    },
                                },
                                location: { index: 5 },
                            },
                        },
                        // Add a text question - Resume Link
                        {
                            createItem: {
                                item: {
                                    title: "Resume Link (Google Drive)",
                                    description:
                                        "Please upload your resume to Google Drive and share the link here",
                                    questionItem: {
                                        question: {
                                            required: true,
                                            textQuestion: {},
                                        },
                                    },
                                },
                                location: { index: 6 },
                            },
                        },
                        // Add a paragraph question - Why Interested
                        {
                            createItem: {
                                item: {
                                    title: "Why are you interested in this role?",
                                    questionItem: {
                                        question: {
                                            required: false,
                                            textQuestion: {
                                                paragraph: true,
                                            },
                                        },
                                    },
                                },
                                location: { index: 7 },
                            },
                        },
                        // Add a checkbox question - Consent
                        {
                            createItem: {
                                item: {
                                    title: "I confirm all information is accurate and consent to share with the company",
                                    questionItem: {
                                        question: {
                                            required: true,
                                            choiceQuestion: {
                                                type: "CHECKBOX",
                                                options: [{ value: "I agree" }],
                                            },
                                        },
                                    },
                                },
                                location: { index: 8 },
                            },
                        },
                    ],
                },
            });

            // Make the form public so anyone with the link can access it
            await drive.permissions.create({
                fileId: formId,
                requestBody: {
                    role: "reader",
                    type: "anyone",
                },
            });

            // Get the form URL
            const formURL = `https://docs.google.com/forms/d/${formId}/viewform`;

            // Return success with form URL
            return NextResponse.json({
                success: true,
                formId,
                formURL,
                message: "Form created successfully",
            });
        } catch (apiError: unknown) {
            console.error("Google Forms API error:", apiError);
            return NextResponse.json(
                {
                    success: false,
                    message: "Error creating form using Google Forms API",
                },
                { status: 500 }
            );
        }
    } catch (error: unknown) {
        console.error("Error creating form:", error);
        return NextResponse.json(
            {
                success: false,
                message: safeErrorMessage(error),
            },
            { status: 500 }
        );
    }
}
