# Jungle Quest: The Heart of the Wilderness

A 12-stage, 36-mission single-player third-person 3D action-adventure game built with React, TypeScript, Vite, Three.js / React Three Fiber, Howler, and SQLite WASM (OPFS with IndexedDB fallback).

## Run & Build

    npm install
    npm run dev          # development server
    npm run build        # type-check + production build (dist/)
    npm run preview      # preview production build
    npm run play         # launch local server and open browser

## Tests

    npm run test:campaign      # end-to-end 12-stage campaign walkthrough
    npm run test:checkpoints   # shrine checkpoint, death/rollback, SQLite & invalid backup rejection
    npm run test:smoke         # quick smoke check + OPFS verification

## Controls
- `WASD` Move · `Shift` Sprint · `Space` Jump / climb · `C` Crouch · `Q` Dodge
- `Mouse` Look (right-click drag or pointer lock) · `Scroll` Camera distance
- `E` Interact · `Left Click` / `F` Attack or fire · `Right Click` Aim
- `1–5` Equip tools (Knife, Torch, Sling, Grapple, Spear) · `H` Bandage · `R` Gather sling stones
- `Tab` Field journal · `M` Region map · `Esc` / `P` Pause

## What's Implemented
- **12 distinct 3D stages & 36 main missions** (`src/levels/`): Broken Shore, The Green Wall, The Prison of Beasts, The Drowned Village, The Backward River, The Devil's Pass, Rootstone Caves, Jaguar Territory, The Sky Sanctuary, Rourke's Stronghold, The Ember Temple, and The Heart of the Island.
- **PBR rendering & atmosphere**: ACES Filmic tone mapping, procedural terrain albedo/bump/roughness maps, stone/wood/brushed-metal microtextures, backlit foliage translucency shader, vertex-baked contact AO, motivated 3-point lighting with soft shadows, Fresnel reflective water with sun specular glints, volumetric light shafts, ground mist, and soft radial contact shadows beneath actors and props.
- **Animal rescues & conditional allies**: Welded steel cages, sliding chain-link gates, timber vent crates, and rope nets across stages 02, 03, 08, and 10. All 6 core rescues persist in SQLite v2 and determine conditional ally appearances (Pico & Shadow) and ending unlocks.
- **4 endings & post-game exploration**: Guardian (`restore`), Cost of Survival (`cost`), Sacrifice (`seal`), and Nature Reborn (`release`), with transparent thresholds displayed in the Journal and before the final choice. `Continue exploring` preserves the ending snapshot separately.
- **SQLite WASM v2 saves**: Transactional OPFS/IndexedDB storage with automatic v1 -> v2 schema and JSON export migration, 3 slots, shrine checkpoints, mission autosaves, and strict backup validation.
- **Docs**: See [STORY.md](STORY.md), [ARCHITECTURE.md](ARCHITECTURE.md), and [ART_AND_AUDIO.md](ART_AND_AUDIO.md).

## Known Limitations
- **Audio reuse**: Stages 03, 06, 09, and 10 reuse verified tracks from `public/audio/music-1..8.mp3` and `voice-1..8.mp3` (zero 404s); distinct original voice recordings for the four new stages are not yet authored.
- **Character & prop geometry**: All characters, animals, cages, and environments use original procedural rigged geometry (`src/sculpt.ts`, `src/explorer.ts`, `src/fauna.ts`, `src/Props.tsx`) rather than external photorealistic GLTF assets.
- **Automated campaign verification**: `tools/campaign.mjs` drives keyboard events with accelerated simulation steps; hand-played real-time timing balance across all 12 stages should still be spot-checked by a player.
"# wildquest" 
