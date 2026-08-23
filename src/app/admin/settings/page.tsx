"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useSession, signOut } from "next-auth/react";
import { toast } from "react-toastify";

export default function SettingsPage() {
    const { data: session, status } = useSession();
    const [admins, setAdmins] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */[]>([]);
    const [loadingAdmins, setLoadingAdmins] = useState(true);
    const [newAdminEmail, setNewAdminEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated" && typeof window !== "undefined") {
            window.location.href = "/login";
        } else if (status === "authenticated" && session?.user?.role !== "admin") {
            window.location.href = "/";
        }
    }, [status, session]);

    const fetchAdmins = async () => {
        try {
            setLoadingAdmins(true);
            const res = await fetch("/api/admins");
            const data = await res.json();
            if (data.success) setAdmins(data.data);
            else toast.error(data.message || "Failed to load admins");
        } catch {
            toast.error("Error loading admins");
        } finally {
            setLoadingAdmins(false);
        }
    };

    useEffect(() => {
        if (status === "authenticated" && session?.user?.role === "admin") {
            fetchAdmins();
        }
    }, [status, session]);

    const handleAddAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAdminEmail.trim()) return;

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
        } catch {
            toast.error("Error adding admin");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRemoveAdmin = async (id: string, email: string) => {
        if (!confirm(`Remove admin access for ${email}?`)) return;
        try {
            const res = await fetch(`/api/admins/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.success) {
                toast.success("Admin removed");
                setAdmins((prev) => prev.filter((a) => a._id !== id));
            } else {
                toast.error(data.message || "Failed to remove admin");
            }
        } catch {
            toast.error("Error removing admin");
        }
    };

    if (status === "loading") {
        return (
            <Layout>
                <div className="flex justify-center items-center p-16">
                    <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="max-w-3xl mx-auto space-y-8">
                <h1 className="text-3xl font-bold text-gray-900">Settings</h1>

                {/* ── Profile Section ── */}
                <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                        <h2 className="text-lg font-semibold text-gray-800">Your Profile</h2>
                        <p className="text-sm text-gray-500 mt-0.5">Signed-in account information</p>
                    </div>
                    <div className="px-6 py-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                            <span className="w-32 text-sm font-medium text-gray-500">Name</span>
                            <span className="text-sm text-gray-900">{session?.user?.name ?? "—"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                            <span className="w-32 text-sm font-medium text-gray-500">Email</span>
                            <span className="text-sm text-gray-900">{session?.user?.email ?? "—"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                            <span className="w-32 text-sm font-medium text-gray-500">Role</span>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                                Admin
                            </span>
                        </div>
                    </div>
                </section>

                {/* ── Admin Management Section ── */}
                <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                        <h2 className="text-lg font-semibold text-gray-800">Admin Management</h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Add or remove users with admin access
                        </p>
                    </div>
                    <div className="px-6 py-5 space-y-6">
                        {/* Add Admin */}
                        <form onSubmit={handleAddAdmin} className="flex gap-3 items-end">
                            <div className="flex-grow">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Add Admin by Email
                                </label>
                                <input
                                    type="email"
                                    value={newAdminEmail}
                                    onChange={(e) => setNewAdminEmail(e.target.value)}
                                    placeholder="newadmin@iiits.in"
                                    required
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="h-9 px-5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                            >
                                {isSubmitting ? "Adding…" : "Add"}
                            </button>
                        </form>

                        {/* Admins Table */}
                        {loadingAdmins ? (
                            <div className="flex justify-center py-4">
                                <div className="w-6 h-6 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                            </div>
                        ) : (
                            <div className="border border-gray-200 rounded-md overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">
                                                Email
                                            </th>
                                            <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">
                                                Added
                                            </th>
                                            <th className="px-4 py-3 text-right font-medium text-gray-500 uppercase tracking-wider text-xs">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                        {admins.map((admin) => {
                                            const isSelf = admin.email === session?.user?.email;
                                            return (
                                                <tr key={admin._id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-gray-900">
                                                        {admin.email}
                                                        {isSelf && (
                                                            <span className="ml-2 text-xs text-blue-600 font-medium">(you)</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-500">
                                                        {new Date(admin.createdAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => handleRemoveAdmin(admin._id, admin.email)}
                                                            disabled={isSelf}
                                                            className="text-red-500 hover:text-red-700 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors text-sm"
                                                        >
                                                            Remove
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {admins.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-4 py-6 text-center text-gray-400">
                                                    No admins found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </section>

                {/* ── Danger Zone ── */}
                <section className="bg-white rounded-lg border border-red-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-red-100 bg-red-50">
                        <h2 className="text-lg font-semibold text-red-700">Danger Zone</h2>
                    </div>
                    <div className="px-6 py-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-800">Sign out of your account</p>
                            <p className="text-sm text-gray-500">You will be redirected to the login page.</p>
                        </div>
                        <button
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors"
                        >
                            Sign Out
                        </button>
                    </div>
                </section>
            </div>
        </Layout>
    );
}
