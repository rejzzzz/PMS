import { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface DriveDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    driveId: string | null;
    onSuccess: () => void;
}

export default function DriveDetailDrawer({
    isOpen,
    onClose,
    driveId,
    onSuccess,
}: DriveDetailDrawerProps) {
    const [drive, setDrive] = useState<any /* eslint-disable-line @typescript-eslint/no-explicit-any */>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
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

    const fillForm = (data: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => {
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
        if (!isOpen || !driveId) return;

        const fetchDrive = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/drive/${driveId}`);
                const data = await res.json();
                if (!res.ok || !data.success) {
                    throw new Error(data.message || "Failed to fetch drive");
                }
                setDrive(data.data);
                fillForm(data.data);
            } catch (error: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
                toast.error(error.message || "Error loading drive");
                onClose();
            } finally {
                setLoading(false);
            }
        };

        fetchDrive();
    }, [driveId, isOpen, onClose]);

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

            toast.success("Drive updated successfully");
            onSuccess();
            onClose();
        } catch (error: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) {
            toast.error(error.message || "Failed to update drive");
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <div
                className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${
                    isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                }`}
                onClick={onClose}
            />
            <div
                className={`fixed top-0 right-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out border-l border-gray-200 ${
                    isOpen ? "translate-x-0" : "translate-x-full"
                }`}
            >
                    <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                        <h2 className="text-xl font-bold text-gray-800">
                            Drive Details
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors"
                        >
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto w-full">
                        {loading && !drive ? (
                            <div className="p-6 space-y-4 animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                                <div className="h-10 bg-gray-200 rounded"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                                <div className="h-10 bg-gray-200 rounded"></div>
                            </div>
                        ) : (
                            <form id="drive-detail-form" onSubmit={handleSave} className="p-6 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Company Name</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.companyName}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, companyName: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Job Title</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.jobTitle}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, jobTitle: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Employment Type</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.employmentType}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, employmentType: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Type</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.type}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Batches (comma separated)</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.batches}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, batches: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Minimum CGPA</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.minCgpa}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, minCgpa: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Max Backlogs</label>
                                        <input
                                            type="number"
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.maxBacklogs}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, maxBacklogs: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Stipend</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.stipend}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, stipend: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">CTC</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.ctc}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, ctc: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Website</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.website}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700">LinkedIn URL</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.linkedinUrl}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium mb-1 text-gray-700">Company Address</label>
                                        <input
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.companyAddress}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, companyAddress: e.target.value }))}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium mb-1 text-gray-700">About Company</label>
                                        <textarea
                                            rows={4}
                                            className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            value={formData.aboutCompany}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, aboutCompany: e.target.value }))}
                                        />
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                    <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 rounded-b-lg">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            form="drive-detail-form"
                            disabled={saving || loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
                        >
                            {saving ? "Saving..." : "Save Details"}
                        </button>
                    </div>
                </div>
        </>
    );
}
