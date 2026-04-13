"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";

const headingFont = Fraunces({
    subsets: ["latin"],
    weight: ["600", "700"],
});

const bodyFont = Plus_Jakarta_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
});

const modules = [
    {
        title: "Student Records",
        description:
            "Manage master data, eligibility filters, and placement status from one central table.",
    },
    {
        title: "Drive Management",
        description:
            "Create drives, attach EOIs/forms, and monitor round progression without switching tools.",
    },
    {
        title: "Recruitment Rounds",
        description:
            "Track shortlist, rejection, and selection decisions with a round-by-round workflow.",
    },
    {
        title: "Reports",
        description:
            "Review company and student outcomes quickly with clean, export-friendly summaries.",
    },
];

const workflow = [
    "Create or update a drive",
    "Attach EOI and collect responses",
    "Run rounds and update statuses",
    "Finalize outcomes and share reports",
];

export default function HomePage() {
    const { data: session } = useSession();

    return (
        <div className={`${bodyFont.className} relative min-h-screen overflow-hidden bg-slate-50`}>
            <div className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-cyan-200/45 blur-3xl float-a" />
            <div className="pointer-events-none absolute top-28 -right-20 h-80 w-80 rounded-full bg-blue-200/45 blur-3xl float-b" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl float-c" />

            <main className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
                <section className="fade-up rounded-3xl border border-slate-200/80 bg-white/85 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur p-6 sm:p-10">
                    <div className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                        Placement Cell Control Center
                    </div>

                    <h1 className={`${headingFont.className} mt-5 text-4xl leading-tight text-slate-900 sm:text-5xl`}>
                        Run The Entire Placement Cycle From One Dashboard
                    </h1>

                    <p className="mt-5 max-w-3xl text-slate-600 text-base sm:text-lg leading-relaxed">
                        This admin portal is designed for speed and clarity: manage students, drives, EOIs,
                        forms, recruitment rounds, and reports without context switching.
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href={session ? "/admin" : "/login"}
                            className="inline-flex items-center rounded-md bg-blue-600 px-6 py-3 text-white font-semibold hover:bg-blue-700 transition-colors"
                        >
                            {session ? "Go to Dashboard" : "Sign In to Continue"}
                        </Link>
                        <Link
                            href="/admin/settings"
                            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-6 py-3 text-slate-700 font-semibold hover:bg-slate-100 transition-colors"
                        >
                            Open Settings
                        </Link>
                    </div>
                </section>

                <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 fade-up delay-1">
                    {modules.map((item) => (
                        <article
                            key={item.title}
                            className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                        >
                            <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                        </article>
                    ))}
                </section>

                <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2 fade-up delay-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h3 className="text-xl font-semibold text-slate-900">Daily Workflow</h3>
                        <ul className="mt-4 space-y-3">
                            {workflow.map((step, idx) => (
                                <li key={step} className="flex items-start gap-3 text-slate-700">
                                    <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                                        {idx + 1}
                                    </span>
                                    <span>{step}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-linear-to-br from-white to-slate-100 p-6 shadow-sm">
                        <h3 className="text-xl font-semibold text-slate-900">Admin-Only Mode</h3>
                        <p className="mt-3 text-slate-600 leading-relaxed">
                            Access is restricted to authorized admins. Use the dashboard to handle all placement
                            operations securely from one controlled surface.
                        </p>

                        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                            <div className="rounded-xl bg-white border border-slate-200 p-3">
                                <div className="text-xl font-bold text-slate-900">1</div>
                                <div className="text-xs text-slate-600 mt-1">Portal</div>
                            </div>
                            <div className="rounded-xl bg-white border border-slate-200 p-3">
                                <div className="text-xl font-bold text-slate-900">100%</div>
                                <div className="text-xs text-slate-600 mt-1">Admin Access</div>
                            </div>
                            <div className="rounded-xl bg-white border border-slate-200 p-3">
                                <div className="text-xl font-bold text-slate-900">24/7</div>
                                <div className="text-xs text-slate-600 mt-1">Visibility</div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <style jsx>{`
                .fade-up {
                    animation: fadeUp 0.7s ease both;
                }

                .delay-1 {
                    animation-delay: 120ms;
                }

                .delay-2 {
                    animation-delay: 240ms;
                }

                .float-a {
                    animation: driftA 9s ease-in-out infinite;
                }

                .float-b {
                    animation: driftB 11s ease-in-out infinite;
                }

                .float-c {
                    animation: driftC 10s ease-in-out infinite;
                }

                @keyframes fadeUp {
                    from {
                        opacity: 0;
                        transform: translateY(18px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes driftA {
                    0%,
                    100% {
                        transform: translate3d(0, 0, 0);
                    }
                    50% {
                        transform: translate3d(12px, 14px, 0);
                    }
                }

                @keyframes driftB {
                    0%,
                    100% {
                        transform: translate3d(0, 0, 0);
                    }
                    50% {
                        transform: translate3d(-14px, 10px, 0);
                    }
                }

                @keyframes driftC {
                    0%,
                    100% {
                        transform: translate3d(0, 0, 0);
                    }
                    50% {
                        transform: translate3d(8px, -10px, 0);
                    }
                }
            `}</style>
        </div>
    );
}
