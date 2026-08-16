"use client";

import { useSession } from "next-auth/react";
import TopBanner from "@/components/home/TopBanner";
import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import QuickStats from "@/components/home/QuickStats";
import AboutSection from "@/components/home/AboutSection";
import PlacementWorkflow from "@/components/home/PlacementWorkflow";
import WhyRecruit from "@/components/home/WhyRecruit";
import PortalCallout from "@/components/home/PortalCallout";
import Footer from "@/components/home/Footer";

export default function HomePage() {
    const { data: session, status } = useSession();

    const isAuthenticated = status === "authenticated";
    const userRole = (session?.user as { role?: string })?.role;
    const dashboardUrl = userRole === "admin" ? "/admin" : "/student";

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-inter selection:bg-blue-600 selection:text-white">
            <TopBanner />
            <Navbar isAuthenticated={isAuthenticated} dashboardUrl={dashboardUrl} />
            <HeroSection isAuthenticated={isAuthenticated} dashboardUrl={dashboardUrl} />
            <QuickStats />
            <AboutSection />
            <PlacementWorkflow />
            <WhyRecruit />
            <PortalCallout isAuthenticated={isAuthenticated} dashboardUrl={dashboardUrl} />
            <Footer />
        </div>
    );
}
