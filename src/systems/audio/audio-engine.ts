import type { RealmSettings } from "@/src/stores/use-realm-store";

type Cue = "hover" | "select" | "tick" | "success" | "fail";

class AudioEngine {
  private context?: AudioContext;

  private getContext() {
    if (typeof window === "undefined") return undefined;
    this.context ??= new window.AudioContext();
    if (this.context.state === "suspended") void this.context.resume();
    return this.context;
  }

  play(cue: Cue, settings: RealmSettings) {
    if (settings.master <= 0 || settings.ui <= 0) return;
    const context = this.getContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const frequencies: Record<Cue, number> = { hover: 360, select: 520, tick: 780, success: 880, fail: 150 };
    const durations: Record<Cue, number> = { hover: .035, select: .09, tick: .025, success: .24, fail: .2 };
    const now = context.currentTime;
    oscillator.type = cue === "fail" ? "sawtooth" : "sine";
    oscillator.frequency.setValueAtTime(frequencies[cue], now);
    if (cue === "success") oscillator.frequency.exponentialRampToValueAtTime(1320, now + durations[cue]);
    gain.gain.setValueAtTime((settings.master / 100) * (settings.ui / 100) * .075, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + durations[cue]);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + durations[cue]);
  }
}

export const audioEngine = new AudioEngine();
