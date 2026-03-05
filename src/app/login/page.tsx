"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

function LoginForm() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [devBypass, setDevBypass] = useState(false);
    const [devEmail, setDevEmail] = useState("");

    useEffect(() => {
        // Check if dev bypass is enabled via env or query param
        const isDev =
            process.env.NEXT_PUBLIC_DEV_MODE === "true" ||
            searchParams.get("dev") === "true";
        setDevBypass(isDev);
    }, [searchParams]);

    useEffect(() => {
        // Handle OAuth errors
        const errorParam = searchParams.get("error");
        if (errorParam) {
            setError(decodeURIComponent(errorParam));
        }

        if (status === "authenticated" && session?.user) {
            // Redirect authenticated users to appropriate dashboard based on role
            const redirectUrl =
                session.user.role === "admin" ? "/" : "/student";
            router.push(redirectUrl);
        }
    }, [status, session, router, searchParams]);

    const handleGoogleSignIn = async () => {
        try {
            setIsLoading(true);
            setError("");

            const result = await signIn("google", {
                redirect: false,
            });

            if (result?.error) {
                setError(result.error || "Failed to sign in with Google");
            }
        } catch (error) {
            console.error("Sign in error:", error);
            setError("An error occurred during sign in. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDevSignIn = async () => {
        if (!devEmail) {
            setError("Please enter an email");
            return;
        }

        try {
            setIsLoading(true);
            setError("");

            // In dev mode, simulate sign in with Google
            await signIn("google", {
                redirect: false,
                callbackUrl: "/",
            });
        } catch (error) {
            console.error("Dev sign in error:", error);
            setError("Dev sign in failed");
        } finally {
            setIsLoading(false);
        }
    };

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-xl text-gray-700">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Placement Cell
                    </h1>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Sign in with your Google account
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="rounded-md bg-red-50 p-4 border border-red-200">
                        <p className="text-sm font-medium text-red-800">
                            {error}
                        </p>
                    </div>
                )}

                <div className="mt-8 space-y-6">
                    {/* Google Sign In Button */}
                    <button
                        onClick={handleGoogleSignIn}
                        disabled={isLoading}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {isLoading ? (
                            <span className="flex items-center">
                                <svg
                                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    ></circle>
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    ></path>
                                </svg>
                                Signing in...
                            </span>
                        ) : (
                            "Sign in with Google"
                        )}
                    </button>

                    {/* Development Mode Bypass */}
                    {devBypass && (
                        <div className="mt-8 pt-8 border-t-2 border-gray-200">
                            <p className="text-center text-sm font-medium text-gray-700 mb-4">
                                Development Mode
                            </p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Dev Email (for testing):
                                    </label>
                                    <input
                                        type="email"
                                        value={devEmail}
                                        onChange={(e) =>
                                            setDevEmail(e.target.value)
                                        }
                                        placeholder="admin@test.com or student@test.com"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                    />
                                    <p className="mt-1 text-xs text-gray-500">
                                        Use emails containing &quot;admin&quot; for admin
                                        role, other emails for student role
                                    </p>
                                </div>

                                <button
                                    onClick={handleDevSignIn}
                                    disabled={isLoading}
                                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isLoading
                                        ? "Signing in..."
                                        : "Dev Sign In"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <p className="mt-8 text-center text-xs text-gray-500">
                    Only institutional email addresses are allowed to sign in.
                    <br />
                    If you don&apos;t have access, contact your administrator.
                </p>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-xl text-gray-700">Loading...</div>
            </div>
        }>
            <LoginForm />
        </Suspense>
    );
}
