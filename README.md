# HOGWARTS — THE LOST SPELLS
### Handcrafted 2D Pixel-Art Magical Action Platformer & RPG

A pure 2D pixel-art magical action platformer inspired by the movement and platforming mechanics of *Super Mario*, combined with the spell combat, character progression, wand crafting, and world design of *Hogwarts Legacy*, with visual craftsmanship referencing *Eastward*, *Record of Lodoss War: Deedlit in Wonder Labyrinth*, *Castlevania: Symphony of the Night*, and *Owlboy*.

---

## 🎮 How to Play

Simply double-click or open `index.html` in any web browser (Google Chrome, Firefox, Edge, Safari, Brave). 
- **Zero build steps**: Native HTML5 Canvas2D and Web Audio.
- **Zero CORS / local file issues**: All retro pixel assets, sprites, audio, and systems are generated procedurally in-engine.
- **Fixed 480×270 Retro Virtual Resolution**: Integer-scaled letterbox/pillarbox display preserving razor-sharp pixels without blurring or vector artifacts.

### 🕹️ Platformer Controls:
| Action | Control Key | Description |
|---|---|---|
| **Move Left / Right** | `A` / `D` or `ArrowLeft` / `ArrowRight` | Responsive horizontal movement with acceleration and friction |
| **Jump** | `Spacebar`, `W`, or `ArrowUp` | Classic platformer jumping with variable jump height, coyote time (0.12s) & jump buffering |
| **Double Jump** | `Spacebar` in mid-air | Perform a second jump flip (available for agile wizards like Harry) |
| **Drop Through Ledges** | `S` or `ArrowDown` | Drop down through one-way wooden / marble platforms |
| **Dodge Roll / Dash** | `Left Shift` or `C` | Quick evasive roll with invulnerability frames (i-frames) |
| **Cast Active Spells (1–4)** | Hotkeys `1`, `2`, `3`, `4` | Cast your 4 active equipped spells in mid-air or while running |
| **Aim & Cast Spell** | `Left Mouse Click` | Aim with cursor in virtual pixel space and cast spell |
| **Protego Shield Dome** | `Right Mouse Click` | Crystalline shield deflecting hostile curses and projectiles |
| **Hero Ultimate Ability** | `F` | Hero-specific special ability (Time-Turner rewind, Fawkes heal, etc.) |
| **Drink Health Potion** | `E` | Wiggenweld Potion restoring 55 HP |
| **Drink Mana Potion** | `R` | Focus Elixir restoring 70 MP |
| **Open Spell Grimoire** | `B` or UI Button | Open the dual-page open leather Spellbook, Potions & Wand forge |
| **Pause / Return** | `Escape` | Pause game or return to previous screen |

---

## 🌟 Visual Systems & Architecture

1. **Dedicated 5.0-Second Pixel-Art Loading Screen:**
   - Guaranteed minimum 5.0-second atmospheric launch sequence.
   - Animated pixel Hogwarts silhouette perched on high cliff with glowing windows.
   - 16×22 pixel animated wizard walking across the screen with bobbing brass lantern and golden light aura.
   - Twinkling pixel stars, drifting stardust particles, 9-slice progress bar (0% to 100%), and rotating wizarding lore messages every second.

2. **100% In-Canvas Pixel Menus (Strict Zero-DOM Policy):**
   - **Main Menu:** Panoramic sunset vista of Hogwarts Castle, mountain ridges, shimmering Black Lake reflections, grassy foreground bluff with student wizard silhouette and wand embers.
   - **7 Dedicated Buttons:** Continue Adventure, New Game, World Map, Character Select, Spellbook (14), Wand Forge, Settings.
   - **Live Profile Badge:** Displays selected wizard, house, title, level, and current Galleons.
   - **Character Selection:** The 6 legendary duelists (*Harry Potter*, *Hermione Granger*, *Ron Weasley*, *Albus Dumbledore*, *Severus Snape*, *Draco Malfoy*) with 48×48 animated sprites, house crests, stats, and signature passives.
   - **World & Level Map:** 60 levels across 4 worlds with 3-star ratings, active stage markers, and crowned boss skulls.
   - **Royal Parchment Victory Scroll:** Wax seal, animated 3 stars, ledger breakdown of Galleons and XP earned.
   - **Defeat Scroll & In-Canvas Pause Screen.**

3. **In-Canvas Open Magical Grimoire & Ollivander's Wand Shop:**
   - **Dual-Page Antique Spellbook:**
     - Left page: 4×3 grid of circular glowing elemental spell gems, equipped badges, star ratings, and ATK stats.
     - Right page: Large inspected spell gem, element type, lore description, Attack / Mana / Cooldown gauges, and 4 combat slot assignment buttons `[Slot 1]`, `[Slot 2]`, `[Slot 3]`, `[Slot 4]`.
   - **Ollivander's Wand Forge:**
     - Mahogany workshop with velvet display cushion showcasing the wand.
     - Wood and core composition details, damage multipliers, cooldown reduction, mana haste, and signature passive effects.

4. **Authentic 2D Platformer Gameplay:**
   - **10-Row Level Grid (320px high):** Perfectly balanced for the 480×270 viewport. No black empty voids.
   - **Multi-Layer Parallax Backgrounds:** Distant Scottish Highlands twilight sky, misty mountain ridges, distant Hogwarts spires, midground pine foothills, Black Lake waters, and grounded gothic stone archways with hanging house tapestries and torch sconces.
   - **Platform Layouts:** Solid stone courtyards, floating one-way honey oak beams, elevated balconies with treasure chests, spike hazard pits, and floating Mario-style Galleon coin arcs.
   - **Arcane Gateway:** Animated 64×96 stone portal with swirling cosmic vortex and pulsing runes marking the exit of each stage.
   - **Platform-Bounded Enemy Patrols:** Cornish Pixies, Cursed Knights, and Dark Wizards strictly patrol designated platform sectors and check cliff edges to prevent leaping into chasms.
   - **Mountain Troll Boss Encounter:** 3 dynamic phases with club smashes, ground-pound shockwaves, and boulder throws.

5. **Record of Lodoss War Style Pixel HUD:**
   - Top-Left: Hero portrait frame, level badge, beveled HP crystal bar (crimson), MP crystal bar (azure).
   - Top-Right: Spinning Galleon coin counter and current Stage indicator.
   - Top-Center: Grand gilded boss bar with skull icons and phase titles.
   - Bottom-Center: 4 active equipped spell slots `[1]`, `[2]`, `[3]`, `[4]` with cooldown radial sweeps and mana cost badges.
   - Bottom-Sides: Special Ability `[F]`, Health Potion `[E]`, Mana Potion `[R]`.

---

## License

Licensed under the **MIT License** — Copyright (c) 2026 Yogesh Kumar. See [LICENSE](LICENSE).

> *Note: Educational/fan-project experiment inspired by wizarding lore; third-party trademarks remain the property of their respective owners.*
