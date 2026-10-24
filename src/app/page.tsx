import type { Metadata } from "next";
import Hero from "@/components/hero";
import StatsStrip from "@/components/stats-strip";
import FeaturedProducts from "@/components/featured-products";
import KeywordMarquee from "@/components/keyword-marquee";
import AboutTeaser from "@/components/sections/about-teaser";
import RegionProcess from "@/components/sections/region-process";
import TraceExplainer from "@/components/sections/trace-explainer";
import CertificationsSection from "@/components/sections/certifications-section";
import VideoIntro from "@/components/sections/video-intro";
import Partners from "@/components/sections/partners";
import LatestNews from "@/components/sections/latest-news";
import ContactCta from "@/components/sections/contact-cta";

import { pageSeoMetadata } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  return pageSeoMetadata("home");
}

export default function Home() {
  return (
    <main>
        <Hero />
        <StatsStrip />
        <FeaturedProducts />
        <KeywordMarquee />
        <AboutTeaser />
        <RegionProcess />
        <TraceExplainer />
        <CertificationsSection />
        <VideoIntro />
        <Partners />
        <LatestNews />
        <ContactCta />
    </main>
  );
}
