// src/context/AuthContext.js
"use client";

import { createContext, useState, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";

// Create the context
const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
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
    const login = async (username, password) => {
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const data = await res.json();

            if (data.success) {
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
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
