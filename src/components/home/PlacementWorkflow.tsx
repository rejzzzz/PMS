import React from "react";

export default function PlacementWorkflow() {
    return (
        <section id="process" className="py-20 bg-gray-100/70 border-y border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold tracking-wider uppercase mb-3">
                        Recruitment Workflow
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                        Streamlined, Transparent & Automated
                    </h2>
                    <p className="text-gray-600 mt-4 text-base">
                        Our Placement Management System ensures precision and efficiency at every stage of the recruitment calendar.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs relative hover:border-blue-300 transition-colors">
                        <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center mb-5 text-sm shadow-xs">
                            01
                        </div>
                        <h4 className="text-base font-bold text-gray-900 mb-2">Drive Creation & JAF</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Companies submit Job Announcement Forms (JAF) detailing job profiles, eligibility requirements, and compensation packages.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs relative hover:border-blue-300 transition-colors">
                        <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center mb-5 text-sm shadow-xs">
                            02
                        </div>
                        <h4 className="text-base font-bold text-gray-900 mb-2">Expression of Interest</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Automated eligibility checks notify qualified students to submit EOIs and relevant credentials via their portal.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs relative hover:border-blue-300 transition-colors">
                        <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center mb-5 text-sm shadow-xs">
                            03
                        </div>
                        <h4 className="text-base font-bold text-gray-900 mb-2">Assessments & Interviews</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Real-time round management, shortlisting, and slot scheduling for online tests, technical evaluations, and interviews.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs relative hover:border-blue-300 transition-colors">
                        <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center mb-5 text-sm shadow-xs">
                            04
                        </div>
                        <h4 className="text-base font-bold text-gray-900 mb-2">Offer Rollout & Analytics</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Offer release tracking, acceptance verification, and institutional report generation for stakeholders.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
