// src/context/DataContext.js
"use client";

import { createContext, useContext, ReactNode } from "react";
import useSWR from "swr";

export interface DataContextType {
    students: any[];
    studentsLoading: boolean;
    studentsError: any;
    studentsRefresh: any;
    companies: any[];
    companiesLoading: boolean;
    companiesError: any;
    companiesRefresh: any;
    eois: any[];
    eoisLoading: boolean;
    eoisError: any;
    eoisRefresh: any;
    processes: any[];
    processesLoading: boolean;
    processesError: any;
    processesRefresh: any;
}

const DataContext = createContext<DataContextType | null>(null);

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function DataProvider({ children }: { children: ReactNode }) {
    // Cache all main data globally
    const studentsData = useSWR("/api/students", fetcher, {
        revalidateOnFocus: false,
        dedupingInterval: 60000,
    });

    const companiesData = useSWR("/api/companies", fetcher, {
        revalidateOnFocus: false,
        dedupingInterval: 60000,
    });

    const eoiData = useSWR("/api/drive", fetcher, {
        revalidateOnFocus: false,
        dedupingInterval: 2000, // Reduced from 60000 to allow faster updates
    });

    const recruitmentData = useSWR("/api/recruitment", fetcher, {
        revalidateOnFocus: false,
        dedupingInterval: 60000,
    });

    const value = {
        // Students
        students: studentsData.data?.data || [],
        studentsLoading: studentsData.isLoading,
        studentsError: studentsData.error,
        studentsRefresh: studentsData.mutate,

        // Companies
        companies: companiesData.data?.data || [],
        companiesLoading: companiesData.isLoading,
        companiesError: companiesData.error,
        companiesRefresh: companiesData.mutate,

        // EOIs
        eois: eoiData.data?.data || [],
        eoisLoading: eoiData.isLoading,
        eoisError: eoiData.error,
        eoisRefresh: eoiData.mutate,

        // Recruitment Processes
        processes: recruitmentData.data?.data || [],
        processesLoading: recruitmentData.isLoading,
        processesError: recruitmentData.error,
        processesRefresh: recruitmentData.mutate,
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
