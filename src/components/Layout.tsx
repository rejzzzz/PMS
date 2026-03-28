import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "@/context/ThemeContext";

export default function Layout({ children }) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const { isDark, toggleTheme } = useTheme();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const handleLogout = async () => {
        await signOut({ redirect: true, callbackUrl: "/login" });
    };

    // Close dropdown on route change
    useEffect(() => {
        setIsDropdownOpen(false);
    }, [pathname]);

    // Close dropdown on outside click or escape key
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        const handleEscapeKey = (event) => {
            if (event.key === "Escape") {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscapeKey);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscapeKey);
        };
    }, []);

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-gray-50 transition-colors duration-300">
            {/* Header */}
            <header className="flex-shrink-0 bg-white shadow-sm border-b border-gray-200 transition-colors duration-300 z-10">
                <div className="w-full px-4 sm:px-6 py-3 flex justify-between items-center">
                    <div className="flex items-center">
                        <Link href="/">
                            <div className="flex items-center">
                                <Image
                                    src="/logo.png" // Path relative to the public directory
                                    alt="College Logo"
                                    width={40}
                                    height={40}
                                    priority
                                    className="h-10 w-auto"
                                />
                                <span className="ml-3 text-xl font-semibold text-gray-800">
                                    Placement Cell
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Email and dropdown menu */}
                    <div className="flex items-center gap-3">
                        {session?.user && (
                            <>
                                <span className="text-sm text-gray-600">
                                    {session.user.email}
                                </span>
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        className="p-2 rounded-lg transition-colors duration-200 hover:bg-gray-100 relative"
                                        aria-label="Open menu"
                                        aria-haspopup="menu"
                                        aria-expanded={isDropdownOpen}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                            className="w-5 h-5 text-gray-600"
                                        >
                                            <path d="M12 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM12 13a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM12 18a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                        </svg>
                                    </button>

                                    {isDropdownOpen && (
                                        <div
                                            className="absolute right-0 mt-2 w-48 rounded-lg border border-gray-200 bg-white shadow-lg z-50"
                                            role="menu"
                                        >
                                            <button
                                                onClick={() => {
                                                    toggleTheme();
                                                    setIsDropdownOpen(false);
                                                }}
                                                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50 border-b border-gray-100"
                                                role="menuitem"
                                            >
                                                {isDark ? (
                                                    <>
                                                        <span>Light mode</span>
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            viewBox="0 0 24 24"
                                                            fill="currentColor"
                                                            className="w-4 h-4 text-yellow-500"
                                                        >
                                                            <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75ZM7.5 12a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM18.894 6.166a.75.75 0 0 0-1.06-1.06l-1.591 1.59a.75.75 0 1 0 1.06 1.061l1.591-1.59ZM21.75 12a.75.75 0 0 1-.75.75h-2.25a.75.75 0 0 1 0-1.5H21a.75.75 0 0 1 .75.75ZM17.834 18.894a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 1 0-1.061 1.06l1.59 1.591ZM12 18a.75.75 0 0 1 .75.75V21a.75.75 0 0 1-1.5 0v-2.25A.75.75 0 0 1 12 18ZM7.758 17.303a.75.75 0 0 0-1.061-1.06l-1.591 1.59a.75.75 0 0 0 1.06 1.061l1.591-1.59ZM6 12a.75.75 0 0 1-.75.75H3a.75.75 0 0 1 0-1.5h2.25A.75.75 0 0 1 6 12ZM6.697 7.757a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 0 0-1.061 1.06l1.59 1.591Z" />
                                                        </svg>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>Dark mode</span>
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            viewBox="0 0 24 24"
                                                            fill="currentColor"
                                                            className="w-4 h-4 text-gray-600"
                                                        >
                                                            <path fillRule="evenodd" d="M9.528 1.718a.75.75 0 0 1 .162.819A8.97 8.97 0 0 0 9 6a9 9 0 0 0 9 9 8.97 8.97 0 0 0 3.463-.69.75.75 0 0 1 .981.98 10.503 10.503 0 0 1-9.694 6.46c-5.799 0-10.5-4.7-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 0 1 .818.162Z" clipRule="evenodd" />
                                                        </svg>
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    setIsDropdownOpen(false);
                                                    await handleLogout();
                                                }}
                                                className="w-full px-4 py-3 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                                                role="menuitem"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 flex-shrink-0 bg-white border-r border-gray-200 overflow-y-auto transition-colors duration-300">
                    <nav className="mt-6 px-3">
                        <div className="space-y-1">
                            <Link
                                href={
                                    session?.user?.role === "admin"
                                        ? "/admin"
                                        : "/student"
                                }
                                className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${(pathname === "/admin" &&
                                    session?.user?.role === "admin") ||
                                    (pathname === "/student" &&
                                        session?.user?.role === "student")
                                    ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                    }`}
                            >
                                <span>Dashboard</span>
                            </Link>
                            {session?.user?.role === "admin" && (
                                <>
                                    <Link
                                        href="/admin/students"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith(
                                            "/admin/students",
                                        )
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Students</span>
                                    </Link>
                                    <Link
                                        href="/admin/drives"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith(
                                            "/admin/drives",
                                        ) ||
                                            pathname.startsWith("/admin/eoi")
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Drive Management</span>
                                    </Link>
                                    <Link
                                        href="/admin/companies"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith(
                                            "/admin/companies",
                                        )
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Companies</span>
                                    </Link>
                                    <Link
                                        href="/admin/recruitment"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith(
                                            "/admin/recruitment",
                                        )
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Recruitment</span>
                                    </Link>
                                    <Link
                                        href="/admin/create-eoi"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith(
                                            "/admin/create-eoi",
                                        )
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Create EOI</span>
                                    </Link>
                                    <Link
                                        href="/admin/forms"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith("/admin/forms")
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Forms</span>
                                    </Link>
                                    <Link
                                        href="/admin/reports"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith(
                                            "/admin/reports",
                                        )
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Reports</span>
                                    </Link>
                                    <Link
                                        href="/admin/settings"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith("/admin/settings")
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Settings</span>
                                    </Link>
                                </>
                            )}
                            {session?.user?.role === "student" && (
                                <>
                                    <Link
                                        href="/student/applications"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith(
                                            "/student/applications",
                                        )
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>My Applications</span>
                                    </Link>
                                    <Link
                                        href="/eoi"
                                        className={`px-3 py-2.5 rounded-lg flex items-center transition-all duration-200 ${pathname.startsWith("/eoi") &&
                                            !pathname.startsWith("/create-eoi")
                                            ? "bg-blue-50 text-blue-700 font-medium border-l-4 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            }`}
                                    >
                                        <span>Recruitment Drives</span>
                                    </Link>
                                </>
                            )}
                        </div>
                    </nav>
                </div>

                {/* Main Content Area */}
                <div className="flex flex-col flex-1 overflow-y-auto bg-gray-50 transition-colors duration-300">
                    <main className="flex-grow p-6">
                        {children}{" "}
                        {/* Page-specific content will be rendered here */}
                    </main>

                    {/* Footer */}
                    <footer className="flex-shrink-0 py-4 px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 border-t border-gray-200 bg-white transition-colors duration-300">
                        © {new Date().getFullYear()} Placement Cell - All rights
                        reserved.
                    </footer>
                </div>
            </div>
        </div>
    );
}
