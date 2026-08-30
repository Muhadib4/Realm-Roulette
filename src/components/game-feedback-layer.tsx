"use client";

import { useEffect, useRef, useState } from "react";
import type { GameFeedback } from "@/src/games/types";
import { FEEDBACK_EVENT } from "@/src/systems/effects/game-feedback";
import { useRealmStore } from "@/src/stores/use-realm-store";

export function GameFeedbackLayer() {
  const [feedback, setFeedback] = useState<GameFeedback>();
  const timeout = useRef<number | undefined>(undefined);
  const settings = useRealmStore((state) => state.settings);

  useEffect(() => {
    const receive = (event: Event) => {
      const next = (event as CustomEvent<GameFeedback>).detail;
      if (next.kind === "damage" && settings.disableFlashes) next.intensity = 0;
      if (settings.hapticFeedback && (next.kind === "major" || next.kind === "perfect" || next.kind === "success")) {
        navigator.vibrate?.(next.kind === "success" ? [24, 34, 38] : 24);
      }
      setFeedback(next);
      window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => setFeedback(undefined), next.kind === "perfect" ? 620 : 360);
    };
    window.addEventListener(FEEDBACK_EVENT, receive);
    return () => { window.removeEventListener(FEEDBACK_EVENT, receive); window.clearTimeout(timeout.current); };
  }, [settings.disableFlashes, settings.hapticFeedback]);

  if (!feedback) return null;
  const shake = settings.screenShake === "Off" ? "no-shake" : `shake-${settings.screenShake.toLowerCase()}`;
  return <div className={`feedback-layer feedback-${feedback.kind} ${shake}`} aria-live="polite"><span>{feedback.label}</span></div>;
}
