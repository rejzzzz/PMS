import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

export default function Layout({ children }) {
    const pathname = usePathname();
    const { data: session } = useSession();

    const handleLogout = async () => {
        await signOut({ redirect: true, callbackUrl: "/login" });
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200">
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
                                <span className="ml-3 text-xl font-semibold text-gray-800">
                                    Placement Cell
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Add the logout section here */}
                    {session?.user && (
                        <div className="flex items-center">
                            <span className="mr-4 text-sm text-gray-600">
                                {session.user.email}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <div className="flex flex-col md:flex-row flex-1">
                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 bg-white border-r border-gray-200 md:min-h-screen md:sticky md:top-0">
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
                <main className="flex-grow p-6 bg-gray-50">
                    {children}{" "}
                    {/* Page-specific content will be rendered here */}
                </main>
            </div>

            {/* Footer */}
            <footer className="py-4 px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 border-t border-gray-200 bg-white">
                © {new Date().getFullYear()} Placement Cell - All rights
                reserved.
            </footer>
        </div>
    );
}
