import React from "react";
import { FiMail, FiExternalLink } from "react-icons/fi";

export default function TopBanner() {
    return (
        <div className="bg-gray-100/90 text-gray-700 text-xs py-2 px-4 border-b border-gray-200">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
                <div className="flex items-center gap-2 tracking-wide font-medium text-gray-800">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Indian Institute of Information Technology Sri City, Chittoor</span>
                    <span className="hidden md:inline text-gray-400">•</span>
                    <span className="hidden md:inline text-gray-600 font-normal">An Institute of National Importance by an Act of Parliament</span>
                </div>
                <div className="flex items-center gap-4 text-gray-600">
                    <a 
                        href="mailto:placement.office@iiits.in" 
                        className="hover:text-blue-600 transition-colors flex items-center gap-1 font-medium"
                    >
                        <FiMail className="w-3.5 h-3.5 text-blue-600" /> placement.office@iiits.in
                    </a>
                    <span className="text-gray-300">|</span>
                    <a 
                        href="https://www.iiits.ac.in" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="hover:text-blue-600 transition-colors flex items-center gap-1 font-medium"
                    >
                        Main Website <FiExternalLink className="w-3 h-3 text-gray-500" />
                    </a>
                </div>
            </div>
        </div>
    );
}
