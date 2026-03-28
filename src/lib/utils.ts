// src/lib/utils.js
"use client";
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

// Hook for fetching data with SWR caching
export function useFetch(url: string) {
    const { data, error, isLoading } = useSWR(url, fetcher, {
        revalidateOnFocus: false, // Don't refetch when window regains focus
        revalidateOnReconnect: false, // Don't refetch on reconnect
        dedupingInterval: 60000, // Deduplicate requests within 60s
    });

    return {
        data,
        error,
        loading: isLoading,
    };
}

export function formatDate(dateString: string | Date | null | undefined) {
    if (!dateString) return "N/A";
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch {
        return "Invalid Date";
    }
}
