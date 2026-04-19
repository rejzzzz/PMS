import { redirect } from "next/navigation";

export default async function LegacyRecruitmentDetailPage({
    params: paramsPromise,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await paramsPromise;
    redirect(`/admin/drive/${id}`);
}
