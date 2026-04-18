// src/context/DataContext.js
"use client";

import { createContext, useContext, ReactNode } from "react";
import useSWR from "swr";
import type { SWRResponse } from "swr";
import { useSession } from "next-auth/react";

export interface Student {
    id: string;
    [key: string]: unknown;
}

export interface Company {
    id: string;
    [key: string]: unknown;
}

export interface EOI {
    id: string;
    [key: string]: unknown;
}

export interface Process {
    id: string;
    [key: string]: unknown;
}

export interface DataContextType {
    students: Student[];
    studentsLoading: boolean;
    studentsError: Error | null;
    studentsRefresh: () => Promise<Student[] | undefined>;
    companies: Company[];
    companiesLoading: boolean;
    companiesError: Error | null;
    companiesRefresh: () => Promise<Company[] | undefined>;
    eois: EOI[];
    eoisLoading: boolean;
    eoisError: Error | null;
    eoisRefresh: () => Promise<EOI[] | undefined>;
    processes: Process[];
    processesLoading: boolean;
    processesError: Error | null;
    processesRefresh: () => Promise<Process[] | undefined>;
}

interface ApiListResponse<T> {
    data?: T[];
}

const DataContext = createContext<DataContextType | null>(null);

async function fetcher<T>(url: string): Promise<ApiListResponse<T>> {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Request failed for ${url}: ${response.status}`);
    }

    return (await response.json()) as ApiListResponse<T>;
}

async function refreshList<T>(resource: SWRResponse<ApiListResponse<T>, Error>): Promise<T[] | undefined> {
    const payload = await resource.mutate();
    return payload?.data;
}

export function DataProvider({ children }: { children: ReactNode }) {
    const { status } = useSession();
    const isAuth = status === "authenticated";

    // Cache all main data globally
    const studentsData = useSWR<ApiListResponse<Student>, Error>(
        isAuth ? "/api/students" : null,
        fetcher<Student>,
        {
        revalidateOnFocus: false,
        dedupingInterval: 60000,
    });

    const companiesData = useSWR<ApiListResponse<Company>, Error>(
        isAuth ? "/api/companies" : null,
        fetcher<Company>,
        {
        revalidateOnFocus: false,
        dedupingInterval: 60000,
    });

    const eoiData = useSWR<ApiListResponse<EOI>, Error>(
        isAuth ? "/api/drive" : null,
        fetcher<EOI>,
        {
        revalidateOnFocus: false,
        dedupingInterval: 2000, // Reduced from 60000 to allow faster updates
    });

    const recruitmentData = useSWR<ApiListResponse<Process>, Error>(
        isAuth ? "/api/recruitment" : null,
        fetcher<Process>,
        {
        revalidateOnFocus: false,
        dedupingInterval: 60000,
    });

    const value: DataContextType = {
        // Students
        students: studentsData.data?.data || [],
        studentsLoading: studentsData.isLoading,
        studentsError: studentsData.error,
        studentsRefresh: () => refreshList(studentsData),

        // Companies
        companies: companiesData.data?.data || [],
        companiesLoading: companiesData.isLoading,
        companiesError: companiesData.error,
        companiesRefresh: () => refreshList(companiesData),

        // EOIs
        eois: eoiData.data?.data || [],
        eoisLoading: eoiData.isLoading,
        eoisError: eoiData.error,
        eoisRefresh: () => refreshList(eoiData),

        // Recruitment Processes
        processes: recruitmentData.data?.data || [],
        processesLoading: recruitmentData.isLoading,
        processesError: recruitmentData.error,
        processesRefresh: () => refreshList(recruitmentData),
    };

    return (
        <DataContext.Provider value={value}>{children}</DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error("useData must be used within DataProvider");
    }
    return context;
}

// Convenience hooks for specific data
export function useStudents() {
    const { students, studentsLoading, studentsError, studentsRefresh } =
        useData();
    return {
        data: students,
        loading: studentsLoading,
        error: studentsError,
        refresh: studentsRefresh,
    };
}

export function useCompanies() {
    const { companies, companiesLoading, companiesError, companiesRefresh } =
        useData();
    return {
        data: companies,
        loading: companiesLoading,
        error: companiesError,
        refresh: companiesRefresh,
    };
}

export function useDrives() {
    const { eois, eoisLoading, eoisError, eoisRefresh } = useData();
    return {
        data: eois,
        loading: eoisLoading,
        error: eoisError,
        refresh: eoisRefresh,
    };
}

// Backward compatibility alias
export function useEOIs() {
    return useDrives();
}

export function useProcesses() {
    const { processes, processesLoading, processesError, processesRefresh } =
        useData();
    return {
        data: processes,
        loading: processesLoading,
        error: processesError,
        refresh: processesRefresh,
    };
}
