"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";
import Layout from "@/components/Layout";
import StudentReportView from "@/components/StudentReportView";

export default function StudentReportPage() {
    const params = useParams<{ id: string }>();
    const studentId = params?.id;

    const [student, setStudent] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */>(null);
    const [reportData, setReportData] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!studentId) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const [studentRes, reportRes] = await Promise.all([
                    fetch(`/api/students/${studentId}`),
                    fetch(`/api/reports/students/${studentId}`),
                ]);

                const [studentJson, reportJson] = await Promise.all([
                    studentRes.json(),
                    reportRes.json(),
                ]);

                if (!studentJson.success) {
                    toast.error(studentJson.message || "Failed to load student");
                    return;
                }

                if (!reportJson.success) {
                    toast.error(reportJson.message || "Failed to load report");
                    return;
                }

                setStudent(studentJson.data);
                setReportData(reportJson.data);
            } catch (error) {
                console.error("Error loading student report page:", error);
                toast.error("Error loading report data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [studentId]);

    return (
        <Layout>
            <div className="mb-6">
                <Link href="/admin/reports">
                    <button className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors">
                        ← Back to Student Reports
                    </button>
                </Link>
            </div>

            {loading ? (
                <div className="bg-(--color-background-light) shadow-md rounded-lg p-6 animate-pulse">
                    <div className="h-8 bg-(--color-background-light) rounded w-1/3 mb-4"></div>
                    <div className="h-4 bg-(--color-background-light) rounded w-full mb-3"></div>
                    <div className="h-4 bg-(--color-background-light) rounded w-full mb-3"></div>
                </div>
            ) : reportData && student ? (
                <StudentReportView student={student} reportData={reportData} />
            ) : (
                <div className="bg-(--color-background-light) shadow-md rounded-lg p-6 text-gray-700">
                    Unable to load report.
                </div>
            )}
        </Layout>
    );
}
