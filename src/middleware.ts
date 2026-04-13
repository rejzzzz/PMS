// src/middleware.ts
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const isApiRoute = pathname.startsWith("/api");

    // Allow access to login and auth pages without authentication
    if (pathname === "/login" || pathname.startsWith("/api/auth")) {
        return NextResponse.next();
    }

    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    // Not logged in
    if (!token) {
        if (isApiRoute) {
            return NextResponse.json(
                { success: false, message: "Authentication required" },
                { status: 401 },
            );
        }

        const loginUrl = new URL("/login", req.url);
        return NextResponse.redirect(loginUrl);
    }

    // Authenticated but not admin
    if (token.role !== "admin") {
        if (isApiRoute) {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 },
            );
        }

        const loginUrl = new URL("/login", req.url);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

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
