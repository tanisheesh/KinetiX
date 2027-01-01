import type { Metadata } from "next";
import { ComparisonTable } from "@/components/features/landing/comparison-table";
import { Hero } from "@/components/features/landing/hero";
import { KpiStrip } from "@/components/features/landing/kpi-strip";
import { MaterialsAndQuickstart } from "@/components/features/landing/materials-and-quickstart";
import { StateOverview } from "@/components/features/landing/state-overview";
import { StepOverview } from "@/components/features/landing/step-overview";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function LandingPage() {
  return (
    <main id="main" className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-6 lg:px-8 ">
      <Hero />
      <KpiStrip />
      <StateOverview />
      <StepOverview />
      <MaterialsAndQuickstart />
      <ComparisonTable />
    </main>
  );
}
