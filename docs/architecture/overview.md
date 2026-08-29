# Architecture Overview

Realm Roulette separates the application shell from every mini-game implementation.

```text
UI routes and screens
        ↓
Game Runtime + lifecycle
        ↓
Registry · Roulette · Audio · Settings
        ↓
Zustand guest profile persistence
        ↓
Browser localStorage
```

The central registry is the only place that lists all Realms. A playable module provides a component implementing `MiniGameProps`; planned Realms can remain metadata-only until their mechanic is ready.

The runtime owns shared lifecycle behavior: intro, play, pause, result, replay, random-next, and main-menu transitions. Individual games own only their mechanics and Realm-specific presentation.
