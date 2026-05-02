// src/app/reports/page.js
"use client";

import Layout from "@/components/Layout";
import StudentSelector from "@/components/StudentSelector";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ReportsPage() {
    const router = useRouter();

    const handleSelectStudent = async (studentId) => {
        router.push(`/admin/reports/students/${studentId}`);
    };

    return (
        <Layout>
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-black">
                            Student Placement Reports
                        </h1>
                        <p className="text-black mt-2">
                            View detailed placement progress for individual
                            students
                        </p>
                    </div>
                    <Link href="/admin/reports/companies">
                        <button className="px-4 py-2 text-sm bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors shadow-sm">
                            Company Reports →
                        </button>
                    </Link>
                </div>
            </div>

            {/* Student Selector */}
            <div className="bg-(--color-background-light) shadow-md rounded-lg p-6 mb-6">
                <h2 className="text-xl font-semibold text-black mb-4">
                    Select a Student
                </h2>
                <StudentSelector onSelectStudent={handleSelectStudent} />
            </div>

        </Layout>
    );
}
