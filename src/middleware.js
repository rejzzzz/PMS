// src/middleware.js
import { NextResponse } from "next/server";

export function middleware(request) {
    const path = request.nextUrl.pathname;
    const isPublicPath = path === "/login";

    // Check for authentication token in cookies
    const authToken = request.cookies.get("authToken")?.value;

    // If we're on the login page and already have a token, redirect to home
    if (isPublicPath && authToken) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // Otherwise, proceed as normal
    return NextResponse.next();
}

// Specify which routes this middleware applies to
export const config = {
    matcher: ["/login"],
};
