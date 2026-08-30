# Game Lifecycle

```text
PLAY MODE → ROULETTE / CHOOSE → LOADING → INTRO → PLAYING ⇄ PAUSED → RESULT
                                          ↑                              │
                                          └────────── REPLAY ────────────┘
```

Each mini-game receives a duration, pause flag, selected difficulty, completion callback, and centralized feedback callback. It returns normalized score, win state, detail, combo, duration, rank, and compact Realm-specific stats.

The runtime owns asset-ready presentation, intro skipping, focus-loss pause, audio ducking, restart, navigation, D–SSS rank calculation, result recording, and the REALM SIGNAL LOST error boundary. Mini-games remain responsible for their own controls, game loop, objectives, and cleanup.
