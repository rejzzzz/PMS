"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import { LoadingTable } from "@/components/LoadingSkeleton";

export default function StudentProfilePage() {
    const params = useParams();
    const router = useRouter();
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const res = await fetch(`/api/students/${params.id}`);
                const data = await res.json();
                if (data.success) {
                    setStudent(data.data);
                } else {
                    setError(data.message);
                }
            } catch (err) {
                setError("Failed to fetch student data");
            } finally {
                setLoading(false);
            }
        };
        fetchStudent();
    }, [params.id]);

    if (loading)
        return (
            <Layout>
                <LoadingTable />
            </Layout>
        );
    if (error)
        return (
            <Layout>
                <div className="text-red-600">{error}</div>
            </Layout>
        );
    if (!student)
        return (
            <Layout>
                <div>Student not found</div>
            </Layout>
        );

    const InfoRow = ({ label, value }) => (
        <div className="py-2">
            <dt className="text-xs font-medium text-gray-500">{label}</dt>
            <dd className="text-sm text-gray-900">{value ?? "N/A"}</dd>
        </div>
    );

    return (
        <Layout>
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <button
                        onClick={() => router.back()}
                        className="text-blue-600 hover:text-blue-800 mb-2 text-sm"
                    >
                        ← Back
                    </button>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {student.name}
                    </h1>
                    <p className="text-sm text-gray-600">
                        {student.rollNumber} • {student.branch} •{" "}
                        {student.passingOutYear}
                    </p>
                </div>
                {student.placed && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                        Placed
                    </span>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="bg-white shadow rounded-lg p-4">
                    <h2 className="text-lg font-semibold mb-3 border-b pb-2">
                        Basic Information
                    </h2>
                    <dl className="space-y-1">
                        <InfoRow label="Email" value={student.email} />
                        <InfoRow label="Mobile" value={student.mobile} />
                        <InfoRow label="Gender" value={student.gender} />
                        <InfoRow label="Caste" value={student.caste} />
                    </dl>
                </div>

                <div className="bg-white shadow rounded-lg p-4">
                    <h2 className="text-lg font-semibold mb-3 border-b pb-2">
                        Academic Details
                    </h2>
                    <dl className="space-y-1">
                        <InfoRow
                            label="CGPA"
                            value={student.cgpa?.toFixed(2)}
                        />
                        <InfoRow
                            label="Backlogs"
                            value={student.backlogs ?? 0}
                        />
                        <InfoRow
                            label="Attendance (%)"
                            value={student.attendance}
                        />
                        <InfoRow
                            label="Eligibility"
                            value={student.eligibility}
                        />
                        <InfoRow
                            label="Eligibility Status"
                            value={student.eligibilityStatus}
                        />
                    </dl>
                </div>

                <div className="bg-white shadow rounded-lg p-4">
                    <h2 className="text-lg font-semibold mb-3 border-b pb-2">
                        PET Status
                    </h2>
                    <dl className="space-y-1">
                        <InfoRow
                            label="PET T1"
                            value={student.petStatuses?.t1 ? "Yes" : "No"}
                        />
                        <InfoRow
                            label="PET T2"
                            value={student.petStatuses?.t2 ? "Yes" : "No"}
                        />
                        <InfoRow
                            label="PET T3"
                            value={student.petStatuses?.t3 ? "Yes" : "No"}
                        />
                        <InfoRow label="PET T1 Details" value={student.petT1} />
                    </dl>
                </div>

                <div className="bg-white shadow rounded-lg p-4 lg:col-span-2">
                    <h2 className="text-lg font-semibold mb-3 border-b pb-2">
                        Placement Details
                    </h2>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
                        <InfoRow
                            label="Placement Opted"
                            value={student.placementOpted ? "Yes" : "No"}
                        />
                        <InfoRow
                            label="Placed"
                            value={student.placed ? "Yes" : "No"}
                        />
                        <InfoRow
                            label="SLP Only"
                            value={student.slpOnly ? "Yes" : "No"}
                        />
                        <InfoRow
                            label="FTE Only"
                            value={student.fteOnly ? "Yes" : "No"}
                        />
                        <InfoRow
                            label="SLP to FTE"
                            value={student.slpFte ? "Yes" : "No"}
                        />
                        <InfoRow label="On/Off Campus" value={student.onOff} />
                        <InfoRow label="Stipend" value={student.stipend} />
                        <InfoRow label="CTC" value={student.ctc} />
                        <InfoRow
                            label="Second Offer"
                            value={student.offer2 ? "Yes" : "No"}
                        />
                        <InfoRow label="CTC 2" value={student.ctc2} />
                        <InfoRow
                            label="SLP NOC"
                            value={student.slpNoc ? "Yes" : "No"}
                        />
                        <InfoRow
                            label="LOR Applied"
                            value={student.lorApplied ? "Yes" : "No"}
                        />
                    </dl>
                </div>

                {student.offers && student.offers.length > 0 && (
                    <div className="bg-white shadow rounded-lg p-4">
                        <h2 className="text-lg font-semibold mb-3 border-b pb-2">
                            Offers ({student.offers.length})
                        </h2>
                        <div className="space-y-3">
                            {student.offers.map((offer, idx) => (
                                <div
                                    key={idx}
                                    className="border-l-4 border-blue-500 pl-3 py-1"
                                >
                                    <p className="text-sm font-medium">
                                        {offer.company?.name ||
                                            offer.company ||
                                            "N/A"}
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        {offer.type} • ₹
                                        {offer.ctc || offer.stipend || "N/A"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
