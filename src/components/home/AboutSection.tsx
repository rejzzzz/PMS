import React from "react";
import { FiCheckCircle, FiCompass } from "react-icons/fi";

export default function AboutSection() {
    return (
        <section id="about" className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold tracking-wider uppercase mb-4">
                        Career Development Cell
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
                        Cultivating Leaders in Next-Generation Technologies
                    </h2>
                    <p className="text-gray-600 leading-relaxed mb-6">
                        The Career Services and Placement Cell at IIIT Sri City operates as a vital interface between the student community and corporate leaders. Our mission is to ensure that students are groomed in cutting-edge computational thinking, system engineering, hardware-software co-design, and core research principles.
                    </p>
                    <p className="text-gray-600 leading-relaxed mb-8">
                        With structured internship semesters, rigorous industry-aligned capstone projects, and continuous mentorship, our graduates seamlessly transition into productive roles across diverse sectors.
                    </p>

                    <div className="space-y-3.5">
                        <div className="flex items-start gap-3">
                            <FiCheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm font-medium text-gray-700">Holistic academic curriculum with extensive focus on hands-on practical learning.</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <FiCheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm font-medium text-gray-700">Dedicated semester-long internships integrated directly with university credits.</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <FiCheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm font-medium text-gray-700">State-of-the-art research centers in AI/ML, Cyber-Physical Systems, and VLSI.</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 sm:p-10 rounded-2xl text-gray-900 border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-gray-100">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                            <FiCompass className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Academic Programs</h3>
                            <p className="text-xs text-gray-500">Degree pathways & specializations</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="border-b border-gray-100 pb-5">
                            <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">Undergraduate (B.Tech)</div>
                            <div className="text-base font-semibold text-gray-900 mt-1">Computer Science and Engineering (CSE)</div>
                            <div className="text-xs text-gray-600 mt-1">Specializations in AI & Machine Learning, Data Science, and Cyber Security.</div>
                        </div>

                        <div className="border-b border-gray-100 pb-5">
                            <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">Undergraduate (B.Tech)</div>
                            <div className="text-base font-semibold text-gray-900 mt-1">Electronics and Communication Engineering (ECE)</div>
                            <div className="text-xs text-gray-600 mt-1">Focus on VLSI Design, Embedded Systems, IoT, and Signal Processing.</div>
                        </div>

                        <div>
                            <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">Postgraduate & Research</div>
                            <div className="text-base font-semibold text-gray-900 mt-1">M.Tech, M.S. (by Research) & Ph.D.</div>
                            <div className="text-xs text-gray-600 mt-1">Advanced domain research driving state-of-the-art technological innovations.</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
