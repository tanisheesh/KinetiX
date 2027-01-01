import { PlaygroundWorkbench } from "@/components/features/playground/playground-workbench";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "3D Robot Simulator Playground",
  description:
    "Run the KinetiX rover in your browser: drag obstacles, patch firmware constants, inject wiring faults, and read sonar and motor telemetry as it drives.",
  path: "/playground",
});

export default function PlaygroundPage() {
  return (
    <main
      id="main"
      className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2">
        <h1 className="font-display font-black text-3xl sm:text-4xl uppercase text-ink">
          3D Robot Playground
        </h1>
        <p className="text-sm text-muted max-w-2xl">
          The rover finds the cylinder, checks its weight, plans a route with A* and delivers it.
          Drag obstacles while it drives, or take over with W/A/S/D.
        </p>
      </div>
      <PlaygroundWorkbench />
    </main>
  );
}
