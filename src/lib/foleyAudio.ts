"use client";

type Listener = (enabled: boolean) => void;

class FoleyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private lastHoverAt = 0;
  private listeners = new Set<Listener>();

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;

    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;

      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.noiseBuffer = this.createNoiseBuffer(ctx, 2.0);
      this.initAmbientBed(ctx, master);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
    return buffer;
  }

  private initAmbientBed(ctx: AudioContext, master: GainNode) {
    const ambGain = ctx.createGain();
    ambGain.gain.value = 0.0001;
    ambGain.connect(master);

    if (this.noiseBuffer) {
      const air = ctx.createBufferSource();
      air.buffer = this.noiseBuffer;
      air.loop = true;

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = "bandpass";
      airFilter.frequency.value = 220;
      airFilter.Q.value = 0.7;

      const airLevel = ctx.createGain();
      airLevel.gain.value = 0.28;

      air.connect(airFilter);
      airFilter.connect(airLevel);
      airLevel.connect(ambGain);
      air.start();
    }

    const freqs = [65.41, 98.0];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      lp.type = "lowpass";
      lp.frequency.value = 160;
      g.gain.value = idx === 0 ? 0.55 : 0.16;

      osc.connect(lp);
      lp.connect(g);
      g.connect(ambGain);
      osc.start();
    });

    this.ambientGain = ambGain;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.enabled);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.enabled = next;

    try {
      const ctx = this.ensureContext();
      if (ctx && this.ambientGain) {
        const now = ctx.currentTime;
        this.ambientGain.gain.cancelScheduledValues(now);
        this.ambientGain.gain.setValueAtTime(
          Math.max(0.0001, this.ambientGain.gain.value),
          now
        );
        this.ambientGain.gain.exponentialRampToValueAtTime(
          next ? 0.045 : 0.0001,
          now + (next ? 0.45 : 0.28)
        );
      }
      if (next) {
        this.playMechanicalTick(1.1);
      }
    } catch {
      // Ignore Web Audio restriction errors
    }

    this.emit();
    return this.enabled;
  }

  public playHoverTick() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 65) return;
    this.lastHoverAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(1450, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.022);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  public playMechanicalTick(pitchMul = 1) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(920 * pitchMul, t);
    osc.frequency.exponentialRampToValueAtTime(280 * pitchMul, t + 0.035);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.048);
  }

  public playCameraShutter() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const fireTransient = (offsetSec: number, freq: number, peak: number) => {
      const t = ctx.currentTime + offsetSec;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(freq, t);
      bp.Q.value = 1.6;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain!);
      src.start(t, Math.random() * 0.8, 0.06);

      const thump = ctx.createOscillator();
      const tg = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(190, t);
      thump.frequency.exponentialRampToValueAtTime(68, t + 0.032);
      tg.gain.setValueAtTime(peak * 0.45, t);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);

      thump.connect(tg);
      tg.connect(this.masterGain!);
      thump.start(t);
      thump.stop(t + 0.04);
    };

    fireTransient(0, 2600, 0.24);
    fireTransient(0.044, 1850, 0.16);
  }

  public playPaperRustle() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(750, t);
    bp.frequency.exponentialRampToValueAtTime(1650, t + 0.09);
    bp.Q.value = 1.1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(t, Math.random() * 0.9, 0.13);
  }

  public playCurtainWhoosh(direction: "in" | "out" = "in") {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    const startFreq = direction === "in" ? 180 : 680;
    const endFreq = direction === "in" ? 680 : 160;
    lp.frequency.setValueAtTime(startFreq, t);
    lp.frequency.exponentialRampToValueAtTime(endFreq, t + 0.24);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    src.start(t, Math.random() * 0.6, 0.28);
  }

  public playSpringPop(pitchMul = 1) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(340 * pitchMul, t);
    osc.frequency.exponentialRampToValueAtTime(760 * pitchMul, t + 0.055);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.085, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.085);
  }

  public playUnlockChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const start = t + i * 0.045;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.055, start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }
}

export const foley = new FoleyAudioEngine();
