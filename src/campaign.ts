export type Point = [number, number]
export type SeedId = 'root' | 'sky' | 'flame'
export type RescueId = 'pico' | 'camp_deer' | 'camp_bird' | 'camp_monkey' | 'cub' | 'stronghold_fauna' | 'stronghold_bird'
export type Ending = keyof typeof endings

export const CORE_RESCUES: { id: RescueId; label: string; stage: number }[] = [
  { id: 'pico', label: 'Pico (capuchin monkey)', stage: 1 },
  { id: 'camp_deer', label: 'Injured deer (detention camp)', stage: 2 },
  { id: 'camp_bird', label: 'Trapped eagle (transport crate)', stage: 2 },
  { id: 'camp_monkey', label: 'Caged capuchin (holding gate)', stage: 2 },
  { id: 'cub', label: "Shadow's cub (hunter cage)", stage: 7 },
  { id: 'stronghold_fauna', label: 'Deer in the research wing', stage: 9 },
  { id: 'stronghold_bird', label: 'Eagle in the research wing', stage: 9 },
]

/** Host stage index (0..11) for each of the 8 ancient Keeper murals (0..7). */
export const MURAL_STAGES = [0, 1, 3, 4, 6, 7, 9, 11] as const
export const muralIndexForStage = (stage: number) => MURAL_STAGES.indexOf(stage as (typeof MURAL_STAGES)[number])

/** Maps legacy 8-stage save indices (0..7) into the 12-stage campaign (0..11). */
export const LEGACY_STAGE_MAP = [0, 1, 3, 4, 6, 7, 10, 11] as const

export const ENDING_THRESHOLDS = {
  restoreMinRepairs: 4,
  releaseMinRescues: CORE_RESCUES.length,
  releaseMinMurals: MURAL_STAGES.length,
} as const

export const endings = {
  restore: [
    'Guardian',
    'Keeper of the Reach',
    'The wheel turns cleanly and rivers run home to the sea. Six months later, the old detention camp stands open as a wildlife rehabilitation center. Maya stays upstream. Every morning a child brings a bowl of water and asks which way it will flow today.',
  ],
  cost: [
    'Cost of Survival',
    'Scarred waters',
    'The Rain Engine stabilizes, yet too many clues were lost and too few captives reached safety in time. Flood scars linger along the lower terraces while Maya and Leena begin the long work of rebuilding what could not be saved.',
  ],
  seal: [
    'Sacrifice',
    'A lake without a master',
    'The last gear falls silent. No one will ever own the rain. Families plant floating gardens across their tranquil new lake while Maya and Leena depart Kestrel Reach. Beneath the blue ink of her chart, Maya draws the drowned village house by house.',
  ],
  release: [
    'Nature Reborn',
    'The eighth impression',
    'Maya loosens the nursery bands. A living tree rises through the temple and carries rain to every slope. Six months later the detention camp is a thriving sanctuary, every rescued creature runs free, and Leena brings Maya a clean chart with one patch of forest left blank.',
  ],
}

export const EPILOGUE_LINES = [
  { speaker: 'Leena', line: 'We came here to discover a lost world.' },
  { speaker: 'Maya', line: 'No. We came here to learn how to protect one.' },
] as const

export const tools = ['Hands', 'Knife', 'Torch', 'Sling', 'Grapple', 'Spear']

export type Step = {
  mission: number
  z: number
  label: string
  prop: string
  note: string
  tool: number
  give: number
  puzzle?: string[]
  mode?: string
  rescue?: RescueId
  seed?: SeedId
  evidence?: string
}

const step = (
  mission: number,
  z: number,
  label: string,
  prop: string,
  note: string,
  tool = 0,
  give = 0,
  mode?: string,
  puzzle?: string[],
  extra?: Partial<Pick<Step, 'rescue' | 'seed' | 'evidence'>>,
): Step => ({ mission, z, label, prop, note, tool, give, mode, puzzle, ...extra })

export type Chapter = {
  name: string
  region: string
  sky: string
  speaker: string
  voice: string
  story: string
  transition: string
  checkpointName: string
  audioTrack: number
  voiceTrack: number
  missions: [string, string, string]
  mural: string
  steps: Step[]
}

export const chapters: Chapter[] = [
  {
    name: 'Broken Shore',
    region: 'The south coast',
    sky: '#e7ae65',
    speaker: 'Leena',
    voice: "Don't follow my footsteps. Follow the river. Don't let him wake the Heart.",
    story:
      "Lightning split Maya's boat and threw her into the surf. Ahead, a waterfall climbs the cliff toward the storm. Leena's radio still crackles in the wreckage.",
    transition: 'A red flare answers from deep inside the jungle; Maya spots the survey camp beyond the ridge.',
    checkpointName: 'Coastal shelter',
    audioTrack: 1,
    voiceTrack: 9,
    missions: ['Against the Storm', 'What Remains', 'The Signal'],
    mural: 'A child carries a clay bowl into the hills. Why would the first Keeper be a child?',
    steps: [
      step(0, 0, 'Escape the wreck and bandage injuries', 'note', 'Salt stings the cuts, but the surge lets go. Leena’s backpack hangs in the rigging.'),
      step(1, -14, 'Retrieve the sailor’s knife', 'knife', 'Salt has eaten the handle. The edge is still sharp enough to cut wet rope.', 0, 1),
      step(1, -28, 'Cut the ropes on Leena’s pack', 'rope', 'A torn chart and a photograph of Leena beside a man with a crescent scar.', 1, 0, undefined, undefined, { evidence: 'leena_photo' }),
      step(1, -44, 'Gather dry wood and repair the radio', 'radio', 'Snakes hiss near the drift piles and loose stones tumble off the cliff.', 0, 0, undefined, undefined, { evidence: 'coast_radio' }),
      step(2, -64, 'Climb the wet headland cliff', 'cliff', 'From the ledge, the waterfall climbs straight into the clouds.', 0, 0, 'climb'),
      step(2, -84, 'Light the coastal signal beacon', 'fire', 'A red flare bursts inland above the canopy. Someone is alive in there.'),
    ],
  },
  {
    name: 'The Green Wall',
    region: 'Lowland rainforest',
    sky: '#99be79',
    speaker: 'Leena',
    voice: 'The man with the scar is following my maps. Stay off his trails.',
    story:
      'Damp tracks lead into towering buttress roots where sunlight drops in broken shafts. Night is closing in fast, and something watches from the undergrowth.',
    transition: 'Pico tugs Maya onto a ridge overlooking a floodlit detention camp; animal cries and generator hum rise from below.',
    checkpointName: 'Survey station',
    audioTrack: 2,
    voiceTrack: 10,
    missions: ['Into the Unknown', 'Eyes in the Darkness', 'A Friend in the Forest'],
    mural: 'The bowl is full of rain. Roots reach after it like fingers.',
    steps: [
      step(0, -4, 'Track footprints through the ferns', 'tracks', 'Heavy boot prints cross smaller tracks running downhill.'),
      step(0, -18, 'Recover the survey map', 'note', 'Marked with three hidden symbols and a warning beside the detention ridge.', 0, 0, undefined, undefined, { evidence: 'survey_map' }),
      step(1, -30, 'Craft a pitch torch', 'fire', 'Resin and driftwood catch quickly. Fire keeps the Ash Wolves back.', 0, 2),
      step(1, -44, 'Burn back the thorn wall', 'thorns', 'The wolf pack retreats into the shadows as sparks climb the vines.', 2),
      step(2, -64, 'Cut Pico free from the rope net', 'net', 'He clutches Maya’s wrist until she wraps his bruised leg in clean cloth.', 1, 0, undefined, undefined, { rescue: 'pico' }),
      step(2, -84, 'Treat Pico and follow him to the ridge', 'tracks', 'Floodlights flare below the canopy. Generator fumes drift up the slope.'),
    ],
  },
  {
    name: 'The Prison of Beasts',
    region: 'Detention ridge',
    sky: '#54736c',
    speaker: 'Maya',
    voice: 'They chained the whole valley behind generator wire.',
    story:
      'Rourke’s camp hums beneath harsh floodlights. Welded steel cages, sliding gates, and wooden transport crates line the flooded clearing.',
    transition: 'The transport ledger names the drowned village as the next shipment stop and Leena’s last survey site.',
    checkpointName: 'Rescue shelter',
    audioTrack: 9,
    voiceTrack: 11,
    missions: ['Silent Entry', 'The Captives', 'The Great Escape'],
    mural: '',
    steps: [
      step(0, -6, 'Observe patrols and cut floodlight power', 'gear', 'Darkness rolls over the yard. Guards lose their sightlines down the fence.'),
      step(1, -24, 'Unlock the steel deer enclosure', 'cage_deer', 'The steel door slides wide. The injured deer steadies after treatment and slips toward the ridge.', 1, 0, undefined, undefined, { rescue: 'camp_deer' }),
      step(1, -42, 'Open the timber transport crate', 'cage_bird', 'The trapped eagle stretches its wings, hops past the vent slats, and lifts into the rain.', 1, 0, undefined, undefined, { rescue: 'camp_bird' }),
      step(1, -58, 'Slide open the chain-link holding gate', 'cage_monkey', 'Pico chatters to the caged capuchin; both vault the fence toward the safe path.', 1, 0, undefined, undefined, { rescue: 'camp_monkey' }),
      step(2, -74, 'Clear the evacuation barrier', 'thorns', 'The drainage gate holds back the flood long enough for every freed animal to escape.', 2),
      step(2, -88, 'Recover the transport ledger', 'note', 'Shipment route: Drowned Village -> Backward River -> Stronghold.', 0, 0, undefined, undefined, { evidence: 'transport_ledger' }),
    ],
  },
  {
    name: 'The Drowned Village',
    region: 'Reedwater basin',
    sky: '#8ebaba',
    speaker: 'Maya',
    voice: 'The leaf drinks first. The river carries. The sky receives.',
    story:
      'Lanterns still sway above flooded stilt houses where cooking fires died in the rising tide. Beneath the water, old Keeper stonework remembers another century.',
    transition: 'The carved mural reveals Rootstone Caves and the river route as the stone water gate grinds open.',
    checkpointName: 'Village shrine',
    audioTrack: 3,
    voiceTrack: 3,
    missions: ['Echoes of the Past', 'Beneath the Water', 'The Keeper’s Memory'],
    mural: 'The child divides the rain among three seedlings. The smaller the bowl, the wider the forest.',
    steps: [
      step(0, -4, 'Search the flooded stilt houses', 'note', 'Families escaped toward the high ridge. One doorway holds a child’s drawing of three glowing seeds.', 0, 0, undefined, undefined, { evidence: 'child_drawing' }),
      step(0, -20, 'Recover Leena’s voice recordings', 'radio', 'She warned the elders before Rourke cut the well cables.', 0, 0, undefined, undefined, { evidence: 'village_tapes' }),
      step(1, -36, 'Cross the submerged tunnel air pockets', 'well', 'Cold water closes overhead before breaking into an ancient stone gallery.'),
      step(2, -52, 'Fashion a leather sling', 'sling', 'Leather strap and smooth river stones—enough to distract guards or drop hanging fruit.', 0, 3),
      step(2, -68, 'Knock fruit free to retrieve the gate handle', 'fruit', 'Monkeys trade the rusted windlass handle for ripe mangoes.', 3, 0, 'shot'),
      step(2, -85, 'Solve the water gate verse', 'tablet', 'Leaf, River, Sky. The stone sluice opens straight onto the Backward River.', 0, 0, 'puzzle', ['Leaf', 'River', 'Sky']),
    ],
  },
  {
    name: 'The Backward River',
    region: 'The rising gorge',
    sky: '#83d7cc',
    speaker: 'Rourke',
    voice: 'The doctor thinks I want her gold. Imagine owning the rain.',
    story:
      'A wide turquoise river rushes uphill between sheer mossy cliffs and reversed waterfalls. Only a sturdy raft and fast hands can carry Maya through.',
    transition: 'Across the gorge stands a cable station marked on Leena’s map; a fresh rockslide seals the lower trail.',
    checkpointName: 'Riverside camp',
    audioTrack: 4,
    voiceTrack: 4,
    missions: ['Build to Survive', 'River of Teeth', 'The Broken Crossing'],
    mural: 'Three roots turn the first waterwheel. Someone has drawn teeth on its rim.',
    steps: [
      step(0, -3, 'Lash the raft from local supplies', 'raft', 'Steer with A and D. Keep clear of submerged boulders and watch the crocodile ripples.', 1),
      step(1, -49, 'Steer through the rapids', 'dock', 'Safe on the gravel bar. The suspension bridge ahead is missing its center span.', 0, 0, 'raft'),
      step(2, -56, 'Salvage the climbing grapple', 'coil', 'Forged steel hook and braided cord—built for collapsing spans.', 0, 4),
      step(2, -64, 'Grapple across the collapsing bridge', 'hook', 'Planks snap behind Maya’s boots as she lands by the waterfall camp.', 4, 0, 'grapple'),
      step(2, -84, 'Recover Rourke’s river contracts', 'radio', 'He sold the same watershed to seven buyers. Every village is erased from his charts.', 0, 0, undefined, undefined, { evidence: 'rourke_contracts' }),
    ],
  },
  {
    name: "The Devil's Pass",
    region: 'Windward ridge',
    sky: '#c9a98e',
    speaker: 'Maya',
    voice: 'Loose slate above! Keep moving until I can lock the barrier.',
    story:
      'High above the cloud deck, howling wind scours a knife-edge trail laced with rockfall chutes and a rusted Keeper cable-car station.',
    transition: 'The restored gondola glides into the cave mouth as emerald light pulses from beneath the rock.',
    checkpointName: 'Mountain refuge',
    audioTrack: 10,
    voiceTrack: 12,
    missions: ['Above the Clouds', 'Falling Mountain', 'The Last Cable'],
    mural: '',
    steps: [
      step(0, -6, 'Climb the wind-swept cliff ledges', 'cliff', 'Pace your stamina between sheltered rock notches.', 0, 0, 'climb'),
      step(0, -24, 'Inspect the crumbling rockfall chute', 'tracks', 'Dust streams from overhead cracks. Choose the Keeper safety barrier or weave through the side tunnel.'),
      step(1, -44, 'Deploy the safety barrier or skirt the tunnel', 'barrier', 'Heavy timber shutters catch the cascading stones, keeping the narrow trail clear.', 4),
      step(2, -64, 'Restore power to the cable winch', 'gear', 'Cables groan taut across the misty gorge.'),
      step(2, -84, 'Cross the gorge by cable car', 'hook', 'Green bioluminescence spills from the mouth of Rootstone Caves.', 4, 0, 'grapple'),
    ],
  },
  {
    name: 'Rootstone Caves',
    region: 'The lower aquifer',
    sky: '#8192fa',
    speaker: 'Maya',
    voice: 'That sound. It’s a heartbeat. This whole cave is alive.',
    story:
      'Subterranean water mirrors glowing fungi and tangled roots as thick as ship masts. Far below, something ancient breathes in steady slow pulses.',
    transition: 'Vegetation bursts green across the exit ledge; Rourke intercepts the radio surge and sends hunters toward Jaguar Territory.',
    checkpointName: 'Keeper shrine',
    audioTrack: 5,
    voiceTrack: 5,
    missions: ['Into the Abyss', 'The Living Mechanism', 'Heart of the Forest'],
    mural: 'The wheel is a nursery frame around a sapling. Its metal bands were made to break.',
    steps: [
      step(0, -2, 'Descend the cavern shaft by rope', 'hook', 'Cold spray dampens the torch; glowing spores light the bank ahead.', 4, 0, 'grapple'),
      step(0, -18, 'Relight the torch past spiders and bats', 'fire', 'The cave spiders recoil from bright flame.', 2),
      step(1, -34, 'Redirect the three water sluices', 'gear', 'The stone wheel turns and lifts a bronze Keeper spear from the floor.', 0, 0, 'puzzle', ['One', 'Two', 'Three']),
      step(1, -48, 'Take the Keeper spear', 'spear', 'Balanced bronze shaft—strong enough to stop falling stone gates.', 0, 5),
      step(1, -60, 'Jam the falling iron gate', 'gear', 'The counterweighted grille shudders to a halt above the root chamber.', 5),
      step(2, -72, 'Recover the Root Seed', 'root', 'The cavern groans and water climbs toward Maya’s knees. Run!', 0, 0, undefined, undefined, { seed: 'root' }),
      step(2, -90, 'Escape rising water and falling rock', 'cliff', 'Warm sunlight breaks ahead while the Seed pulses quietly in Maya’s pack.', 0, 0, 'climb'),
    ],
  },
  {
    name: 'Jaguar Territory',
    region: 'The high canopy cliffs',
    sky: '#ff9860',
    speaker: 'Leena',
    voice: 'I brought him here, Maya. I thought he could save the valley.',
    story:
      'Golden sunset burns across wind-stripped cliffs. A black jaguar stalks Maya along the ledges—not hunting for food, but guarding something trapped beyond the ridge.',
    transition: 'Shadow retreats with her freed cub; a dropped hunter chart pinpoints the Sky Sanctuary above the clouds.',
    checkpointName: 'Hidden sanctuary',
    audioTrack: 6,
    voiceTrack: 6,
    missions: ['The Silent Hunter', 'A Mother’s Cry', 'Trust of the Wild'],
    mural: 'A hand tightens a band instead of letting it break. The trees beyond are dying.',
    steps: [
      step(0, -2, 'Climb into Shadow’s cliff territory', 'cliff', 'Leaves shake overhead without wind. Two eyes track every step.', 0, 0, 'climb'),
      step(0, -26, 'Survive two pounces from Shadow', 'tracks', 'Wait for her warning flash and dodge—she wants Maya gone, not dead.', 0, 0, 'pounce'),
      step(1, -42, 'Follow the signs of the cub capture', 'tracks', 'Steel stakes and fresh boot marks cut straight toward a hunter enclosure.'),
      step(2, -58, 'Secure the cage and free Shadow’s cub', 'cub', 'Maya opens the latch and steps back so mother and cub can reunite safely.', 1, 0, undefined, undefined, { rescue: 'cub' }),
      step(2, -82, 'Recover the hunter map to Sky Sanctuary', 'note', 'Shadow pauses once at the treeline, then vanishes with her cub.', 0, 0, undefined, undefined, { evidence: 'hunter_map' }),
    ],
  },
  {
    name: 'The Sky Sanctuary',
    region: 'Upper cloud spires',
    sky: '#7ec4f0',
    speaker: 'Leena',
    voice: 'Maya—I’m inside his stronghold below the ridge. He already has the cages open.',
    story:
      'Above the cloud sea, golden sun mirrors and wind chimes ring across ruined stone stairways suspended by aging rope bridges.',
    transition: 'Leena’s live radio call cuts through the gale; Maya spots the stronghold searchlights burning far below.',
    checkpointName: 'Sky shrine',
    audioTrack: 11,
    voiceTrack: 13,
    missions: ['Stairway to Heaven', 'Winds of Time', 'Heart of the Sky'],
    mural: '',
    steps: [
      step(0, -8, 'Ascend the wind-exposed stone stairs', 'cliff', 'Gusts roar between the pillars. Keep your balance near the broken rail.', 0, 0, 'climb'),
      step(1, -34, 'Align the sun mirror mechanism', 'mirror', 'Golden light refracts across the cloud bridge and unlocks the spire vault.', 0, 0, 'mirror'),
      step(2, -62, 'Retrieve the Sky Seed', 'sky', 'Air rushes cool and clear as the blue relic hums against Maya’s palm.', 0, 0, undefined, undefined, { seed: 'sky' }),
      step(2, -86, 'Escape down the grapple zipline', 'hook', 'Below the clouds, floodlights trace Rourke’s compound across the valley floor.', 4, 0, 'grapple'),
    ],
  },
  {
    name: "Rourke's Stronghold",
    region: 'Mercenary compound',
    sky: '#415066',
    speaker: 'Leena',
    voice: 'I wanted to save the island. Instead I handed him the lockpick.',
    story:
      'Concrete walls, sweeping alarm lamps, and a glass-walled research lab sprawl across the night ridge. Leena is held inside beside the last captive animals.',
    transition: 'Rourke’s transport roars toward the Ember Temple with Root and Sky; Leena reveals the shortcut through the volcanic pass.',
    checkpointName: 'Resistance hideout',
    audioTrack: 12,
    voiceTrack: 14,
    missions: ['Behind Enemy Lines', 'The Truth About Leena', 'No One Left Behind'],
    mural: 'The map of the valley is also a leaf. A single vein is missing.',
    steps: [
      step(0, -8, 'Slip past patrols and disable the alarm box', 'gear', 'Crouch in the rain shadows or toss a sling stone to draw guards off the gate.', 3),
      step(1, -30, 'Free and bandage Leena in the lab wing', 'leena', 'She admits bringing Rourke in to fund the evacuation—and hands Maya the ledger key.', 1),
      step(1, -46, 'Recover Rourke’s funding dossier', 'note', 'Contracts confirm he planned to drain the island permanently once all three Seeds were seated.', 0, 0, undefined, undefined, { evidence: 'funding_dossier' }),
      step(2, -64, 'Evacuate the last captive animals', 'cage_deer', 'Chain-link pens slide open under cover of the rain.', 1, 0, undefined, undefined, { rescue: 'stronghold_fauna' }),
      step(2, -86, 'Break out through the perimeter gate', 'crate', 'Rourke intercepts Maya in the courtyard and escapes with Root and Sky toward Ember Temple.'),
    ],
  },
  {
    name: 'The Ember Temple',
    region: 'The storm sanctuary',
    sky: '#ef874b',
    speaker: 'Leena',
    voice: 'He’s already started the Engine. Take Flame and meet me beneath the spillway!',
    story:
      'Thunder cracks over volcanic basalt. Heat vents, smoke corridors, and ancient Keeper trials guard the final Heart Seed as storm clouds collapse inward.',
    transition: 'Floodwaters surge across earlier valleys as freed animals climb to high refuges; Maya and Leena descend into the Engine.',
    checkpointName: 'Final sanctuary',
    audioTrack: 7,
    voiceTrack: 15,
    missions: ['Trial by Fire', 'The Keeper’s Trial', 'Heart of the Flame'],
    mural: '',
    steps: [
      step(0, -10, 'Navigate the smoke and heat vents', 'tracks', 'Read the floor glow before each ember jet erupts.'),
      step(1, -20, 'Cut the binding on the sun dial', 'rope', 'A disc of hammered gold turns toward the eastern hearth.', 1),
      step(1, -30, 'Light the four sunrise braziers', 'fire', 'East, South, West, North—the ancient seal slides back.', 2, 0, 'puzzle', ['East', 'South', 'West', 'North']),
      step(1, -39, 'Strike the bronze chime with the sling', 'mirror', 'Three notes answer in the voice of the village well.', 3, 0, 'shot'),
      step(1, -48, 'Speak the Leaf, River, Sky verse', 'tablet', 'The stone lock recognizes Maya’s path.', 0, 0, 'puzzle', ['Leaf', 'River', 'Sky']),
      step(1, -59, 'Swing across the ember trench', 'hook', 'The last socket is within reach.', 4, 0, 'grapple'),
      step(1, -75, 'Brace the Keeper socket with the spear', 'gear', 'The five seals open and the Flame vault exhales.', 5),
      step(2, -86, 'Recover the Flame Seed', 'flame', 'Rourke partially wakes the Engine below. The mountain trembles underfoot.', 0, 0, undefined, undefined, { seed: 'flame' }),
    ],
  },
  {
    name: 'The Heart of the Island',
    region: 'The Rain Engine',
    sky: '#62c6f8',
    speaker: 'Maya',
    voice: 'All this way to fix a machine. What if it was meant to grow?',
    story:
      'Colossal bronze gears churn above rising sapphire water. Rourke waits behind barricades on the upper spillway, desperate to keep the storm under his thumb.',
    transition: 'Six months later, Kestrel Reach wakes under clear skies shaped by every rescue, clue, and choice.',
    checkpointName: 'Pre-choice shrine',
    audioTrack: 8,
    voiceTrack: 8,
    missions: ['The World Is Breaking', 'The Last Stand', 'The Final Choice'],
    mural: 'One last vein leads through the wheel. The child tips the bowl upside down and plants it.',
    steps: [
      step(0, -2, 'Grapple across the churning gear deck', 'hook', 'Spray arcs off the bronze teeth beneath the spillway.', 4, 0, 'grapple'),
      step(0, -19, 'Jam the primary drive shaft', 'gear', 'The great wheel shudders as water stalls along the sluice.', 5),
      step(1, -32, 'Phase 1 · Drop the suspended crates', 'crate', 'Rourke’s cover breaks apart without shedding blood.', 1),
      step(1, -46, 'Phase 2 · Trigger the floodgate valve', 'gear', 'A rush of water sweeps his shield away—saved allies cut off his retreat.'),
      step(1, -60, 'Phase 3 · Align the blinding sun mirror', 'mirror', 'Light flashes across the chamber; Rourke drops both stolen Seeds.', 0, 0, 'mirror'),
      step(1, -68, 'Recover Root and Sky Seeds', 'root', 'All three Heart Seeds rest in Maya’s hands.'),
      step(2, -76, 'Seat the Root Seed in the wheel', 'root', 'Living roots tighten around the ancient bronze frame.'),
      step(2, -83, 'Seat the Flame Seed in the heart', 'flame', 'Warm amber pulse steadies the churning water.'),
      step(2, -90, 'Raise the Sky Seed to the crown', 'sky', 'A single drop of rain hangs still in the air—waiting for Maya’s choice.'),
    ],
  },
]

export const shoals: Point[] = [
  [-3, -15],
  [3, -21],
  [0, -28],
  [-4, -34],
  [3, -41],
]
export const shrine: Point = [0, -40]
export const mural = (s: number): Point => [s % 2 ? 17 : -17, -49]
export const missionCount = chapters.reduce((sum, c) => sum + c.missions.length, 0)

export const repairs = [
  {id:'village_gate', name:'Village water gate', stage:3},
  {id:'deflector', name:'Mountain deflector', stage:5},
  {id:'vent', name:'Sanctuary wind vent', stage:8},
  {id:'cooling', name:'Temple cooling channel', stage:10},
]
export const repairFor=(stage:number)=>repairs.find(r=>r.stage===stage&&stage!==3)?.id
export const restorationPoint=(stage:number):Point=>[stage===8?-8:7,-35]
export function endingStatus(muralsCount:number,rescuesCount:number,evidence:string[]=[]){
  const missing=repairs.filter(r=>!evidence.includes(r.id))
  const cleanRestore=!missing.length
  const canRelease=cleanRestore&&muralsCount===8&&rescuesCount===CORE_RESCUES.length
  return { canRelease, cleanRestore, missing }
}
