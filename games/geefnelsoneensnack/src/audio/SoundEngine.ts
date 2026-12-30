import { STEM } from './stem';

const MAX_VOICES = 8;

/** Synthesized sound effects (Web Audio), so there are no audio files to download. */
class SoundEngine {
  muted = false;
  voice = true;      // Nelson's spoken lines, separate from the effects
  private ctx: AudioContext | null = null;
  private out: AudioNode | null = null;
  private playing = 0;
  private lastSay = 0;
  private talkUntil = 0;
  private talking: AudioBufferSourceNode | null = null;
  private clips = new Map<string, Promise<AudioBuffer | null>>();

  private context() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const comp = this.ctx.createDynamicsCompressor(), master = this.ctx.createGain();
      master.gain.value = 0.7;
      comp.connect(master).connect(this.ctx.destination);
      this.out = comp;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  // Browsers only allow audio after a user gesture; the first call here comes from one.
  // At most MAX_VOICES sounds overlap, and a compressor keeps a chorus of dozens of feeders from clipping.
  private ready(dur: number) {
    if (this.muted || this.playing >= MAX_VOICES) return null;
    this.context();
    this.playing++;
    setTimeout(() => this.playing--, dur * 1000 + 50);
    return this.ctx;
  }

  private noise(dur: number, shape: (i: number, rate: number) => number, filter: BiquadFilterType, freq: number, q = 1, gain = 1) {
    const ctx = this.ready(dur);
    if (!ctx) return;
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i, ctx.sampleRate);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = filter; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
    src.connect(f).connect(g).connect(this.out!);
    src.start();
  }

  private sweep(from: number, to: number, dur: number, type: OscillatorType, vol: number) {
    const ctx = this.ready(dur);
    if (!ctx) return;
    const osc = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.linearRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.out!);
    osc.start(t);
    osc.stop(t + dur);
  }

  crunch() { this.noise(0.08, (i, r) => Math.exp(-i / (r * 0.02)), 'bandpass', 850 + Math.random() * 450, 2); }
  sizzle() { this.noise(0.35, (i) => 0.3 + 0.7 * Math.sin(i / 100), 'highpass', 3500); }
  hover() { this.sweep(140, 280, 0.15, 'sine', 0.08); }
  burp() { this.sweep(110, 45, 0.7, 'sawtooth', 0.25); }
  squeak() { this.sweep(900 + Math.random() * 500, 1700, 0.09, 'square', 0.04); }
  gag() { this.sweep(220, 70, 0.5, 'sawtooth', 0.2); }
  horn() { this.sweep(300, 600, 0.6, 'sawtooth', 0.2); }

  private clip(id: string) {
    let c = this.clips.get(id);
    if (!c) {
      const ctx = this.context();
      c = fetch(`/stem/${id}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => ctx.decodeAudioData(b)).catch(() => null);
      this.clips.set(id, c);
    }
    return c;
  }

  /**
   * A recorded line for a moment in stem.ts (a random take); without a recording, `fallback` through the browser voice.
   * One voice at a time: a `big` moment (an event, not chatter) cuts off whoever is talking. False when nobody can talk now.
   */
  line(moment: string, fallback?: string, big = false, wie: Wie = 'nelson') {
    const takes = STEM[moment], now = performance.now();
    if (!takes) { if (fallback) this.say(fallback, wie); return false; }
    if (this.muted || !this.voice || (!big && now < this.talkUntil)) return false;
    this.talkUntil = now + 1500;
    void this.clip(takes[Math.floor(Math.random() * takes.length)]).then((buf) => {
      if (!buf) { this.talkUntil = 0; if (fallback) this.say(fallback, wie); return; }
      const ctx = this.ready(buf.duration);
      if (!ctx) return;
      try { this.talking?.stop(); } catch { /* already ended */ }
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      this.talkUntil = performance.now() + buf.duration * 1000 + 300;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.out!);
      src.start();
      this.talking = src;
    });
    return true;
  }

  /** Dutch voice line through the browser's speech synthesis; one at a time, 1.5s cooldown. De Nieuwslezer lower and calmer than Nelson. */
  say(text: string, wie: Wie = 'nelson') {
    const now = performance.now();
    if (this.muted || !this.voice || !('speechSynthesis' in window) || speechSynthesis.speaking || now < this.talkUntil || now - this.lastSay < 1500) return;
    this.lastSay = now;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'nl-NL'; u.rate = wie === 'nieuws' ? 1 : 1.15; u.pitch = wie === 'nieuws' ? 0.8 : 1.3;
    speechSynthesis.speak(u);
  }
}

export const sounds = new SoundEngine();
/** Who speaks a line read by the browser voice: Nelson, or De Nieuwslezer (Snacknieuws). */
export type Wie = 'nelson' | 'nieuws';
