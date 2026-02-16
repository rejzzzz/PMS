// src/middleware.js
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        // Add custom middleware logic here if needed
        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                const { pathname } = req.nextUrl;

                // Allow access to login and auth pages without authentication
                if (pathname === "/login" || pathname.startsWith("/api/auth")) {
                    return true;
                }

                // Require authentication for all other pages
                if (!token) {
                    return false;
                }

                // Admin-only routes (if you have any)
                if (pathname.startsWith("/admin") && token.role !== "admin") {
                    return false;
                }

                // Allow access to all other authenticated routes
                return true;
            },
        },
        pages: {
            signIn: "/login",
        },
    },
);

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api/auth (NextAuth API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public (public files)
         */
        "/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)",
    ],
};
