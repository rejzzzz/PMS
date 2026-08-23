// src/app/eoi/page.js
"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import Link from "next/link";
import { toast } from "react-toastify";
import { useEOIs } from "@/context/DataContext";
import { LoadingTable } from "@/components/LoadingSkeleton";
import { useRouter } from "next/navigation";
import CreateDriveModal from "@/components/CreateDriveModal";
import DriveDetailDrawer from "@/components/DriveDetailDrawer";

const STAGE_ORDER = [
    { key: "driveCreated", label: "Drive Created" },
    { key: "eoiDrafted", label: "EOI Released" },
    { key: "eoiLive", label: "EOI Live" },
    { key: "roundsOngoing", label: "Rounds Started" },
    { key: "completed", label: "Drive Completed" },
];

const STAGE_INDEX = Object.fromEntries(
    STAGE_ORDER.map((stage, index) => [stage.key, index]),
);

function resolveCurrentStageKey(drive, tracker) {
    if (tracker?.currentStageKey) return tracker.currentStageKey;
    if (drive?.status === "drive-completed") return "completed";
    if (drive?.eoi) return "eoiLive";
    return "driveCreated";
}

function getStageState(stageKey, currentStageKey) {
    const currentIndex = STAGE_INDEX[currentStageKey] ?? 0;
    const stageIndex = STAGE_INDEX[stageKey] ?? 0;
    if (stageIndex < currentIndex) return "done";
    if (stageIndex === currentIndex) return "active";
    return "pending";
}

function getNodeClass(stageState) {
    if (stageState === "done") return "bg-emerald-500 border-emerald-500";
    if (stageState === "active") return "bg-blue-500 border-blue-500";
    return "bg-white border-gray-300";
}

function getLineClass(leftState) {
    if (leftState === "done") return "bg-emerald-400";
    if (leftState === "active") return "bg-blue-300";
    return "bg-gray-200";
}

function DriveProgressTree({ tracker, drive }) {
    const currentStageKey = resolveCurrentStageKey(drive, tracker);

    return (
        <div className="w-full">
            <div className="flex items-start w-full">
                {STAGE_ORDER.map((stage, index) => {
                    const stageState = getStageState(
                        stage.key,
                        currentStageKey,
                    );
                    return (
                        <div
                            key={stage.key}
                            className={`flex items-center min-w-0 ${index < STAGE_ORDER.length - 1
                                    ? "flex-1"
                                    : "shrink-0"
                                }`}
                        >
                            <div className="flex flex-col items-center shrink-0">
                                <span
                                    className={`h-3.5 w-3.5 rounded-full border-2 ${getNodeClass(
                                        stageState,
                                    )}`}
                                />
                                <span className="mt-1 text-[11px] text-gray-600 whitespace-nowrap">
                                    {stage.label}
                                </span>
                            </div>
                            {index < STAGE_ORDER.length - 1 && (
                                <span
                                    className={`mx-2 mt-[-16px] h-[2px] flex-1 ${getLineClass(
                                        stageState,
                                    )}`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function EOIPage() {
    const { data: eois, loading, error, refresh } = useEOIs();
    const router = useRouter();
    const [convertingId, setConvertingId] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedDriveId, setSelectedDriveId] = useState<string | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [syncLoading, setSyncLoading] = useState(false);

    const handleSyncCompanies = async () => {
        try {
            setSyncLoading(true);
            toast.info("Syncing companies from EOIs...");

            const res = await fetch("/api/companies/sync", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message);
            } else {
                toast.error(data.message || "Failed to sync companies");
            }
        } catch (error) {
            console.error("Error syncing companies:", error);
            toast.error("Failed to sync companies: Network error");
        } finally {
            setSyncLoading(false);
        }
    };

    const handleCreateSuccess = () => {
        toast.success("Drive created successfully");
        refresh(); // Force refresh the drives list
        setTimeout(() => refresh(), 100); // Ensure refresh happens after modal closes
    };

    const convertToRecruitment = async (driveId: string) => {
        try {
            setConvertingId(driveId);
            const response = await fetch("/api/recruitment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ driveId }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Recruitment process created successfully");
                router.push(`/admin/drive/${data.data._id}`);
            } else {
                toast.error(
                    data.message || "Failed to create recruitment process",
                );
            }
        } catch (error) {
            console.error("Error creating recruitment process:", error);
            toast.error(
                "An error occurred while creating the recruitment process",
            );
        } finally {
            setConvertingId(null);
        }
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">
                    Drive Management
                </h1>
                <div className="flex space-x-2">
                    <button
                        onClick={handleSyncCompanies}
                        disabled={syncLoading || loading}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                    >
                        {syncLoading ? "Syncing..." : "Sync Companies"}
                    </button>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                    >
                        Create New Drive
                    </button>
                </div>
            </div>

            <CreateDriveModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={handleCreateSuccess}
            />

            <DriveDetailDrawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                driveId={selectedDriveId}
                onSuccess={refresh}
            />

            {loading && <LoadingTable />}

            {error && (
                <div className="p-4 mb-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    <p className="font-semibold">Error loading drives</p>
                    <p className="text-sm">{typeof error === 'string' ? error : error instanceof Error ? error.message : 'Unknown error'}</p>
                </div>
            )}

            {!loading && eois.length === 0 ? (
                <div className="p-8 bg-white rounded-lg shadow text-center">
                    <p className="text-gray-600 mb-4">No Drives found</p>
                    <Link href="/admin/create-eoi">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                            Create your first Drive
                        </button>
                    </Link>
                </div>
            ) : (
                !loading && (
                    <div className="bg-white shadow-md rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Company
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Job Title
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Progress
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {eois.map((drive: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => (
                                        <tr
                                            key={drive._id}
                                            className="hover:bg-gray-50 transition"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {drive.company?.name || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {drive.jobTitle || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 text-sm w-full">
                                                <DriveProgressTree
                                                    tracker={drive.tracker}
                                                    drive={drive}
                                                />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedDriveId(drive._id);
                                                            setIsDrawerOpen(true);
                                                        }}
                                                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition"
                                                    >
                                                        View
                                                    </button>
                                                    {drive.tracker?.recruitment?.processId ? (
                                                        <Link
                                                            href={`/admin/drive/${drive.tracker.recruitment.processId}`}
                                                        >
                                                            <button className="px-3 py-1 bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition">
                                                                Manage Rounds
                                                            </button>
                                                        </Link>
                                                    ) : (
                                                        <button
                                                            onClick={() =>
                                                                convertToRecruitment(
                                                                    drive._id,
                                                                )
                                                            }
                                                            disabled={
                                                                convertingId ===
                                                                drive._id
                                                            }
                                                            className="px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                                                        >
                                                            {convertingId ===
                                                                drive._id
                                                                ? "Creating..."
                                                                : "Create Process"}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            )}
        </Layout>
    );
}
