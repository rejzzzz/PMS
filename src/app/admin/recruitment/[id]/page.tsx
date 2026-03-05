// src/app/recruitment/[id]/page.js
"use client";

import { useState, useEffect, useMemo, use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import useSWR from "swr";
import Layout from "@/components/Layout";
import AddRoundModal from "@/components/AddRoundModal";
import StudentRoundTable from "@/components/StudentRoundTable";
import EmailNotificationModal from "@/components/EmailNotificationModal";
import EligibleStudentsModal from "@/components/EligibleStudentsModal";
import AddStudentsModal from "@/components/AddStudentsModal";
import AddStudentsToRoundModal from "@/components/AddStudentsToRoundModal";
import Link from "next/link";

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function RecruitmentProcessPage({
    params: paramsPromise,
}: {
    params: Promise<{ id: string }>;
}) {
    const params = use(paramsPromise);
    const id = params.id; // Process ID from URL
    const router = useRouter();

    // Fetch recruitment process with SWR
    const {
        data: processData,
        error: processError,
        isLoading: processLoading,
        mutate: mutateProcess,
    } = useSWR(`/api/recruitment/${id}`, fetcher, {
        revalidateOnFocus: false,
        dedupingInterval: 30000, // Cache for 30s
    });

    const process = processData?.data;

    const [selectedRound, setSelectedRound] = useState(null);
    const [isAddRoundModalOpen, setIsAddRoundModalOpen] = useState(false);
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [activeRound, setActiveRound] = useState(null);
    const [isEligibleStudentsModalOpen, setIsEligibleStudentsModalOpen] =
        useState(false);
    const [isAddStudentsModalOpen, setIsAddStudentsModalOpen] = useState(false);

    // Fetch eligible students only when we have the EOI ID
    const eoiId = process?.eoi;
    const { data: applicantsData } = useSWR(
        eoiId ? `/api/eoi/${eoiId}/applicants` : null,
        fetcher,
        {
            revalidateOnFocus: false,
            dedupingInterval: 60000,
        },
    );
    const eligibleStudents = applicantsData?.data || [];

    // Set active round when process loads
    useEffect(() => {
        if (process && process.rounds) {
            const active = process.rounds.find((r) => r.status === "active");
            if (active) {
                setActiveRound(active);
                setSelectedRound(active._id);
            } else if (process.rounds.length > 0) {
                setActiveRound(process.rounds[0]);
                setSelectedRound(process.rounds[0]._id);
            }
        }
    }, [process]);

    const handleRoundSelection = (roundId) => {
        setSelectedRound(roundId);
        const round = process.rounds.find((r) => r._id === roundId);
        if (round) {
            setActiveRound(round);
        }
    };

    const handleAddRound = async (roundData) => {
        try {
            const response = await fetch(`/api/recruitment/${id}/rounds`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(roundData),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Round added successfully");
                mutateProcess(); // Refresh data
            } else {
                toast.error(data.message || "Failed to add round");
            }
        } catch (err) {
            console.error("Error adding round:", err);
            toast.error("An error occurred while adding the round");
        } finally {
            setIsAddRoundModalOpen(false);
        }
    };

    const handleSendNotifications = async (emailData) => {
        try {
            const response = await fetch(`/api/recruitment/notify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...emailData,
                    processId: id,
                    roundId: selectedRound,
                }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Notifications sent successfully");
                setIsEmailModalOpen(false);
                mutateProcess(); // Refresh data
            } else {
                toast.error(data.message || "Failed to send notifications");
            }
        } catch (err) {
            console.error("Error sending notifications:", err);
            toast.error("An error occurred while sending notifications");
        }
    };

    const handleDeleteProcess = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this recruitment process? This action cannot be undone.",
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`/api/recruitment/${id}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Recruitment process deleted successfully");
                router.push("/admin/recruitment");
            } else {
                toast.error(data.message || "Failed to delete process");
            }
        } catch (err) {
            console.error("Error deleting process:", err);
            toast.error("An error occurred while deleting the process");
        }
    };

    const getCurrentRound = () => {
        if (!process || !process.rounds || process.rounds.length === 0)
            return null;
        return (
            process.rounds.find((round) => round._id === selectedRound) ||
            process.rounds[0]
        );
    };

    if (processLoading) {
        return (
            <Layout>
                <div className="animate-pulse p-8 bg-gray-100 rounded-lg">
                    <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
                    <div className="h-24 bg-gray-200 rounded mb-6"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </Layout>
        );
    }

    if (processError) {
        return (
            <Layout>
                <div className="p-8 bg-red-100 text-red-800 rounded-lg">
                    <h2 className="text-xl font-bold mb-3">
                        Error Loading Process
                    </h2>
                    <p>{processError?.message || "An error occurred"}</p>
                    <div className="mt-4">
                        <button
                            onClick={() => mutateProcess()}
                            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                        >
                            Try Again
                        </button>
                        <Link href="/admin/recruitment">
                            <button className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 ml-2">
                                Back to List
                            </button>
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    if (!process) {
        return (
            <Layout>
                <div className="p-8 bg-yellow-100 text-yellow-800 rounded-lg">
                    <h2 className="text-xl font-bold mb-3">
                        Process Not Found
                    </h2>
                    <p>
                        The recruitment process you are looking for cannot be
                        found.
                    </p>
                    <div className="mt-4">
                        <Link href="/admin/recruitment">
                            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                Back to List
                            </button>
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    const round = getCurrentRound();
    const currentRoundIndex = process?.rounds?.findIndex(
        (r) => r._id === round?._id,
    );
    const futureRounds =
        currentRoundIndex !== -1
            ? process?.rounds?.slice(currentRoundIndex + 1)
            : [];

    return (
        <Layout>
            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-3xl font-bold text-gray-800">
                        {process.drive?.company?.name} - {process.drive?.type}
                    </h1>
                    <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                            process.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                        }`}
                    >
                        • {process.status}
                    </span>
                </div>

                <div className="mb-6">
                    <button
                        onClick={() => setIsAddRoundModalOpen(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Add Round
                    </button>
                    <Link href="/admin/recruitment">
                        <button className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 ml-2">
                            Back to List
                        </button>
                    </Link>
                    <button
                        onClick={handleDeleteProcess}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 ml-2"
                    >
                        Delete Process
                    </button>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    Recruitment Rounds
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Rounds navigation */}
                    <div className="md:col-span-3">
                        <div className="bg-white shadow-md rounded-lg p-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3">
                                Rounds
                            </h3>
                            <nav className="space-y-1">
                                {process.rounds.map((round) => (
                                    <button
                                        key={round._id}
                                        onClick={() =>
                                            handleRoundSelection(round._id)
                                        }
                                        className={`w-full text-left px-3 py-2 rounded-md flex items-center justify-between ${
                                            selectedRound === round._id
                                                ? "bg-blue-100 text-blue-800"
                                                : "text-gray-700 hover:bg-gray-100"
                                        }`}
                                    >
                                        <span>{round.name}</span>
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${
                                                round.status === "active"
                                                    ? "bg-green-100 text-green-800"
                                                    : round.status ===
                                                        "completed"
                                                      ? "bg-blue-100 text-blue-800"
                                                      : "bg-gray-100 text-gray-800"
                                            }`}
                                        >
                                            {round.status}
                                        </span>
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>

                    {/* Selected round details */}
                    <div className="md:col-span-9">
                        {round ? (
                            <div className="space-y-6">
                                <div className="bg-white shadow-md rounded-lg p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-xl font-semibold text-gray-800">
                                            {round.name}
                                        </h3>
                                        <span
                                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                                                round.status === "active"
                                                    ? "bg-green-100 text-green-800"
                                                    : round.status ===
                                                        "completed"
                                                      ? "bg-blue-100 text-blue-800"
                                                      : "bg-gray-100 text-gray-800"
                                            }`}
                                        >
                                            {round.status}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Total Students:{" "}
                                                {round.students.length}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Shortlisted:{" "}
                                                {
                                                    round.students.filter(
                                                        (s) =>
                                                            s.status ===
                                                            "shortlisted",
                                                    ).length
                                                }
                                            </p>
                                        </div>

                                        <div className="flex justify-end space-x-2">
                                            <button
                                                onClick={() =>
                                                    setIsEmailModalOpen(true)
                                                }
                                                className="px-3 py-1 bg-purple-100 text-purple-800 rounded-md text-sm hover:bg-purple-200"
                                            >
                                                Send Notifications
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setIsEligibleStudentsModalOpen(
                                                        true,
                                                    )
                                                }
                                                className="px-3 py-1 bg-green-100 text-green-800 rounded-md text-sm hover:bg-green-200"
                                            >
                                                Add Eligible Students
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setIsAddStudentsModalOpen(
                                                        true,
                                                    )
                                                }
                                                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-md text-sm hover:bg-blue-200"
                                            >
                                                Add Students Manually
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <StudentRoundTable
                                    students={round.students}
                                    processId={id}
                                    roundId={round._id}
                                    roundType={round.type}
                                    roundStatus={round.status}
                                    isReadOnly={round.status === "completed"}
                                    onRefresh={mutateProcess}
                                    futureRounds={futureRounds.map((r) => ({
                                        id: r._id,
                                        name: r.name,
                                    }))}
                                />
                            </div>
                        ) : (
                            <div className="bg-yellow-50 p-6 rounded-md">
                                <p className="text-yellow-800">
                                    No round selected. Please select a round
                                    from the list to view details.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isAddRoundModalOpen && (
                <AddRoundModal
                    isOpen={isAddRoundModalOpen}
                    onClose={() => setIsAddRoundModalOpen(false)}
                    onSubmit={handleAddRound}
                />
            )}

            {isEmailModalOpen && round && (
                <EmailNotificationModal
                    isOpen={isEmailModalOpen}
                    onClose={() => setIsEmailModalOpen(false)}
                    onSubmit={handleSendNotifications}
                    processId={id}
                    roundId={round._id}
                    roundName={round.name}
                    companyName={process.drive?.company?.name}
                    jobTitle={process.drive?.type}
                    round={round}
                />
            )}

            {isEligibleStudentsModalOpen && round && (
                <EligibleStudentsModal
                    isOpen={isEligibleStudentsModalOpen}
                    onClose={() => setIsEligibleStudentsModalOpen(false)}
                    processId={id}
                    roundId={round._id}
                    onStudentsAdded={mutateProcess}
                />
            )}

            {isAddStudentsModalOpen && round && (
                <AddStudentsToRoundModal
                    isOpen={isAddStudentsModalOpen}
                    onClose={() => setIsAddStudentsModalOpen(false)}
                    processId={id}
                    roundId={round._id}
                    onStudentsAdded={mutateProcess}
                />
            )}
        </Layout>
    );
}
