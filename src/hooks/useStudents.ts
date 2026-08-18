// src/hooks/useStudents.ts
import useSWR from "swr";
import { studentService } from "@/services/studentService";
import { IStudentData, IStudentQueryFilters } from "@/types/student";

export function useStudents(filters?: IStudentQueryFilters) {
    const paramsKey = JSON.stringify(filters || {});
    
    const { data, error, isLoading, mutate } = useSWR(
        ["/api/students", paramsKey],
        () => studentService.getStudents(filters)
    );

    return {
        students: (data?.data as IStudentData[]) || [],
        total: data?.total || 0,
        page: data?.page || 1,
        totalPages: data?.totalPages || 1,
        isLoading,
        isError: error,
        mutate,
    };
}
