// src/app/reports/companies/page.js
"use client";

import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Layout from "@/components/Layout";
import CompanyReportView from "@/components/CompanyReportView";
import CompanySelector from "@/components/CompanySelector";
import Link from "next/link";

export default function CompanyReportsPage() {
    const [companies, setCompanies] = useState([]);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [loading, setLoading] = useState(false);
    const [companyReport, setCompanyReport] = useState(null);

    // Fetch all companies on component mount
    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await fetch("/api/companies");
                const data = await response.json();
                if (data.success) {
                    setCompanies(data.data);
                } else {
                    toast.error("Failed to load companies");
                }
            } catch (error) {
                console.error("Error fetching companies:", error);
                toast.error("Error loading companies");
            }
        };

        fetchCompanies();
    }, []);

    // Fetch company report when a company is selected
    const handleSelectCompany = async (companyId) => {
        setLoading(true);
        setCompanyReport(null);

        try {
            const response = await fetch(`/api/reports/companies/${companyId}`);
            const data = await response.json();

            if (data.success) {
                setCompanyReport(data.data);
                setSelectedCompany(companies.find((c) => c._id === companyId));
            } else {
                toast.error(data.message || "Failed to load company report");
            }
        } catch (error) {
            console.error("Error fetching company report:", error);
            toast.error("Error loading report data");
        } finally {
            setLoading(false);
        }
    };

    const handleBackToSelection = () => {
        setSelectedCompany(null);
        setCompanyReport(null);
    };

    return (
        <Layout>
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                            Company Recruitment Reports
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                            View detailed recruitment analytics for individual companies
                        </p>
                    </div>
                    <Link href="/reports">
                        <button className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                            ← Student Reports
                        </button>
                    </Link>
                </div>
            </div>

            {/* Company Report View or Selector */}
            {loading ? (
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 animate-pulse">
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-3"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-3"></div>
                    <div className="grid grid-cols-4 gap-4 mt-6">
                        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </div>
                </div>
            ) : companyReport ? (
                <div>
                    <button
                        onClick={handleBackToSelection}
                        className="mb-4 px-4 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors shadow-sm flex items-center space-x-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span>Back to Company Selection</span>
                    </button>
                    <CompanyReportView
                        company={companyReport.company}
                        reportData={companyReport}
                    />
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                        Select a Company
                    </h2>
                    <CompanySelector
                        companies={companies}
                        onSelectCompany={handleSelectCompany}
                    />
                </div>
            )}
        </Layout>
    );
}
