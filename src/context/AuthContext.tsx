// src/context/AuthContext.js
"use client";

import { createContext, useState, useContext, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

export interface User {
    username: string | null;
    role: string | null;
}

export interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
}

interface LoginResponse {
    success: boolean;
    token?: string;
    role?: string;
}

// Create the context
const AuthContext = createContext<AuthContextType | null>(null);

function parseLoginResponse(payload: unknown): LoginResponse {
    if (payload && typeof payload === "object" && "success" in payload) {
        const candidate = payload as Record<string, unknown>;
        return {
            success: candidate.success === true,
            token: typeof candidate.token === "string" ? candidate.token : undefined,
            role: typeof candidate.role === "string" ? candidate.role : undefined,
        };
    }

    return { success: false };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Check authentication status on initial load
    useEffect(() => {
        const checkAuth = () => {
            try {
                // Safe check for browser environment
                if (typeof window !== "undefined") {
                    const token = localStorage.getItem("authToken");
                    const username = localStorage.getItem("username");
                    const role = localStorage.getItem("role");

                    if (token) {
                        setUser({ username, role });
                    } else {
                        setUser(null);
                    }
                }
            } catch (error) {
                console.error("Auth check failed:", error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    // Login function
    const login = async (username: string, password: string) => {
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (!res.ok) {
                return false;
            }

            const rawData: unknown = await res.json();
            const data = parseLoginResponse(rawData);

            if (data.success && data.token && data.role) {
                // Save to localStorage
                localStorage.setItem("authToken", data.token);
                localStorage.setItem("username", username);
                localStorage.setItem("role", data.role);

                // Update state
                setUser({ username, role: data.role });
                return true;
            }
            return false;
        } catch (error) {
            console.error("Login error:", error);
            return false;
        }
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        setUser(null);
        router.push("/login");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook to use the auth context
export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === null) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
