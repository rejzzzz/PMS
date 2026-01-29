// src/components/EmailNotificationModal.js
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

export default function EmailNotificationModal({
    isOpen,
    onClose,
    roundName,
    companyName,
    jobTitle,
    processId,
    roundId,
    round,
}) {
    const [emailSubject, setEmailSubject] = useState(`${roundName} for ${companyName} - ${jobTitle}`);
    const [emailTemplate, setEmailTemplate] = useState("");
    const [notifyShortlisted, setNotifyShortlisted] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState("default");
    const [showPreview, setShowPreview] = useState(false);

    // Predefined template options
    const templateOptions = {
        default: `Dear {{studentName}},

We are pleased to inform you that you have been shortlisted for the ${roundName} round at ${companyName} for the position of ${jobTitle}.

Please note the following details:
- Date & Time: {{roundDate}}
- Location: To be announced

Please prepare accordingly and check your email regularly for further updates.

Best regards,
Placement Cell`,

        interview: `Dear {{studentName}},

We are pleased to inform you that you have been shortlisted for the Interview round at ${companyName} for the position of ${jobTitle}.

Your interview is scheduled for {{roundDate}}.

Please come prepared and bring your resume and any relevant documents.

Best regards,
Placement Cell`,

        online: `Dear {{studentName}},

You have been shortlisted for the Online Assessment round for ${companyName} - ${jobTitle} position.

Please complete the assessment by {{roundDate}}.

You will receive the assessment link shortly. Please ensure you have a stable internet connection during the test.

Best regards,
Placement Cell`,

        offer: `Dear {{studentName}},

Congratulations! We are delighted to inform you that you have been selected for the position of ${jobTitle} at ${companyName}.

Please visit the Placement Cell office to receive further details about your offer.

Best regards,
Placement Cell`,

        rejection: `Dear {{studentName}},

Thank you for participating in the recruitment process for ${jobTitle} at ${companyName}.

We regret to inform you that you have not been selected for the next round. We appreciate your interest and effort.

Best wishes for your future endeavors.

Best regards,
Placement Cell`,
    };

    useEffect(() => {
        // Set default template based on round type and selected template
        setEmailTemplate(templateOptions[selectedTemplate]);
    }, [selectedTemplate, round, roundName, companyName, jobTitle]);

    const handleTemplateChange = (e) => {
        setSelectedTemplate(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            setIsSending(true);
            
            const response = await fetch("/api/recruitment/notify", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    processId,
                    roundId,
                    template: emailTemplate,
                    subject: emailSubject,
                    shortlistedOnly: notifyShortlisted
                }),
            });
            
            const data = await response.json();
            
            if (data.success) {
                toast.success(data.message || "Notifications sent successfully");
                onClose();
            } else {
                toast.error(data.message || "Failed to send notifications");
            }
        } catch (error) {
            console.error("Error sending notifications:", error);
            toast.error("Failed to send notifications");
        } finally {
            setIsSending(false);
        }
    };

    const renderPreview = () => {
        // Sample data for preview
        const sampleName = "John Doe";
        const sampleDate = new Date().toLocaleString();
        
        const previewHtml = emailTemplate
            .replace(/{{studentName}}/g, sampleName)
            .replace(/{{roundDate}}/g, sampleDate)
            .split('\n\n')
            .map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`)
            .join('');
            
        return (
            <div className="border p-4 rounded-md bg-white dark:bg-gray-700 mt-4">
                <div className="mb-2 font-semibold text-gray-700 dark:text-gray-300">
                    Subject: {emailSubject}
                </div>
                <div 
                    className="prose prose-sm dark:prose-invert max-w-none" 
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-auto">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                    Send Email Notifications
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Email Subject
                        </label>
                        <input
                            type="text"
                            value={emailSubject}
                            onChange={(e) => setEmailSubject(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Email Template
                        </label>
                        <div className="mb-2">
                            <select
                                value={selectedTemplate}
                                onChange={handleTemplateChange}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                            >
                                <option value="default">Default Template</option>
                                <option value="interview">Interview Round Template</option>
                                <option value="online">Online Assessment Template</option>
                                <option value="offer">Offer Letter Template</option>
                                <option value="rejection">Rejection Template</option>
                            </select>
                        </div>
                        <textarea
                            value={emailTemplate}
                            onChange={(e) => setEmailTemplate(e.target.value)}
                            rows={10}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                            required
                        />
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Use {'{{studentName}}'} and {'{{roundDate}}'} as placeholders.
                        </p>
                    </div>

                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="notifyShortlisted"
                            checked={notifyShortlisted}
                            onChange={(e) => setNotifyShortlisted(e.target.checked)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label
                            htmlFor="notifyShortlisted"
                            className="ml-2 block text-sm text-gray-700 dark:text-gray-300"
                        >
                            Only notify shortlisted students
                        </label>
                    </div>

                    <div>
                        <button
                            type="button"
                            onClick={() => setShowPreview(!showPreview)}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md mr-2"
                        >
                            {showPreview ? "Hide Preview" : "Show Preview"}
                        </button>
                        
                        {showPreview && renderPreview()}
                    </div>

                    <div className="flex justify-end space-x-2 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSending}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                        >
                            {isSending ? "Sending..." : "Send Notifications"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
