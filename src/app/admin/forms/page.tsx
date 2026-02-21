"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import Link from "next/link";
import { FaPlus, FaEdit, FaTrash, FaEye } from "react-icons/fa";
import { toast } from "react-toastify";

export default function FormsListPage() {
    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);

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

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this form?")) return;

        try {
            // Note: You might need to implement the DELETE API endpoint
            const response = await fetch(`/api/forms/${id}`, {
                method: "DELETE",
            });
            const result = await response.json();

            if (result.success) {
                toast.success("Form deleted successfully");
                fetchForms(); // Refresh list
            } else {
                toast.error(result.message || "Failed to delete form");
            }
        } catch (error) {
            console.error("Error deleting form:", error);
            toast.error("An error occurred while deleting the form");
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
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {forms.map((form) => (
                            <div key={form._id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full">
                                <div className="p-6 flex-grow">
                                    <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1" title={form.title}>
                                        {form.title}
                                    </h3>
                                    <p className="text-gray-500 text-sm mb-4 line-clamp-3 h-12">
                                        {form.description || "No description provided."}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs text-gray-400 mt-4">
                                        <span className="bg-gray-100 px-2 py-1 rounded">
                                            {form.fields?.length || 0} Questions
                                        </span>
                                        <span>
                                            Created: {new Date(form.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
                                    <Link
                                        // Placeholder for preview functionality
                                        href={`/forms/${form._id}`}
                                        className="text-gray-600 hover:text-blue-600 flex items-center gap-1 text-sm font-medium transition-colors"
                                        target="_blank"
                                    >
                                        <FaEye /> Preview
                                    </Link>
                                    <div className="flex gap-3">
                                        <button
                                            // Placeholder for edit functionality
                                            className="text-gray-400 hover:text-green-600 transition-colors"
                                            title="Edit Form"
                                            onClick={() => toast.info("Edit functionality coming soon")}
                                        >
                                            <FaEdit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(form._id)}
                                            className="text-gray-400 hover:text-red-600 transition-colors"
                                            title="Delete Form"
                                        >
                                            <FaTrash size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}
