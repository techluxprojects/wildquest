# Jungle Quest: The Heart of the Wilderness — Narrative & 12-Stage Campaign

> Supersedes the original 8-stage narrative while preserving Maya Sen, Dr. Leena Varma, Rourke Vale, Pico, Shadow, Kestrel Reach, the Rain Engine, the three Heart Seeds (Root, Flame, Sky), all eight murals, all five tools, and compatible SQLite v1 saves (migrated automatically to v2).

## Premise
Dr. Leena Varma discovered an ancient climate regulator built by the Keepers beneath **Kestrel Reach**. Rourke Vale funded her expedition to monopolize its control over rainfall and water routes, capturing island wildlife and pulling the three **Heart Seeds** (Root, Flame, Sky) from the Rain Engine. Leena recovered and hid the Seeds before Rourke imprisoned her. Her final radio transmission breaks through the storm:

> *"Don't follow my footsteps. Follow the river. Don't let him wake the Heart."*

Maya Sen's boat wrecks in a storm on Broken Shore. Her search for her mentor becomes a fight to rescue the island's captives, confront Leena's complicity, recover the Seeds, and decide the fate of Kestrel Reach.

## Characters
- **Maya Sen** — Young cartographer & protagonist. Tools unlocked in order: Knife (1), Torch (2), Sling (3), Grapple (4), Spear (5).
- **Dr. Leena Varma** — Maya's mentor who accepted Rourke's funding believing it would save the valley; confronts her own complicity in Stages 08–12.
- **Rourke Vale** — Antagonist motivated by monopoly and control over water rights, never random cruelty.
- **Pico** — Capuchin monkey rescued from a hunter net in Stage 02. Points toward hidden murals and assists conditionally in Stage 12.
- **Shadow** — Black jaguar whose cub is captured in Stage 08. Once reunited, she assists conditionally against Rourke in Stage 12.

## 12 Stages, 36 Main Missions

| Stage | Name | Missions | Core Rescue / Evidence | Mural | Transition |
|---|---|---|---|---|---|
| 01 | Broken Shore | 01 Against the Storm · 02 What Remains · 03 The Signal | Knife, Leena's pack photo, radio | Mural 1 (Sea cave) | Red flare answers from the jungle |
| 02 | The Green Wall | 04 Into the Unknown · 05 Eyes in the Darkness · 06 A Friend in the Forest | **Rescue: `pico`** | Mural 2 (Hollow tree) | Pico leads Maya to a ridge overlooking a detention camp |
| 03 | The Prison of Beasts | 07 Silent Entry · 08 The Captives · 09 The Great Escape | **Rescues: `camp_deer`, `camp_bird`, `camp_monkey`** · Transport ledger | — | Ledger reveals drowned village shipment stop |
| 04 | The Drowned Village | 10 Echoes of the Past · 11 Beneath the Water · 12 The Keeper's Memory | Sling, water gate, Leaf–River–Sky verse | Mural 3 (Chief's house) | Stone water gate opens into the river |
| 05 | The Backward River | 13 Build to Survive · 14 River of Teeth · 15 The Broken Crossing | Raft, Grapple, Rourke contracts | Mural 4 (Under bridge) | Cable station marked above rockfall |
| 06 | The Devil's Pass | 16 Above the Clouds · 17 Falling Mountain · 18 The Last Cable | Barrier or alternate tunnel choice | — | Cable car arrives at glowing cave mouth |
| 07 | Rootstone Caves | 19 Into the Abyss · 20 The Living Mechanism · 21 Heart of the Forest | Spear, **Root Seed** | Mural 5 (Behind falls) | Rourke intercepts signal; hunters head to cliffs |
| 08 | Jaguar Territory | 22 The Silent Hunter · 23 A Mother's Cry · 24 Trust of the Wild | **Rescue: `cub`** | Mural 6 (Cliff ledge) | Shadow reunites with cub; map shows Sky Sanctuary |
| 09 | The Sky Sanctuary | 25 Stairway to Heaven · 26 Winds of Time · 27 Heart of the Sky | Mirrors, **Sky Seed** | — | Leena calls live from stronghold below |
| 10 | Rourke's Stronghold | 28 Behind Enemy Lines · 29 The Truth About Leena · 30 No One Left Behind | **Rescue: `stronghold_fauna`** · Stronghold evidence · Leena freed | — | Rourke steals Root & Sky toward Ember Temple |
| 11 | The Ember Temple | 31 Trial by Fire · 32 The Keeper's Trial · 33 Heart of the Flame | All 5 tools trial, **Flame Seed** | Mural 7 (Prison shrine) | Earlier regions flood; descent into the Engine |
| 12 | The Heart of the Island | 34 The World Is Breaking · 35 The Last Stand · 36 The Final Choice | 3-phase nonlethal boss, 3 Seeds seated, 4 Endings | Mural 8 (Great gear) | 6-month epilogue, credits, Continue Exploring |

## Endings & Thresholds
| Ending | ID | Unlock / Condition | Six-Month Epilogue |
|---|---|---|---|
| **Guardian** | `restore` | Available when `rescues >= 5 && murals >= 4` | Rivers normalize, detention camp becomes a rehabilitation center, Maya stays as guardian |
| **Cost of Survival** | `cost` | Triggered/selectable transparently if `rescues < 5 || murals < 4` | Engine stabilizes but lasting regional scarring remains; shown before confirming choice |
| **Sacrifice** | `seal` | Always available | Engine sealed forever; valley becomes a serene lake; Maya & Leena depart |
| **Nature Reborn** | `release` | Requires **all 8 murals** (`murals === 8`) AND **all 6 core rescues** (`rescues === 6`) | Nursery bands loosened; Engine grows into a living tree; camp becomes a wildlife sanctuary |

Final epilogue lines:
- Leena: *"We came here to discover a lost world."*
- Maya: *"No. We came here to learn how to protect one."*
