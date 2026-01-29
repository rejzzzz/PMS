// src/app/reports/page.js
"use client";

import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Layout from "@/components/Layout";
import StudentReportView from "@/components/StudentReportView";
import StudentSelector from "@/components/StudentSelector";
import Link from "next/link";

export default function ReportsPage() {
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [studentReport, setStudentReport] = useState(null);

    // Fetch all students on component mount
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const response = await fetch("/api/students");
                const data = await response.json();
                if (data.success) {
                    setStudents(data.data);
                } else {
                    toast.error("Failed to load students");
                }
            } catch (error) {
                console.error("Error fetching students:", error);
                toast.error("Error loading students");
            }
        };

        fetchStudents();
    }, []);

    // Fetch student report when a student is selected
    const handleSelectStudent = async (studentId) => {
        setLoading(true);
        setStudentReport(null);

        try {
            const response = await fetch(`/api/reports/students/${studentId}`);
            const data = await response.json();

            if (data.success) {
                setStudentReport(data.data);
                setSelectedStudent(students.find((s) => s._id === studentId));
            } else {
                toast.error(data.message || "Failed to load student report");
            }
        } catch (error) {
            console.error("Error fetching student report:", error);
            toast.error("Error loading report data");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                            Student Placement Reports
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                            View detailed placement progress for individual students
                        </p>
                    </div>
                    <Link href="/reports/companies">
                        <button className="px-4 py-2 text-sm bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors shadow-sm">
                            Company Reports →
                        </button>
                    </Link>
                </div>
            </div>

            {/* Student Selector */}
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                    Select a Student
                </h2>
                <StudentSelector
                    students={students}
                    onSelectStudent={handleSelectStudent}
                />
            </div>

            {/* Student Report View */}
            {loading ? (
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 animate-pulse">
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-3"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-3"></div>
                </div>
            ) : studentReport ? (
                <StudentReportView
                    student={selectedStudent}
                    reportData={studentReport}
                />
            ) : null}
        </Layout>
    );
}
