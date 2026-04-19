"use client";

import { useState, useEffect, useMemo } from "react";
import Layout from "@/components/Layout";
import CompanyFormDrawer from "@/components/CompanyFormDrawer";
import CompanyDetailDrawer from "@/components/CompanyDetailDrawer";
import { toast } from "react-toastify";

interface CompanyStats {
    _id: string;
    name: string;
    website?: string;
    linkedinUrl?: string;
    address?: string;
    description?: string;
    industry?: string;
    logo?: string;
    createdAt?: string;

    // Aggregated stats from backend
    driveCount: number;
    batchesVisited: number[];
    rolesOffered: string[];
    totalHired: number;
}

// ── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ name }: { name: string }) {
    const initials = name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
    const colors = ["bg-blue-500", "bg-violet-500", "bg-emerald-500", "bg-orange-500", "bg-pink-500", "bg-teal-500"];
    const color = colors[name.charCodeAt(0) % colors.length];
    return (
        <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center text-white text-lg font-bold shrink-0 shadow-sm`}>
            {initials}
        </div>
    );
}

// ── Company List Row ────────────────────────────────────────────────────────
function CompanyListRow({ company, onClick }: { company: CompanyStats; onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className="group bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer p-4 flex flex-col md:flex-row md:items-center gap-5"
        >
            {/* Left: Company Basics */}
            <div className="flex items-center gap-4 md:w-1/3 min-w-0 shrink-0">
                {company.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={company.logo} alt={company.name} className="w-12 h-12 rounded-xl object-contain border border-gray-100 bg-white p-1 shrink-0 shadow-sm" />
                ) : (
                    <Avatar name={company.name} />
                )}
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-gray-900 group-hover:text-blue-700 transition-colors truncate">{company.name}</h3>
                    </div>
                    {(company.industry || company.address) && (
                        <p className="mt-1 text-sm text-gray-500 truncate flex items-center gap-2">
                            {company.industry && <span className="font-medium text-gray-700">{company.industry}</span>}
                            {company.industry && company.address && <span className="text-gray-300">•</span>}
                            {company.address && <span className="truncate">{company.address}</span>}
                        </p>
                    )}
                </div>
            </div>

            {/* Middle: Placement Insights */}
            <div className="flex-1 min-w-0 border-t border-gray-50 md:border-t-0 pt-3 md:pt-0">
                <div className="flex flex-col gap-2">
                    {/* Roles Offered */}
                    {company.rolesOffered && company.rolesOffered.length > 0 ? (
                        <div className="flex items-start gap-2">
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider shrink-0 mt-0.5 w-14">Roles:</span>
                            <div className="flex flex-wrap gap-1.5">
                                {company.rolesOffered.slice(0, 3).map((role, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-100 text-xs rounded-md truncate max-w-[150px]">
                                        {role}
                                    </span>
                                ))}
                                {company.rolesOffered.length > 3 && (
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md">+{company.rolesOffered.length - 3}</span>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-xs text-gray-400 italic">No roles recorded</div>
                    )}

                    {/* Batches Visited */}
                    {company.batchesVisited && company.batchesVisited.length > 0 && (
                        <div className="flex items-start gap-2">
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider shrink-0 mt-0.5 w-14">Batches:</span>
                            <div className="flex flex-wrap gap-1.5">
                                {company.batchesVisited.sort().map(b => (
                                    <span key={b} className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 text-xs font-medium rounded-md">
                                        {b}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Stats & Actions */}
            <div className="flex items-center justify-between md:justify-end gap-6 shrink-0 border-t border-gray-50 md:border-t-0 pt-3 md:pt-0 w-full md:w-auto">
                <div className="flex items-center gap-4">
                    {/* Drives Stat */}
                    <div className="text-center">
                        <p className="text-xs text-gray-400 font-medium">Drives</p>
                        <p className="text-sm font-bold text-gray-700">{company.driveCount || 0}</p>
                    </div>
                    {/* Hired Stat */}
                    <div className="text-center px-4 border-l border-gray-100">
                        <p className="text-xs text-gray-400 font-medium tracking-wide">Selected</p>
                        <p className={`text-base font-bold ${company.totalHired > 0 ? "text-emerald-600" : "text-gray-400"}`}>
                            {company.totalHired > 0 ? `🎉 ${company.totalHired}` : "0"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {company.website && (
                        <a href={company.website} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="p-1.5 text-gray-400 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors" title="Website">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" /></svg>
                        </a>
                    )}
                    <span className="text-gray-300 ml-1 hidden md:block">
                        <svg className="w-5 h-5 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                    </span>
                </div>
            </div>
        </div>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function CompaniesPage() {
    const [companies, setCompanies] = useState<CompanyStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // Batch Filter
    const [selectedBatchFilter, setSelectedBatchFilter] = useState<number | "All">("All");

    const [selectedCompany, setSelectedCompany] = useState<CompanyStats | null>(null);
    const [detailOpen, setDetailOpen] = useState(false);

    const [formOpen, setFormOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState<CompanyStats | null>(null);

    const fetchCompanies = async () => {
        setLoading(true);
        try {
            // Using our new aggregated stats endpoint
            const res = await fetch("/api/companies/stats");
            const data = await res.json();
            if (data.success) setCompanies(data.data);
        } catch {
            toast.error("Failed to load companies");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCompanies(); }, []);

    // Derive all unique batches across all drives for the filter dropdown
    const availableBatches = useMemo(() => {
        const batchSet = new Set<number>();
        companies.forEach(c => {
            if (c.batchesVisited) c.batchesVisited.forEach(b => batchSet.add(b));
        });
        return Array.from(batchSet).sort((a, b) => b - a); // Descending
    }, [companies]);

    // Apply Filters: Search + Batch
    const filtered = useMemo(() => {
        return companies.filter(c => {
            const q = search.toLowerCase();
            const matchSearch = !q || c.name.toLowerCase().includes(q) || c.industry?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q);

            const matchBatch = selectedBatchFilter === "All" || (c.batchesVisited && c.batchesVisited.includes(selectedBatchFilter));

            return matchSearch && matchBatch;
        });
    }, [companies, search, selectedBatchFilter]);

    // Calculate dynamic top stats based on `filtered` list
    const topStats = useMemo(() => {
        let totalHired = 0;
        const distinctRoles = new Set<string>();

        filtered.forEach(c => {
            totalHired += c.totalHired || 0;
            if (c.rolesOffered) {
                c.rolesOffered.forEach(r => distinctRoles.add(r));
            }
        });

        return {
            companiesCount: filtered.length,
            totalHired,
            rolesCount: distinctRoles.size
        };
    }, [filtered]);

    const handleCardClick = (company: CompanyStats) => { setSelectedCompany(company); setDetailOpen(true); };
    const handleEdit = (company: CompanyStats) => { setDetailOpen(false); setEditingCompany(company); setFormOpen(true); };
    const handleAddNew = () => { setEditingCompany(null); setFormOpen(true); };

    const handleFormSuccess = () => {
        // Just refetch from the server to get fresh aggregated stats
        fetchCompanies();
        toast.success(editingCompany ? "Company updated!" : "Company added!");
    };

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Placement Insights</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Analyze company hiring trends and history.
                        </p>
                    </div>
                    <button
                        onClick={handleAddNew}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                        Add Company
                    </button>
                </div>

                {/* Big Search + Global Batch Filter */}
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 relative z-10">
                    <div className="relative flex-1">
                        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" /></svg>
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Find a company..."
                            className="w-full bg-gray-50 border-transparent rounded-xl pl-12 pr-4 py-3.5 text-base text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center h-full px-4 rounded-xl bg-blue-50 border border-blue-100">
                            <svg className="w-5 h-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                            <span className="text-sm font-semibold text-blue-700 mr-3">Filter Batch:</span>
                            <select
                                value={selectedBatchFilter}
                                onChange={e => setSelectedBatchFilter(e.target.value === "All" ? "All" : Number(e.target.value))}
                                className="bg-transparent text-sm font-bold text-blue-900 border-none cursor-pointer focus:ring-0 outline-none pr-8 py-2"
                            >
                                <option value="All">All Time</option>
                                {availableBatches.map(b => (
                                    <option key={b} value={b}>{b}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Dynamic Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-indigo-50 to-white rounded-xl p-5 border border-indigo-100 shadow-sm flex flex-col justify-center">
                        <p className="text-xs text-indigo-500 font-bold uppercase tracking-wider mb-1">Companies Visited</p>
                        <div className="flex items-end gap-2">
                            <span className="text-3xl font-extrabold text-indigo-900">{topStats.companiesCount}</span>
                            <span className="text-sm text-indigo-600 font-medium mb-1">Total</span>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-white rounded-xl p-5 border border-emerald-100 shadow-sm flex flex-col justify-center">
                        <p className="text-xs text-emerald-500 font-bold uppercase tracking-wider mb-1">Students Selected</p>
                        <div className="flex items-end gap-2">
                            <span className="text-3xl font-extrabold text-emerald-900">{topStats.totalHired}</span>
                            <span className="text-sm text-emerald-600 font-medium mb-1">Offers</span>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl p-5 border border-purple-100 shadow-sm flex flex-col justify-center">
                        <p className="text-xs text-purple-500 font-bold uppercase tracking-wider mb-1">Unique Roles</p>
                        <div className="flex items-end gap-2">
                            <span className="text-3xl font-extrabold text-purple-900">{topStats.rolesCount}</span>
                            <span className="text-sm text-purple-600 font-medium mb-1">Offered</span>
                        </div>
                    </div>
                </div>

                {/* List */}
                {loading ? (
                    <div className="flex flex-col gap-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse flex items-center gap-4">
                                <div className="w-12 h-12 bg-gray-200 rounded-xl shrink-0" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 bg-gray-200 rounded w-1/4" />
                                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                                </div>
                                <div className="hidden sm:block space-y-2 w-32">
                                    <div className="h-4 bg-gray-200 rounded" />
                                    <div className="h-3 bg-gray-100 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                        </div>
                        <p className="text-lg font-bold text-gray-700">No placements found</p>
                        <p className="text-sm text-gray-500 mt-1">{search || selectedBatchFilter !== "All" ? "Try adjusting your search or batch filters." : "No companies added to the system yet."}</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {filtered.map(company => (
                            <CompanyListRow key={company._id} company={company} onClick={() => handleCardClick(company)} />
                        ))}
                    </div>
                )}
            </div>

            <CompanyDetailDrawer
                isOpen={detailOpen}
                onClose={() => setDetailOpen(false)}
                company={selectedCompany}
                onEdit={handleEdit}
            />
            <CompanyFormDrawer
                isOpen={formOpen}
                onClose={() => { setFormOpen(false); setEditingCompany(null); }}
                onSuccess={handleFormSuccess}
                editingCompany={editingCompany}
            />
        </Layout>
    );
}
