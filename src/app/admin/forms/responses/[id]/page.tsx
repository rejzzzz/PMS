"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { FaArrowLeft } from "react-icons/fa";
import Link from "next/link";

export default function FormResponsesPage() {
    const { id } = useParams();
    const [form, setForm] = useState(null);
    const [responses, setResponses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchResponses();
        }
    }, [id]);

    const fetchResponses = async () => {
        try {
            const response = await fetch(`/api/forms/responses/${id}`);
            const result = await response.json();

            if (result.success) {
                setForm(result.form);
                setResponses(result.responses);
            } else {
                toast.error(result.message || "Failed to fetch responses");
            }
        } catch (error) {
            console.error("Error fetching responses:", error);
            toast.error("An error occurred while fetching responses");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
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
            <div className="max-w-6xl mx-auto pb-20 px-4">
                <div className="flex items-center gap-4 mb-6">
                    <Link
                        href="/admin/forms"
                        className="text-gray-500 hover:text-gray-900 transition-colors"
                    >
                        <FaArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Form Responses</h1>
                        <p className="text-gray-600 truncate max-w-2xl">{form.title}</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <span className="font-semibold text-gray-700">
                            Total Responses: {responses.length}
                        </span>
                        <button
                            className="text-blue-600 text-sm font-medium hover:underline"
                            onClick={() => window.print()}
                        >
                            Print / Save as PDF
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10">
                                        Student
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Submission Time
                                    </th>
                                    {form.fields.map((field) => (
                                        <th
                                            key={field.id}
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                                        >
                                            {field.label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {responses.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={form.fields.length + 2}
                                            className="px-6 py-12 text-center text-gray-500"
                                        >
                                            No responses received yet.
                                        </td>
                                    </tr>
                                ) : (
                                    responses.map((response, index) => (
                                        <tr key={response._id || index} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white z-10 group-hover:bg-gray-50">
                                                {response.student?.name || "Anonymous"}
                                                <div className="text-xs text-gray-500 font-normal">
                                                    {response.student?.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(response.createdAt).toLocaleString()}
                                            </td>
                                            {form.fields.map((field) => {
                                                // Find answer for this field
                                                const answer = response.responses.find(
                                                    (r) => r.fieldId === field.id
                                                );
                                                let displayValue = "-";

                                                if (answer) {
                                                    if (Array.isArray(answer.response)) {
                                                        displayValue = answer.response.join(", ");
                                                    } else {
                                                        displayValue = answer.response?.toString() || "";
                                                    }
                                                }

                                                return (
                                                    <td
                                                        key={field.id}
                                                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate"
                                                        title={displayValue}
                                                    >
                                                        {displayValue}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
