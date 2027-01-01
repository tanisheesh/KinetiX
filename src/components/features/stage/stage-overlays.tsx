import type { CameraMode } from "@/lib/sim/types";
import type { ProjectedTag, StageOverlay } from "./project-overlay";

const TONES: Record<ProjectedTag["tone"], { border: string; accent: string }> = {
  amber: { border: "border-[#ffb300]", accent: "text-[#ffb300]" },
  green: { border: "border-[#00e676]", accent: "text-[#00e676]" },
  red: { border: "border-[#ff2a2a]", accent: "text-[#ff2a2a]" },
  orange: { border: "border-[#ff5500]", accent: "text-[#ff5500]" },
  muted: { border: "border-[#3a3834]", accent: "text-[#88857e]" },
};

interface StageOverlaysProps {
  overlay: StageOverlay;
  cameraMode: CameraMode;
  selectedPart: string;
  setSelectedPart: (id: string) => void;
  yoloEnabled: boolean;
  pipEnabled: boolean;
  wallDrawMode: boolean;
  dragNotice: string | null;
}

/** HTML labels, detection boxes and banners drawn above the WebGL canvas. */
export function StageOverlays({
  overlay,
  cameraMode,
  selectedPart,
  setSelectedPart,
  yoloEnabled,
  pipEnabled,
  wallDrawMode,
  dragNotice,
}: StageOverlaysProps) {
  return (
    <>
        {/* Brutalist 3D World Callout Tags */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {overlay.worldTags.map((t) => (
            <div
              key={t.id}
              style={{
                transform: `translate(-50%, -100%) translate(${t.x}px, ${t.y}px)`,
              }}
              className={`absolute bg-[#080808]/90 border ${TONES[t.tone].border} px-1.5 py-0.5 sm:px-2 sm:py-1 font-mono text-[8.5px] sm:text-[10px] leading-tight whitespace-nowrap`}
            >
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className={`${TONES[t.tone].accent} font-bold`}>[{t.code}]</span>
                <span className="text-[#f2efe9] font-bold">{t.title}</span>
              </div>
              <div className="hidden sm:block text-[#88857e] text-[9px]">{t.sub}</div>
            </div>
          ))}
        </div>

        {/* Interactive X-Ray Part Selection Tags */}
        {cameraMode === "xray" && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {overlay.partTags.map((t) => {
              const active = selectedPart === t.id;
              return (
                <button
                    type="button"
                  key={t.id}
                  onClick={() => setSelectedPart(t.id)}
                  style={{
                    transform: `translate(-50%, -50%) translate(${t.x}px, ${t.y}px)`,
                  }}
                  className={`pointer-events-auto absolute px-1.5 py-0.5 sm:px-2.5 sm:py-1 border font-mono text-[8.5px] sm:text-[10px] text-left transition ${
                    active
                      ? "bg-[#ffb300] text-[#080808] border-[#f2efe9] font-bold z-30"
                      : "bg-[#080808]/95 text-[#f2efe9] border-[#ffb300] hover:bg-[#151515] z-20"
                  }`}
                >
                  <div className="font-bold whitespace-nowrap">
                    [{t.code}] {t.title}
                  </div>
                  <div className={`hidden sm:block ${active ? "text-[#080808]" : "text-[#88857e]"}`}>
                    {t.sub}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* YOLOv8 Bounding Box Overlay */}
        {yoloEnabled && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {overlay.detections.map((b) => (
              <div
                key={b.id}
                style={{
                  transform: `translate(${b.x}px, ${b.y}px)`,
                  width: `${b.w}px`,
                  height: `${b.h}px`,
                  borderColor: b.color,
                }}
                className="absolute border-2"
              >
                <div
                  style={{ backgroundColor: b.color }}
                  className="text-[8px] sm:text-[9px] font-mono font-bold text-[#080808] px-1 py-0.5 whitespace-nowrap -mt-4 inline-block"
                >
                  {b.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PiP Onboard Nose-Cam Frame Overlay */}
        {pipEnabled && cameraMode !== "pov" && (
          <div className="pointer-events-none absolute bottom-[8px] right-[8px] sm:bottom-[12px] sm:right-[12px] w-[132px] h-[88px] sm:w-[196px] sm:h-[128px] border-2 border-[#ffb300]">
            <div className="bg-[#080808]/90 border-b border-[#ffb300] px-1.5 sm:px-2 py-0.5 flex items-center justify-between font-mono text-[8px] sm:text-[9px]">
              <span className="text-[#ffb300] font-bold truncate">NOSE_CAM // POV</span>
              <span className="text-[#00e676] shrink-0">LIVE</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-4 h-4 sm:w-5 sm:h-5 border border-[#ffb300]/50" />
            </div>
          </div>
        )}

        {/* Wall Draw Mode Active Banner */}
        {wallDrawMode && (
          <div className="pointer-events-none absolute top-2 sm:top-3 left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 bg-[#00e5ff] text-[#080808] px-2.5 py-1 font-mono text-[9.5px] sm:text-[11px] font-bold tracking-wider uppercase border border-[#f2efe9] text-center">
            MAZE BUILDER ACTIVE // CLICK FLOOR TO ADD WALL · CLICK EXISTING WALL TO REMOVE
          </div>
        )}

        {/* Drag Status Banner */}
        {dragNotice && (
          <div className="pointer-events-none absolute top-2 sm:top-3 left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 bg-[#ffb300] text-[#080808] px-2.5 py-1 font-mono text-[9.5px] sm:text-[11px] font-bold tracking-wider uppercase border border-[#f2efe9] text-center">
            {dragNotice}
          </div>
        )}
    </>
  );
}
