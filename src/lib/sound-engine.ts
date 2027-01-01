import { createMotorSynth } from "./motor-synth";
import { type EffectName, playBrakeChirp, playEffect, playServoWhir } from "./sound-effects";

export interface SoundTelemetryInput {
  distanceCm: number;
  thresholdCm: number;
  gripAngle: number;
  isRunning: boolean;
  state: string;
  avoidState: string;
  leftPwm: number;
  rightPwm: number;
  in1: number;
  in2: number;
  in3: number;
  in4: number;
  hasFault: boolean;
  /** True when at least one payload reached its target. */
  hasDelivered: boolean;
}

interface AudioGraph {
  ctx: AudioContext;
  out: AudioNode;
  motor: ReturnType<typeof createMotorSynth>;
}

const REVERSE_BEEP_MS = 330;
const FAULT_BUZZ_MS = 420;

/** Compressor and make-up gain keep the mix clear on laptop speakers. */
function createGraph(): AudioGraph {
  const ctx = new AudioContext();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-18, ctx.currentTime);
  compressor.knee.setValueAtTime(10, ctx.currentTime);
  compressor.ratio.setValueAtTime(4, ctx.currentTime);
  compressor.attack.setValueAtTime(0.003, ctx.currentTime);
  compressor.release.setValueAtTime(0.15, ctx.currentTime);
  const makeup = ctx.createGain();
  makeup.gain.setValueAtTime(1.45, ctx.currentTime);
  compressor.connect(makeup).connect(ctx.destination);
  return { ctx, out: compressor, motor: createMotorSynth(ctx, compressor) };
}

async function resumeContext(ctx: AudioContext): Promise<void> {
  try {
    await ctx.resume();
  } catch (error) {
    console.warn("Audio playback could not start", error);
  }
}

/** Turns simulation telemetry into motor, servo, sonar and alarm sounds. */
class KinetiXSoundEngine {
  private graph: AudioGraph | null = null;
  private enabled = false;
  private lastPingMs = 0;
  private lastReverseBeepMs = 0;
  private lastFaultBuzzMs = 0;
  private prevState = "SEARCH";
  private prevAvoidState = "NONE";
  private prevClosed = false;

  /** The running graph, or null while sound is off. */
  private activeGraph(): AudioGraph | null {
    if (!this.enabled) return null;
    this.graph ??= createGraph();
    if (this.graph.ctx.state === "suspended") void resumeContext(this.graph.ctx);
    return this.graph;
  }

  private play(name: EffectName) {
    const graph = this.activeGraph();
    if (graph) playEffect(graph.ctx, graph.out, name);
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) this.play("boot");
    else this.silenceMotor();
  }

  isEnabled() {
    return this.enabled;
  }

  silenceMotor() {
    this.graph?.motor.silence();
  }

  playFlashSuccess() {
    this.play("flash");
  }

  playOverloadReject() {
    this.play("overload");
  }

  updateTelemetrySound(input: SoundTelemetryInput) {
    const graph = this.activeGraph();
    if (!graph) return;
    const nowMs = performance.now();
    this.updateMotor(graph, input, nowMs);
    this.playTransitions(graph, input);

    if (input.hasFault && nowMs - this.lastFaultBuzzMs > FAULT_BUZZ_MS) {
      this.lastFaultBuzzMs = nowMs;
      this.play("faultBuzz");
    }
    if (input.isRunning && input.state !== "DONE" && !input.hasFault) this.ping(input, nowMs);
  }

  private updateMotor(graph: AudioGraph, input: SoundTelemetryInput, nowMs: number) {
    const avgPwm = (input.leftPwm + input.rightPwm) / 2;
    const isDriving = input.isRunning && avgPwm > 5 && !input.hasFault;
    const isReversing = input.in1 === 0 && input.in2 === 1 && input.in3 === 0 && input.in4 === 1;
    const isSpinning = input.in1 !== input.in3 && input.leftPwm > 0 && input.rightPwm > 0;
    graph.motor.update({ avgPwm, isDriving, isSpinning, isReversing });
    if (isDriving && isReversing && nowMs - this.lastReverseBeepMs > REVERSE_BEEP_MS) {
      this.lastReverseBeepMs = nowMs;
      this.play("reverseBeep");
    }
  }

  private playTransitions(graph: AudioGraph, input: SoundTelemetryInput) {
    const isClosed = input.gripAngle < 60;
    if (isClosed !== this.prevClosed) playServoWhir(graph.ctx, graph.out, isClosed);
    this.prevClosed = isClosed;

    if (input.avoidState === "BRAKE" && this.prevAvoidState !== "BRAKE")
      playBrakeChirp(graph.ctx, graph.out);
    this.prevAvoidState = input.avoidState;

    if (input.state === this.prevState) return;
    this.prevState = input.state;
    if (input.state === "CARRY") this.play("payloadLocked");
    // A slipped or refused payload also ends in DONE, but it is not a success.
    if (input.state === "DONE" && input.hasDelivered) this.play("missionComplete");
  }

  private ping({ distanceCm, thresholdCm }: SoundTelemetryInput, nowMs: number) {
    const isNear = distanceCm <= thresholdCm;
    const interval = isNear ? 165 : Math.min(640, 185 + distanceCm * 4);
    if (nowMs - this.lastPingMs < interval) return;
    this.lastPingMs = nowMs;
    this.play(isNear ? "pingNear" : "pingFar");
  }
}

export const soundEngine = new KinetiXSoundEngine();
