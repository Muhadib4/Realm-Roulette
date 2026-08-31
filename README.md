<div align="center">

# Realm Roulette

### One spin. Twenty playable worlds. Endless runs.

A browser arcade hub that randomly selects one of 20 mini-games, each inspired by a different game universe.

[![Quality](https://github.com/Muhadib4/Realm-Roulette/actions/workflows/quality.yml/badge.svg)](https://github.com/Muhadib4/Realm-Roulette/actions/workflows/quality.yml)
![Playable Realms](https://img.shields.io/badge/Playable_Realms-20%2F20-22c55e)
![Next.js](https://img.shields.io/badge/Next.js-16-050505?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)

</div>

![Realm Roulette banner](./docs/assets/realm-roulette-banner.svg)

## What is Realm Roulette?

Realm Roulette is an interactive mini-game collection. You can let the roulette select a random Realm, choose one directly, start a quick run, play from your favorites, or try the deterministic Daily Realm.

Every playable Realm includes:

- Controls for keyboard and touch devices
- A clear objective and active gameplay
- Score or progress tracking
- A timer and completion state
- Pause, restart, and result screens
- Visual feedback and procedural audio cues
- Saved personal bests and statistics

> **Current status: all 20 registered Realms are playable.** Five flagship Realms use dedicated game modules with deeper mechanics. The other fifteen use the shared Expansion Game system with Realm-specific rules, controls, presentation, and objectives.

These are small original mini-games inspired by the listed universes, not recreations of the commercial games.

## Project status

| Item | Status |
|---|---|
| Registered Realms | **20** |
| Playable Realms | **20 / 20** |
| Dedicated flagship modules | **5** |
| Shared expansion modules | **15** |
| Planned-only entries | **0** |
| Save system | Browser local storage |
| Keyboard and touch support | Available |

## How to play

1. Open the main menu.
2. Select **Play**.
3. Choose a mode:
   - **Random Realm** — spin the cinematic roulette.
   - **Choose Realm** — select a game directly.
   - **Quick Play** — immediately launch a playable Realm.
   - **Favorites** — use only your favorite Realms.
   - **Daily Realm** — play the Realm selected for the current date.
4. Read the short control guide before the game starts.
5. Finish the objective, view your rank, then replay or choose another Realm.

## All playable Realms

| # | Realm | Mini-game | Main mechanic | Implementation | Status |
|---:|---|---|---|---|---|
| 1 | Elden Ring | Ashen Duel | Read patterns, dodge, parry, and punish | Dedicated | ✅ Playable |
| 2 | Need for Speed Heat | Night Pursuit 2.0 | Build speed, HEAT, near-miss chains, and escape | Dedicated | ✅ Playable |
| 3 | DREDGE | Fogbound Haul | Sail, search, fish, store, and survive the night | Dedicated | ✅ Playable |
| 4 | Stardew Valley | Perfect Harvest | Till, plant, water, grow, harvest, and sell | Dedicated | ✅ Playable |
| 5 | Terraria | Pixel Arena | Move, jump, strike, collect, and survive waves | Dedicated | ✅ Playable |
| 6 | Genshin Impact | Element Reaction Rush | Combine elemental reactions | Expansion | ✅ Playable |
| 7 | Elden Ring Nightreign | Night Survival | Stay inside the shrinking zone | Expansion | ✅ Playable |
| 8 | Zenless Zone Zero | Perfect Dodge Rhythm | Time perfect dodges | Expansion | ✅ Playable |
| 9 | ARK: Survival Evolved | Survival Gathering | Gather resources while avoiding danger | Expansion | ✅ Playable |
| 10 | Thronefall | Micro Tower Defense | Defend a tiny kingdom | Expansion | ✅ Playable |
| 11 | Kingdom Two Crowns | Protect the Crown | Build defenses before nightfall | Expansion | ✅ Playable |
| 12 | Need for Speed Unbound | Stylized Drift | Chain corners for style | Expansion | ✅ Playable |
| 13 | Clair Obscur: Expedition 33 | Timed Parry | Parry on the painted beat | Expansion | ✅ Playable |
| 14 | Assassin's Creed Mirage | Stealth Timing | Cross the area unseen | Expansion | ✅ Playable |
| 15 | Assassin's Creed Origins | Archery Challenge | Read distance and release | Expansion | ✅ Playable |
| 16 | Assassin's Creed Odyssey | Naval Dodge | Dodge hazards at sea | Expansion | ✅ Playable |
| 17 | Assassin's Creed Valhalla | Raid Timing | Attack or block on cue | Expansion | ✅ Playable |
| 18 | Assassin's Creed IV: Black Flag | Cannon Battle | Fire at the correct broadside moment | Expansion | ✅ Playable |
| 19 | Hollow Knight | Precision Jump | Cross a compact platform room | Expansion | ✅ Playable |
| 20 | Hollow Knight: Silksong | Silk Ascension | Dash and grapple upward | Expansion | ✅ Playable |

## Main features

### Realm selection

- Cinematic multi-stage roulette
- Direct Realm selection carousel
- Quick Play, Favorites, and Daily Realm
- Repeat prevention and Realm exclusions
- Standard, Wheel, Chaos, and Minimal roulette styles
- Configurable roulette duration

### Game runtime

- Shared loading, intro, playing, pause, and result lifecycle
- Difficulty options
- D–SSS rank system
- Combo, score, objective, timer, and personal-best tracking
- Replay, choose-next, and random-next actions
- Error recovery through the Realm Signal Lost screen

### Progression

- Total runs, wins, score, playtime, and win rate
- Realm mastery and best rank
- Recent run history
- Favorites and excluded Realms
- Local achievements
- Versioned browser save migration

### Audio, graphics, and accessibility

- Separate Master, Music, SFX, Ambience, and UI volume controls
- Procedural Realm audio without commercial game audio
- Quality, particles, weather, bloom, screen shake, and vignette settings
- Reduced motion and reduced flashing
- High contrast and large UI
- Visual audio cues and supported-device haptics
- Keyboard and touch controls

## Tech stack

| Area | Technology |
|---|---|
| Application | Next.js 16 through Vinext |
| Interface | React 19 and TypeScript |
| Styling | Tailwind CSS 4 and custom Realm styles |
| Animation | Framer Motion and CSS animation |
| State | Zustand with local persistence |
| Components | Radix UI and Shadcn primitives |
| Audio | Web Audio API |
| Testing | Node test runner, TypeScript, ESLint |
| Deployment | Cloudflare-compatible Vinext worker |

Authentication and server-side database persistence are not active in the current build. Player progress is stored locally in the browser.

## Run locally

### Requirements

- Node.js 22.13 or newer
- npm
- Git

### Windows PowerShell

~~~powershell
git clone https://github.com/Muhadib4/Realm-Roulette.git
cd "Realm-Roulette"
npm install
npm run dev
~~~

### Command Prompt

~~~bat
git clone https://github.com/Muhadib4/Realm-Roulette.git
cd Realm-Roulette
npm install
npm run dev
~~~

### macOS or Linux

~~~bash
git clone https://github.com/Muhadib4/Realm-Roulette.git
cd Realm-Roulette
npm install
npm run dev
~~~

Open the local address displayed in the terminal, usually <http://localhost:3000> or the port selected by Vite.

## Useful commands

| Command | Purpose |
|---|---|
| <code>npm run dev</code> | Start the development server |
| <code>npm run build</code> | Create a production build |
| <code>npm run start</code> | Start the production build |
| <code>npm run typecheck</code> | Check TypeScript |
| <code>npm run lint</code> | Run ESLint |
| <code>npm test</code> | Build and run all tests |
| <code>npm run game:create -- "New Realm"</code> | Scaffold a new Realm module |

## Project structure

~~~text
Realm-Roulette/
├── app/                         Routes, metadata, and global styles
├── components/ui/               Shared accessible UI components
├── docs/                        Architecture and system documentation
├── public/                      Local public assets
├── scripts/                     Build and Realm-generation helpers
├── src/
│   ├── components/              Menu, roulette, runtime, and screens
│   ├── games/
│   │   ├── expansion-games.tsx  Shared system for 15 expansion Realms
│   │   ├── elden-ring/          Dedicated flagship module
│   │   ├── nfs-heat/            Dedicated flagship module
│   │   ├── dredge/              Dedicated flagship module
│   │   ├── stardew-valley/      Dedicated flagship module
│   │   ├── terraria/            Dedicated flagship module
│   │   ├── registry.ts          All 20 Realm definitions
│   │   └── types.ts             Shared game contracts
│   ├── stores/                  Settings and saved progression
│   ├── styles/                  Realm-specific styles
│   └── systems/                 Audio, roulette, effects, and scoring
└── tests/                       Project and architecture checks
~~~

## Architecture

~~~text
Menu and Play Mode
        ↓
Roulette or Direct Selection
        ↓
Shared Game Runtime
        ↓
Dedicated Game or Expansion Game
        ↓
Result, Rank, Statistics, and Local Save
~~~

The registry is the single source of truth for Realm metadata and playable components. Only one mini-game is mounted at a time.

## Adding another Realm

~~~bash
npm run game:create -- "New Realm"
~~~

Then:

1. Implement the generated game component.
2. Add its metadata and component to <code>src/games/registry.ts</code>.
3. Define controls, rank thresholds, intro, audio, and visual style.
4. Add or update the relevant tests.
5. Verify with <code>npm run typecheck</code>, <code>npm run lint</code>, and <code>npm test</code>.

## Roadmap

- [x] Twenty registered and playable Realms
- [x] Five deeper dedicated game modules
- [x] Fifteen playable expansion Realms
- [x] Roulette, direct selection, Quick Play, Favorites, and Daily Realm
- [x] Rank, mastery, statistics, settings, and local persistence
- [ ] Give every expansion Realm a fully independent dedicated module
- [ ] Configurable key bindings
- [ ] Authenticated cross-device profiles
- [ ] Server-side progression and global achievements
- [ ] Original licensed music and ambience packs

## Disclaimer

Realm Roulette is an independent personal and educational portfolio project. It is not affiliated with, endorsed by, sponsored by, or officially connected to the developers or publishers of the referenced games.

All trademarks and game names belong to their respective owners. The project does not redistribute commercial game music, voice lines, sprites, models, textures, artwork, or other copyrighted game assets.

## License

No license has been selected yet. Copyright remains with the project author unless a license file is added later.

---

<div align="center">

**Realm Roulette**  
Twenty playable worlds. One shared arcade.

</div>
