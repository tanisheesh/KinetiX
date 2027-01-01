/** One enveloped oscillator note. Times are in seconds from the effect start. */
interface Tone {
  type: OscillatorType;
  freq: number;
  gain: number;
  decay: number;
  at?: number;
  /** Frequency reached at the end of the slide. */
  slideTo?: number;
  slideTime?: number;
  slide?: "linear" | "exponential" | "step";
}

const SILENT = 0.002;

const arpeggio = (notes: number[], step: number, tone: Omit<Tone, "freq" | "at">): Tone[] =>
  notes.map((freq, i) => ({ ...tone, freq, at: i * step }));

const EFFECTS = {
  boot: arpeggio([523.25, 659.25, 783.99, 1046.5], 0.06, {
    type: "sawtooth",
    gain: 0.28,
    decay: 0.19,
  }),
  flash: arpeggio([587.33, 880, 1174.66], 0.07, { type: "sawtooth", gain: 0.32, decay: 0.24 }),
  payloadLocked: arpeggio([587.33, 880], 0.08, { type: "triangle", gain: 0.3, decay: 0.18 }),
  missionComplete: arpeggio([523.25, 659.25, 783.99, 1046.5], 0.08, {
    type: "sawtooth",
    gain: 0.32,
    decay: 0.34,
  }),
  /** Servo stall groan followed by three falling beeps. */
  overload: [
    { type: "sawtooth", freq: 195, slideTo: 115, slideTime: 0.32, gain: 0.38, decay: 0.35 },
    ...arpeggio([740, 523.25, 370], 0.14, { type: "square", gain: 0.35, decay: 0.12 }).map(
      (tone) => ({ ...tone, at: 0.36 + (tone.at ?? 0) })
    ),
  ],
  reverseBeep: [{ type: "square", freq: 1120, gain: 0.28, decay: 0.13 }],
  faultBuzz: [
    {
      type: "sawtooth",
      freq: 220,
      slideTo: 165,
      slideTime: 0.09,
      slide: "step",
      gain: 0.34,
      decay: 0.2,
    },
  ],
  pingNear: [
    {
      type: "sawtooth",
      freq: 1380,
      slideTo: 1880,
      slideTime: 0.045,
      slide: "step",
      gain: 0.32,
      decay: 0.11,
    },
  ],
  pingFar: [
    {
      type: "triangle",
      freq: 1760,
      slideTo: 1440,
      slideTime: 0.065,
      slide: "exponential",
      gain: 0.22,
      decay: 0.075,
    },
  ],
} satisfies Record<string, Tone[]>;

export type EffectName = keyof typeof EFFECTS;

function playTone(ctx: AudioContext, out: AudioNode, tone: Tone): void {
  const start = ctx.currentTime + (tone.at ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = tone.type;
  osc.frequency.setValueAtTime(tone.freq, start);
  if (tone.slideTo !== undefined) {
    const end = start + (tone.slideTime ?? tone.decay);
    if (tone.slide === "step") osc.frequency.setValueAtTime(tone.slideTo, end);
    else if (tone.slide === "exponential")
      osc.frequency.exponentialRampToValueAtTime(tone.slideTo, end);
    else osc.frequency.linearRampToValueAtTime(tone.slideTo, end);
  }
  gain.gain.setValueAtTime(tone.gain, start);
  gain.gain.exponentialRampToValueAtTime(SILENT, start + tone.decay);
  osc.connect(gain).connect(out);
  osc.start(start);
  osc.stop(start + tone.decay + 0.01);
}

export function playEffect(ctx: AudioContext, out: AudioNode, name: EffectName): void {
  for (const tone of EFFECTS[name]) playTone(ctx, out, tone);
}

/** SG90 gear whir with a jaw thud at the end of travel. */
export function playServoWhir(ctx: AudioContext, out: AudioNode, closing: boolean): void {
  const now = ctx.currentTime;
  const duration = 0.34;
  const carrier = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const modGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  carrier.type = "sawtooth";
  carrier.frequency.setValueAtTime(closing ? 480 : 860, now);
  carrier.frequency.linearRampToValueAtTime(closing ? 880 : 460, now + duration);
  mod.type = "square";
  mod.frequency.setValueAtTime(64, now);
  modGain.gain.setValueAtTime(75, now);
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1100, now);
  filter.Q.setValueAtTime(1.4, now);
  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.38, now + 0.03);
  gain.gain.setValueAtTime(0.36, now + duration - 0.05);
  gain.gain.exponentialRampToValueAtTime(SILENT, now + duration);

  mod.connect(modGain).connect(carrier.frequency);
  carrier.connect(filter).connect(gain).connect(out);
  for (const osc of [carrier, mod]) {
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }
  playTone(ctx, out, {
    type: "triangle",
    at: duration - 0.03,
    freq: closing ? 240 : 190,
    slideTo: 68,
    slideTime: 0.12,
    slide: "exponential",
    gain: 0.45,
    decay: 0.125,
  });
}

/** Short falling chirp when both H-bridge inputs brake the motors. */
export function playBrakeChirp(ctx: AudioContext, out: AudioNode): void {
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1200, ctx.currentTime);
  filter.connect(out);
  playTone(ctx, filter, {
    type: "sawtooth",
    freq: 420,
    slideTo: 95,
    slideTime: 0.2,
    slide: "exponential",
    gain: 0.36,
    decay: 0.21,
  });
}
