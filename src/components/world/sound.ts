/**
 * Ambient sound for Inside Shafix, synthesised in the browser: no audio files to download.
 * A low drone whose filter opens as you go deeper, and a filtered-noise whoosh on every 10× step.
 * Nothing is created until `start()` runs inside a click, so browsers allow it and silent visitors pay nothing.
 */
export class WorldSound {
  private ctx?: AudioContext;
  private master?: GainNode;
  private tone?: BiquadFilterNode;
  private noise?: AudioBuffer;
  private on = false;

  private readonly onVisibility = () => {
    if (!this.ctx || !this.on) return;
    // Never keep droning in a background tab.
    if (document.hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  };

  /** Builds the graph on first use. Must run inside a user gesture (Safari requires it). */
  start() {
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    const master = this.master!;
    this.on = true;
    void ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(1, ctx.currentTime, 0.6);
  }

  stop() {
    if (!this.ctx || !this.master) return;
    this.on = false;
    const { ctx, master } = this;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    window.setTimeout(() => !this.on && void ctx.suspend(), 900);
  }

  /** Deeper layers sound a little brighter. */
  setDepth(depth: number) {
    if (!this.ctx || !this.tone) return;
    this.tone.frequency.setTargetAtTime(260 + depth * 120, this.ctx.currentTime, 0.8);
  }

  /** The rush of one 10× step. */
  whoosh() {
    if (!this.ctx || !this.master || !this.noise || !this.on) return;
    const { ctx } = this;
    const t = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 0.9;
    band.frequency.setValueAtTime(260, t);
    band.frequency.exponentialRampToValueAtTime(2600, t + 0.9);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.22, t + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    source.connect(band).connect(env).connect(this.master);
    source.start(t);
    source.stop(t + 1.4);
  }

  dispose() {
    document.removeEventListener("visibilitychange", this.onVisibility);
    void this.ctx?.close();
    this.ctx = undefined;
  }

  private build() {
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Drone: a root, its fifth and a soft octave, through a low-pass that slowly breathes.
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 260;
    tone.Q.value = 0.7;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.07;
    tone.connect(droneGain).connect(master);
    (
      [
        [55, "sine", 0.5],
        [82.4, "sine", 0.32],
        [110.3, "triangle", 0.14],
      ] as const
    ).forEach(([frequency, type, level]) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(tone);
      osc.start();
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 70;
    lfo.connect(lfoDepth).connect(tone.frequency);
    lfo.start();

    // Two seconds of noise, reused by every whoosh and as a faint bed of "space hiss".
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // brown-ish: softer than white noise
      data[i] = last * 3.5;
    }
    const bed = ctx.createBufferSource();
    bed.buffer = noise;
    bed.loop = true;
    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.05;
    bed.connect(bedGain).connect(tone);
    bed.start();

    document.addEventListener("visibilitychange", this.onVisibility);
    this.ctx = ctx;
    this.master = master;
    this.tone = tone;
    this.noise = noise;
  }
}
