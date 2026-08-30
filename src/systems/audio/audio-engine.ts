import type { GameDefinition } from "@/src/games/types";
import type { RealmSettings } from "@/src/stores/use-realm-store";

export type AudioBus = "music" | "sfx" | "ambience" | "ui";
export type SoundCue =
  | "hover" | "select" | "back" | "tick" | "heavyTick" | "realmLock" | "success" | "fail"
  | "dodge" | "hit" | "perfect" | "engine" | "nitro" | "splash" | "harvest" | "coin" | "attack" | "warning";

interface CueShape {
  bus: AudioBus;
  frequency: number;
  duration: number;
  type: OscillatorType;
  cooldown: number;
  endFrequency?: number;
}

const cues: Record<SoundCue, CueShape> = {
  hover: { bus: "ui", frequency: 360, duration: .035, type: "sine", cooldown: 45 },
  select: { bus: "ui", frequency: 520, duration: .09, type: "triangle", cooldown: 35, endFrequency: 720 },
  back: { bus: "ui", frequency: 420, duration: .08, type: "triangle", cooldown: 45, endFrequency: 260 },
  tick: { bus: "ui", frequency: 780, duration: .025, type: "square", cooldown: 26 },
  heavyTick: { bus: "ui", frequency: 260, duration: .08, type: "triangle", cooldown: 60, endFrequency: 180 },
  realmLock: { bus: "sfx", frequency: 82, duration: .55, type: "sawtooth", cooldown: 500, endFrequency: 46 },
  success: { bus: "sfx", frequency: 440, duration: .32, type: "triangle", cooldown: 240, endFrequency: 980 },
  fail: { bus: "sfx", frequency: 150, duration: .3, type: "sawtooth", cooldown: 220, endFrequency: 72 },
  dodge: { bus: "sfx", frequency: 220, duration: .12, type: "sine", cooldown: 75, endFrequency: 620 },
  hit: { bus: "sfx", frequency: 110, duration: .1, type: "square", cooldown: 45, endFrequency: 68 },
  perfect: { bus: "sfx", frequency: 620, duration: .26, type: "triangle", cooldown: 120, endFrequency: 1240 },
  engine: { bus: "sfx", frequency: 92, duration: .11, type: "sawtooth", cooldown: 75, endFrequency: 138 },
  nitro: { bus: "sfx", frequency: 180, duration: .3, type: "sawtooth", cooldown: 350, endFrequency: 680 },
  splash: { bus: "sfx", frequency: 160, duration: .18, type: "sine", cooldown: 90, endFrequency: 74 },
  harvest: { bus: "sfx", frequency: 520, duration: .14, type: "triangle", cooldown: 55, endFrequency: 820 },
  coin: { bus: "sfx", frequency: 880, duration: .12, type: "square", cooldown: 55, endFrequency: 1320 },
  attack: { bus: "sfx", frequency: 240, duration: .09, type: "sawtooth", cooldown: 45, endFrequency: 90 },
  warning: { bus: "sfx", frequency: 190, duration: .14, type: "square", cooldown: 240 },
};

class AudioEngine {
  private context?: AudioContext;
  private master?: GainNode;
  private buses?: Record<AudioBus, GainNode>;
  private cooldowns = new Map<SoundCue, number>();
  private realmSources: AudioScheduledSourceNode[] = [];
  private realmGain?: GainNode;
  private activeSettings?: RealmSettings;

  private getContext() {
    if (typeof window === "undefined") return undefined;
    this.context ??= new window.AudioContext();
    if (this.context.state === "suspended") void this.context.resume();
    if (!this.master) {
      this.master = this.context.createGain();
      this.master.connect(this.context.destination);
      this.buses = {
        music: this.context.createGain(), sfx: this.context.createGain(),
        ambience: this.context.createGain(), ui: this.context.createGain(),
      };
      Object.values(this.buses).forEach((gain) => gain.connect(this.master!));
    }
    return this.context;
  }

  configure(settings: RealmSettings) {
    const context = this.getContext();
    if (!context || !this.master || !this.buses) return;
    this.activeSettings = settings;
    const now = context.currentTime;
    this.master.gain.setTargetAtTime(settings.master / 100, now, .02);
    this.buses.music.gain.setTargetAtTime(settings.music / 100, now, .03);
    this.buses.sfx.gain.setTargetAtTime(settings.sfx / 100, now, .02);
    this.buses.ambience.gain.setTargetAtTime(settings.ambience / 100, now, .04);
    this.buses.ui.gain.setTargetAtTime(settings.ui / 100, now, .02);
  }

  play(cue: SoundCue, settings: RealmSettings, variation = 0) {
    if (settings.master <= 0) return;
    const shape = cues[cue];
    const busVolume = settings[shape.bus];
    if (busVolume <= 0) return;
    const nowMs = performance.now();
    if (nowMs - (this.cooldowns.get(cue) ?? 0) < shape.cooldown) return;
    this.cooldowns.set(cue, nowMs);
    this.configure(settings);
    const context = this.getContext();
    const bus = this.buses?.[shape.bus];
    if (!context || !bus) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const pan = context.createStereoPanner();
    const now = context.currentTime;
    const pitch = 1 + Math.max(-.08, Math.min(.08, variation));
    oscillator.type = shape.type;
    oscillator.frequency.setValueAtTime(shape.frequency * pitch, now);
    if (shape.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(shape.endFrequency * pitch, now + shape.duration);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(shape.bus === "ui" ? .075 : .12, now + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, now + shape.duration);
    pan.pan.value = Math.max(-1, Math.min(1, variation * 5));
    oscillator.connect(gain).connect(pan).connect(bus);
    oscillator.start(now);
    oscillator.stop(now + shape.duration + .02);
  }

  startRealm(game: GameDefinition, settings: RealmSettings) {
    this.stopRealm();
    this.configure(settings);
    const context = this.getContext();
    const ambienceBus = this.buses?.ambience;
    const musicBus = this.buses?.music;
    if (!context || !ambienceBus || !musicBus) return;
    this.realmGain = context.createGain();
    this.realmGain.gain.setValueAtTime(.0001, context.currentTime);
    this.realmGain.gain.exponentialRampToValueAtTime(.16, context.currentTime + .8);
    this.realmGain.connect(musicBus);

    const drone = context.createOscillator();
    const droneFilter = context.createBiquadFilter();
    drone.type = game.audio.palette === "pixel" ? "square" : game.audio.palette === "pursuit" ? "sawtooth" : "sine";
    drone.frequency.value = game.audio.baseFrequency;
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = game.audio.palette === "pursuit" ? 420 : 240;
    drone.connect(droneFilter).connect(this.realmGain);
    drone.start();

    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * .18;
    const noise = context.createBufferSource();
    const noiseFilter = context.createBiquadFilter();
    const noiseGain = context.createGain();
    noise.buffer = buffer;
    noise.loop = true;
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = game.audio.ambience === "rain" ? 1600 : game.audio.ambience === "waves" ? 520 : 310;
    noiseGain.gain.value = game.audio.ambience === "rain" ? .12 : .07;
    noise.connect(noiseFilter).connect(noiseGain).connect(ambienceBus);
    noise.start();
    this.realmSources = [drone, noise];
  }

  setRealmIntensity(value: number) {
    if (!this.context || !this.realmGain) return;
    const scaled = .08 + Math.max(0, Math.min(1, value)) * .18;
    this.realmGain.gain.setTargetAtTime(scaled, this.context.currentTime, .15);
  }

  pauseRealm(paused: boolean) {
    if (!this.context || !this.realmGain) return;
    this.realmGain.gain.setTargetAtTime(paused ? .018 : .16, this.context.currentTime, .08);
  }

  handleVisibility(hidden: boolean) {
    if (!this.context || !this.master || !this.activeSettings?.muteOnFocusLoss) return;
    this.master.gain.setTargetAtTime(hidden ? 0 : this.activeSettings.master / 100, this.context.currentTime, .08);
  }

  stopRealm() {
    for (const source of this.realmSources) {
      try { source.stop(); } catch { /* source already stopped */ }
      source.disconnect();
    }
    this.realmSources = [];
    this.realmGain?.disconnect();
    this.realmGain = undefined;
  }
}

export const audioEngine = new AudioEngine();
