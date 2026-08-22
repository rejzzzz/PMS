import { renderHook, waitFor } from "@testing-library/react";
import { useStudents } from "@/hooks/useStudents";
import { describe, it, expect, vi, beforeEach, Mock } from "vitest";
import useSWR from "swr";
import { studentService } from "@/services/studentService";

// Mock the external dependencies
vi.mock("swr");
vi.mock("@/services/studentService", () => ({
    studentService: {
        getStudents: vi.fn(),
    },
}));

describe("useStudents hook", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should return initial loading state", () => {
        (useSWR as Mock).mockReturnValue({
            data: undefined,
            error: undefined,
            isLoading: true,
            mutate: vi.fn(),
        });

        const { result } = renderHook(() => useStudents());

        expect(result.current.isLoading).toBe(true);
        expect(result.current.students).toEqual([]);
        expect(result.current.error).toBeUndefined();
    });

    it("should return data when fetch is successful", () => {
        const mockStudents = [{ id: "1", name: "John Doe", rollNumber: "R1" }];
        (useSWR as Mock).mockReturnValue({
            data: { data: mockStudents, total: 1, page: 1, totalPages: 1 },
            error: undefined,
            isLoading: false,
            mutate: vi.fn(),
        });

        const { result } = renderHook(() => useStudents());

        expect(result.current.isLoading).toBe(false);
        expect(result.current.students).toEqual(mockStudents);
        expect(result.current.error).toBeUndefined();
    });

    it("should pass correct filters to SWR key", () => {
        const filters = { status: "placed", branch: "CSE" };

        // Mock implementation to capture the key
        (useSWR as Mock).mockImplementation(() => ({
            data: [],
            error: undefined,
            isLoading: false,
            mutate: vi.fn(),
        }));

        renderHook(() => useStudents(filters));

        expect(useSWR).toHaveBeenCalledWith(
            ["/api/students", JSON.stringify(filters)],
            expect.any(Function),
        );
    });

    it("should handle errors", () => {
        const error = new Error("Failed to fetch");
        (useSWR as Mock).mockReturnValue({
            data: undefined,
            error,
            isLoading: false,
            mutate: vi.fn(),
        });

        const { result } = renderHook(() => useStudents());

        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe(error);
        expect(result.current.students).toEqual([]);
    });
});
