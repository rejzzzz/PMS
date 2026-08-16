import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiLock } from "react-icons/fi";

interface NavbarProps {
    isAuthenticated: boolean;
    dashboardUrl: string;
}

export default function Navbar({ isAuthenticated, dashboardUrl }: NavbarProps) {
    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-3.5 group">
                    <div className="relative w-12 h-12 flex-shrink-0 bg-white p-1 rounded-xl border border-gray-200 shadow-xs group-hover:border-blue-300 transition-colors">
                        <Image 
                            src="/COLLEGE_LOGO.png" 
                            alt="IIIT Sri City Logo" 
                            width={48} 
                            height={48} 
                            className="object-contain w-full h-full"
                            priority
                        />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-lg sm:text-xl tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">
                                IIIT Sri City
                            </span>
                            <span className="text-xs uppercase px-2 py-0.5 rounded-md font-bold tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                                PMS
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 font-medium tracking-tight hidden sm:block">
                            Training & Placement Management Portal
                        </p>
                    </div>
                </Link>

                <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-gray-600">
                    <a href="#about" className="hover:text-blue-600 transition-colors">About Us</a>
                    <a href="#statistics" className="hover:text-blue-600 transition-colors">Highlights</a>
                    <a href="#process" className="hover:text-blue-600 transition-colors">Placement Process</a>
                    <a href="#recruiters" className="hover:text-blue-600 transition-colors">Why Recruit?</a>
                    <a href="#contact" className="hover:text-blue-600 transition-colors">Contact</a>
                </nav>

                <div className="flex items-center gap-3">
                    {isAuthenticated ? (
                        <Link
                            href={dashboardUrl}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-semibold shadow-xs shadow-blue-500/20 transition-all"
                        >
                            <span>Go to Dashboard</span>
                            <FiArrowRight className="w-4 h-4" />
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-semibold shadow-xs shadow-blue-500/20 transition-all"
                        >
                            <FiLock className="w-3.5 h-3.5 text-blue-200" />
                            <span>Sign In</span>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}
