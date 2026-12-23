import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { StatsStrip } from "@/components/landing/stats-strip";
import { DomainsPreview } from "@/components/landing/domains-preview";
import { ProcessSteps } from "@/components/landing/process-steps";
import { RoleShowcase } from "@/components/landing/role-showcase";
import { FaqSection } from "@/components/landing/faq";
import { CtaBanner } from "@/components/landing/cta-banner";
import { Footer } from "@/components/landing/footer";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <StatsStrip />
        <DomainsPreview />
        <ProcessSteps />
        <RoleShowcase />
        <FaqSection />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
