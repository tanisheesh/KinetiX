import { Panel } from "@/components/ui/panel";
import type { Playground } from "@/hooks/use-playground";
import { HARDWARE_MODULES } from "@/lib/hardware-modules";

/** Datasheet of the part selected in the exploded X-ray view. */
export function PartInspector({ playground }: { playground: Playground }) {
  const { state, patch, setSelectedPart } = playground;
  const part = HARDWARE_MODULES.find((m) => m.id === state.selectedPart) ?? HARDWARE_MODULES[0];

  return (
    <Panel
      title={`EXPLODED X-RAY // ${part.code}`}
      aside={
        <button
          type="button"
          onClick={() => patch({ cameraMode: "orbit" })}
          className="text-signal hover:underline cursor-pointer"
        >
          EXIT X-RAY ×
        </button>
      }
    >
      <div className="p-4 space-y-4 font-mono text-xs">
        <div className="grid grid-cols-3 gap-1.5">
          {HARDWARE_MODULES.map((m) => {
            const active = part.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedPart(m.id)}
                className={`p-2 border text-left text-[10px] cursor-pointer min-w-0 ${
                  active
                    ? "bg-signal text-canvas border-signal font-bold"
                    : "bg-raised text-muted border-line"
                }`}
              >
                <div>[{m.code}]</div>
                <div className="truncate font-bold">{m.shortName}</div>
              </button>
            );
          })}
        </div>

        <div className="border border-line bg-canvas p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-signal font-bold">{part.category}</span>
            <span className="text-ok">{part.busTag}</span>
          </div>
          <h3 className="font-display font-black text-xl uppercase text-ink">{part.name}</h3>
          <p className="font-sans text-xs text-muted leading-relaxed">{part.role}</p>
          <dl className="grid grid-cols-2 gap-1.5 pt-1">
            {part.specs.map((s) => (
              <div key={s.label} className="border border-line bg-raised p-2">
                <dt className="text-[9px] text-muted">{s.label}</dt>
                <dd className="text-[11px] text-ink font-bold mt-0.5">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Panel>
  );
}
