"use client";

// src/app/layout.js
import { SessionProvider } from "next-auth/react";
import { DataProvider } from "@/context/DataContext";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <SessionProvider>
                    <DataProvider>{children}</DataProvider>
                </SessionProvider>
            </body>
        </html>
    );
}
