"use client";

import { useState, useEffect } from "react";
import CompanyReportView from "./CompanyReportView";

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

interface CompanyDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    company: Company | null;
    onEdit: (company: Company) => void;
}

// Initials avatar
function Avatar({ name, size = "lg" }: { name: string; size?: "sm" | "lg" }) {
    const initials = name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
    const colors = ["bg-blue-500", "bg-violet-500", "bg-emerald-500", "bg-orange-500", "bg-pink-500", "bg-teal-500"];
    const color = colors[name.charCodeAt(0) % colors.length];
    const cls = size === "lg" ? "w-16 h-16 text-2xl" : "w-8 h-8 text-sm";
    return (
        <div className={`${cls} ${color} rounded-2xl flex items-center justify-center text-white font-bold shrink-0`}>
            {initials}
        </div>
    );
}

export default function CompanyDetailDrawer({ isOpen, onClose, company, onEdit }: CompanyDetailDrawerProps) {
    const [activeTab, setActiveTab] = useState<"info" | "drives">("info");
    const [reportData, setReportData] = useState<unknown>(null);
    const [reportLoading, setReportLoading] = useState(false);

    useEffect(() => {
        const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", fn);
        return () => document.removeEventListener("keydown", fn);
    }, [onClose]);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    useEffect(() => {
        if (!company || activeTab !== "drives") return;
        setReportLoading(true);
        fetch(`/api/companies/${company._id}/report`)
            .then(r => r.json())
            .then(d => { if (d.success) setReportData(d.data); })
            .catch(console.error)
            .finally(() => setReportLoading(false));
    }, [company, activeTab]);

    // Reset tab when company changes
    useEffect(() => { setActiveTab("info"); setReportData(null); }, [company]);

    if (!company) return null;

    return (
        <>
            <div
                className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
                onClick={onClose}
            />
            <div
                role="dialog" aria-modal="true"
                className={`fixed top-0 right-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
            >
                {/* Header */}
                <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 bg-gray-50 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        {company.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={company.logo} alt={company.name} className="w-16 h-16 rounded-2xl object-contain border border-gray-200 bg-white p-1" />
                        ) : (
                            <Avatar name={company.name} />
                        )}
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">{company.name}</h2>
                            {company.industry && (
                                <span className="inline-block mt-1 px-2.5 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                    {company.industry}
                                </span>
                            )}
                            {company.address && (
                                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                    {company.address}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => onEdit(company)} className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-1.5">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            Edit
                        </button>
                        <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 px-6 bg-white flex-shrink-0">
                    {(["info", "drives"] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize ${activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                        >
                            {tab === "info" ? "Company Info" : "Drive History"}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto">
                    {activeTab === "info" && (
                        <div className="px-6 py-6 space-y-6">
                            {/* Links */}
                            {(company.website || company.linkedinUrl) && (
                                <div className="flex flex-wrap gap-3">
                                    {company.website && (
                                        <a href={company.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors">
                                            <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" /></svg>
                                            Website
                                        </a>
                                    )}
                                    {company.linkedinUrl && (
                                        <a href={company.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 rounded-lg text-sm text-blue-700 transition-colors">
                                            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                                            LinkedIn
                                        </a>
                                    )}
                                </div>
                            )}

                            {/* Description */}
                            {company.description && (
                                <div>
                                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">About</h3>
                                    <p className="text-sm text-gray-700 leading-relaxed">{company.description}</p>
                                </div>
                            )}

                            {/* Meta */}
                            {company.createdAt && (
                                <p className="text-xs text-gray-400">
                                    Added on {new Date(company.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                                </p>
                            )}
                        </div>
                    )}

                    {activeTab === "drives" && (
                        <div className="px-6 py-6">
                            {reportLoading ? (
                                <div className="flex items-center justify-center py-16">
                                    <svg className="w-8 h-8 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                                </div>
                            ) : reportData ? (
                                <CompanyReportView company={company} reportData={reportData} />
                            ) : (
                                <div className="text-center py-16 text-gray-400">
                                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                    <p className="text-sm">No drive history found for this company.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
