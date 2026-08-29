# Game Lifecycle

```text
ROULETTE → INTRO → PLAYING ⇄ PAUSED → RESULT
               ↑                    │
               └────── REPLAY ──────┘
```

Each mini-game receives a duration, pause flag, and completion callback. It returns a score, win state, and short result detail. This contract keeps statistics, settings, and navigation independent from game logic.
