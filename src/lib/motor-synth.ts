export interface MotorDrive {
  avgPwm: number;
  isDriving: boolean;
  isSpinning: boolean;
  isReversing: boolean;
}

const SILENT = 0.0001;

/** Oscillator type, start frequency and level of each motor layer. */
const LAYERS = [
  { type: "sawtooth", freq: 150, level: 0.55, ratio: 1 },
  { type: "square", freq: 300, level: 0.32, ratio: 2 },
  { type: "triangle", freq: 620, level: 0.22, ratio: 4 },
] as const;

/** Continuous gearmotor sound: armature buzz, gearbox whine and PWM carrier. */
export function createMotorSynth(ctx: AudioContext, out: AudioNode) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(SILENT, ctx.currentTime);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1450, ctx.currentTime);
  filter.Q.setValueAtTime(3.2, ctx.currentTime);
  filter.connect(master).connect(out);

  const wobble = ctx.createOscillator();
  wobble.frequency.setValueAtTime(24, ctx.currentTime);
  const wobbleDepth = ctx.createGain();
  wobbleDepth.gain.setValueAtTime(14, ctx.currentTime);
  wobble.connect(wobbleDepth);
  wobble.start();

  const oscillators = LAYERS.map(({ type, freq, level }, i) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, ctx.currentTime);
    osc.connect(gain).connect(filter);
    if (i < 2) wobbleDepth.connect(osc.frequency);
    osc.start();
    return osc;
  });

  const setPitch = (base: number, smoothing: number) => {
    for (const [i, osc] of oscillators.entries())
      osc.frequency.setTargetAtTime(base * LAYERS[i].ratio, ctx.currentTime, smoothing);
  };

  const silence = () => master.gain.setTargetAtTime(SILENT, ctx.currentTime, 0.04);

  const update = ({ avgPwm, isDriving, isSpinning, isReversing }: MotorDrive) => {
    if (!isDriving) {
      setPitch(90, 0.08);
      silence();
      return;
    }
    const now = ctx.currentTime;
    const load = avgPwm / 255;
    let base = 145 + load * 85;
    if (isSpinning) base = 185 + load * 95;
    else if (isReversing) base = 135 + load * 65;
    setPitch(base, 0.04);
    wobble.frequency.setTargetAtTime(18 + load * 22, now, 0.04);
    filter.frequency.setTargetAtTime(isSpinning ? 2100 : 1250 + load * 650, now, 0.04);
    master.gain.setTargetAtTime(isSpinning ? 0.34 : 0.24 + load * 0.08, now, 0.04);
  };

  return { update, silence };
}
