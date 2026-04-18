"use client";

// src/app/layout.tsx
import { SessionProvider } from "next-auth/react";
import { DataProvider } from "@/context/DataContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="antialiased bg-white text-slate-900">
                <ThemeProvider>
                    <SessionProvider>
                        <DataProvider>{children}</DataProvider>
                    </SessionProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
