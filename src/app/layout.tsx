"use client";

// src/app/layout.js
import { SessionProvider } from "next-auth/react";
import { DataProvider } from "@/context/DataContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={inter.className}>
                <ThemeProvider>
                    <SessionProvider>
                        <DataProvider>{children}</DataProvider>
                    </SessionProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
