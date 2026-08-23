"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Layout from "@/components/Layout";
import { toast } from "react-toastify";

interface FieldResponse {
    fieldId: number;
    response: string | number | string[];
}

interface FormField {
    id: number;
    label: string;
    type: string;
    required?: boolean;
    options?: string[];
}

interface EOI {
    company: {
        name: string;
        logo?: string;
        website?: string;
    };
    jobTitle: string;
    type?: string;
    employmentType?: string;
    stipend?: string;
    ctc?: string;
    jobDescription?: string;
    deadline: string;
    minimumCgpa?: number;
    maxBacklogs?: number;
}

interface Application {
    _id: string;
    submittedAt: string;
    formResponse: {
        responses: FieldResponse[];
        formTitle: string;
        formFields: FormField[];
    };
    eoi: EOI | null;
    drive: {
        _id: string;
        company: { name: string };
        jobTitle: string;
        type?: string;
        status: string;
    } | null;
}

export default function StudentApplicationsPage() {
    const { data: session, status } = useSession();
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedApplication, setSelectedApplication] =
        useState<Application | null>(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            window.location.href = "/login";
        } else if (
            status === "authenticated" &&
            session?.user?.role !== "student"
        ) {
            window.location.href = "/admin";
        }
    }, [status, session]);

    useEffect(() => {
        const fetchApplications = async () => {
            if (status !== "authenticated" || session?.user?.role !== "student")
                return;

            try {
                const response = await fetch("/api/student/applications");

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(
                        errorData.message ||
                        `HTTP error! status: ${response.status}`,
                    );
                }

                const data = await response.json();

                if (data.success) {
                    setApplications(data.data);
                }
            } catch (err: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
                console.error("Error fetching applications:", err);
                toast.error(err.message || "Failed to load applications");
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, [status, session]);

    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        };
        return new Date(dateString).toLocaleDateString("en-US", options);
    };

    const getFieldLabel = (fieldId: number, fields: FormField[]) => {
        const field = fields.find((f) => f.id === fieldId);
        return field?.label || `Field ${fieldId}`;
    };

    const formatResponse = (response: string | number | string[]) => {
        if (Array.isArray(response)) {
            return response.join(", ");
        }
        return String(response);
    };

    const handleViewDetails = (application: Application) => {
        setSelectedApplication(application);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedApplication(null);
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center p-8">
                    <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-900">
                        My Applications
                    </h1>
                </div>

                {applications.length === 0 ? (
                    <div className="bg-white shadow-md rounded-lg p-8 text-center border border-gray-200">
                        <p className="text-gray-600">
                            You haven&apos;t submitted any EOI applications yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {applications.map((app) => (
                            <div
                                key={app._id}
                                className="bg-white shadow-md rounded-lg border border-gray-200 overflow-hidden"
                            >
                                <div className="p-6">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                {app.eoi?.company?.logo && (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        src={
                                                            app.eoi.company.logo
                                                        }
                                                        alt={
                                                            app.eoi.company.name
                                                        }
                                                        className="w-12 h-12 object-contain"
                                                    />
                                                )}
                                                <div>
                                                    <h2 className="text-xl font-semibold text-gray-900">
                                                        {app.eoi?.company
                                                            ?.name ||
                                                            app.drive?.company
                                                                ?.name ||
                                                            "Unknown Company"}
                                                    </h2>
                                                    <p className="text-gray-600">
                                                        {app.eoi?.jobTitle ||
                                                            app.drive
                                                                ?.jobTitle ||
                                                            "Unknown Position"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                                                {app.eoi?.type && (
                                                    <div>
                                                        <span className="text-gray-500">
                                                            Type:
                                                        </span>
                                                        <span className="ml-2 font-medium">
                                                            {app.eoi.type}
                                                        </span>
                                                    </div>
                                                )}
                                                {app.eoi?.employmentType && (
                                                    <div>
                                                        <span className="text-gray-500">
                                                            Employment:
                                                        </span>
                                                        <span className="ml-2 font-medium">
                                                            {
                                                                app.eoi
                                                                    .employmentType
                                                            }
                                                        </span>
                                                    </div>
                                                )}
                                                {app.eoi?.stipend && (
                                                    <div>
                                                        <span className="text-gray-500">
                                                            Stipend:
                                                        </span>
                                                        <span className="ml-2 font-medium">
                                                            {app.eoi.stipend}
                                                        </span>
                                                    </div>
                                                )}
                                                {app.eoi?.ctc && (
                                                    <div>
                                                        <span className="text-gray-500">
                                                            CTC:
                                                        </span>
                                                        <span className="ml-2 font-medium">
                                                            {app.eoi.ctc}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
                                                <div>
                                                    <span className="font-medium">
                                                        Applied:
                                                    </span>{" "}
                                                    {formatDate(
                                                        app.submittedAt,
                                                    )}
                                                </div>
                                                {app.eoi?.deadline && (
                                                    <div>
                                                        <span className="font-medium">
                                                            Deadline:
                                                        </span>{" "}
                                                        {formatDate(
                                                            app.eoi.deadline,
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() =>
                                                handleViewDetails(app)
                                            }
                                            className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showModal && selectedApplication && (
                <div className="fixed inset-0 bg-[#000]/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-900">
                                Application Details
                            </h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-500 hover:text-gray-700 text-2xl"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Company Info */}
                            <div className="border-b pb-4">
                                <h3 className="text-lg font-semibold mb-3">
                                    Company Information
                                </h3>
                                <div className="flex items-center gap-3 mb-3">
                                    {selectedApplication.eoi?.company?.logo && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={
                                                selectedApplication.eoi.company
                                                    .logo
                                            }
                                            alt={
                                                selectedApplication.eoi.company
                                                    .name
                                            }
                                            className="w-16 h-16 object-contain"
                                        />
                                    )}
                                    <div>
                                        <p className="font-semibold text-xl">
                                            {
                                                selectedApplication.eoi?.company
                                                    ?.name
                                            }
                                        </p>
                                        {selectedApplication.eoi?.company
                                            ?.website && (
                                                <a
                                                    href={
                                                        selectedApplication.eoi
                                                            .company.website
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 hover:underline text-sm"
                                                >
                                                    Visit Website
                                                </a>
                                            )}
                                    </div>
                                </div>
                                <p className="text-lg font-medium">
                                    {selectedApplication.eoi?.jobTitle}
                                </p>
                                {selectedApplication.eoi?.jobDescription && (
                                    <div className="mt-3">
                                        <p className="text-sm font-medium text-gray-700">
                                            Job Description:
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">
                                            {
                                                selectedApplication.eoi
                                                    .jobDescription
                                            }
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Your Responses */}
                            <div>
                                <h3 className="text-lg font-semibold mb-3">
                                    Your Form Responses
                                </h3>
                                <div className="space-y-4">
                                    {selectedApplication.formResponse.responses.map(
                                        (resp, idx) => (
                                            <div
                                                key={idx}
                                                className="bg-gray-50 p-4 rounded-md"
                                            >
                                                <p className="font-medium text-gray-700 mb-1">
                                                    {getFieldLabel(
                                                        resp.fieldId,
                                                        selectedApplication
                                                            .formResponse
                                                            .formFields,
                                                    )}
                                                </p>
                                                <p className="text-gray-900">
                                                    {formatResponse(
                                                        resp.response,
                                                    )}
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Submission Info */}
                            <div className="border-t pt-4 text-sm text-gray-600">
                                <p>
                                    Submitted on:{" "}
                                    {formatDate(
                                        selectedApplication.submittedAt,
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .loader {
                    border-top-color: #3498db;
                    animation: spinner 1.5s linear infinite;
                }

                @keyframes spinner {
                    0% {
                        transform: rotate(0deg);
                    }
                    100% {
                        transform: rotate(360deg);
                    }
                }
            `}</style>
        </Layout>
    );
}
