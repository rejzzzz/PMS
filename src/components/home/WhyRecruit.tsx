import React from "react";
import { FiBriefcase, FiLayers, FiUsers } from "react-icons/fi";

export default function WhyRecruit() {
    return (
        <section id="recruiters" className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold tracking-wider uppercase mb-3">
                    For Industry Partners
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                    Why Recruit from IIIT Sri City?
                </h2>
                <p className="text-gray-600 mt-4 text-base">
                    Strategically located in Sri City—a premier industrial zone with 200+ global enterprises—offering unmatched industry exposure.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all">
                    <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-6">
                        <FiLayers className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Modern Technical Acumen</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                        Students undergo rigorous training in Data Structures, Algorithms, Distributed Systems, Cloud Architecture, and Semiconductor Design from semester one.
                    </p>
                </div>

                <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all">
                    <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-6">
                        <FiUsers className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Competitive Problem Solvers</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                        Active participation in national and international hackathons, ICPC contests, open-source repositories, and prestigious research symposiums.
                    </p>
                </div>

                <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all">
                    <div className="w-12 h-12 rounded-lg bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center mb-6">
                        <FiBriefcase className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Immediate Industry Readiness</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                        Mandatory industry internships ensure students understand professional engineering workflows, code reviews, Agile sprints, and project management.
                    </p>
                </div>
            </div>
        </section>
    );
}
