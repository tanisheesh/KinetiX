import { Volume2, VolumeX } from "lucide-react";
import { ToggleButton } from "@/components/ui/toggle-button";
import type { Playground } from "@/hooks/use-playground";
import { useSound } from "@/hooks/use-sound";

const CAMERAS = [
  { id: "orbit", label: "ORBIT 3D" },
  { id: "chase", label: "CHASE CAM" },
  { id: "pov", label: "SONAR POV" },
  { id: "top", label: "BLUEPRINT" },
  { id: "xray", label: "X-RAY" },
] as const;

/** Camera, picture-in-picture and sound switches. */
export function ViewControls({ playground }: { playground: Playground }) {
  const { state, patch } = playground;
  const { soundOn, toggleSound } = useSound();
  const SoundIcon = soundOn ? Volume2 : VolumeX;

  return (
    <div className="flex flex-wrap items-center gap-1">
      {CAMERAS.map((camera) => (
        <ToggleButton
          key={camera.id}
          active={state.cameraMode === camera.id}
          onClick={() => patch({ cameraMode: camera.id })}
        >
          {camera.label}
        </ToggleButton>
      ))}
      <ToggleButton
        active={state.pipEnabled}
        tone="ok"
        title="Show the nose camera in a corner of the stage"
        onClick={() => patch({ pipEnabled: !state.pipEnabled })}
      >
        PIP CAM
      </ToggleButton>
      <ToggleButton
        active={soundOn}
        tone="ok"
        title="Motor, servo, reverse beeper and sonar sounds"
        onClick={toggleSound}
      >
        <SoundIcon size={12} aria-hidden="true" />
        {soundOn ? "SOUND: ON" : "SOUND: OFF"}
      </ToggleButton>
    </div>
  );
}
