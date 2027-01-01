import Link from "next/link";
import { HARDWARE_MODULES } from "@/lib/hardware-modules";
import { Quickstart } from "./quickstart";

export function MaterialsAndQuickstart() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 border-x border-b border-line">
      {/* Left 6 Cols: Hardware Stack */}
      <div className="lg:col-span-6 border-b lg:border-b-0 lg:border-r border-line bg-surface flex flex-col justify-between">
        <div className="panel-header">
          <h2>MECHATRONIC BILL OF MATERIALS {"//"} CORE SUBSYSTEMS</h2>
          <Link href="/hardware" className="text-signal hover:underline">
            FULL SCHEMATIC →
          </Link>
        </div>
        <div className="divide-y divide-line">
          {HARDWARE_MODULES.map((hw) => (
            <div
              key={hw.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-signal font-bold">[{hw.code}]</span>
                  <span className="text-ink font-bold">{hw.name}</span>
                </div>
                <p className="text-xs text-muted line-clamp-2">{hw.role}</p>
              </div>
              <span className="font-mono text-[10px] px-2 py-1 bg-surface-hi border border-line text-muted shrink-0 self-start sm:self-center">
                {hw.busTag}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Quickstart />
    </section>
  );
}
