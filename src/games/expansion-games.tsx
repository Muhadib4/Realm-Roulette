import { useCallback, useEffect, useRef, useState } from "react";
import type { MiniGameProps } from "./types";

type Mode = "elements" | "night" | "rhythm" | "gather" | "tower" | "crown" | "drift" | "parry" | "stealth" | "archery" | "naval" | "raid" | "cannon" | "platform" | "grapple";

const configs: Record<Mode, { title: string; goal: string; accent: string; actions: string[] }> = {
  elements: { title: "REACTION RUSH", goal: "Chain 8 compatible elemental reactions.", accent: "#8de9ff", actions: ["PYRO", "HYDRO", "ELECTRO", "CRYO"] },
  night: { title: "NIGHT SURVIVAL", goal: "Stay inside the moving safe zone until dawn.", accent: "#8e7cff", actions: ["LEFT", "RIGHT", "DODGE"] },
  rhythm: { title: "PERFECT DODGE", goal: "Answer 10 incoming beats with perfect timing.", accent: "#d8ff45", actions: ["DODGE", "ASSIST", "ATTACK"] },
  gather: { title: "SURVIVAL GATHERING", goal: "Gather 12 resources before danger overwhelms the camp.", accent: "#5fe3be", actions: ["WOOD", "STONE", "BERRY"] },
  tower: { title: "MICRO TOWER DEFENSE", goal: "Build defenses and survive the final wave.", accent: "#f8c45e", actions: ["TOWER", "WALL", "REPAIR"] },
  crown: { title: "PROTECT THE CROWN", goal: "Collect coins, build the wall, and survive nightfall.", accent: "#f6a25d", actions: ["COIN", "WALL", "SPEAR"] },
  drift: { title: "STYLIZED DRIFT", goal: "Hold the drift through six corners without spinning out.", accent: "#b6ff41", actions: ["DRIFT", "BOOST", "BRAKE"] },
  parry: { title: "PAINTED PARRY", goal: "Parry 9 attacks as the timing ring closes.", accent: "#e8b99b", actions: ["PARRY", "STRIKE", "FOCUS"] },
  stealth: { title: "STEALTH TIMING", goal: "Cross five cover points while patrols face away.", accent: "#dfb76f", actions: ["MOVE", "HIDE", "DASH"] },
  archery: { title: "DESERT ARCHERY", goal: "Land 8 shots on moving targets.", accent: "#e8a94f", actions: ["AIM", "FIRE", "FOCUS"] },
  naval: { title: "AEGEAN DODGE", goal: "Thread 12 waves of incoming fire.", accent: "#57c8e9", actions: ["LEFT", "RIGHT", "RAM"] },
  raid: { title: "RAID TIMING", goal: "Make six correct attack or block calls.", accent: "#85d8df", actions: ["ATTACK", "BLOCK", "SHOUT"] },
  cannon: { title: "CANNON BATTLE", goal: "Win the broadside exchange with five clean volleys.", accent: "#d5b16f", actions: ["PORT", "STARBOARD", "FIRE"] },
  platform: { title: "PRECISION JUMP", goal: "Reach the lantern at the end of the room.", accent: "#cbe5f2", actions: ["LEFT", "JUMP", "RIGHT"] },
  grapple: { title: "SILK ASCENSION", goal: "Chain 10 upward movements without losing your thread.", accent: "#e85661", actions: ["DASH", "GRAPPLE", "STRIKE"] },
};

const modeForSlug: Record<string, Mode> = {
  "genshin-impact": "elements", "elden-ring-nightreign": "night", "zenless-zone-zero": "rhythm", ark: "gather", thronefall: "tower", "kingdom-two-crowns": "crown", "nfs-unbound": "drift", "expedition-33": "parry", "ac-mirage": "stealth", "ac-origins": "archery", "ac-odyssey": "naval", "ac-valhalla": "raid", "ac-black-flag": "cannon", "hollow-knight": "platform", silksong: "grapple",
};

function modeFromSlug(slug?: string): Mode {
  return (slug && modeForSlug[slug]) || "elements";
}

export function ExpansionGame({ gameSlug, duration, paused, onFinish, onFeedback }: MiniGameProps) {
  const mode = modeFromSlug(gameSlug);
  const config = configs[mode];
  const [progress, setProgress] = useState(0);
  const [danger, setDanger] = useState(18);
  const [beat, setBeat] = useState(0);
  const [message, setMessage] = useState("READ THE SIGNAL");
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [energy, setEnergy] = useState(72);
  const [lastAction, setLastAction] = useState("");
  const finished = useRef(false);
  const start = useRef(0);
  const scoreRef = useRef(score);
  const comboRef = useRef(combo);
  const progressRef = useRef(progress);
  const dangerRef = useRef(danger);
  const energyRef = useRef(energy);
  useEffect(() => { scoreRef.current = score; comboRef.current = combo; progressRef.current = progress; dangerRef.current = danger; energyRef.current = energy; }, [combo, danger, energy, progress, score]);

  const finish = useCallback((won: boolean, detail: string) => {
    if (finished.current) return;
    finished.current = true;
    onFinish({ score: Math.max(0, scoreRef.current), won, combo: comboRef.current, detail, realmStats: { mode, progress: progressRef.current } });
  }, [mode, onFinish]);

  useEffect(() => {
    finished.current = false;
    start.current = performance.now();
    const timer = window.setInterval(() => {
      if (paused || finished.current) return;
      const elapsed = (performance.now() - start.current) / 1000;
      setDanger((value) => Math.min(100, value + (mode === "night" || mode === "gather" ? 1.8 : .65)));
      setEnergy((value) => Math.max(0, value - .8));
      if (elapsed >= duration || progressRef.current >= 100) finish(progressRef.current >= 100, progressRef.current >= 100 ? "OBJECTIVE COMPLETE" : "TIME EXPIRED");
      else if (dangerRef.current >= 99 || energyRef.current <= 0) finish(false, "THE SIGNAL COLLAPSED");
      else if (mode === "rhythm" || mode === "parry" || mode === "raid") setBeat(Math.floor(Math.random() * config.actions.length));
    }, 200);
    return () => window.clearInterval(timer);
  }, [config.actions.length, duration, finish, mode, paused]);

  const act = (index: number) => {
    if (paused || finished.current) return;
    const expected = beat;
    const isGood = mode === "platform" || mode === "stealth" ? index === 1 || Math.random() > .2 : index === expected || (mode === "elements" && (index + expected) % 2 === 1);
    const gain = isGood ? (mode === "drift" ? 20 : 14) : -7;
    setLastAction(config.actions[index]);
    setProgress((value) => Math.min(100, value + Math.max(4, gain)));
    setScore((value) => Math.max(0, value + (isGood ? 120 + combo * 18 : -70)));
    setCombo((value) => isGood ? value + 1 : 0);
    setDanger((value) => Math.max(0, value + (isGood ? -4 : 10)));
    setEnergy((value) => Math.min(100, value + (isGood ? 5 : -8)));
    setMessage(isGood ? "CLEAN HIT // SIGNAL AMPLIFIED" : "MISREAD // RECOVER");
    onFeedback({ kind: isGood ? (combo > 2 ? "perfect" : "minor") : "damage", label: isGood ? "GOOD" : "MISS", intensity: isGood ? 0.7 : 1 });
  };

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (["ArrowLeft", "a", "A", "1"].includes(event.key)) { event.preventDefault(); act(0); }
      else if (["ArrowUp", "w", "W", "2", " "].includes(event.key)) { event.preventDefault(); act(1); }
      else if (["ArrowRight", "d", "D", "3"].includes(event.key)) { event.preventDefault(); act(2); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return <div className={`expansion-game expansion-${mode}`} style={{ "--game-accent": config.accent } as React.CSSProperties}>
    <div className="expansion-sky"><div className="expansion-orb" /><div className="expansion-grid" /></div>
    <div className="expansion-hud"><div><span>{config.title}</span><strong>{message}</strong></div><div className="expansion-meters"><label>OBJECTIVE <i><b style={{ width: `${progress}%` }} /></i></label><label>PRESSURE <i><b style={{ width: `${danger}%` }} /></i></label><label>ENERGY <i><b style={{ width: `${energy}%` }} /></i></label></div><div className="expansion-score">{score.toLocaleString()}<small>x{combo}</small></div></div>
    <div className="expansion-arena"><div className="signal-ring" style={{ transform: `rotate(${beat * 90}deg)` }}><span>{lastAction || config.actions[beat]}</span></div><div className="signal-target">{mode === "crown" ? "CROWN" : mode === "gather" ? "RESOURCE VEIN" : mode === "platform" ? "LANTERN" : "INCOMING SIGNAL"}</div><p>{config.goal}</p></div>
    <div className="expansion-controls">{config.actions.map((action, index) => <button key={action} onClick={() => act(index)}><kbd>{index + 1}</kbd>{action}</button>)}</div>
    <div className="expansion-help">KEYBOARD 1–3 / ARROWS · TOUCH ACTIONS · ESC TO PAUSE</div>
  </div>;
}

export const expansionComponentFor = (slug: string) => {
  void slug;
  return ExpansionGame;
};
