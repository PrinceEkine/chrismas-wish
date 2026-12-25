/**
 * Lightweight Web Audio API holiday music-box synthesizer.
 * Plays a gentle celesta-style arrangement of "Silent Night" with warm harmonic shimmer.
 * Zero external audio dependencies so playback works reliably offline and on mobile.
 */

interface NoteStep {
  freq: number;
  bass?: number;
  beats: number;
}

// Notes in Hz (D Major / Warm holiday key)
const N = {
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
};

// Gentle lullaby arrangement inspired by Silent Night in G major
const MELODY: NoteStep[] = [
  // "Si-lent night, ho-ly night"
  { freq: N.D5, bass: N.G3, beats: 1.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 1.0 },
  { freq: N.B4, bass: N.G3, beats: 3.0 },

  { freq: N.D5, bass: N.G3, beats: 1.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 1.0 },
  { freq: N.B4, bass: N.G3, beats: 3.0 },

  // "All is calm, all is bright"
  { freq: 880.0, bass: N.D4, beats: 2.0 },
  { freq: 880.0, beats: 1.0 },
  { freq: N.Fs5, bass: N.D4, beats: 3.0 },

  { freq: N.G5, bass: N.G3, beats: 2.0 },
  { freq: N.G5, beats: 1.0 },
  { freq: N.D5, bass: N.G3, beats: 3.0 },

  // "Round yon vir-gin..."
  { freq: N.E5, bass: N.C4, beats: 2.0 },
  { freq: N.E5, beats: 1.0 },
  { freq: N.G5, bass: N.C4, beats: 1.5 },
  { freq: N.Fs5, beats: 0.5 },
  { freq: N.E5, beats: 1.0 },

  { freq: N.D5, bass: N.G3, beats: 1.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 1.0 },
  { freq: N.B4, bass: N.G3, beats: 3.0 },

  // "Sleep in hea-ven-ly peace"
  { freq: 880.0, bass: N.D4, beats: 2.0 },
  { freq: 880.0, beats: 1.0 },
  { freq: 1046.5, bass: N.D4, beats: 1.5 },
  { freq: 880.0, beats: 0.5 },
  { freq: N.Fs5, beats: 1.0 },

  { freq: N.G5, bass: N.G3, beats: 3.0 },
  { freq: 987.77, bass: N.G3, beats: 3.0 },

  { freq: N.G5, bass: N.G3, beats: 1.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.B4, beats: 1.0 },
  { freq: N.D5, bass: N.D4, beats: 1.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.A4, beats: 1.0 },
  { freq: N.G4, bass: N.G3, beats: 5.0 },
];

// Keep frequencies warm and gentle inside music-box range
const sanitizeFreq = (f: number) => Math.min(Math.max(f, 180), 1100);

class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private timer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playCelestaTone(freq: number, durationSec: number, volume: number, delay = 0) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    const safeFreq = sanitizeFreq(freq);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(safeFreq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(safeFreq * 2, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.045);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(volume * 0.16, now + 0.02);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.55);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(master);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
  }

  private scheduleNext() {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const note = MELODY[this.stepIndex % MELODY.length];
    const beatMs = 490;
    const durationSec = Math.max(1.1, (note.beats * beatMs) / 1000 + 0.65);

    this.playCelestaTone(note.freq, durationSec, 0.24);
    if (note.bass) {
      this.playCelestaTone(note.bass, durationSec + 0.8, 0.13, 0.02);
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY.length;
    this.timer = window.setTimeout(() => this.scheduleNext(), note.beats * beatMs);
  }

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    if (this.isPlaying) return true;

    this.isPlaying = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.32, now + 0.9);
    this.scheduleNext();
    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  /** Plays a gentle single ornament chime (independent of looping music) */
  public playChime(pitchIndex = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const scale = [N.D5, N.E5, N.Fs5, N.G5, N.B4, N.A4];
    const freq = scale[pitchIndex % scale.length];

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.35);
  }

  /** Plays a delicate three-note shimmer when a gift or envelope is opened */
  public playUnwrap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const chord = [N.G4, N.B4, N.D5, N.G5];
    chord.forEach((f, idx) => {
      const now = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.15);
    });
  }
}

export const holidayAudio = new HolidayAudioEngine();
