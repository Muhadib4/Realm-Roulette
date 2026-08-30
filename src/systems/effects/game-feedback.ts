import type { GameFeedback } from "@/src/games/types";

export const FEEDBACK_EVENT = "realm-roulette:feedback";

export function emitGameFeedback(feedback: GameFeedback) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<GameFeedback>(FEEDBACK_EVENT, { detail: feedback }));
}
