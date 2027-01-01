"use client";

import Link from "next/link";
import { useState } from "react";
import { HARDWARE_MODULES } from "@/lib/hardware-modules";

/** Datasheet browser for the six hardware modules. */
export function ModuleInspector() {
  const [selectedId, setSelectedId] = useState("arduino");
  const activeModule = HARDWARE_MODULES.find((m) => m.id === selectedId) ?? HARDWARE_MODULES[0];
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 border border-line bg-surface">
      {/* Left 4 Cols: Module Selector List */}
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-line">
        <div className="panel-header">
          <h2>SUBSYSTEM SELECTOR [01–06]</h2>
          <span>MECHATRONIC BOM</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 divide-y sm:divide-y-0 lg:divide-y divide-line">
          {HARDWARE_MODULES.map((m) => {
            const active = m.id === selectedId;
            return (
              <button
                type="button"
                key={m.id}
                aria-pressed={active}
                onClick={() => setSelectedId(m.id)}
                className={`w-full p-3.5 sm:p-4 border-b sm:border-r lg:border-r-0 border-line text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                  active ? "bg-signal text-canvas" : "bg-surface text-ink hover:bg-surface-hi"
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`font-mono text-[10px] truncate ${
                      active ? "text-canvas font-bold" : "text-signal"
                    }`}
                  >
                    [{m.code}] {"//"} {m.category}
                  </div>
                  <div className="font-display font-black text-base sm:text-lg uppercase mt-0.5 truncate">
                    {m.name}
                  </div>
                </div>
                <span
                  className={`font-mono text-[10px] px-2 py-0.5 border shrink-0 ${
                    active ? "border-canvas text-canvas font-bold" : "border-line-hi text-muted"
                  }`}
                >
                  {m.busTag}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 8 Cols: Selected Module Deep-Dive */}
      <div className="lg:col-span-8 bg-well flex flex-col justify-between">
        <div>
          <div className="panel-header">
            <h2>
              DATASHEET {"//"} {activeModule.name}
            </h2>
            <span className="text-ok font-bold">{activeModule.busTag}</span>
          </div>

          <div className="p-5 sm:p-8 space-y-6">
            <div>
              <div className="font-mono text-xs text-signal uppercase font-bold mb-1">
                [{activeModule.code}] {activeModule.category}
              </div>
              <h3 className="font-display font-black text-3xl sm:text-4xl uppercase text-ink">
                {activeModule.name}
              </h3>
              <p className="text-sm sm:text-base text-muted mt-2 leading-relaxed">
                {activeModule.role}
              </p>
            </div>

            <div className="border border-signal/40 bg-signal/10 p-4 font-mono text-xs text-ink leading-relaxed">
              <span className="text-signal font-bold uppercase mr-2">
                [ENGINEERING CONSTRAINT]:
              </span>
              {activeModule.engineeringNote}
            </div>

            <div>
              <div className="font-mono text-xs text-muted uppercase tracking-wider mb-3">
                ELECTRICAL &amp; MECHANICAL PARAMETERS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono">
                {activeModule.specs.map((s) => (
                  <div key={s.label} className="border border-line bg-raised p-3">
                    <div className="text-[10px] text-muted uppercase">{s.label}</div>
                    <div className="text-xs sm:text-sm text-ink font-bold mt-1">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="font-mono text-xs text-ok uppercase tracking-wider mb-2.5">
                ACTIVE SIGNAL &amp; POWER TERMINALS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
                {activeModule.pinsUsed.map((pin) => (
                  <div key={pin} className="border border-line bg-canvas px-3 py-2 text-ink">
                    <span className="text-signal mr-2">▸</span>
                    {pin}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted">
          <span>COMMON GROUND REFERENCE: MANDATORY (0V BUS)</span>
          <Link href="/playground" className="text-signal hover:underline font-bold">
            VIEW IN 3D EXPLODED MODE →
          </Link>
        </div>
      </div>
    </section>
  );
}
