// Synthesized Web Audio API sound effects for zero-latency educational feedback

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startTimeOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain: number = 0.14
  ): void {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCorrect(): void {
    // Bright C5 -> E5 -> G5 triad chime
    this.playTone(523.25, 0, 0.12, 'triangle', 0.14);
    this.playTone(659.25, 0.08, 0.14, 'triangle', 0.14);
    this.playTone(783.99, 0.16, 0.24, 'sine', 0.16);
  }

  public playIncorrect(): void {
    // Gentle low descending two-tone signal
    this.playTone(311.13, 0, 0.14, 'sawtooth', 0.07);
    this.playTone(233.08, 0.12, 0.24, 'triangle', 0.11);
  }

  public playSelect(): void {
    // Soft crisp selection click
    this.playTone(587.33, 0, 0.06, 'sine', 0.09);
  }

  public playFlip(): void {
    // Subtle two-step card flip tone
    this.playTone(440, 0, 0.05, 'sine', 0.07);
    this.playTone(554.37, 0.03, 0.07, 'sine', 0.08);
  }

  public playComplete(): void {
    // Warm completion arpeggio (C5 - E5 - G5 - C6)
    this.playTone(523.25, 0, 0.12, 'triangle', 0.12);
    this.playTone(659.25, 0.09, 0.12, 'triangle', 0.12);
    this.playTone(783.99, 0.18, 0.14, 'triangle', 0.13);
    this.playTone(1046.5, 0.27, 0.32, 'sine', 0.15);
  }

  public playExport(): void {
    // Crisp confirmation double chime
    this.playTone(659.25, 0, 0.1, 'sine', 0.12);
    this.playTone(987.77, 0.09, 0.22, 'sine', 0.14);
  }
}

export const soundEngine = new SoundEngine();
