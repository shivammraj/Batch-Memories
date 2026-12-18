"use client";

class CampusAmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private running = false;

  start() {
    if (this.running || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 1.5);
    master.connect(ctx.destination);

    // Gentle filtered breeze noise
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.45;

    noise.connect(filter);
    filter.connect(breezeGain);
    breezeGain.connect(master);
    noise.start();

    // Soft warm harmonic pad (C4 + G4 + D5, very low volume)
    const freqs = [261.63, 392.0, 587.33];
    const oscNodes: AudioNode[] = [noise];

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      g.gain.value = 0.06;
      osc.connect(g);
      g.connect(master);
      osc.start();
      oscNodes.push(osc);
    }

    this.ctx = ctx;
    this.masterGain = master;
    this.activeNodes = oscNodes;
    this.running = true;
  }

  stop() {
    if (!this.running || !this.ctx) return;
    try {
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
      }
      const oldCtx = this.ctx;
      const nodes = this.activeNodes;
      window.setTimeout(() => {
        nodes.forEach((n) => {
          try {
            if ("stop" in n && typeof (n as OscillatorNode).stop === "function") {
              (n as OscillatorNode).stop();
            }
            n.disconnect();
          } catch {
            // ignore
          }
        });
        oldCtx.close().catch(() => {});
      }, 300);
    } finally {
      this.ctx = null;
      this.masterGain = null;
      this.activeNodes = [];
      this.running = false;
    }
  }
}

export const campusAmbientAudio = new CampusAmbientAudioEngine();
