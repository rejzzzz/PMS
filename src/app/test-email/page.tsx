"use client";

import { useState } from "react";
import Layout from "@/components/Layout";

export default function TestEmail() {
    const [sending, setSending] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const sendTestEmail = async () => {
        setSending(true);
        setResult(null);
        setError(null);

        try {
            const response = await fetch("/api/eoi/send", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    subject: "Test Email from Placement Cell Admin",
                    body: "This is a **test email** from the Placement Cell Admin system.\n\nIf you received this, the email functionality is working correctly.",
                    batches: ["2025"], // Just a placeholder
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to send test email");
            }

            setResult(data);
        } catch (err) {
            console.error("Error sending test email:", err);
            setError(err.message);
        } finally {
            setSending(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-6">
                <h1 className="text-2xl font-bold mb-6">Email System Test</h1>

                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                    <p className="mb-4">
                        Click the button below to send a test email to your
                        configured address.
                    </p>

                    <button
                        onClick={sendTestEmail}
                        disabled={sending}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 disabled:opacity-50"
                    >
                        {sending ? "Sending..." : "Send Test Email"}
                    </button>

                    {error && (
                        <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                            <strong>Error:</strong> {error}
                        </div>
                    )}

                    {result && (
                        <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                            <strong>Success!</strong> Email sent successfully.
                            <pre className="mt-2 overflow-auto p-2 bg-gray-50 border border-gray-200 rounded text-xs">
                                {JSON.stringify(result, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
