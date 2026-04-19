"use client";

import { useState, useEffect, useRef } from "react";

interface Company {
    _id: string;
    name: string;
}

interface CreateDriveDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const EMPLOYMENT_TYPES = ["Internship", "Full-Time", "Internship + PPO", "Contract"];

export default function CreateDriveDrawer({
    isOpen,
    onClose,
    onSuccess,
}: CreateDriveDrawerProps) {
    // --- Company Combobox state ---
    const [companyQuery, setCompanyQuery] = useState("");
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const companyInputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // --- Batches state ---
    const [availableBatches, setAvailableBatches] = useState<number[]>([]);
    const [selectedBatches, setSelectedBatches] = useState<number[]>([]);
    const [showCustomBatchInput, setShowCustomBatchInput] = useState(false);
    const [customBatchValue, setCustomBatchValue] = useState("");

    // --- Rest of form ---
    const [formData, setFormData] = useState({
        jobTitle: "",
        type: "Internship",
        stipend: "",
        ctc: "",
        minCgpa: "",
        maxBacklogs: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // --- Fetch companies and batches when drawer opens ---
    useEffect(() => {
        if (!isOpen) return;

        const fetchData = async () => {
            try {
                const [companiesRes, batchesRes] = await Promise.all([
                    fetch("/api/companies"),
                    fetch("/api/students/batches"),
                ]);
                const companiesData = await companiesRes.json();
                const batchesData = await batchesRes.json();

                if (companiesData.success) setCompanies(companiesData.data);
                if (batchesData.success) setAvailableBatches(batchesData.data);
            } catch (e) {
                console.error("Failed to fetch drawer data:", e);
            }
        };

        fetchData();
        setTimeout(() => companyInputRef.current?.focus(), 150);
    }, [isOpen]);

    // --- Close on Escape ---
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) onClose();
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    // --- Lock body scroll ---
    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    // --- Close dropdown on outside click ---
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target as Node) &&
                companyInputRef.current &&
                !companyInputRef.current.contains(e.target as Node)
            ) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    // --- Filtered company suggestions ---
    const filteredCompanies = companies.filter((c) =>
        c.name.toLowerCase().includes(companyQuery.toLowerCase())
    );

    const handleCompanyInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setCompanyQuery(val);
        setSelectedCompany(null); // clear selection when typing
        setShowDropdown(true);
    };

    const handleCompanySelect = (company: Company) => {
        setSelectedCompany(company);
        setCompanyQuery(company.name);
        setShowDropdown(false);
    };

    // --- Batch toggles ---
    const handleBatchToggle = (batch: number) => {
        setSelectedBatches((prev) =>
            prev.includes(batch) ? prev.filter((b) => b !== batch) : [...prev, batch]
        );
    };

    const handleAddCustomBatch = () => {
        const year = parseInt(customBatchValue);
        if (!year || year < 2000 || year > 2100) return;
        if (!availableBatches.includes(year)) {
            setAvailableBatches((prev) => [...prev, year].sort((a, b) => a - b));
        }
        if (!selectedBatches.includes(year)) {
            setSelectedBatches((prev) => [...prev, year]);
        }
        setCustomBatchValue("");
        setShowCustomBatchInput(false);
    };

    const showStipend = formData.type === "Internship" || formData.type === "Internship + PPO";
    const showCtc = formData.type === "Full-Time" || formData.type === "Internship + PPO" || formData.type === "Contract";

    const isValid =
        (selectedCompany !== null || companyQuery.trim().length > 0) &&
        formData.jobTitle.trim().length > 0 &&
        selectedBatches.length > 0;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleReset = () => {
        setCompanyQuery("");
        setSelectedCompany(null);
        setSelectedBatches([]);
        setShowCustomBatchInput(false);
        setCustomBatchValue("");
        setFormData({ jobTitle: "", type: "Internship", stipend: "", ctc: "", minCgpa: "", maxBacklogs: "" });
        setError("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;

        setLoading(true);
        setError("");

        const payload: Record<string, unknown> = {
            jobTitle: formData.jobTitle.trim(),
            type: formData.type,
            batches: selectedBatches,
            minCgpa: formData.minCgpa ? parseFloat(formData.minCgpa) : 0,
            maxBacklogs: formData.maxBacklogs ? parseInt(formData.maxBacklogs) : 999,
        };

        if (showStipend && formData.stipend.trim()) payload.stipend = formData.stipend.trim();
        if (showCtc && formData.ctc.trim()) payload.ctc = formData.ctc.trim();

        // If existing company selected, send its _id; otherwise send name string
        if (selectedCompany) {
            payload.companyId = selectedCompany._id;
        } else {
            payload.companyName = companyQuery.trim();
        }

        try {
            const res = await fetch("/api/drive", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || data.error || "Failed to create drive");
            }

            handleReset();
            onSuccess();
            onClose();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300 ${
                    isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Drawer Panel */}
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Create New Drive"
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${
                    isOpen ? "translate-x-0" : "translate-x-full"
                }`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-gray-50">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Create New Drive</h2>
                        <p className="text-sm text-gray-500 mt-0.5">Fill in the details to start a new recruitment drive.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                        aria-label="Close drawer"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Scrollable Form Body */}
                <form
                    id="create-drive-form"
                    onSubmit={handleSubmit}
                    className="flex-1 overflow-y-auto px-6 py-6 space-y-5"
                >
                    {/* ── Company Combobox ── */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Company Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <input
                                ref={companyInputRef}
                                type="text"
                                value={companyQuery}
                                onChange={handleCompanyInputChange}
                                onFocus={() => setShowDropdown(true)}
                                placeholder="Search or add new company…"
                                className={`w-full border rounded-lg px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                                    selectedCompany ? "border-green-400 bg-green-50" : "border-gray-300"
                                }`}
                                autoComplete="off"
                            />
                            {/* Indicator icon */}
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                {selectedCompany ? (
                                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                ) : (
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                                    </svg>
                                )}
                            </div>
                        </div>

                        {/* Dropdown */}
                        {showDropdown && companyQuery.length > 0 && (
                            <div
                                ref={dropdownRef}
                                className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-52 overflow-y-auto"
                            >
                                {filteredCompanies.length > 0 ? (
                                    filteredCompanies.map((company) => (
                                        <button
                                            key={company._id}
                                            type="button"
                                            onMouseDown={() => handleCompanySelect(company)}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left hover:bg-blue-50 transition-colors"
                                        >
                                            <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                                                {company.name[0].toUpperCase()}
                                            </span>
                                            <span className="text-gray-900">{company.name}</span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="px-4 py-3 text-sm text-gray-500 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                        </svg>
                                        <span>Add <strong>&quot;{companyQuery}&quot;</strong> as new company</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Show suggestions on focus even before typing */}
                        {showDropdown && companyQuery.length === 0 && companies.length > 0 && (
                            <div
                                ref={dropdownRef}
                                className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-52 overflow-y-auto"
                            >
                                <div className="px-4 py-2 text-xs text-gray-400 font-medium uppercase tracking-wide border-b border-gray-100">
                                    Existing Companies
                                </div>
                                {companies.slice(0, 8).map((company) => (
                                    <button
                                        key={company._id}
                                        type="button"
                                        onMouseDown={() => handleCompanySelect(company)}
                                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left hover:bg-blue-50 transition-colors"
                                    >
                                        <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                                            {company.name[0].toUpperCase()}
                                        </span>
                                        <span className="text-gray-900">{company.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        <p className="mt-1 text-xs text-gray-400">
                            {selectedCompany
                                ? "✓ Existing company selected"
                                : companyQuery.trim()
                                ? "New company will be created on submit"
                                : "Click to see existing companies or type a new name"}
                        </p>
                    </div>

                    {/* ── Job Title ── */}
                    <div>
                        <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Job Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="jobTitle"
                            name="jobTitle"
                            type="text"
                            value={formData.jobTitle}
                            onChange={handleChange}
                            placeholder="e.g. Software Engineer Intern"
                            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                            required
                        />
                    </div>

                    {/* ── Employment Type ── */}
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Employment Type
                        </label>
                        <select
                            id="type"
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
                        >
                            {EMPLOYMENT_TYPES.map((t) => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>

                    {/* ── Compensation ── conditional on type ── */}
                    <div className={`grid gap-4 ${showStipend && showCtc ? "grid-cols-2" : "grid-cols-1"}`}>
                        {showStipend && (
                            <div>
                                <label htmlFor="stipend" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Stipend
                                    <span className="ml-1 text-xs font-normal text-gray-400">(K/month)</span>
                                </label>
                                <div className="relative">
                                    <input
                                        id="stipend"
                                        name="stipend"
                                        type="number"
                                        min="0"
                                        value={formData.stipend}
                                        onChange={handleChange}
                                        placeholder="e.g. 40"
                                        className="w-full border border-gray-300 rounded-lg pl-3.5 pr-12 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">K/mo</span>
                                </div>
                            </div>
                        )}
                        {showCtc && (
                            <div>
                                <label htmlFor="ctc" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    CTC
                                    <span className="ml-1 text-xs font-normal text-gray-400">(LPA)</span>
                                </label>
                                <div className="relative">
                                    <input
                                        id="ctc"
                                        name="ctc"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={formData.ctc}
                                        onChange={handleChange}
                                        placeholder="e.g. 8"
                                        className="w-full border border-gray-300 rounded-lg pl-3.5 pr-12 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">LPA</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Eligibility ── */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="minCgpa" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Min CGPA
                            </label>
                            <input
                                id="minCgpa"
                                name="minCgpa"
                                type="number"
                                min="0"
                                max="10"
                                step="0.1"
                                value={formData.minCgpa}
                                onChange={handleChange}
                                placeholder="e.g. 6.5"
                                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                            />
                        </div>
                        <div>
                            <label htmlFor="maxBacklogs" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Max Backlogs
                            </label>
                            <input
                                id="maxBacklogs"
                                name="maxBacklogs"
                                type="number"
                                min="0"
                                value={formData.maxBacklogs}
                                onChange={handleChange}
                                placeholder="e.g. 0"
                                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                            />
                        </div>
                    </div>

                    {/* ── Eligible Batches (dynamic from DB) ── */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Eligible Batches <span className="text-red-500">*</span>
                        </label>

                        {availableBatches.length === 0 ? (
                            <p className="text-xs text-gray-400 mb-2">No batches found in DB. Add one below.</p>
                        ) : (
                            <div className="flex flex-wrap gap-2 mb-2">
                                {availableBatches.map((batch) => {
                                    const isSelected = selectedBatches.includes(batch);
                                    return (
                                        <button
                                            key={batch}
                                            type="button"
                                            onClick={() => handleBatchToggle(batch)}
                                            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-150 ${
                                                isSelected
                                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                                    : "bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600"
                                            }`}
                                        >
                                            {batch}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Custom batch add */}
                        {showCustomBatchInput ? (
                            <div className="flex gap-2 items-center mt-1">
                                <input
                                    type="number"
                                    value={customBatchValue}
                                    onChange={(e) => setCustomBatchValue(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddCustomBatch(); } }}
                                    placeholder="e.g. 2028"
                                    min="2000"
                                    max="2100"
                                    className="w-32 border border-blue-400 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    onClick={handleAddCustomBatch}
                                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Add
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setShowCustomBatchInput(false); setCustomBatchValue(""); }}
                                    className="px-3 py-1.5 text-sm border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowCustomBatchInput(true)}
                                className="mt-1 flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                                Add custom batch
                            </button>
                        )}

                        {selectedBatches.length === 0 && (
                            <p className="text-xs text-gray-400 mt-1.5">Select at least one batch.</p>
                        )}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                            <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" />
                            </svg>
                            {error}
                        </div>
                    )}
                </form>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={handleReset}
                        className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        Reset
                    </button>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            form="create-drive-form"
                            disabled={!isValid || loading}
                            className="px-5 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                    Creating...
                                </span>
                            ) : "Create Drive"}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
