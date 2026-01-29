import { NextResponse } from "next/server";
import { google } from "googleapis";

export async function GET(request, { params }) {
    try {
        const { formId } = params;

        if (!formId) {
            return NextResponse.json(
                { success: false, message: "Form ID is required" },
                { status: 400 }
            );
        }

        console.log("Fetching responses for form ID:", formId);

        // Check if formId is the placeholder
        if (formId === "example-form-id") {
            return NextResponse.json({
                success: true,
                responses: [],
                message:
                    "This is a placeholder form ID. No actual form exists.",
            });
        }

        try {
            // Setup Google Auth
            const auth = new google.auth.GoogleAuth({
                credentials: {
                    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(
                        /\\n/g,
                        "\n"
                    ),
                },
                scopes: [
                    "https://www.googleapis.com/auth/forms.responses.readonly",
                ],
            });

            const forms = google.forms({ version: "v1", auth });

            // Fetch form responses
            try {
                const responsesResponse = await forms.forms.responses.list({
                    formId,
                });
                const responses = [];

                if (responsesResponse.data.responses) {
                    // Process responses
                    responsesResponse.data.responses.forEach((response) => {
                        if (response.answers) {
                            const formattedResponse = {
                                "Submission Time": new Date(
                                    response.createTime
                                ).toLocaleString(),
                            };

                            // Map answers to question texts
                            Object.entries(response.answers).forEach(
                                ([questionId, answer]) => {
                                    const answerValue = answer.textAnswers
                                        ? answer.textAnswers.answers
                                              .map((a) => a.value)
                                              .join(", ")
                                        : "";

                                    formattedResponse[questionId] = answerValue;
                                }
                            );

                            responses.push(formattedResponse);
                        }
                    });
                }

                return NextResponse.json({
                    success: true,
                    responses,
                    totalResponses: responses.length,
                });
            } catch (responseError) {
                // Check if error is permission-related
                if (
                    responseError.message &&
                    responseError.message.includes("permission")
                ) {
                    return NextResponse.json(
                        {
                            success: false,
                            message:
                                "Permission denied accessing form responses. Please share the form with the service account: " +
                                process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                            error: "PERMISSION_DENIED",
                        },
                        { status: 403 }
                    );
                }

                throw responseError; // Re-throw other errors
            }
        } catch (apiError) {
            console.error("Google Forms API error:", apiError);

            return NextResponse.json(
                {
                    success: false,
                    message: `Google Forms API error: ${apiError.message}`,
                    serviceAccount: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error("Error fetching form responses:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch form responses",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
