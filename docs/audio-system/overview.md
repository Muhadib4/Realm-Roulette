# Audio System 2.0

Realm Roulette uses a hybrid-ready Web Audio architecture. The current repository ships original procedural fallbacks, not commercial game audio.

## Buses

- Master
- Music
- SFX
- Ambience
- UI

Every bus applies live persisted volume. Realm sources route through separate music and ambience paths, and the runtime ducks the active Realm layer while paused.

## Sound cues

The engine supports UI navigation, roulette ticks, Realm Lock, results, warnings, impacts, dodges, nitrous, splashes, harvests, coins, and attacks. Repeating cues use cooldowns plus small pitch/pan variation to avoid robotic spam.

## Realm soundbanks

GameDefinition.audio owns each Realm's procedural palette, base frequency, and ambience identity. The runtime starts only the selected Realm, adjusts intensity from gameplay state, and stops/disconnects sources on exit.

No soundtrack, voice line, or other audio from a commercial game is bundled, scraped, ripped, hotlinked, or redistributed. Original or properly licensed media can be added later without replacing the procedural fallback.
