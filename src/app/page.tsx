"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function HomePage() {
    const { data: session } = useSession();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
            <main className="text-center px-4">
                <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl md:text-6xl mb-6">
                    Welcome to <span className="text-blue-600">Placement Cell</span>
                </h1>
                <p className="max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl mb-10">
                    Your gateway to career opportunities. Connect with top companies, manage applications, and track your placement journey.
                </p>

                <div className="flex justify-center gap-4">
                    {session ? (
                        <Link
                            href={session.user.role === "admin" ? "/admin" : "/student"}
                            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                        >
                            Go to Dashboard
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                        >
                            Sign In
                        </Link>
                    )}
                </div>
            </main>

            <footer className="mt-20 text-gray-400 text-sm">
                &copy; {new Date().getFullYear()} College Placement Cell. All rights reserved.
            </footer>
        </div>
    );
}
