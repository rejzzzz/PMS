import React from "react";
import { FiAward, FiTrendingUp } from "react-icons/fi";
import { HiAcademicCap, HiOutlineBuildingOffice2 } from "react-icons/hi2";

export default function QuickStats() {
    return (
        <section id="statistics" className="relative -mt-10 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 border border-blue-100">
                        <FiAward className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-xl font-bold text-gray-900">National Importance</div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">Govt. of India (PPP)</div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 border border-emerald-100">
                        <HiOutlineBuildingOffice2 className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-xl font-bold text-gray-900">100+ Hiring Partners</div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">Top Tech & Global Brands</div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0 border border-purple-100">
                        <HiAcademicCap className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-xl font-bold text-gray-900">CSE, AI & DS, ECE</div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">Specialized Programs</div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 border border-amber-100">
                        <FiTrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-xl font-bold text-gray-900">High Placement Track</div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">Internships & PPOs</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
