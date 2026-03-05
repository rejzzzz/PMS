"use client";

import { useEffect, useMemo, useState } from "react";
import Layout from "@/components/Layout";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { FaArrowLeft, FaExternalLinkAlt } from "react-icons/fa";
import Link from "next/link";

function formatDate(value) {
    if (!value) return "N/A";
    return new Date(value).toLocaleString();
}

function getDisplayValue(entry) {
    if (!entry) return "-";
    const value = entry.response;
    if (Array.isArray(value)) return value.join(", ");
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
}

export default function FormDetailsPage() {
    const { id } = useParams();
    const [form, setForm] = useState(null);
    const [responses, setResponses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("responses");
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [formResponse, responsesResponse] = await Promise.all([
                fetch(`/api/forms/${id}`),
                fetch(`/api/forms/responses/${id}`),
            ]);

            const formResult = await formResponse.json();
            const responsesResult = await responsesResponse.json();

            if (!formResponse.ok || !formResult.success) {
                throw new Error(formResult.message || "Failed to fetch form");
            }
            if (!responsesResponse.ok || !responsesResult.success) {
                throw new Error(
                    responsesResult.message || "Failed to fetch responses",
                );
            }

            setForm(formResult.data);
            setResponses(responsesResult.responses || []);
        } catch (error) {
            console.error("Error fetching form details:", error);
            toast.error(error.message || "Failed to load form details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchData();
    }, [id]);

    const lastResponseAt = useMemo(() => {
        if (!responses.length) return null;
        return responses[0]?.createdAt || responses[0]?.submittedAt || null;
    }, [responses]);

    const handleToggleResponses = async () => {
        if (!form?._id) return;
        try {
            setUpdatingStatus(true);
            const response = await fetch(`/api/forms/${form._id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !form.isActive }),
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to update form");
            }
            setForm((prev) =>
                prev
                    ? {
                          ...prev,
                          isActive: result.data?.isActive,
                      }
                    : prev,
            );
            toast.success(
                `Form ${result.data?.isActive ? "opened" : "closed"} successfully`,
            );
        } catch (error) {
            console.error("Error updating form status:", error);
            toast.error(error.message || "Failed to update form");
        } finally {
            setUpdatingStatus(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
                </div>
            </Layout>
        );
    }

    if (!form) {
        return (
            <Layout>
                <div className="max-w-6xl mx-auto p-4">
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                        Form not found or error loading data.
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="max-w-7xl mx-auto pb-16 px-4">
                <div className="flex items-center gap-4 mb-6">
                    <Link
                        href="/admin/forms"
                        className="text-gray-500 hover:text-gray-900 transition-colors"
                    >
                        <FaArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            {form.title}
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Form ID: {form._id}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <p className="text-xs text-gray-500">Responses</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {responses.length}
                        </p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <p className="text-xs text-gray-500">Questions</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {form.fields?.length || 0}
                        </p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <p className="text-xs text-gray-500">Company</p>
                        <p className="text-lg font-semibold text-gray-900">
                            {form.drive?.company?.name || "Template"}
                        </p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <p className="text-xs text-gray-500">Last Response</p>
                        <p className="text-sm font-semibold text-gray-900">
                            {formatDate(lastResponseAt)}
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="flex border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab("responses")}
                            className={`px-5 py-3 text-sm font-medium ${
                                activeTab === "responses"
                                    ? "text-blue-700 border-b-2 border-blue-600"
                                    : "text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            Responses
                        </button>
                        <button
                            onClick={() => setActiveTab("settings")}
                            className={`px-5 py-3 text-sm font-medium ${
                                activeTab === "settings"
                                    ? "text-blue-700 border-b-2 border-blue-600"
                                    : "text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            Settings
                        </button>
                    </div>

                    {activeTab === "responses" && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Student
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Submission Time
                                        </th>
                                        {(form.fields || []).map((field) => (
                                            <th
                                                key={field.id}
                                                className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase whitespace-nowrap"
                                            >
                                                {field.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {responses.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={
                                                    (form.fields?.length || 0) +
                                                    2
                                                }
                                                className="px-4 py-10 text-center text-sm text-gray-500"
                                            >
                                                No responses received yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        responses.map((response, index) => (
                                            <tr
                                                key={response._id || index}
                                                className="hover:bg-gray-50"
                                            >
                                                <td className="px-4 py-3 text-sm">
                                                    <div className="font-medium text-gray-900">
                                                        {response.student
                                                            ?.name ||
                                                            "Unknown"}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {response.student
                                                            ?.email || "N/A"}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                                                    {formatDate(
                                                        response.createdAt ||
                                                            response.submittedAt,
                                                    )}
                                                </td>
                                                {(form.fields || []).map(
                                                    (field) => {
                                                        const entry =
                                                            response.responses?.find(
                                                                (r) =>
                                                                    r.fieldId ===
                                                                    field.id,
                                                            );
                                                        return (
                                                            <td
                                                                key={field.id}
                                                                className="px-4 py-3 text-sm text-gray-700 max-w-[260px] truncate"
                                                                title={getDisplayValue(
                                                                    entry,
                                                                )}
                                                            >
                                                                {getDisplayValue(
                                                                    entry,
                                                                )}
                                                            </td>
                                                        );
                                                    },
                                                )}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === "settings" && (
                        <div className="p-5 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500">Company</p>
                                    <p className="font-medium text-gray-900">
                                        {form.drive?.company?.name || "Template"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Batch</p>
                                    <p className="font-medium text-gray-900">
                                        {form.drive?.batches?.length
                                            ? form.drive.batches.join(", ")
                                            : "N/A"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Deadline</p>
                                    <p className="font-medium text-gray-900">
                                        {formatDate(form.drive?.eoi?.deadline)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Created At</p>
                                    <p className="font-medium text-gray-900">
                                        {formatDate(form.createdAt)}
                                    </p>
                                </div>
                                <div className="md:col-span-2">
                                    <p className="text-gray-500 mb-1">
                                        Public Form Link
                                    </p>
                                    <a
                                        href={`/forms/${form._id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
                                    >
                                        /forms/{form._id}{" "}
                                        <FaExternalLinkAlt size={12} />
                                    </a>
                                </div>
                            </div>

                            <div className="border-t pt-4">
                                <p className="text-sm text-gray-500 mb-2">
                                    Response Collection
                                </p>
                                <button
                                    onClick={handleToggleResponses}
                                    disabled={updatingStatus}
                                    className={`px-3 py-2 rounded-md text-sm font-semibold ${
                                        form.isActive
                                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                                            : "bg-red-100 text-red-700 hover:bg-red-200"
                                    } disabled:opacity-60`}
                                >
                                    {updatingStatus
                                        ? "Updating..."
                                        : form.isActive
                                          ? "Open"
                                          : "Closed"}
                                </button>
                            </div>

                            <div className="border-t pt-4">
                                <p className="text-sm text-gray-500 mb-3">
                                    Questions
                                </p>
                                <div className="space-y-2">
                                    {(form.fields || []).map((field) => (
                                        <div
                                            key={field.id}
                                            className="p-3 rounded-md border border-gray-200 bg-gray-50"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="font-medium text-gray-900 text-sm">
                                                    {field.label}
                                                </p>
                                                <span className="text-xs text-gray-500 uppercase">
                                                    {field.type || "text"}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {field.required
                                                    ? "Required"
                                                    : "Optional"}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
