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
    const rounds = useMemo(() => process?.rounds ?? [], [process]);

    const [selectedRound, setSelectedRound] = useState(null);
    const [isAddRoundModalOpen, setIsAddRoundModalOpen] = useState(false);
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [isEligibleStudentsModalOpen, setIsEligibleStudentsModalOpen] =
        useState(false);
    const [isAddStudentsModalOpen, setIsAddStudentsModalOpen] = useState(false);
    const [activeWorkspaceTab, setActiveWorkspaceTab] =
        useState("students");
    const [editingRoundId, setEditingRoundId] = useState<string | null>(null);
    const [editingRoundName, setEditingRoundName] = useState("");
    const [renamingRound, setRenamingRound] = useState(false);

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
        if (process && rounds.length > 0) {
            const active = rounds.find((r) => r.status === "active");
            if (active) {
                setSelectedRound(active._id);
            } else {
                setSelectedRound(rounds[0]._id);
            }
        }
    }, [process, rounds]);

    const handleRoundSelection = (roundId) => {
        setSelectedRound(roundId);
        setActiveWorkspaceTab("students");
    };

    const getShortlistedCount = (roundData) =>
        (roundData?.students || []).filter((studentRecord) =>
            ["shortlisted", "selected"].includes(studentRecord.status),
        ).length;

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

    const startRenameRound = (roundItem: any) => {
        setEditingRoundId(roundItem._id);
        setEditingRoundName(roundItem.name || "");
    };

    const cancelRenameRound = () => {
        setEditingRoundId(null);
        setEditingRoundName("");
    };

    const handleRenameRound = async () => {
        if (!editingRoundId) return;

        const name = editingRoundName.trim();
        if (!name) {
            toast.info("Round name cannot be empty");
            return;
        }

        try {
            setRenamingRound(true);
            const response = await fetch(`/api/recruitment/${id}/rounds`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roundId: editingRoundId,
                    name,
                }),
            });
            const data = await response.json();
            if (data.success) {
                toast.success("Round renamed successfully");
                cancelRenameRound();
                mutateProcess();
            } else {
                toast.error(data.message || "Failed to rename round");
            }
        } catch (error) {
            console.error("Error renaming round:", error);
            toast.error("Failed to rename round");
        } finally {
            setRenamingRound(false);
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
                router.push("/admin/drives");
            } else {
                toast.error(data.message || "Failed to delete process");
            }
        } catch (err) {
            console.error("Error deleting process:", err);
            toast.error("An error occurred while deleting the process");
        }
    };

    const processMetrics = useMemo(() => {
        const completedRounds = rounds.filter(
            (roundItem) => roundItem.status === "completed",
        ).length;
        const activeRoundName =
            rounds.find((roundItem) => roundItem.status === "active")?.name ||
            "No active round";

        return {
            totalRounds: rounds.length,
            completedRounds,
            activeRoundName,
            applicantsCount: eligibleStudents.length,
        };
    }, [eligibleStudents.length, rounds]);

    const round = useMemo(() => {
        if (rounds.length === 0) return null;
        return (
            rounds.find((roundItem) => roundItem._id === selectedRound) ||
            rounds[0]
        );
    }, [rounds, selectedRound]);

    const currentRoundIndex = rounds.findIndex((r) => r._id === round?._id);
    const futureRounds =
        currentRoundIndex !== -1 ? rounds.slice(currentRoundIndex + 1) : [];
    const previousRound =
        currentRoundIndex > 0 ? rounds[currentRoundIndex - 1] : null;
    const nextRound =
        currentRoundIndex !== -1 && currentRoundIndex < rounds.length - 1
            ? rounds[currentRoundIndex + 1]
            : null;

    const roundStatusBreakdown = useMemo(() => {
        if (!round?.students?.length) return [];

        const counts = round.students.reduce((acc, studentRecord) => {
            const status = studentRecord.status || "pending";
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(counts).sort(([, a], [, b]) => b - a);
    }, [round]);

    const workspaceTabs = [
        { key: "students", label: "Students" },
        { key: "eligibility", label: "Eligibility" },
        { key: "communication", label: "Communication" },
        { key: "activity", label: "Activity" },
    ];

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
                        <Link href="/admin/drives">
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
                        <Link href="/admin/drives">
                            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                Back to List
                            </button>
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-6">
                <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 md:p-6 space-y-4">
                    <div className="text-sm text-gray-600 font-mono bg-gray-100 py-1.5 px-3 rounded-md inline-flex items-center border border-gray-200">
                        <Link
                            href="/admin/drives"
                            className="hover:text-blue-600 hover:underline text-gray-500"
                        >
                            drives
                        </Link>
                        <span className="mx-2 text-gray-400">/</span>
                        <span className="font-semibold text-gray-700">{id}</span>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">
                                {process.drive?.company?.name} - {process.drive?.type}
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Drive workspace for round operations and student progression.
                            </p>
                        </div>
                        <span
                            className={`px-3 py-1 rounded-full text-sm font-medium w-fit ${
                                process.status === "active"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                            }`}
                        >
                            • {process.status}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                Active Round
                            </p>
                            <p className="text-sm font-semibold text-gray-800 mt-1 truncate">
                                {processMetrics.activeRoundName}
                            </p>
                        </div>
                        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                Total Rounds
                            </p>
                            <p className="text-sm font-semibold text-gray-800 mt-1">
                                {processMetrics.totalRounds}
                            </p>
                        </div>
                        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                Completed
                            </p>
                            <p className="text-sm font-semibold text-gray-800 mt-1">
                                {processMetrics.completedRounds}
                            </p>
                        </div>
                        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                Applicant Pool
                            </p>
                            <p className="text-sm font-semibold text-gray-800 mt-1">
                                {processMetrics.applicantsCount}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-200">
                        <button
                            onClick={() => setIsAddRoundModalOpen(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                            Add Round
                        </button>
                        <Link href="/admin/drives">
                            <button className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600">
                                Back to List
                            </button>
                        </Link>
                        <button
                            onClick={handleDeleteProcess}
                            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                        >
                            Delete Process
                        </button>
                    </div>
                </section>

                <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                    <aside className="xl:col-span-4 2xl:col-span-3">
                        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 space-y-4 xl:sticky xl:top-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Recruitment Rounds
                                </h2>
                                <span className="text-xs text-gray-500">
                                    {rounds.length} total
                                </span>
                            </div>

                            {rounds.length === 0 ? (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                    <p className="text-sm text-yellow-800">
                                        No rounds available yet. Create the first round to start processing candidates.
                                    </p>
                                </div>
                            ) : (
                                <nav className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                                    {rounds.map((roundItem, index) => {
                                        const isActive = selectedRound === roundItem._id;
                                        const shortlistedCount =
                                            getShortlistedCount(roundItem);

                                        return (
                                            <div
                                                key={roundItem._id}
                                                onClick={() =>
                                                    handleRoundSelection(
                                                        roundItem._id,
                                                    )
                                                }
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" || e.key === " ") {
                                                        e.preventDefault();
                                                        handleRoundSelection(roundItem._id);
                                                    }
                                                }}
                                                role="button"
                                                tabIndex={0}
                                                className={`w-full text-left border rounded-lg p-3 transition ${
                                                    isActive
                                                        ? "border-blue-300 bg-blue-50"
                                                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs uppercase tracking-wide text-gray-500">
                                                            Round {index + 1}
                                                        </p>
                                                        {editingRoundId === roundItem._id ? (
                                                            <div
                                                                className="mt-1 flex items-center gap-1.5"
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                <input
                                                                    type="text"
                                                                    value={editingRoundName}
                                                                    onChange={(e) =>
                                                                        setEditingRoundName(e.target.value)
                                                                    }
                                                                    className="flex-1 min-w-0 px-2 py-1.5 text-sm border border-gray-300 rounded-md"
                                                                />
                                                                <button
                                                                    onClick={handleRenameRound}
                                                                    disabled={renamingRound}
                                                                    className="px-2 py-1.5 text-xs bg-blue-600 text-white rounded-md disabled:opacity-50"
                                                                >
                                                                    Save
                                                                </button>
                                                                <button
                                                                    onClick={cancelRenameRound}
                                                                    disabled={renamingRound}
                                                                    className="px-2 py-1.5 text-xs bg-gray-200 text-gray-700 rounded-md disabled:opacity-50"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div className="mt-1 flex items-center gap-1.5">
                                                                <p className="font-medium text-gray-800 truncate">
                                                                    {roundItem.name}
                                                                </p>
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        startRenameRound(roundItem);
                                                                    }}
                                                                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-blue-700"
                                                                    aria-label={`Rename ${roundItem.name}`}
                                                                    title="Rename round"
                                                                >
                                                                    <svg
                                                                        className="h-3.5 w-3.5"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                        stroke="currentColor"
                                                                    >
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            strokeWidth={2}
                                                                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L12 15l-4 1 1-4 9.586-9.586z"
                                                                        />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        )}
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            Type: {roundItem.type || "N/A"}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`text-xs px-2 py-1 rounded-full ${
                                                            roundItem.status ===
                                                            "active"
                                                                ? "bg-green-100 text-green-800"
                                                                : roundItem.status ===
                                                                    "completed"
                                                                  ? "bg-blue-100 text-blue-800"
                                                                  : "bg-gray-100 text-gray-800"
                                                        }`}
                                                    >
                                                        {roundItem.status}
                                                    </span>
                                                </div>

                                                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-600">
                                                    <div className="bg-white/80 border border-gray-200 rounded px-2 py-1">
                                                        Students: {roundItem.students.length}
                                                    </div>
                                                    <div className="bg-white/80 border border-gray-200 rounded px-2 py-1">
                                                        Shortlisted: {shortlistedCount}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </nav>
                            )}
                        </div>
                    </aside>

                    <div className="xl:col-span-8 2xl:col-span-9">
                        {round ? (
                            <div className="space-y-4">
                                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4">
                                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                        <div>
                                            <h3 className="text-2xl font-semibold text-gray-800">
                                                {round.name}
                                            </h3>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Round type: {round.type || "N/A"}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 flex-wrap">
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
                                            <button
                                                onClick={() =>
                                                    previousRound &&
                                                    handleRoundSelection(
                                                        previousRound._id,
                                                    )
                                                }
                                                disabled={!previousRound}
                                                className="px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Previous
                                            </button>
                                            <button
                                                onClick={() =>
                                                    nextRound &&
                                                    handleRoundSelection(
                                                        nextRound._id,
                                                    )
                                                }
                                                disabled={!nextRound}
                                                className="px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                                Total
                                            </p>
                                            <p className="font-semibold text-gray-800 mt-1">
                                                {round.students.length}
                                            </p>
                                        </div>
                                        <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                                Shortlisted
                                            </p>
                                            <p className="font-semibold text-gray-800 mt-1">
                                                {getShortlistedCount(round)}
                                            </p>
                                        </div>
                                        <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                                Pending
                                            </p>
                                            <p className="font-semibold text-gray-800 mt-1">
                                                {
                                                    round.students.filter(
                                                        (studentRecord) =>
                                                            studentRecord.status ===
                                                            "pending",
                                                    ).length
                                                }
                                            </p>
                                        </div>
                                        <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                                            <p className="text-xs uppercase tracking-wide text-gray-500">
                                                Future Rounds
                                            </p>
                                            <p className="font-semibold text-gray-800 mt-1">
                                                {futureRounds.length}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-200">
                                        <button
                                            onClick={() => setIsEmailModalOpen(true)}
                                            className="px-3 py-2 bg-purple-100 text-purple-800 rounded-md text-sm hover:bg-purple-200"
                                        >
                                            Send Notifications
                                        </button>
                                        <button
                                            onClick={() =>
                                                setIsEligibleStudentsModalOpen(
                                                    true,
                                                )
                                            }
                                            className="px-3 py-2 bg-green-100 text-green-800 rounded-md text-sm hover:bg-green-200"
                                        >
                                            Add Eligible Students
                                        </button>
                                        <button
                                            onClick={() =>
                                                setIsAddStudentsModalOpen(true)
                                            }
                                            className="px-3 py-2 bg-blue-100 text-blue-800 rounded-md text-sm hover:bg-blue-200"
                                        >
                                            Add Students Manually
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                                    <div className="border-b border-gray-200 px-4">
                                        <div className="flex flex-wrap items-center gap-1 py-2">
                                            {workspaceTabs.map((tab) => (
                                                <button
                                                    key={tab.key}
                                                    onClick={() =>
                                                        setActiveWorkspaceTab(
                                                            tab.key,
                                                        )
                                                    }
                                                    className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                                                        activeWorkspaceTab ===
                                                        tab.key
                                                            ? "bg-blue-100 text-blue-800"
                                                            : "text-gray-600 hover:bg-gray-100"
                                                    }`}
                                                >
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {activeWorkspaceTab === "students" && (
                                        <div className="p-4">
                                            <StudentRoundTable
                                                students={round.students}
                                                processId={id}
                                                roundId={round._id}
                                                roundType={round.type}
                                                isFinalRound={
                                                    futureRounds.length === 0
                                                }
                                                roundStatus={round.status}
                                                isReadOnly={
                                                    round.status === "completed"
                                                }
                                                onRefresh={mutateProcess}
                                                futureRounds={futureRounds.map(
                                                    (futureRound) => ({
                                                        id: futureRound._id,
                                                        name: futureRound.name,
                                                    }),
                                                )}
                                            />
                                        </div>
                                    )}

                                    {activeWorkspaceTab === "eligibility" && (
                                        <div className="p-6 space-y-4">
                                            <p className="text-sm text-gray-600">
                                                Manage intake for this round using eligible applicants or manual student additions.
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    onClick={() =>
                                                        setIsEligibleStudentsModalOpen(
                                                            true,
                                                        )
                                                    }
                                                    className="px-3 py-2 bg-green-100 text-green-800 rounded-md text-sm hover:bg-green-200"
                                                >
                                                    Add Eligible Students
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setIsAddStudentsModalOpen(
                                                            true,
                                                        )
                                                    }
                                                    className="px-3 py-2 bg-blue-100 text-blue-800 rounded-md text-sm hover:bg-blue-200"
                                                >
                                                    Add Students Manually
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
                                                    <p className="text-xs uppercase tracking-wide text-gray-500">
                                                        Eligible Applicant Pool
                                                    </p>
                                                    <p className="text-lg font-semibold text-gray-800 mt-1">
                                                        {processMetrics.applicantsCount}
                                                    </p>
                                                </div>
                                                <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
                                                    <p className="text-xs uppercase tracking-wide text-gray-500">
                                                        Students in this Round
                                                    </p>
                                                    <p className="text-lg font-semibold text-gray-800 mt-1">
                                                        {round.students.length}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeWorkspaceTab === "communication" && (
                                        <div className="p-6 space-y-4">
                                            <p className="text-sm text-gray-600">
                                                Send communication to students from the selected round while preserving status-based filtering and templates.
                                            </p>
                                            <button
                                                onClick={() =>
                                                    setIsEmailModalOpen(true)
                                                }
                                                className="px-3 py-2 bg-purple-100 text-purple-800 rounded-md text-sm hover:bg-purple-200"
                                            >
                                                Open Notification Composer
                                            </button>
                                        </div>
                                    )}

                                    {activeWorkspaceTab === "activity" && (
                                        <div className="p-6 space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
                                                    <p className="text-xs uppercase tracking-wide text-gray-500">
                                                        Round Type
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-800 mt-1">
                                                        {round.type || "N/A"}
                                                    </p>
                                                </div>
                                                <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
                                                    <p className="text-xs uppercase tracking-wide text-gray-500">
                                                        Round Status
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-800 mt-1">
                                                        {round.status}
                                                    </p>
                                                </div>
                                                <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
                                                    <p className="text-xs uppercase tracking-wide text-gray-500">
                                                        Future Round Targets
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-800 mt-1">
                                                        {futureRounds.length}
                                                    </p>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-semibold text-gray-800 mb-2">
                                                    Student Status Distribution
                                                </h4>
                                                {roundStatusBreakdown.length === 0 ? (
                                                    <p className="text-sm text-gray-500">
                                                        No student status activity recorded in this round yet.
                                                    </p>
                                                ) : (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                                        {roundStatusBreakdown.map(
                                                            ([status, count]) => (
                                                                <div
                                                                    key={status}
                                                                    className="border border-gray-200 rounded-md px-3 py-2 bg-white"
                                                                >
                                                                    <p className="text-xs uppercase tracking-wide text-gray-500">
                                                                        {status}
                                                                    </p>
                                                                    <p className="text-base font-semibold text-gray-800">
                                                                        {count}
                                                                    </p>
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-xl">
                                <p className="text-yellow-800">
                                    No round selected. Create or select a round from the left panel to continue.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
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
