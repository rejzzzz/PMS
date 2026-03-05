"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import Link from "next/link";
import { FaPlus } from "react-icons/fa";
import { toast } from "react-toastify";

export default function FormsListPage() {
    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [togglingId, setTogglingId] = useState("");

    useEffect(() => {
        fetchForms();
    }, []);

    const fetchForms = async () => {
        try {
            const response = await fetch("/api/forms/list");
            const result = await response.json();

            if (result.success) {
                setForms(result.data);
            } else {
                toast.error(result.message || "Failed to fetch forms");
            }
        } catch (error) {
            console.error("Error fetching forms:", error);
            toast.error("An error occurred while fetching forms");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleOpen = async (form) => {
        try {
            setTogglingId(form._id);
            const response = await fetch(`/api/forms/${form._id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !form.isActive }),
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to update form");
            }
            toast.success(
                `Form ${result.data?.isActive ? "opened" : "closed"} successfully`,
            );
            fetchForms();
        } catch (error) {
            console.error("Error toggling form:", error);
            toast.error(error.message || "Failed to update form");
        } finally {
            setTogglingId("");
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

    return (
        <Layout>
            <div className="max-w-6xl mx-auto pb-20 px-4">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Forms Manager</h1>
                        <p className="text-gray-600 mt-2">Create and manage your recruitment forms</p>
                    </div>
                    <Link
                        href="/admin/forms/create"
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                        <FaPlus /> Create New Form
                    </Link>
                </div>

                {forms.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FaPlus className="text-3xl text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No forms created yet</h3>
                        <p className="text-gray-500 mb-8">Get started by creating your first recruitment form.</p>
                        <Link
                            href="/admin/forms/create"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            <FaPlus /> Create Form
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Form Name
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Company
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Batch
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Deadline
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Response Status
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {forms.map((form) => (
                                        <tr key={form._id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                                {form.title}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                {form.drive?.company?.name || "Template"}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                {form.drive?.batches?.length
                                                    ? form.drive.batches.join(", ")
                                                    : "N/A"}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                {form.drive?.eoi?.deadline
                                                    ? new Date(
                                                          form.drive.eoi.deadline,
                                                      ).toLocaleString()
                                                    : "N/A"}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <button
                                                    onClick={() =>
                                                        handleToggleOpen(form)
                                                    }
                                                    disabled={
                                                        togglingId === form._id
                                                    }
                                                    className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                                                        form.isActive
                                                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                                                            : "bg-red-100 text-red-700 hover:bg-red-200"
                                                    } disabled:opacity-60`}
                                                >
                                                    {togglingId === form._id
                                                        ? "Updating..."
                                                        : form.isActive
                                                          ? "Open"
                                                          : "Closed"}
                                                </button>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <Link
                                                    href={`/admin/forms/responses/${form._id}`}
                                                    className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                                                >
                                                    View Details
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
