# HOGWARTS — THE LOST SPELLS
## Architecture & Technical Design Specification

### 1. Overview
A 2D pixel-art magical action RPG with 60 levels across 4 distinct worlds, 6 playable iconic witches and wizards, 6 unique wands with distinct stats and passives, 15 authentic spells with an active 4-slot equipment limit, real-time magic combat, procedural and handcrafted dungeon rooms, boss fights with multi-phase mechanics, grimoire spell book, Ollivander's wand shop, dynamic 2D lighting, particle systems, synth audio, and persistent browser storage.

### 2. File Organization
```
Hogwarts -The Lost Spells/
├── index.html                   # Master entrypoint, canvas viewport, UI overlays
├── css/
│   └── style.css                # Medieval parchment & enchanted fantasy UI theme
├── js/
│   ├── audio.js                 # Web Audio API procedural sound engine & synth music
│   ├── sprites.js               # Procedural pixel-art sprite generator (characters, enemies, tiles, icons)
│   ├── data/
│   │   ├── characters.js        # 6 Playable heroes + stats + special abilities
│   │   ├── spells.js            # 15 Spells + damage, cooldown, cost, VFX, descriptions
│   │   ├── wands.js             # 6 Legendary wands + stats, passives, store prices
│   │   ├── enemies.js           # Enemy types, stats, AI behaviors, boss phases
│   │   └── worlds.js            # 4 Worlds, 60 Levels matrix (layout, objectives, waves, rewards)
│   ├── systems/
│   │   ├── save.js              # LocalStorage save/load/reset manager
│   │   ├── particles.js         # Particle engine (embers, sparks, trails, rings, floaters)
│   │   ├── lighting.js          # Dynamic 2D light map, torches, spell glows, darkness
│   │   ├── combat.js            # Projectile management, collision, knockback, status effects
│   │   └── ai.js                # Enemy state machine (patrol, chase, kite, boss routines)
│   ├── entities/
│   │   ├── player.js            # Player controller, 8-dir movement, roll/dash, spell casting
│   │   ├── enemy.js             # Enemy & boss instances, telegraphs, phase management
│   │   └── item.js              # Chests, galleons, potions, spell scrolls, portals
│   ├── world/
│   │   ├── level.js             # Room generator, tilemap, barriers, collision detection
│   │   └── map.js               # Hogwarts interactive castle & world map
│   ├── ui/
│   │   ├── hud.js               # Health/Mana orbs, 4 spell slots cooldowns, minimap, boss bar
│   │   ├── spellbook.js         # Grimoire UI (Image 1 style) with 4-slot equip/unequip system
│   │   ├── wandshop.js          # Ollivander's Wand Shop & Inventory
│   │   └── menus.js             # Main menu, Character Select, World/Level Select (60 levels)
│   └── game.js                  # Engine coordinator, game loop, camera lerp, input listeners
```
