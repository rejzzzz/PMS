"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import { toast } from "react-toastify";

export default function DriveDetailPage({
    params: paramsPromise,
}: {
    params: Promise<{ id: string }>;
}) {
    const params = use(paramsPromise);
    const router = useRouter();
    const driveId = params?.id;

    const [drive, setDrive] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [convertingToProcess, setConvertingToProcess] = useState(false);
    const [formData, setFormData] = useState({
        companyName: "",
        website: "",
        linkedinUrl: "",
        companyAddress: "",
        aboutCompany: "",
        jobTitle: "",
        type: "",
        employmentType: "",
        stipend: "",
        ctc: "",
        minCgpa: "",
        maxBacklogs: "",
        batches: "",
    });

    const fillForm = (data: any) => {
        setFormData({
            companyName: data.company?.name || "",
            website: data.company?.website || "",
            linkedinUrl: data.company?.linkedinUrl || "",
            companyAddress: data.company?.address || "",
            aboutCompany: data.company?.description || "",
            jobTitle: data.eoi?.jobTitle || data.jobTitle || "",
            type: data.eoi?.type || data.type || "",
            employmentType: data.eoi?.employmentType || data.employmentType || "",
            stipend: data.eoi?.stipend || data.stipend || "",
            ctc: data.eoi?.ctc || data.ctc || "",
            minCgpa: String(data.eoi?.minimumCgpa ?? data.minCgpa ?? ""),
            maxBacklogs: String(data.eoi?.maxBacklogs ?? data.maxBacklogs ?? ""),
            batches: (data.eoi?.batches || data.batches || []).join(", "),
        });
    };

    useEffect(() => {
        const fetchDrive = async () => {
            if (!driveId) return;
            try {
                const res = await fetch(`/api/drive/${driveId}`);
                const data = await res.json();
                if (!res.ok || !data.success) {
                    throw new Error(data.message || "Failed to fetch drive");
                }
                setDrive(data.data);
                fillForm(data.data);
            } catch (error: any) {
                toast.error(error.message || "Error loading drive");
            } finally {
                setLoading(false);
            }
        };

        fetchDrive();
    }, [driveId]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!driveId) return;

        setSaving(true);
        try {
            const payload = {
                companyName: formData.companyName.trim(),
                website: formData.website.trim(),
                linkedinUrl: formData.linkedinUrl.trim(),
                companyAddress: formData.companyAddress.trim(),
                aboutCompany: formData.aboutCompany.trim(),
                jobTitle: formData.jobTitle.trim(),
                type: formData.type.trim(),
                employmentType: formData.employmentType.trim(),
                stipend: formData.stipend.trim(),
                ctc: formData.ctc.trim(),
                minCgpa:
                    formData.minCgpa.trim() === ""
                        ? undefined
                        : Number(formData.minCgpa),
                maxBacklogs:
                    formData.maxBacklogs.trim() === ""
                        ? undefined
                        : Number(formData.maxBacklogs),
                batches: formData.batches
                    .split(",")
                    .map((b) => b.trim())
                    .filter(Boolean),
            };

            const res = await fetch(`/api/drive/${driveId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || "Failed to update drive");
            }

            setDrive(data.data);
            fillForm(data.data);
            toast.success("Drive updated successfully");
        } catch (error: any) {
            toast.error(error.message || "Failed to update drive");
        } finally {
            setSaving(false);
        }
    };

    const convertToRecruitmentProcess = async () => {
        if (!drive?._id) return;
        try {
            setConvertingToProcess(true);
            const response = await fetch("/api/recruitment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ driveId: drive._id }),
            });
            const data = await response.json();
            if (data.success) {
                toast.success("Recruitment process created successfully");
                router.push(`/recruitment/${data.data._id}`);
            } else {
                toast.error(data.message || "Failed to create recruitment process");
            }
        } catch {
            toast.error("An error occurred while creating recruitment process");
        } finally {
            setConvertingToProcess(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="animate-pulse p-6 bg-gray-100 rounded-lg">
                    Loading drive details...
                </div>
            </Layout>
        );
    }

    if (!drive) {
        return (
            <Layout>
                <div className="p-6 bg-red-100 text-red-700 rounded-lg">
                    Drive not found.
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Drive Details</h1>
                <div className="flex gap-2">
                    <button
                        onClick={() => router.push("/admin/drives")}
                        className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
                    >
                        Back
                    </button>
                    <button
                        onClick={convertToRecruitmentProcess}
                        disabled={convertingToProcess}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                    >
                        {convertingToProcess ? "Creating..." : "Create Recruitment Process"}
                    </button>
                </div>
            </div>

            <form
                onSubmit={handleSave}
                className="bg-white shadow-md rounded-lg p-6 space-y-6"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Company Name</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.companyName}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, companyName: e.target.value }))
                            }
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Job Title</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.jobTitle}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, jobTitle: e.target.value }))
                            }
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Employment Type</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.employmentType}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, employmentType: e.target.value }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Type</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.type}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, type: e.target.value }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Batches (comma separated)</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.batches}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, batches: e.target.value }))
                            }
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Minimum CGPA</label>
                        <input
                            type="number"
                            step="0.01"
                            className="w-full border rounded px-3 py-2"
                            value={formData.minCgpa}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, minCgpa: e.target.value }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Max Backlogs</label>
                        <input
                            type="number"
                            className="w-full border rounded px-3 py-2"
                            value={formData.maxBacklogs}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, maxBacklogs: e.target.value }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Stipend</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.stipend}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, stipend: e.target.value }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">CTC</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.ctc}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, ctc: e.target.value }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Website</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.website}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, website: e.target.value }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">LinkedIn URL</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.linkedinUrl}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, linkedinUrl: e.target.value }))
                            }
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Company Address</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={formData.companyAddress}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, companyAddress: e.target.value }))
                            }
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">About Company</label>
                        <textarea
                            rows={4}
                            className="w-full border rounded px-3 py-2"
                            value={formData.aboutCompany}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, aboutCompany: e.target.value }))
                            }
                        />
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                    >
                        {saving ? "Saving..." : "Save Details"}
                    </button>
                </div>
            </form>
        </Layout>
    );
}
