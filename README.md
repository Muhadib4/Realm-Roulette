<div align="center">

# Realm Roulette

### One spin. Twenty worlds. Endless runs.

An interactive full-stack multiverse arcade built around modular game systems, cinematic Realm selection, layered procedural audio, persistent progression, and replayable arcade mechanics.

[![Quality](https://github.com/Muhadib4/Realm-Roulette/actions/workflows/quality.yml/badge.svg)](https://github.com/Muhadib4/Realm-Roulette/actions/workflows/quality.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-050505?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)

</div>

![Realm Roulette banner](./docs/assets/realm-roulette-banner.svg)

## Overview

Realm Roulette is a browser arcade hub where every run begins with a cinematic selection protocol. The roulette chooses one mini-game from the playable pool, prevents immediate repeats by default, and transitions into a Realm with its own mechanic, layout, typography, HUD, controls, effects, and result flow.

The project is also a software-engineering experiment: it explores how game-like state, animation, audio, persistence, accessibility, and independent gameplay modules can coexist inside a modern React application without turning into one giant component.

> **Development status:** the Realm Roulette 2.0 foundation and five substantially upgraded Realms are playable. Fifteen additional Realm concepts remain registered as planned modules and are not presented as playable.

## Features

### Roulette system

- Play Mode Select with Random Realm, Choose Realm, Quick Play, Favorites, and deterministic Daily Realm
- Cinematic multi-stage selection: synchronization, high speed, deceleration, near miss, and Realm Lock
- Standard, Wheel, Chaos, and Minimal presentation styles that never alter selection odds
- Favorites-only pool when favorites exist
- Per-Realm exclusion controls
- Immediate-repeat prevention
- Spin history, skip/reroll rules, configurable duration, and reduced-motion path

### Choose Realm

- Atmospheric keyboard/touch carousel for all currently playable Realms
- Live personal best, best rank, play count, mastery, difficulty, mechanic, and controls
- Favorite and roulette-exclusion actions
- Direct launch without entering a randomized selection

### Mini-game runtime

- Shared loading, unique intro, playing, focus-safe pause, Realm-specific result, replay, random-next, choose-next, and exit lifecycle
- Independent mechanics and state for every playable Realm
- Keyboard and touch controls
- Difficulty-aware mechanics, score, rank, combo, objective, timer, win state, and personal best tracking
- Clean reset when changing or replaying a game
- Realm-level error recovery through the REALM SIGNAL LOST boundary

### Dynamic Realm identities

The five playable modules do more than exchange colors. They change composition, control geometry, typography, HUD treatment, background language, feedback, and motion:

- Pattern-reading boss duel with stamina, dodge windows, parries, criticals, and rage phase for **Elden Ring**
- Speed, braking, nitrous, HEAT, near misses, traffic, interceptors, and escape pressure for **Need for Speed Heat**
- Boat navigation, fish signals, rarity timing, fuel, tension, fog, and limited cargo for **DREDGE**
- Four-tool farm loop, crop growth, stamina, weather, harvest chains, and golden crops for **Stardew Valley**
- Position-based movement, jumping, attacks, varied waves, drops, power-ups, and boss wave for **Terraria**

### Settings and accessibility

- Live Master, Music, SFX, Ambience, and UI audio buses
- Quality, particles, weather, bloom, four-level screen shake, and vignette preferences
- Realm difficulty, round timer, roulette duration/style, intro, repeat, focus-pause, and favorite-pool controls
- Reduced motion, reduced flashing, high contrast, large UI, visual audio cue, and haptic preferences
- Persistent device-local preferences

### Guest progression

- Versioned v2 migration preserving existing local profiles
- Total runs, wins, score, playtime, win rate, recent history, ranks, combos, personal bests, and Realm mastery
- Favorite and excluded Realms
- Lightweight achievement states
- Local persistence through Zustand and `localStorage`

## Playable Realms

| Realm | Mini-game | Mechanic | Status |
|---|---|---|---|
| Elden Ring | Ashen Duel | Dodge, parry, attack, manage stamina, and break the rage phase | Playable |
| Need for Speed Heat | Night Pursuit 2.0 | Steer, accelerate, brake, boost, near-miss traffic, and escape | Playable |
| DREDGE | Fogbound Haul | Sail, search, fish, manage cargo, and survive the night | Playable |
| Stardew Valley | Perfect Harvest | Till, plant, water, grow, harvest, and ship | Playable |
| Terraria | Pixel Arena | Move, jump, attack, collect drops, and clear waves | Playable |
| Genshin Impact | Element Reaction Rush | Combine elemental reactions | Planned |
| Elden Ring Nightreign | Night Survival | Stay inside a shrinking safe zone | Planned |
| Zenless Zone Zero | Perfect Dodge Rhythm | Time dodges to incoming cues | Planned |
| ARK: Survival Evolved | Survival Gathering | Gather resources while avoiding threats | Planned |
| Thronefall | Micro Tower Defense | Defend a tiny kingdom | Planned |
| Kingdom Two Crowns | Protect the Crown | Build defenses before nightfall | Planned |
| Need for Speed Unbound | Stylized Drift | Chain corners for style | Planned |
| Clair Obscur: Expedition 33 | Timed Parry | Parry on the painted beat | Planned |
| Assassin's Creed Mirage | Stealth Timing | Cross between cover unseen | Planned |
| Assassin's Creed Origins | Archery Challenge | Read range and release | Planned |
| Assassin's Creed Odyssey | Naval Dodge | Steer through incoming fire | Planned |
| Assassin's Creed Valhalla | Raid Timing | Attack or block on cue | Planned |
| Assassin's Creed IV: Black Flag | Cannon Battle | Time broadside volleys | Planned |
| Hollow Knight | Precision Jump | Cross a compact platform room | Planned |
| Hollow Knight: Silksong | Silk Ascension | Chain dashes and grapples | Planned |

## Architecture

```text
Routes and UI screens
        ↓
Game Runtime and lifecycle
        ↓
Registry · Roulette · Audio · Settings
        ↓
Zustand guest profile
        ↓
Browser persistence
```

Core systems:

- **Game Registry** — one authoritative list of all Realm metadata and playable components.
- **Game Runtime** — owns shared lifecycle, pause, restart, navigation, and results.
- **Roulette Engine** — builds a valid pool and handles repeat prevention and selection.
- **Theme System** — combines shared tokens with independent Realm layouts.
- **Audio Engine 2.0** — routes UI, SFX, ambience, and music through independent Web Audio buses; provides cooldowns, variation, Realm sound palettes, intensity control, focus muting, pause ducking, and graceful procedural fallbacks.
- **Feedback System** — centralizes hit pulses, camera impulses, readable labels, and optional supported-device haptics.
- **Scoring System** — calculates D–SSS ranks from Realm-owned thresholds and preserves best records.
- **Statistics System** — records runs, wins, recent history, and high scores.
- **Persistence Layer** — stores the guest profile and preferences locally.

See [Architecture Overview](./docs/architecture/overview.md) and [Game Lifecycle](./docs/game-system/lifecycle.md).

## Module contract

Each playable Realm exports a React component implementing the shared `MiniGameProps` contract:

```text
src/games/elden-ring/
└── index.tsx       # isolated mechanic and rendering

src/games/
├── registry.ts     # authoritative Realm registry
└── types.ts        # runtime contracts
```

Adding a Realm does not require rewriting roulette selection, settings, statistics, pause, or the result flow.

## Project structure

```text
realm-roulette/
├── .github/                 # workflow and contribution templates
├── app/                     # routes, metadata, API, and global styles
│   ├── api/registry/
│   ├── collection/
│   ├── credits/
│   ├── settings/
│   └── statistics/
├── components/ui/           # vendored accessible UI primitives
├── docs/                    # architecture and system notes
├── public/                  # original or licensed runtime assets
├── scripts/                 # build helpers and Realm generator
├── src/
│   ├── components/          # launcher, roulette, runtime, views
│   ├── games/               # independent mini-game modules
│   ├── hooks/               # shared game hooks
│   ├── stores/              # persisted client state
│   └── systems/             # audio and future shared systems
└── tests/                   # architecture and project checks
```

## Tech stack

| Layer | Technology |
|---|---|
| Application | Next.js 16 through Vinext, React 19, TypeScript |
| Styling | Tailwind CSS 4, custom game-specific CSS |
| Motion | Framer Motion, CSS motion with reduced-motion support |
| State | Zustand persistence middleware |
| UI primitives | Radix UI and vendored Shadcn components |
| Audio | Web Audio API |
| Validation-ready tooling | Zod, React Hook Form |
| Tests | Node test runner and production build verification |
| Deployment runtime | Cloudflare-compatible Vinext worker |

Database and authentication are not active in the current guest-mode build. The starter retains Drizzle/D1-compatible infrastructure for a later authenticated persistence phase.

## Getting started

### Requirements

- Node.js `>=22.13.0`
- npm

```bash
git clone https://github.com/Muhadib4/Realm-Roulette.git
cd Realm-Roulette
npm install
```

Copy the environment template:

```bash
cp .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

No secrets are required for the current guest-mode build.

### Run locally

```bash
npm run dev
```

Then open the local address printed by Vite.

### Production build

```bash
npm run build
npm run start
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Build the deployable Vinext worker |
| `npm run start` | Start the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Validate TypeScript without emitting files |
| `npm test` | Build and run project checks |
| `npm run game:create -- "New Realm"` | Scaffold a modular Realm directory |
| `npm run db:generate` | Generate migrations if D1 persistence is introduced |

## Adding a new Realm

```bash
npm run game:create -- "New Realm"
```

Then:

1. Complete the generated metadata.
2. Implement a component using `MiniGameProps`.
3. Add the module to `src/games/registry.ts`.
4. Define its independent theme and audio configuration.
5. Add architecture and gameplay checks.

## Game lifecycle

```text
PLAY MODE → ROULETTE / CHOOSE → LOADING → INTRO → PLAYING ⇄ PAUSED → UNIQUE RESULT
                                          ↑                              │
                                          └────────── RETRY ─────────────┘
```

## Performance

The current build keeps game state inside the active module, mounts only one mini-game at a time, uses a centralized registry, limits local history, synthesizes small audio cues instead of loading commercial audio files, and reduces nonessential motion when requested. Planned modules carry metadata only and do not load gameplay code.

## Accessibility

Implemented:

- Keyboard and touch gameplay controls
- Keyboard main-menu navigation
- Persistent configurable volume
- Reduced motion and flashing modes
- High-contrast and large-UI modes
- Text labels for important game cues

Planned: fully configurable key bindings and broader screen-reader gameplay descriptions.

## Roadmap

- [x] Cinematic launcher and first-run boot sequence
- [x] Play Mode Select, Choose Realm, Quick Play, Favorites, and Daily Realm
- [x] Roulette 2.0 presentation stages and style options
- [x] Audio Engine 2.0 buses, procedural Realm layers, variation, and focus/pause behavior
- [x] Centralized game feedback, unique result styles, D–SSS ranks, and Realm mastery
- [x] Major gameplay upgrades for the five active Realms
- [x] Central Game Registry with 20 Realm concepts
- [x] Fair roulette with favorites, exclusions, and repeat guard
- [x] Shared pause, restart, results, and progression runtime
- [x] Five playable Realms with distinct mechanics and themes
- [x] Persistent settings, statistics, favorites, and personal bests
- [x] Responsive keyboard and touch controls
- [ ] Remaining fifteen playable Realms
- [ ] Configurable key bindings
- [ ] Authenticated cross-device profiles
- [ ] Server-side persistence and global achievements
- [ ] Original licensed music and ambience packs

## Design philosophy

**Every Realm should feel different.** A new theme changes layout, motion, HUD, feedback, and atmosphere—not only its accent color.

**Simple mechanics, strong feedback.** Each mini-game is understandable in seconds and focuses on responsive controls, readable cues, motion, and results.

**Shared engine, independent games.** Common systems own lifecycle and persistence while every Realm keeps control over its mechanic and presentation.

## Disclaimer

Realm Roulette is an independent personal and educational portfolio project. It is not affiliated with, endorsed by, sponsored by, or officially connected to the developers or publishers of the games referenced by its mini-game themes.

All trademarks, game names, and related intellectual property belong to their respective owners. The project does not intend to redistribute copyrighted game music, voice lines, sprites, models, textures, artwork, or other commercial assets. Included assets should be original, public domain, appropriately licensed, or clear placeholders.

## Contributing

Issues and suggestions are welcome. For substantial changes, open an issue first to discuss the proposed mechanic or system change. Please do not submit copyrighted commercial game assets.

## License

No license has been selected yet. Copyright remains with the project author unless a license file is added later.

## Acknowledgements

Built with open-source web libraries and inspired by arcade systems, interactive game launchers, and game-interface design. Referenced game creators are acknowledged for inspiration only; they did not collaborate on or endorse this project.

---

<div align="center">

**Realm Roulette**  
One spin. Twenty worlds. Endless runs.

Built as a personal full-stack and interactive web-development project.

</div>
