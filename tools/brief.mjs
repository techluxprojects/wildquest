import { writeFileSync } from 'node:fs'
import { chapters, tools, endings } from '../src/campaign.ts'
const line = (text = '') => text + '\n'
let text = `# Jungle Quest • The Lost World
## Master development prompt

Create an original single-player, third-person action adventure for desktop browsers. Deliver a complete playable path through the campaign below, local saves, art and audio, a production build, setup instructions, asset provenance and a test report. Keep the implementation in the supplied workspace. Preserve existing player saves when updating this edition. The following is a creative and engineering brief. Verify the current implementation separately.

### The promise

A mapmaker must decide whether any human being should be able to own the rain. Open on the wreck of a survey launch. End with an irreversible change to the island and an intimate moment between a teacher and her pupil. Make the player learn the same lesson twice. The first time, a tool is valuable because it can force something open. The second time, the most valuable thing that tool can do is set something free.

### Cast and dramatic spine

- **Maya Sen** is an adult South Asian cartographer with a dark ponytail, a cream field shirt, a red scarf and a leather surveying pack. Give her an observant voice and a tendency to measure first and trust later. Her former teacher left one river on Kestrel Reach unfinished on every map.
- **Dr. Leena Varma** is a hydrologist who paid for an evacuation by opening her research to a private investor. She hid the route into the Engine in a village rhyme. The classroom knock, three notes, is their private signal.
- **Rourke Vale** bears a crescent scar. His goal is control of the water supply. His seven contracts promise the same water to seven buyers. He stole the Heart Seeds to force a sale, but the Engine carried them back into the island. He needs Maya to retrieve them. Let the player defeat him without killing him.
- **Pico** is the capuchin caught in Rourke’s net. Following the rescue, he travels with Maya and points her toward the eight hidden impressions.
- **Shadow** is a black jaguar. She defends a trapped cub. Give the player time to understand what she guards. Bring her back at the floodgate, where her presence prevents Rourke from escaping.

### Presentation

Use original stylized 3D art with lush silhouettes, warm rim light, atmospheric perspective and a clear horizon. Preserve readability in rain and darkness. Animate the scarf, pack, tool hand, gaze, breathing, changing gait, leaping animals, cutting ropes, opened cages, falling crates, water and vegetation. Give each of the eight regions a distinct terrain, weather system, palette, sound, traversal challenge and skyline. Mount one region at a time. Use a full-bleed painted title screen with a gold compass rose. Keep the player’s hands and threat warnings visible during combat. Stage numbers, save confirmations and the journal should be readable at 1280 × 720.

### Playable contract

- Use React, TypeScript, Vite, Three.js and React Three Fiber. Share the terrain function across movement, collision, cameras, placement and the map. Instance repeated geometry, dispose replaced regions and offer Low, Medium, High and Ultra. Aim for 60 FPS on a mid-range desktop at Medium. Report the measured configuration and avoid extrapolating from a single scene.
- WASD moves, mouse or arrows aim the camera, wheel zooms, Shift sprints, Space jumps or climbs, C toggles crouch, Q dodges and E interacts. Use right mouse for aim and left mouse or F to attack. Tab opens the field journal, M the map, P or Escape pauses. Remember the five tools on number keys. Provide a pause screen, controls, independent audio levels and subtitles.
- The knife cuts ropes, nets and vines. Bind wood, cloth and resin into a torch to repel wolves and burn thorns. The sling strikes fruit and throws distractions. The grapple carries Maya over an exposed span. Use the spear for a timed defense and to stop machinery. Show the missing tool and its key when the player reaches an obstacle. H uses or crafts a bandage from two leaves. R replenishes sling stones. Include optional hunger and thirst with provisions.
- Patrol, investigate, warn, strike and withdraw. Show a visual signal and play a distinct sound before each strike. Wolves take turns. A stalking jaguar commits to two lunges. Give stealth, fire and evasion a place alongside combat. Offer an alternative if ammo or stamina runs out. Keep the violence bloodless.
- The round, camera-relative radar sits at bottom left. Draw a fixed player arrow, north, terrain, health and stamina arcs, a rim-clamped gold objective, a teal shrine, violet carvings and red threats. The larger north-up map records explored ground. In the journal, show current tasks, completed entries, discoveries and supplies.

### Campaign sequence

Treat each numbered heading as a mission. Complete every listed objective in order, with one optional mural in every stage. Each stage entry establishes a safe checkpoint. Add a reusable shrine at the midpoint and let the player search for a missed mural before leaving. The journal keeps the verse needed in the temple.

`
for (const [i, ch] of chapters.entries()) {
  text +=
    line('## ' + (i + 1) + ' • ' + ch.name) +
    line() +
    line('*' + ch.region + '*') +
    line() +
    line(ch.story) +
    line()
  for (const [j, title] of ch.missions.entries()) {
    text += line('### Mission ' + (i * 3 + j + 1) + ' • ' + title) + line()
    for (const step of ch.steps.filter((k) => k.mission === j)) {
      const info = [
        step.tool ? 'Equip ' + tools[step.tool] : '',
        step.give ? 'Unlock ' + tools[step.give] : '',
        step.puzzle?.join(' → '),
      ]
        .filter(Boolean)
        .join(' · ')
      text += line('- **' + step.label + '.** ' + (info ? info + '. ' : '') + step.note)
    }
    text += line()
  }
  text +=
    line('**' + ch.speaker + '** — “' + ch.voice + '”') +
    line() +
    line('**Mural ' + (i + 1) + '** — ' + ch.mural) +
    line()
}
text += `## Reveal and endings

The Engine was a nursery for a forest that survived a drought. The Keepers were meant to loosen the iron bands when the sapling could survive alone. A century of dependence has made that simple act unthinkable. At the well, learn Leaf → River → Sky. At the Engine, place Root → Flame → Sky. Keep those orders distinct.

`
for (const [key, e] of Object.entries(endings))
  text +=
    line('**' + e[0] + ' • ' + e[1] + '** ' + (key === 'release' ? 'Requires every mural. ' : '') + e[2]) +
    line()
text += `## Cinematics, music and sound

Direct a skippable moving-camera introduction to each environment, a voiced moment and an ending sequence. Begin with Leena’s radio warning. Play her later recordings at the survey post and on the cliff. Give the player a reply on the ridge. Use the recorder in the gorge to expose Rourke’s motive. Allow the pauses in the dialogue to land. Lower music under voices. Keep English lines in data alongside speaker, subtitle and local audio file. Use discrete original performances for each speaking role, a different instrumental theme for each location, an adaptive danger cue, footsteps, water, animal calls, foliage and fire. Supply a short standalone video cut from the original 3D scenes with speech and captions.

## Saving and recovery

Use SQLite WASM in a worker, OPFS first and IndexedDB for the database image when OPFS is unavailable. Keep three independent slots, the active quest, checkpoint, inventory, discoveries, journal, settings, play time, deaths and ending. Use transactions and serialize writes. Save at every objective and on stage transitions. Death restores the last shrine or stage entrance. Label Continue with the latest state, support export/import and validate backups before replacing a slot. Display storage failures and retain the opportunity to export. Keep the origin stable between sessions.

## Delivery roadmap

1. Verify the opening route and input, camera, save, inventory and map on the beach.
2. Build forest and village gameplay. Confirm the capuchin rescue, torch deterrence, sling, well and the three-note clue.
3. Connect the raft, grapple, cave, shrine loop, timed assaults and cub rescue. Test each new ability again after loading from disk.
4. Build temple exploration, choice, puzzles, final encounter, all three epilogues and statistics. Keep a route to the mural after completing a region.
5. Verify each objective, stage transition, retry, save slot, import, skipped cinematic, audio mix and ending in a browser. Include a negative test for an incomplete mural set. Run the production build and serve the compiled game. Document hardware, limitations, outstanding art or interaction gaps and asset origins.

Use original or authorized art and sound. Keep masters and editor assets outside the served directory. Keep test shortcuts outside the shipped game.
`
writeFileSync('MASTER_PROMPT.md', text)
