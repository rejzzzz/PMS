import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import mongoose from "mongoose";

/**
 * Checks if the current request is from an authenticated admin.
 * Returns the session if authorized, or a NextResponse error if not.
 */
export async function requireAdmin(): Promise<
    { session: any /* eslint-disable-line @typescript-eslint/no-explicit-any */; error?: never } | { session?: never; error: NextResponse }
> {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return {
            error: NextResponse.json(
                { success: false, message: "Authentication required" },
                { status: 401 }
            ),
        };
    }
    if (session.user.role !== "admin") {
        return {
            error: NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            ),
        };
    }
    return { session };
}

/**
 * Checks if the current request is from any authenticated user.
 * Returns the session if authorized, or a NextResponse error if not.
 */
export async function requireAuth(): Promise<
    { session: any /* eslint-disable-line @typescript-eslint/no-explicit-any */; error?: never } | { session?: never; error: NextResponse }
> {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return {
            error: NextResponse.json(
                { success: false, message: "Authentication required" },
                { status: 401 }
            ),
        };
    }
    return { session };
}

/**
 * Validates a string is a valid MongoDB ObjectId.
 */
export function isValidObjectId(id: string): boolean {
    return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Returns a safe error message for API responses.
 * Never leaks internal details like stack traces or DB schema info.
 */
export function safeErrorMessage(error: unknown): string {
    if (error instanceof mongoose.Error.ValidationError) {
        return "Validation failed: " + Object.values(error.errors)
            .map((e) => e.message)
            .join(", ");
    }
    // For duplicate key errors
    if (typeof error === "object" && error !== null && "code" in error && (error as any /* eslint-disable-line @typescript-eslint/no-explicit-any */).code === 11000) {
        return "A record with this value already exists";
    }
    return "Internal server error";
}

/**
 * Returns a 400 response for invalid ObjectId parameters.
 */
export function invalidIdResponse(paramName = "ID"): NextResponse {
    return NextResponse.json(
        { success: false, message: `Invalid ${paramName} format` },
        { status: 400 }
    );
}
