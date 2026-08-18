"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense, useEffect } from "react";
import { FiLock, FiUser, FiEye, FiEyeOff, FiArrowLeft, FiAlertCircle } from "react-icons/fi";

const ERROR_MESSAGES: Record<string, string> = {
    CredentialsSignin: "Incorrect username or password. Please try again.",
    Default: "Sign in failed. Please try again.",
};

function LoginForm() {
    const { status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const errorParam = searchParams.get("error");

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(
        errorParam ? (ERROR_MESSAGES[errorParam] ?? ERROR_MESSAGES.Default) : null
    );

    // If already authenticated, redirect to appropriate dashboard
    useEffect(() => {
        if (status === "authenticated") {
            router.push("/admin");
        }
    }, [status, router]);

    if (status === "loading" || status === "authenticated") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim() || !password.trim()) return;

        setIsLoading(true);
        setError(null);

        const result = await signIn("credentials", {
            username: username.trim(),
            password,
            redirect: false,
        });

        if (result?.error) {
            setError(ERROR_MESSAGES[result.error] ?? ERROR_MESSAGES.Default);
            setIsLoading(false);
        } else if (result?.ok) {
            // Redirect is handled by middleware / NextAuth
            router.refresh();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Top institutional stripe */}
            <div className="bg-gray-900 text-gray-400 text-xs py-2 px-4 text-center">
                Indian Institute of Information Technology Sri City, Chittoor — An Institute of National Importance
            </div>

            <div className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    {/* Card */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        {/* Card Header */}
                        <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-8 py-8 text-white">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 flex-shrink-0">
                                    <Image
                                        src="/COLLEGE_LOGO.png"
                                        alt="IIIT Sri City"
                                        width={40}
                                        height={40}
                                        className="object-contain w-full h-full p-1"
                                    />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold tracking-tight leading-tight">
                                        Placement Portal
                                    </h1>
                                    <p className="text-blue-200 text-xs font-medium mt-0.5">
                                        IIIT Sri City — Training & Placement Cell
                                    </p>
                                </div>
                            </div>
                            <p className="text-blue-100 text-sm leading-relaxed">
                                Sign in with your institute credentials to access the Placement Management System.
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="px-8 py-8 space-y-5">
                            {error && (
                                <div className="flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
                                    <FiAlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                                    <p className="text-sm text-red-700 font-medium">{error}</p>
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="username"
                                    className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5"
                                >
                                    Username / Email / Roll Number
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <FiUser className="w-4 h-4 text-gray-400" />
                                    </div>
                                    <input
                                        id="username"
                                        type="text"
                                        autoComplete="username"
                                        autoFocus
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="e.g. admin, S20213 or name@iiits.in"
                                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <p className="mt-1.5 text-xs text-gray-500">
                                    Admins: use your username. Students: use roll number or email.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <FiLock className="w-4 h-4 text-gray-400" />
                                    </div>
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className="w-full pl-10 pr-12 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        required
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((p) => !p)}
                                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? (
                                            <FiEyeOff className="w-4 h-4" />
                                        ) : (
                                            <FiEye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || !username.trim() || !password.trim()}
                                className="w-full flex items-center justify-center gap-2.5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-xs transition-all active:scale-[0.99]"
                            >
                                {isLoading ? (
                                    <>
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        <FiLock className="w-4 h-4" />
                                        Sign In
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Footer */}
                        <div className="px-8 pb-6 border-t border-gray-100 pt-5">
                            <p className="text-xs text-gray-500 text-center">
                                Access is restricted to authorized institute accounts only.
                                <br />
                                Contact the Placement Cell for assistance.
                            </p>
                        </div>
                    </div>

                    {/* Back to home */}
                    <div className="text-center mt-5">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600 transition-colors font-medium"
                        >
                            <FiArrowLeft className="w-3.5 h-3.5" />
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>
                </div>
            }
        >
            <LoginForm />
        </Suspense>
    );
}
