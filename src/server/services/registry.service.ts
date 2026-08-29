import { gameRegistry } from "@/src/games/registry";

export function getPublicRegistry() {
  return {
    version: 1,
    total: gameRegistry.length,
    playable: gameRegistry.filter((game) => game.status === "playable").length,
    games: gameRegistry.map(({ slug, realm, miniGame, genre, mechanic, tutorial, status, accent }) => ({ slug, realm, miniGame, genre, mechanic, tutorial, status, accent })),
  };
}
