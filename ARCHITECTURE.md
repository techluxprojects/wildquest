# Architecture — Jungle Quest: The Heart of the Wilderness

## Module Layout
- `src/campaign.ts` — Single source of truth for the 12 stages, 36 missions, step waypoints, 8 mural host stages (`[0,1,3,4,6,7,10,11]`), core rescue IDs, audio track mappings, and 4 ending definitions with exact threshold helpers.
- `src/storage.ts` & `src/storage.worker.ts` — SQLite WASM (`sql.js`) inside a dedicated Web Worker persisted to OPFS (IndexedDB fallback). Schema v2 adds `animal_rescue`, `story_choice`, and `ending_snapshot` while migrating v1 saves & JSON exports cleanly.
- `src/story.ts` — Reactive game state (`useSyncExternalStore`), stage population, deterministic transition state machine (`objective complete -> checkpoint -> cinematic -> preload -> spawn`), skip safety, conditional Pico/Shadow assistance, and post-game exploration snapshot preservation.
- `src/simulation.ts` — Fixed-step movement, collision, survival mechanics (optional), enemy AI state machine (`patrol -> alert -> warn -> attack -> retreat -> gone`), rockfall warnings with safety barrier / alternate path bypass, tool interactions (knife, torch, sling, grapple, spear), and rescue animations.
- `src/terrain.ts` — Parametric trail, heightfield, and obstacle colliders for all 12 stages (`0..11`). Shared across rendering, minimap, physics collision, and prop placement.
- `src/materials.ts` — Procedural PBR terrain maps (`map`, `bumpMap`, `roughnessMap`), shared surface microtextures (stone, wood, brushed metal), contact shadow decal texture, and shared `SKY_SUN_DIR`.
- `src/World.tsx` — Per-stage scene generator, distinct PBR instanced materials, backlit foliage translucency shader, vertex-baked contact AO, and motivated 3-point lighting rig with soft shadows.
- `src/levels/` — 12 individual level modules (`shore`, `green`, `prison`, `village`, `river`, `pass`, `caves`, `cliffs`, `sky`, `stronghold`, `temple`, `heart`), `builder.ts`, and `Atmosphere.tsx` (sky dome, Fresnel reflective water, volumetric shafts, ground mist, weather particles, rotating Engine gears).
- `src/Props.tsx` — Interactive objectives, shrines, murals, welded steel cages with animated sliding gates, chain-link enclosures, timber crates, rope nets, laboratory consoles, safety barriers, and contact shadows.
- `src/Actors.tsx`, `src/explorer.ts`, `src/fauna.ts`, `src/sculpt.ts` — Procedural rigged skinned meshes with blended animations (Maya, Leena, Rourke, guards, Pico, Shadow, cub, wolves, snakes, crocodiles, spiders, eagles, rescued deer).
- `src/Player.tsx`, `src/Moments.tsx` — Camera controller with collision, dynamic actor contact shadows, grapple line, echo particles, escaping animals, and 6-month epilogue scene.
- `src/Quest.tsx`, `src/Menu.tsx`, `src/Radar.tsx` — Circular rotating minimap with fog of war, HUD, 3-slot save manager, Journal with 12 stages / 36 missions / rescues / ending thresholds, Map, Settings (quality, volume, subtitles, survival, camera shake, difficulty), Puzzles, Endings, Credits, and Post-game Exploration.

## Mission Dependency Graph
```
[01 Broken Shore] -> (knife, radio, flare)
  -> [02 The Green Wall] -> (torch, rescue: pico)
    -> [03 The Prison of Beasts] -> (disable floodlights, rescues: camp_deer/bird/monkey, ledger)
      -> [04 The Drowned Village] -> (sling, Leaf-River-Sky verse)
        -> [05 The Backward River] -> (raft, grapple, Rourke contracts)
          -> [06 The Devil's Pass] -> (barrier OR alt tunnel choice, cable car)
            -> [07 Rootstone Caves] -> (spear, Seed: Root)
              -> [08 Jaguar Territory] -> (pounce dodge x2, rescue: cub)
                -> [09 The Sky Sanctuary] -> (mirror align, Seed: Sky)
                  -> [10 Rourke's Stronghold] -> (rescue: stronghold_fauna, free Leena, evidence; Root & Sky stolen)
                    -> [11 The Ember Temple] -> (all-5-tools trial, Seed: Flame)
                      -> [12 The Heart of the Island] -> (jam shaft, 3-phase boss + conditional Pico/Shadow, 3 Seeds, 4 Endings)
```

## Transition State Machine
`play` (last objective complete) -> `persist(checkpoint)` -> `complete` / `decision` (transparent thresholds) -> `nextStage()` -> `loading` (preload level chunk, music) -> `intro` (voiced/subtitled in-engine camera sweep) -> `play` (spawn at matching entrance `[0, 8]`). Pressing `Space`/`Escape`/`Enter` during `intro`/`finale` calls `skip()` which transitions cleanly to `play`/`credits` without duplicating rewards or saves.

## SQLite Schema v2
- `schema_version (version INTEGER PRIMARY KEY)` — migrated automatically from `1` to `2`.
- `save_slot (slot INTEGER PRIMARY KEY, updated INTEGER, data TEXT)`
- `inventory (slot INTEGER, item TEXT, qty INTEGER, PRIMARY KEY(slot,item))`
- `discovery (slot INTEGER, mural INTEGER, PRIMARY KEY(slot,mural))`
- `objective_progress (slot INTEGER PRIMARY KEY, stage INTEGER, step INTEGER, checkpoint TEXT)`
- `animal_rescue (slot INTEGER, animal_id TEXT, status TEXT, PRIMARY KEY(slot,animal_id))` *(v2)*
- `story_choice (slot INTEGER, choice_key TEXT, choice_value TEXT, PRIMARY KEY(slot,choice_key))` *(v2)*
- `settings (id INTEGER PRIMARY KEY, data TEXT)`
