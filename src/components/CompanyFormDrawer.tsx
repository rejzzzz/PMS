"use client";

import { useState, useEffect } from "react";

interface Company {
    _id: string;
    name: string;
    website?: string;
    linkedinUrl?: string;
    address?: string;
    description?: string;
    industry?: string;
    logo?: string;
    createdAt?: string;
}

interface CompanyFormDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (company: Company) => void;
    editingCompany?: Company | null;
}

const INDUSTRIES = [
    "Technology", "Finance / FinTech", "Consulting", "E-Commerce",
    "Healthcare", "Manufacturing", "Education", "Logistics",
    "Media & Entertainment", "Defence / Aerospace", "Other",
];

export default function CompanyFormDrawer({ isOpen, onClose, onSuccess, editingCompany }: CompanyFormDrawerProps) {
    const isEdit = !!editingCompany;

    const [form, setForm] = useState({
        name: "", website: "", linkedinUrl: "", address: "", description: "", industry: "", logo: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Pre-fill when editing
    useEffect(() => {
        if (editingCompany) {
            setForm({
                name: editingCompany.name || "",
                website: editingCompany.website || "",
                linkedinUrl: editingCompany.linkedinUrl || "",
                address: editingCompany.address || "",
                description: editingCompany.description || "",
                industry: editingCompany.industry || "",
                logo: editingCompany.logo || "",
            });
        } else {
            setForm({ name: "", website: "", linkedinUrl: "", address: "", description: "", industry: "", logo: "" });
        }
        setError("");
    }, [editingCompany, isOpen]);

    useEffect(() => {
        const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", fn);
        return () => document.removeEventListener("keydown", fn);
    }, [onClose]);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) { setError("Company name is required."); return; }
        setLoading(true); setError("");

        const payload = { ...form };

        try {
            const url = isEdit ? `/api/companies/${editingCompany!._id}` : "/api/companies";
            const method = isEdit ? "PATCH" : "POST";
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to save company");
            onSuccess(data.data);
            onClose();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const inputCls = "w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition";

    return (
        <>
            <div
                className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
                onClick={onClose}
            />
            <div
                role="dialog" aria-modal="true"
                className={`fixed top-0 right-0 h-full w-full max-w-lg bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-gray-50 flex-shrink-0">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">{isEdit ? "Edit Company" : "Add New Company"}</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{isEdit ? "Update company details." : "Register a new company in the database."}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Form Body */}
                <form id="company-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

                    {/* Basic Info */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Basic Information</label>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Company Name <span className="text-red-500">*</span></label>
                                <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Google" className={inputCls} required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Industry</label>
                                <select name="industry" value={form.industry} onChange={handleChange} className={`${inputCls} bg-white`}>
                                    <option value="">Select industry…</option>
                                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">About / Description</label>
                                <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="A brief description of the company…" className={`${inputCls} resize-none`} />
                            </div>
                        </div>
                    </div>

                    {/* Links */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Location & Links</label>
                        <div className="space-y-3">
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" /></svg>
                                </span>
                                <input name="website" value={form.website} onChange={handleChange} placeholder="https://company.com" className={`${inputCls} pl-10`} />
                            </div>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-500">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                                </span>
                                <input name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} placeholder="LinkedIn URL" className={`${inputCls} pl-10`} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                                <input name="address" value={form.address} onChange={handleChange} placeholder="City, State" className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Logo URL</label>
                                <input name="logo" value={form.logo} onChange={handleChange} placeholder="https://…/logo.png" className={inputCls} />
                            </div>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                            <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" /></svg>
                            {error}
                        </div>
                    )}
                </form>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3 flex-shrink-0">
                    <button type="button" onClick={onClose} disabled={loading} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50">
                        Cancel
                    </button>
                    <button type="submit" form="company-form" disabled={loading} className="px-5 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium">
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                                Saving…
                            </span>
                        ) : isEdit ? "Save Changes" : "Add Company"}
                    </button>
                </div>
            </div>
        </>
    );
}
