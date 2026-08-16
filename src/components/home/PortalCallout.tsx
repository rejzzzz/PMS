import React from "react";
import Link from "next/link";
import { FiLock } from "react-icons/fi";

interface PortalCalloutProps {
    isAuthenticated: boolean;
    dashboardUrl: string;
}

export default function PortalCallout({ isAuthenticated, dashboardUrl }: PortalCalloutProps) {
    return (
        <section className="bg-gray-50 py-16 border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl p-8 sm:p-12 border border-gray-200 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-8">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold tracking-wider uppercase mb-3">
                            Portal Access
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                            Access the Placement Management Portal
                        </h3>
                        <p className="text-gray-600 mt-3 text-base leading-relaxed">
                            Institute students, placement coordinators, and authorized administrative officers can sign in using their official institute credentials.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto flex-shrink-0">
                        {isAuthenticated ? (
                            <Link
                                href={dashboardUrl}
                                className="px-8 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-center font-semibold shadow-xs shadow-blue-500/20 transition-all"
                            >
                                Proceed to Dashboard
                            </Link>
                        ) : (
                            <Link
                                href="/login"
                                className="px-8 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-center font-semibold shadow-xs shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
                            >
                                <FiLock className="w-4 h-4 text-blue-200" />
                                Go to Sign In
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
