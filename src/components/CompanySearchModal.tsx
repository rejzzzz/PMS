"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function CompanySearchModal({ isOpen, onClose }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [companies, setCompanies] = useState([]);
    const [filteredCompanies, setFilteredCompanies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedCompanyId, setSelectedCompanyId] = useState(null);
    const searchInputRef = useRef(null);

    // Fetch all companies on mount
    useEffect(() => {
        if (isOpen) {
            fetchCompanies();
            searchInputRef.current?.focus();
        }
    }, [isOpen]);

    const fetchCompanies = async () => {
        try {
            setLoading(true);
            const response = await fetch("/api/companies");
            const data = await response.json();
            if (data.success) {
                setCompanies(data.data);
            }
        } catch (error) {
            console.error("Error fetching companies:", error);
        } finally {
            setLoading(false);
        }
    };

    // Filter companies based on search query
    useEffect(() => {
        if (searchQuery.trim() === "") {
            setFilteredCompanies([]);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = companies.filter(
                (company) =>
                    company.name.toLowerCase().includes(query) ||
                    company.industry?.toLowerCase().includes(query) ||
                    company.website?.toLowerCase().includes(query)
            );
            setFilteredCompanies(filtered);
        }
        setSelectedCompanyId(null);
    }, [searchQuery, companies]);

    const handleCompanySelect = (companyId) => {
        setSelectedCompanyId(companyId);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Select a Company
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl leading-none"
                    >
                        ×
                    </button>
                </div>

                {/* Search Input */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search by company name, industry, or website..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                </div>

                {/* Companies List */}
                <div className="p-6">
                    {loading && searchQuery === "" && (
                        <div className="text-center text-gray-500 dark:text-gray-400">
                            Loading companies...
                        </div>
                    )}

                    {!loading && searchQuery === "" && (
                        <div className="text-center text-gray-500 dark:text-gray-400">
                            Start typing to search for companies
                        </div>
                    )}

                    {searchQuery && filteredCompanies.length === 0 && !loading && (
                        <div className="text-center text-gray-500 dark:text-gray-400">
                            No companies found
                        </div>
                    )}

                    {filteredCompanies.length > 0 && (
                        <div className="space-y-3">
                            {filteredCompanies.map((company) => (
                                <div
                                    key={company._id}
                                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                                        selectedCompanyId === company._id
                                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                            : "border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    }`}
                                    onClick={() => handleCompanySelect(company._id)}
                                >
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                                {company.name}
                                            </h3>
                                            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                                                {company.industry && (
                                                    <p>
                                                        <span className="font-medium">Industry:</span>{" "}
                                                        {company.industry}
                                                    </p>
                                                )}
                                                {company.website && (
                                                    <p>
                                                        <span className="font-medium">Website:</span>{" "}
                                                        <a
                                                            href={company.website}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-500 hover:underline"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            {company.website}
                                                        </a>
                                                    </p>
                                                )}
                                                {company.address && (
                                                    <p>
                                                        <span className="font-medium">Address:</span>{" "}
                                                        {company.address}
                                                    </p>
                                                )}
                                                {company.description && (
                                                    <p className="text-gray-500 dark:text-gray-400 italic">
                                                        {company.description.substring(0, 100)}
                                                        {company.description.length > 100 ? "..." : ""}
                                                    </p>
                                                )}
                                                {company.contacts && company.contacts.length > 0 && (
                                                    <p>
                                                        <span className="font-medium">Contacts:</span>{" "}
                                                        {company.contacts.length}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer with Action Button */}
                {selectedCompanyId && (
                    <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex justify-end gap-4">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <Link
                            href={`/create-eoi?companyId=${selectedCompanyId}`}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            onClick={onClose}
                        >
                            Continue
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
