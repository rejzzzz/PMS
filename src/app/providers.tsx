"use client";

import { SessionProvider } from "next-auth/react";
import { DataProvider } from "@/context/DataContext";
import { ThemeProvider } from "@/context/ThemeContext";

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider>
            <SessionProvider>
                <DataProvider>{children}</DataProvider>
            </SessionProvider>
        </ThemeProvider>
    );
}
