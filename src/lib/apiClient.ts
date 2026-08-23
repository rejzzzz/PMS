// src/lib/apiClient.ts
import { toast } from "react-toastify";

export interface ApiResponse<T = any /* eslint-disable-line @typescript-eslint/no-explicit-any */> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
    total?: number;
    page?: number;
    totalPages?: number;
}

export async function apiClient<T = any /* eslint-disable-line @typescript-eslint/no-explicit-any */>(
    url: string,
    options?: RequestInit & { showSuccessToast?: boolean; successMessage?: string }
): Promise<ApiResponse<T>> {
    const { showSuccessToast, successMessage, ...fetchOptions } = options || {};

    try {
        const { headers, ...restFetchOptions } = fetchOptions;
        const res = await fetch(url, {
            headers: {
                "Content-Type": "application/json",
                ...(headers || {}),
            },
            ...restFetchOptions,
        });

        const data: ApiResponse<T> = await res.json();

        if (!res.ok || !data.success) {
            const errMsg = data.message || data.error || `Request failed with status ${res.status}`;
            toast.error(errMsg);
            throw new Error(errMsg);
        }

        if (showSuccessToast) {
            toast.success(successMessage || data.message || "Operation successful!");
        }

        return data;
    } catch (error: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
        if (!error.message?.includes("Request failed")) {
            toast.error(error.message || "Network error. Please try again.");
        }
        throw error;
    }
}
