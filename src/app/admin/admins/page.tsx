"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

export default function ManageAdmins() {
    const { data: session, status } = useSession();
    const [admins, setAdmins] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */[]>([]);
    const [loading, setLoading] = useState(true);
    const [newAdminEmail, setNewAdminEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated" && typeof window !== "undefined") {
            window.location.href = "/login";
        } else if (
            status === "authenticated" &&
            session?.user?.role !== "admin"
        ) {
            window.location.href = "/";
        }
    }, [status, session]);

    const fetchAdmins = async () => {
        try {
            setLoading(true);
            const response = await fetch("/api/admins");
            const data = await response.json();
            if (data.success) {
                setAdmins(data.data);
            } else {
                toast.error(data.message || "Failed to fetch admins");
            }
        } catch (error) {
            console.error("Error fetching admins:", error);
            toast.error("Error loading admins");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (status === "authenticated" && session?.user?.role === "admin") {
            fetchAdmins();
        }
    }, [status, session]);

    const handleAddAdmin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newAdminEmail.trim() || !newAdminEmail.includes("@")) {
            toast.error("Please enter a valid email address");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch("/api/admins", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: newAdminEmail.trim() }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success("Admin added successfully");
                setNewAdminEmail("");
                fetchAdmins();
            } else {
                toast.error(data.message || "Failed to add admin");
            }
        } catch (error) {
            console.error("Error adding admin:", error);
            toast.error("Error adding admin");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteAdmin = async (id: string) => {
        if (!confirm("Are you sure you want to remove this admin?")) {
            return;
        }

        try {
            const res = await fetch(`/api/admins/${id}`, {
                method: "DELETE",
            });

            const data = await res.json();

            if (data.success) {
                toast.success("Admin removed successfully");
                setAdmins(admins.filter((admin) => admin._id !== id));
            } else {
                toast.error(data.message || "Failed to remove admin");
            }
        } catch (error) {
            console.error("Error removing admin:", error);
            toast.error("Error removing admin");
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center flex-col space-y-4">
                    <h1 className="text-3xl font-bold text-gray-900">Manage Admins</h1>
                    <div className="flex justify-center items-center p-8 mt-10">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Manage Admins</h1>
                </div>

                <div className="bg-white shadow-md rounded-lg border border-gray-200 p-6">
                    <h2 className="text-xl font-semibold mb-4 text-gray-900">Add New Admin</h2>
                    <form onSubmit={handleAddAdmin} className="flex gap-4 items-end">
                        <div className="flex-grow">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={newAdminEmail}
                                onChange={(e) => setNewAdminEmail(e.target.value)}
                                className="w-full border rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="admin@iiits.in"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors h-10"
                        >
                            {isSubmitting ? "Adding..." : "Add Admin"}
                        </button>
                    </form>
                </div>

                <div className="bg-white shadow-md rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <h2 className="text-xl font-semibold text-gray-900">Current Admins</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Added On
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {admins.map((admin) => (
                                    <tr key={admin._id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {admin.email}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">
                                                {new Date(admin.createdAt).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleDeleteAdmin(admin._id)}
                                                className="text-red-600 hover:text-red-900 transition-colors"
                                                disabled={admin.email === session?.user?.email}
                                            >
                                                {admin.email === session?.user?.email ? "Current User" : "Remove"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {admins.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                                            No admins found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .loader {
                    border-top-color: #3498db;
                    -webkit-animation: spinner 1.5s linear infinite;
                    animation: spinner 1.5s linear infinite;
                }
                @-webkit-keyframes spinner {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes spinner {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </Layout>
    );
}
