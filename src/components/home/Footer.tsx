import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";

export default function Footer() {
    return (
        <footer id="contact" className="bg-white border-t border-gray-200 mt-auto pt-16 pb-12 text-gray-600 text-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="relative w-10 h-10 flex-shrink-0 bg-white p-1 rounded-lg border border-gray-200 shadow-2xs">
                                <Image 
                                    src="/COLLEGE_LOGO.png" 
                                    alt="IIIT Sri City Logo" 
                                    width={40} 
                                    height={40} 
                                    className="object-contain w-full h-full"
                                />
                            </div>
                            <span className="font-bold text-base text-gray-900 tracking-tight">
                                Training & Placement Cell
                            </span>
                        </div>
                        <p className="text-gray-500 text-sm leading-relaxed max-w-md mb-4">
                            Indian Institute of Information Technology Sri City, Chittoor (IIIT Sri City) was established in 2013 by the Ministry of Education, Government of India as an Institute of National Importance.
                        </p>
                        <p className="text-xs text-gray-400">
                            630 Gnan Marg, Sri City, Satyavedu Mandal, Tirupati District - 517646, Andhra Pradesh, India.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">Contact Details</h4>
                        <div className="space-y-2.5 text-xs text-gray-600">
                            <div className="flex items-start gap-2">
                                <FiMail className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span>placement.office@iiits.in</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <FiPhone className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span>+91 73064 73364 / +91 70328 51919</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <FiMapPin className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span>Training & Placement Cell, Academic Block, IIIT Sri City</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">Quick Links</h4>
                        <ul className="space-y-2 text-xs text-gray-600">
                            <li><a href="https://www.iiits.ac.in" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">Institute Website</a></li>
                            <li><a href="https://www.iiits.ac.in/admissions/" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">Admissions</a></li>
                            <li><a href="https://www.iiits.ac.in/research/" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">Research & Innovation</a></li>
                            <li><Link href="/login" className="hover:text-blue-600 transition-colors font-medium">Portal Sign In</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
                    <div>
                        © {new Date().getFullYear()} IIIT Sri City Placement Cell. All rights reserved.
                    </div>
                    <div className="flex items-center gap-6">
                        <span>Placement Management System v1.0</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
