/**
 * Subtle, opt-in Web Audio Lydian drone & chapter chime synthesizer for Story mode.
 * Instantiates AudioContext strictly on explicit user interaction.
 */
class AmbientStoryAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  toggle(): boolean {
    if (this.enabled) {
      this.stopPad();
      this.enabled = false;
      return false;
    }

    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtor();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      this.startPad();
      this.enabled = true;
      return true;
    } catch {
      this.enabled = false;
      return false;
    }
  }

  private startPad() {
    if (!this.ctx) return;
    this.stopPad();

    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.026, now + 0.9);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(540, now);

    filter.connect(master);
    master.connect(this.ctx.destination);

    // Lydian triad (C3, G3, D4, F#4 subtle shimmer)
    const freqs = [130.81, 196.0, 293.66];
    this.oscillators = freqs.map((f, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1) * 4, now);
      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(idx === 0 ? 0.5 : 0.25, now);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      return osc;
    });

    this.masterGain = master;
  }

  private stopPad() {
    if (!this.ctx || !this.masterGain) {
      this.oscillators = [];
      return;
    }
    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      const oldOscs = this.oscillators;
      this.oscillators = [];
      window.setTimeout(() => {
        oldOscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // Already stopped
          }
        });
      }, 320);
    } catch {
      this.oscillators = [];
    }
  }

  playChapterChime(chapterIndex: number) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const lydianNotes = [523.25, 587.33, 659.25, 739.99, 783.99, 987.77];
      const freq = lydianNotes[chapterIndex % lydianNotes.length] ?? 523.25;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    } catch {
      // Ignore audio errors
    }
  }

  dispose() {
    this.enabled = false;
    this.stopPad();
  }
}

export const storyAudio = new AmbientStoryAudio();
