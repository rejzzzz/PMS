// src/app/layout.tsx
import type { Metadata } from "next";
import Providers from "./providers";
import "./globals.css";

export const metadata: Metadata = {
    title: "Placement Cell Automation",
    description: "Placement management system for IIIT Sri City",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="antialiased bg-white text-slate-900">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
