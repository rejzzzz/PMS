"use client";

import { useState } from "react";
import { FiChevronDown, FiChevronUp, FiX } from "react-icons/fi";

interface FilterState {
    search: string;
    batch: string;
    branches: string[];
    minCgpa: string;
    maxCgpa: string;
    maxBacklogs: string;
    genders: string[];
    castes: string[];
    placementOpted: string;
    eligibilityStatus: string;
    minAttendance: string;
    placed: string;
    onOff: string;
    slpOnly: boolean;
    fteOnly: boolean;
    minCtc: string;
    maxCtc: string;
    minStipend: string;
    maxStipend: string;
    hasOffers: boolean;
    minOffers: string;
    offer2: boolean;
    petT1: boolean;
    petT2: boolean;
    petT3: boolean;
    lorApplied: boolean;
}

interface StudentFiltersProps {
    filters: FilterState;
    onFilterChange: (filters: FilterState) => void;
    onReset: () => void;
    uniqueBatches: (string | number)[];
    onApply: () => void;
    onClose: () => void;
}

export default function StudentFilters({
    filters,
    onFilterChange,
    onReset,
    uniqueBatches,
    onApply,
    onClose,
}: StudentFiltersProps) {
    const [expandedSections, setExpandedSections] = useState({
        academic: true,
        demographics: false,
        eligibility: false,
        placement: false,
        compensation: false,
        offers: false,
        other: false,
    });

    const toggleSection = (section: keyof typeof expandedSections) => {
        setExpandedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    const updateFilter = (key: keyof FilterState, value: any) => {
        onFilterChange({ ...filters, [key]: value });
    };

    const toggleArrayFilter = (
        key: "branches" | "genders" | "castes",
        value: string,
    ) => {
        const current = filters[key];
        const updated = current.includes(value)
            ? current.filter((v) => v !== value)
            : [...current, value];
        updateFilter(key, updated);
    };

    const branches = ["CSE", "ECE", "AI/DS"];
    const genders = ["Male", "Female", "Other"];
    const castes = ["General", "OBC", "SC", "ST", "EWS"];

    // Quick filter presets
    const applyQuickFilter = (preset: string) => {
        switch (preset) {
            case "eligible":
                onFilterChange({
                    ...filters,
                    eligibilityStatus: "Yes",
                    placementOpted: "true",
                    placed: "false",
                });
                break;
            case "highPerformers":
                onFilterChange({
                    ...filters,
                    minCgpa: "8.5",
                    maxBacklogs: "0",
                });
                break;
            case "dreamOffers":
                onFilterChange({
                    ...filters,
                    minCtc: "20",
                    placed: "true",
                });
                break;
            case "multipleOffers":
                onFilterChange({
                    ...filters,
                    minOffers: "2",
                });
                break;
            case "unplaced":
                onFilterChange({
                    ...filters,
                    placed: "false",
                    eligibilityStatus: "Yes",
                });
                break;
        }
    };

    const activeFilterCount = Object.entries(filters).filter(([key, value]) => {
        if (key === "search" || key === "batch") return false;
        if (Array.isArray(value)) return value.length > 0;
        if (typeof value === "boolean") return value === true;
        if (typeof value === "string") return value !== "" && value !== "All";
        return false;
    }).length;

    return (
        <div className="h-full flex flex-col bg-white">
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800">
                    Advanced Filters
                </h3>
                <button
                    onClick={onClose}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <FiX size={20} />
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Primary Filters - Always Visible */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Placement Status
                    </label>
                    <select
                        value={filters.placed}
                        onChange={(e) => updateFilter("placed", e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All</option>
                        <option value="true">Placed</option>
                        <option value="false">Not Placed</option>
                    </select>
                </div>

                {/* Quick Filters */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quick Filters
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => applyQuickFilter("eligible")}
                            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200"
                        >
                            Eligible & Unplaced
                        </button>
                        <button
                            onClick={() => applyQuickFilter("highPerformers")}
                            className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-full hover:bg-green-200"
                        >
                            High Performers (CGPA &gt; 8.5)
                        </button>
                        <button
                            onClick={() => applyQuickFilter("dreamOffers")}
                            className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200"
                        >
                            Dream Offers (&gt; 20 LPA)
                        </button>
                        <button
                            onClick={() => applyQuickFilter("multipleOffers")}
                            className="px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded-full hover:bg-yellow-200"
                        >
                            Multiple Offers
                        </button>
                        <button
                            onClick={() => applyQuickFilter("unplaced")}
                            className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-full hover:bg-red-200"
                        >
                            Unplaced
                        </button>
                        {activeFilterCount > 0 && (
                            <button
                                onClick={onReset}
                                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 flex items-center gap-1"
                            >
                                <FiX size={14} />
                                Clear All ({activeFilterCount})
                            </button>
                        )}
                    </div>
                </div>

                {/* Advanced Filters - Collapsible Sections */}

                {/* Academic Filters */}
                <FilterSection
                    title="Academic"
                    isExpanded={expandedSections.academic}
                    onToggle={() => toggleSection("academic")}
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Branch */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Branch
                            </label>
                            <div className="space-y-2">
                                {branches.map((branch) => (
                                    <label
                                        key={branch}
                                        className="flex items-center"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={filters.branches.includes(
                                                branch,
                                            )}
                                            onChange={() =>
                                                toggleArrayFilter(
                                                    "branches",
                                                    branch,
                                                )
                                            }
                                            className="mr-2"
                                        />
                                        <span className="text-sm">{branch}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* CGPA Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                CGPA Range
                            </label>
                            <div className="space-y-2">
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="10"
                                    value={filters.minCgpa}
                                    onChange={(e) =>
                                        updateFilter("minCgpa", e.target.value)
                                    }
                                    placeholder="Min CGPA"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                />
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="10"
                                    value={filters.maxCgpa}
                                    onChange={(e) =>
                                        updateFilter("maxCgpa", e.target.value)
                                    }
                                    placeholder="Max CGPA"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                />
                            </div>
                        </div>

                        {/* Backlogs */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Max Backlogs
                            </label>
                            <select
                                value={filters.maxBacklogs}
                                onChange={(e) =>
                                    updateFilter("maxBacklogs", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                            >
                                <option value="">Any</option>
                                <option value="0">0</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                            </select>
                        </div>
                    </div>
                </FilterSection>

                {/* Demographics */}
                <FilterSection
                    title="Demographics"
                    isExpanded={expandedSections.demographics}
                    onToggle={() => toggleSection("demographics")}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Gender */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Gender
                            </label>
                            <div className="space-y-2">
                                {genders.map((gender) => (
                                    <label
                                        key={gender}
                                        className="flex items-center"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={filters.genders.includes(
                                                gender,
                                            )}
                                            onChange={() =>
                                                toggleArrayFilter("genders", gender)
                                            }
                                            className="mr-2"
                                        />
                                        <span className="text-sm">{gender}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Caste */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category
                            </label>
                            <div className="space-y-2">
                                {castes.map((caste) => (
                                    <label
                                        key={caste}
                                        className="flex items-center"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={filters.castes.includes(caste)}
                                            onChange={() =>
                                                toggleArrayFilter("castes", caste)
                                            }
                                            className="mr-2"
                                        />
                                        <span className="text-sm">{caste}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </FilterSection>

                {/* Eligibility */}
                <FilterSection
                    title="Eligibility"
                    isExpanded={expandedSections.eligibility}
                    onToggle={() => toggleSection("eligibility")}
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Placement Opted
                            </label>
                            <select
                                value={filters.placementOpted}
                                onChange={(e) =>
                                    updateFilter("placementOpted", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                            >
                                <option value="">All</option>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Eligibility Status
                            </label>
                            <select
                                value={filters.eligibilityStatus}
                                onChange={(e) =>
                                    updateFilter(
                                        "eligibilityStatus",
                                        e.target.value,
                                    )
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                            >
                                <option value="All">All</option>
                                <option value="Yes">Eligible</option>
                                <option value="No">Not Eligible</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Min Attendance (%)
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={filters.minAttendance}
                                onChange={(e) =>
                                    updateFilter("minAttendance", e.target.value)
                                }
                                placeholder="e.g., 75"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                            />
                        </div>
                    </div>
                </FilterSection>

                {/* Placement Details */}
                <FilterSection
                    title="Placement Details"
                    isExpanded={expandedSections.placement}
                    onToggle={() => toggleSection("placement")}
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                On/Off Campus
                            </label>
                            <select
                                value={filters.onOff}
                                onChange={(e) =>
                                    updateFilter("onOff", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                            >
                                <option value="All">All</option>
                                <option value="On Campus">On Campus</option>
                                <option value="Off Campus">Off Campus</option>
                            </select>
                        </div>

                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.slpOnly}
                                    onChange={(e) =>
                                        updateFilter("slpOnly", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">
                                    SLP Only
                                </span>
                            </label>
                        </div>

                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.fteOnly}
                                    onChange={(e) =>
                                        updateFilter("fteOnly", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">
                                    FTE Only
                                </span>
                            </label>
                        </div>
                    </div>
                </FilterSection>

                {/* Compensation */}
                <FilterSection
                    title="Compensation"
                    isExpanded={expandedSections.compensation}
                    onToggle={() => toggleSection("compensation")}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* CTC Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                CTC Range (LPA)
                            </label>
                            <div className="space-y-2">
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={filters.minCtc}
                                    onChange={(e) =>
                                        updateFilter("minCtc", e.target.value)
                                    }
                                    placeholder="Min CTC"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                />
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={filters.maxCtc}
                                    onChange={(e) =>
                                        updateFilter("maxCtc", e.target.value)
                                    }
                                    placeholder="Max CTC"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                />
                            </div>
                        </div>

                        {/* Stipend Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Stipend Range (₹/month)
                            </label>
                            <div className="space-y-2">
                                <input
                                    type="number"
                                    step="1000"
                                    min="0"
                                    value={filters.minStipend}
                                    onChange={(e) =>
                                        updateFilter("minStipend", e.target.value)
                                    }
                                    placeholder="Min Stipend"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                />
                                <input
                                    type="number"
                                    step="1000"
                                    min="0"
                                    value={filters.maxStipend}
                                    onChange={(e) =>
                                        updateFilter("maxStipend", e.target.value)
                                    }
                                    placeholder="Max Stipend"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                />
                            </div>
                        </div>
                    </div>
                </FilterSection>

                {/* Offers */}
                <FilterSection
                    title="Offers"
                    isExpanded={expandedSections.offers}
                    onToggle={() => toggleSection("offers")}
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.hasOffers}
                                    onChange={(e) =>
                                        updateFilter("hasOffers", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">
                                    Has Offers
                                </span>
                            </label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Min Number of Offers
                            </label>
                            <select
                                value={filters.minOffers}
                                onChange={(e) =>
                                    updateFilter("minOffers", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                            >
                                <option value="">Any</option>
                                <option value="1">1+</option>
                                <option value="2">2+</option>
                                <option value="3">3+</option>
                            </select>
                        </div>

                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.offer2}
                                    onChange={(e) =>
                                        updateFilter("offer2", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">
                                    Has Second Offer
                                </span>
                            </label>
                        </div>
                    </div>
                </FilterSection>

                {/* Other */}
                <FilterSection
                    title="Other"
                    isExpanded={expandedSections.other}
                    onToggle={() => toggleSection("other")}
                >
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.petT1}
                                    onChange={(e) =>
                                        updateFilter("petT1", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">PET T1</span>
                            </label>
                        </div>

                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.petT2}
                                    onChange={(e) =>
                                        updateFilter("petT2", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">PET T2</span>
                            </label>
                        </div>

                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.petT3}
                                    onChange={(e) =>
                                        updateFilter("petT3", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">PET T3</span>
                            </label>
                        </div>

                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.lorApplied}
                                    onChange={(e) =>
                                        updateFilter("lorApplied", e.target.checked)
                                    }
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">
                                    LOR Applied
                                </span>
                            </label>
                        </div>
                    </div>
                </FilterSection>
            </div>

            {/* Drawer Footer - Sticky */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex justify-end gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <button
                    onClick={onReset}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300 font-medium transition-colors"
                >
                    Reset Active
                </button>
                <button
                    onClick={() => {
                        onApply();
                        onClose();
                    }}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium transition-colors shadow-sm"
                >
                    Apply Filters
                </button>
            </div>
        </div>
    );
}

function FilterSection({
    title,
    isExpanded,
    onToggle,
    children,
}: {
    title: string;
    isExpanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}) {
    return (
        <div className="border-t border-gray-200 pt-4 mt-4">
            <button
                onClick={onToggle}
                className="flex items-center justify-between w-full text-left mb-3"
            >
                <span className="text-sm font-semibold text-gray-700">
                    {title}
                </span>
                {isExpanded ? (
                    <FiChevronUp className="text-gray-500" />
                ) : (
                    <FiChevronDown className="text-gray-500" />
                )}
            </button>
            {isExpanded && <div>{children}</div>}
        </div>
    );
}
