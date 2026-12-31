# Jungle Quest • The Lost World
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

## 1 • Broken Shore

*The south coast*

Lightning split the mast and threw me into the surf. Now a waterfall is climbing the cliffs. My teacher’s radio is still transmitting.

### Mission 1 • Salvage rights

- **Find the sailor’s knife.** Unlock Knife. Salt has eaten the handle. The edge is still sharp.
- **Cut the ropes on Leena’s pack.** Equip Knife. My chart, torn in half. A photograph of Leena with a man whose scar curves like the moon.

### Mission 2 • A spark in salt water

- **Gather dry driftwood.** Enough dry wood for a signal fire and a torch.
- **Retrieve the radio cell.** Fresh tracks beside the snake nest. Someone else survived.

### Mission 3 • An answering horn

- **Climb the headland.** A waterfall is climbing toward the clouds.
- **Fit the cell to the radio.** A voice under the static. The wood is dry enough for a signal fire.
- **Light the signal beacon.** Three notes from the forest. The way Leena used to knock on the classroom door.

**Leena** — “Maya, turn back! The river is climbing. If you see my red pack, cut it loose.”

**Mural 1** — A child carries a clay bowl into the hills. Why would the first Keeper be a child?

## 2 • The Green Wall

*Lowland rainforest*

I found a strip of Leena’s survey cloth. The claw marks on the other side are fresh. I should make a torch before the light goes.

### Mission 4 • The last match

- **Recover the red survey cloth.** A charcoal arrow points into the trees.
- **Bind resin and wood into a torch.** Unlock Torch. Fire will turn the pack away. Swing the torch when their eyes flash.

### Mission 5 • A circle of eyes

- **Burn through the wolf trail thorns.** Equip Torch. The pack falls back into the trees.
- **Cut the monkey free.** Equip Knife. He stole my compass! He seems to want me to follow him.

### Mission 6 • Thief’s compass

- **Follow Pico to the crank.** He gave it back. Upside down, the compass glass reveals red ink.
- **Collect the station lens.** The lens bears a survey number from Leena’s lab.
- **Salvage copper wire.** Pico keeps tapping on hollow stones.
- **Repair the survey post.** A warning in Leena’s voice. The man with the scar is following her charts.

**Leena** — “The man with the scar is following my maps. Don’t let him find the well.”

**Mural 2** — The bowl is full of rain. Roots reach after it like fingers.

## 3 • The Drowned Village

*Reedwater basin*

Their cooking fires were still warm when the water came. Wherever the families have gone, they left their lamps burning.

### Mission 7 • The last supper

- **Read the flood notes.** Everyone reached the ridge. Their drinking water went uphill without them.
- **Study the child’s drawing.** Three colored seeds inside a wheel. Root, Flame and Sky.

### Mission 8 • A fair trade

- **Fashion a sling.** Unlock Sling. A leather strap and smooth stones. Just enough to knock fruit loose.
- **Shoot down fruit for the monkeys.** Equip Sling. Pico takes his share. The well handle drops onto the path.

### Mission 9 • What the well remembers

- **Retrieve the stolen handle.** Now to see what Leena hid in the well.
- **Turn the windlass.** The water retreats. Three carvings emerge.
- **Copy the verse from the well.** The leaf drinks first. The river carries. The sky receives. I should remember the order.

**Maya** — “The leaf drinks first. The river carries. The sky receives.”

**Mural 3** — The child divides the rain among three seedlings. The smaller the bowl, the wider the forest.

## 4 • The Backward River

*The rising gorge*

A whole river flowing towards its source. If I can hold the raft together, it will carry me straight to the survey camp.

### Mission 10 • Against gravity

- **Cut the raft mooring.** Equip Knife. Steer with A and D. Avoid the rocks. Swing the knife to fend off the crocodile.
- **Steer through the rapids.** Safe on the far bank. The bridge has lost its middle span.

### Mission 11 • The missing span

- **Salvage the climbing hook.** Unlock Grapple. A rope, a hook and one good throw.
- **Grapple over the broken span.** Equip Grapple. A survey camp behind the falls. The crescent on every crate matches the scar.

### Mission 12 • A price for rain

- **Play Rourke’s recorder.** He sold the same river to seven buyers. The village is blank on every contract.
- **Cut the vines across the cave.** Equip Knife. Cold air. A pulse, somewhere in the dark.

**Rourke** — “The doctor thinks I want her gold. Imagine owning the rain.”

**Mural 4** — Three roots turn the first waterwheel. Someone has drawn teeth on its rim.

## 5 • Rootstone Caves

*The lower aquifer*

Leena called the seeds a power source. The farther I go underground, the more it sounds like something down here is breathing.

### Mission 13 • A borrowed flame

- **Descend the Keeper rope.** Equip Grapple. The torch is soaked. There’s a brazier down the slope.
- **Relight the torch.** Equip Torch. The spiders shrink from the light.

### Mission 14 • Water has a memory

- **Route the three sluices.** One → Two → Three. Water fills the wheel and a bronze spear rises from the stone.
- **Take the Keeper spear.** Unlock Spear. A shaft of bronze strong enough to stop the gate.
- **Jam the falling gate.** Equip Spear. The wheel shudders to a stop.

### Mission 15 • The first heartbeat

- **Lift the Root Seed.** The chamber is breaking apart. Run for the light!
- **Escape the rockfall.** The beat in my pocket grows stronger with every step.

**Maya** — “That sound. It’s a heartbeat. This whole cave is alive.”

**Mural 5** — The wheel is a nursery frame around a sapling. Its metal bands were made to break.

## 6 • Jaguar Cliffs

*The high canopy*

The wind has stripped the mist off the ridge. Something large has followed me out of the trees. When I stop, she stops.

### Mission 16 • Where the land ends

- **Climb the exposed ridge.** A black jaguar. She keeps guarding the same patch of grass.
- **Survive two pounces from Shadow.** That cry is coming from the cage. She’s protecting her cub.

### Mission 17 • The smallest prisoner

- **Cut the cub’s cage ropes.** Equip Knife. Shadow lowers her head and takes the cub back into the trees.
- **Climb to the high ledge.** A feather catches the light over the next ridge.

### Mission 18 • The apology

- **Grapple to the eagle roost.** Equip Grapple. The radio crackles. Leena is trying to reach me.
- **Recover the Sky Seed.** Leena brought Rourke to fund the evacuation. I hear chains behind her voice.

**Leena** — “I brought him here, Maya. I thought he could save the valley.”

**Mural 6** — A hand tightens a band instead of letting it break. The trees beyond are dying.

## 7 • Ember Temple

*The storm sanctuary*

The guards patrol in pairs. I can creep past them or use a sling stone to draw them away. Above the door a carved sun rises in the east.

### Mission 19 • A quiet approach

- **Read the sundial beyond the patrol.** Begin where the sun rises. Turn south and continue clockwise.
- **Light the four braziers.** Equip Torch · East → South → West → North. The door slides aside. I know these stones from the well.

### Mission 20 • The three waters

- **Repeat the verse on the stones.** Leaf → River → Sky. The floor is breathing fire. Wait for the embers to fade.
- **Cross the fire floor.** Leena! Those ropes have cut into her wrists.
- **Cut Leena’s bonds.** Equip Knife. She hands me two healing leaves. The Engine was only meant to nurse a young forest.
- **Bandage Leena’s wound.** Someone is moving behind us.

### Mission 21 • The thief at the spillway

- **Take the Flame Seed.** Rourke stole Root and Sky while I helped Leena. He’s heading down to the Engine!

**Leena** — “He’s taken Root and Sky. Take Flame and follow the water down!”

**Mural 7** — The map of the valley is also a leaf. A single vein is missing.

## 8 • The Flooded Heart

*The Rain Engine*

The gears are draining the last wells. Rourke has barricaded himself above the drive. If I can stop the wheel, I can use his own defenses against him.

### Mission 22 • Inside the clock

- **Grapple across the gears.** Equip Grapple. I can see the drive shaft below the platform.
- **Jam the drive shaft.** Equip Spear. I can hear the people singing on the ridge above us.

### Mission 23 • The man who bought the rain

- **Cut the suspended crate loose.** Equip Knife. His barricade is broken. The floodgate is exposed.
- **Open the floodgate.** The torrent knocks him down. Shadow has cut off his escape.
- **Align the mirror to the light.** Blinded by the flash, he lets both seeds fall. We can take him back alive.
- **Recover Root and Sky.** Three seeds. Now the Engine can turn again.

### Mission 24 • The last blank page

- **Plant Root in the wheel.** Roots grip the foundations.
- **Place Flame in the heart.** The bronze warms beneath my palms.
- **Raise Sky to the crown.** A single drop rises and hangs, trembling, at eye level.

**Maya** — “All this way to fix a machine. What if it was meant to grow?”

**Mural 8** — One last vein leads through the wheel. The child tips the bowl upside down and plants it.

## Reveal and endings

The Engine was a nursery for a forest that survived a drought. The Keepers were meant to loosen the iron bands when the sapling could survive alone. A century of dependence has made that simple act unthinkable. At the well, learn Leaf → River → Sky. At the Engine, place Root → Flame → Sky. Keep those orders distinct.

**Restore • Keeper of the Reach** The wheel turns. Water flows home to the sea. The villagers descend from the ridge and sow their gardens again. Maya stays upstream. Every morning a child brings her a bowl of water and asks which way it will go today.

**Seal • A lake without a master** The last gear falls still. No one will ever own the rain. The families plant floating gardens on their new lake. Beneath the blue ink on her chart, Maya draws the lost village from memory, house by house.

**Release • The eighth impression** Requires every mural. Maya loosens the nursery bands. A tree rises through the temple and carries rain to every slope. Months later Leena brings Maya a clean chart. They leave one patch of forest blank. Pico steals the pencil.

## Cinematics, music and sound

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
