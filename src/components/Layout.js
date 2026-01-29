import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Layout({ children }) {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    return (
        <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 shadow">
                <div className="container mx-auto px-4 py-3 flex justify-between items-center">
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
                                <span className="ml-3 text-xl font-semibold text-gray-900 dark:text-white">
                                    Placement Cell Admin
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Add the logout section here */}
                    {user && (
                        <div className="flex items-center">
                            <span className="mr-4 text-sm text-gray-700 dark:text-gray-300">
                                {user.username}
                            </span>
                            <button
                                onClick={logout}
                                className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <div className="flex flex-col md:flex-row flex-1">
                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 bg-gray-800 md:h-screen md:sticky md:top-16">
                    <nav className="mt-6 px-2">
                        <div className="space-y-1">
                            <Link
                                href="/"
                                className={`px-3 py-2 rounded-md flex items-center ${pathname === "/"
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-300 hover:bg-gray-700"
                                    }`}
                            >
                                <span>Dashboard</span>
                            </Link>
                            <Link
                                href="/students"
                                className={`px-3 py-2 rounded-md flex items-center ${pathname.startsWith("/students")
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-300 hover:bg-gray-700"
                                    }`}
                            >
                                <span>Students</span>
                            </Link>
                            <Link
                                href="/eoi"
                                className={`px-3 py-2 rounded-md flex items-center ${pathname.startsWith("/eoi") &&
                                        !pathname.startsWith("/create-eoi")
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-300 hover:bg-gray-700"
                                    }`}
                            >
                                <span>EOI Management</span>
                            </Link>
                            <Link
                                href="/companies"
                                className={`px-3 py-2 rounded-md flex items-center ${pathname.startsWith("/companies")
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-300 hover:bg-gray-700"
                                    }`}
                            >
                                <span>Companies</span>
                            </Link>
                            <Link
                                href="/recruitment"
                                className={`px-3 py-2 rounded-md flex items-center ${pathname.startsWith("/recruitment")
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-300 hover:bg-gray-700"
                                    }`}
                            >
                                <span>Recruitment</span>
                            </Link>
                            <Link
                                href="/create-eoi"
                                className={`px-3 py-2 rounded-md flex items-center ${pathname.startsWith("/create-eoi")
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-300 hover:bg-gray-700"
                                    }`}
                            >
                                <span>Create EOI</span>
                            </Link>
                            <Link
                                href="/reports"
                                className={`px-3 py-2 rounded-md flex items-center ${pathname.startsWith("/reports")
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-300 hover:bg-gray-700"
                                    }`}
                            >
                                <span>Reports</span>
                            </Link>
                        </div>
                    </nav>
                </div>

                {/* Main Content Area */}
                <main className="flex-grow p-6">
                    {children}{" "}
                    {/* Page-specific content will be rendered here */}
                </main>
            </div>

            {/* Footer */}
            <footer className="py-4 px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
                © {new Date().getFullYear()} Placement Cell - All rights
                reserved.
            </footer>
        </div>
    );
}
