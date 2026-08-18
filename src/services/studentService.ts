// src/services/studentService.ts
import { apiClient } from "@/lib/apiClient";
import { IStudentData, IStudentQueryFilters } from "@/types/student";

export const studentService = {
    async getStudents(filters?: IStudentQueryFilters) {
        const params = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, val]) => {
                if (val !== undefined && val !== null && val !== "" && val !== "All") {
                    params.append(key, String(val));
                }
            });
        }
        const queryString = params.toString();
        const url = `/api/students${queryString ? `?${queryString}` : ""}`;
        return apiClient<IStudentData[]>(url);
    },

    async getStudentById(id: string) {
        return apiClient<IStudentData>(`/api/students/${id}`);
    },

    async createStudent(data: Partial<IStudentData>) {
        return apiClient<IStudentData>("/api/students", {
            method: "POST",
            body: JSON.stringify(data),
            showSuccessToast: true,
            successMessage: "Student created successfully!",
        });
    },

    async updateStudent(id: string, data: Partial<IStudentData>) {
        return apiClient<IStudentData>(`/api/students/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
            showSuccessToast: true,
            successMessage: "Student updated successfully!",
        });
    },

    async deleteStudent(id: string) {
        return apiClient(`/api/students/${id}`, {
            method: "DELETE",
            showSuccessToast: true,
            successMessage: "Student deleted successfully!",
        });
    },
};
