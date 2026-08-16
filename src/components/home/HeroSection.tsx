import React from "react";
import Link from "next/link";
import { FiArrowRight, FiLock } from "react-icons/fi";
import { HiOutlineSparkles } from "react-icons/hi2";

interface HeroSectionProps {
    isAuthenticated: boolean;
    dashboardUrl: string;
}

export default function HeroSection({ isAuthenticated, dashboardUrl }: HeroSectionProps) {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-blue-50/30 to-gray-50 text-gray-900 py-18 lg:py-24 border-b border-gray-200">
            {/* Subtle background grid */}
            <div className="absolute inset-0 opacity-[0.035] bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>
            
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide uppercase mb-6 shadow-xs">
                        <HiOutlineSparkles className="w-4 h-4 text-blue-600" />
                        Campus Placements & Internships
                    </div>
                    
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-gray-900 leading-tight mb-6">
                        Bridging Academic Excellence & Industry Leadership
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-gray-600 font-normal leading-relaxed mb-8">
                        Welcome to the official Placement Management System of IIIT Sri City. 
                        Facilitating seamless engagement between world-class recruiters and our exceptional undergraduate & postgraduate engineering talent.
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                        {isAuthenticated ? (
                            <Link
                                href={dashboardUrl}
                                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
                            >
                                Access Your Portal
                                <FiArrowRight className="w-4 h-4" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
                                >
                                    <FiLock className="w-4 h-4" />
                                    Institute Login
                                </Link>
                                <a
                                    href="#about"
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-base font-medium shadow-xs transition-all"
                                >
                                    Learn More
                                </a>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
