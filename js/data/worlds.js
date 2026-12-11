/**
 * HOGWARTS: THE LOST SPELLS - Worlds and 60 Levels Matrix
 * 4 Worlds x 15 Levels = 60 Unique Levels.
 * Boss encounters at Levels 5, 10, and 15 for each World.
 */

window.GAME_WORLDS = [
  {
    id: 'world1',
    number: 1,
    name: 'Hogwarts Castle',
    subtitle: 'The Ancient School of Witchcraft & Wizardry',
    description: 'Explore grand halls, moving staircases, the library restricted section, deep dungeons, and the Forbidden Corridor.',
    theme: 'castle',
    bgGradient: 'radial-gradient(ellipse at bottom, #1B263B 0%, #0D1B2A 100%)',
    ambientColor: '#201830',
    lightIntensity: 0.85,
    levels: [
      {
        id: 'w1_l1', world: 1, level: 1, name: 'The Grand Entrance Hall',
        roomType: 'hall', theme: 'castle', objective: 'Clear all hostile pixies and practice spell combat.',
        waves: [{ enemies: ['pixie', 'pixie', 'pixie'] }, { enemies: ['pixie', 'pixie', 'dark_student'] }],
        gold: 60, xp: 80, parTime: 45, boss: null, lore: 'Torches flicker along the grand stone walls as pixies escape their cages.'
      },
      {
        id: 'w1_l2', world: 1, level: 2, name: 'Charms Classroom Practice',
        roomType: 'classroom', theme: 'classroom', objective: 'Neutralize the animated training dummies and rogue apprentices.',
        waves: [{ enemies: ['dark_student', 'pixie'] }, { enemies: ['dark_student', 'cursed_armor'] }],
        gold: 80, xp: 110, parTime: 50, boss: null, lore: 'Desks and enchanted quills hover in the air amidst arcane sparks.'
      },
      {
        id: 'w1_l3', world: 1, level: 3, name: 'The Clock Tower Courtyard',
        roomType: 'courtyard', theme: 'courtyard', objective: 'Defeat the enchanted gargoyles guarding the sundial.',
        waves: [{ enemies: ['gargoyle', 'pixie', 'pixie'] }, { enemies: ['gargoyle', 'cursed_armor'] }],
        gold: 100, xp: 140, parTime: 55, boss: null, lore: 'The great pendulum swings rhythmically as gargoyles awaken on the parapets.'
      },
      {
        id: 'w1_l4', world: 1, level: 4, name: 'Potions Master Catacombs',
        roomType: 'dungeon', theme: 'dungeon', objective: 'Rout the rogue dueling cabal before the cauldrons boil over.',
        waves: [{ enemies: ['dark_student', 'dark_student'] }, { enemies: ['cursed_armor', 'cursed_armor', 'pixie'] }],
        gold: 120, xp: 170, parTime: 60, boss: null, lore: 'Green steam rises from brass cauldrons in the cold stone cellars.'
      },
      {
        id: 'w1_l5', world: 1, level: 5, name: 'Dungeon Scourge — Mountain Troll',
        roomType: 'boss_arena', theme: 'dungeon', objective: 'DEFEAT THE MOUNTAIN TROLL!',
        waves: [{ enemies: ['boss_troll'] }],
        gold: 250, xp: 350, parTime: 70, boss: 'boss_troll', isBossLevel: true,
        lore: 'A twelve-foot mountain troll swings a mammoth oak club, shattering stone benches!'
      },
      {
        id: 'w1_l6', world: 1, level: 6, name: 'Library Restricted Section: Whispers',
        roomType: 'library', theme: 'library', objective: 'Collect the lost spell scroll while evading enchanted armors.',
        waves: [{ enemies: ['cursed_armor', 'pixie', 'pixie'] }, { enemies: ['cursed_armor', 'dark_student'] }],
        gold: 140, xp: 200, parTime: 55, boss: null, unlockSpell: 'levioso',
        lore: 'Books bound in black leather whisper dark secrets across the aisles.'
      },
      {
        id: 'w1_l7', world: 1, level: 7, name: 'The Moving Staircases Maze',
        roomType: 'staircase', theme: 'castle', objective: 'Navigate shifting platforms and vanquish the ambushers.',
        waves: [{ enemies: ['dark_student', 'pixie', 'pixie', 'pixie'] }, { enemies: ['gargoyle', 'cursed_armor'] }],
        gold: 160, xp: 230, parTime: 65, boss: null, lore: 'Portraits shout warnings as stone steps swivel into the void.'
      },
      {
        id: 'w1_l8', world: 1, level: 8, name: 'The Trophy Room at Midnight',
        roomType: 'hall', theme: 'castle', objective: 'Smash through the enchanted guard statues.',
        waves: [{ enemies: ['cursed_armor', 'cursed_armor'] }, { enemies: ['cursed_armor', 'gargoyle', 'dark_student'] }],
        gold: 180, xp: 260, parTime: 60, boss: null, lore: 'Silver cups and glass cases reflect violent flashes of dueling hexes.'
      },
      {
        id: 'w1_l9', world: 1, level: 9, name: 'The Slytherin Common Room Infiltration',
        roomType: 'dungeon', theme: 'dungeon', objective: 'Eliminate the rogue dark duelist vanguard.',
        waves: [{ enemies: ['dark_student', 'dark_student', 'pixie'] }, { enemies: ['dark_student', 'dark_student', 'gargoyle'] }],
        gold: 200, xp: 290, parTime: 65, boss: null, lore: 'Submerged windows peer into the murky depths of the Great Lake.'
      },
      {
        id: 'w1_l10', world: 1, level: 10, name: 'The Chamber of Secrets — The Basilisk',
        roomType: 'boss_arena', theme: 'dungeon', objective: 'DEFEAT THE ANCIENT BASILISK!',
        waves: [{ enemies: ['boss_basilisk'] }],
        gold: 450, xp: 550, parTime: 80, boss: 'boss_basilisk', isBossLevel: true,
        lore: 'Venom drips from ten-foot fangs as the serpent king coils from the gloom!'
      },
      {
        id: 'w1_l11', world: 1, level: 11, name: 'The Astronomy Tower Battlement',
        roomType: 'tower', theme: 'tower', objective: 'Survive the aerial onslaught on the castle summit.',
        waves: [{ enemies: ['pixie', 'pixie', 'pixie', 'pixie'] }, { enemies: ['gargoyle', 'dark_student', 'dark_student'] }],
        gold: 220, xp: 320, parTime: 60, boss: null, unlockSpell: 'accio',
        lore: 'Telescopes point toward swirling nebulae as high winds whip your wizard robes.'
      },
      {
        id: 'w1_l12', world: 1, level: 12, name: 'The Secret Chamber of Urns',
        roomType: 'secret', theme: 'dungeon', objective: 'Smash cursed relics and repel the guardians.',
        waves: [{ enemies: ['cursed_armor', 'cursed_armor', 'gargoyle'] }, { enemies: ['dark_student', 'dark_student', 'gargoyle'] }],
        gold: 240, xp: 350, parTime: 65, boss: null, lore: 'Hidden behind a portrait of a sleeping knight lies an ancient burial crypt.'
      },
      {
        id: 'w1_l13', world: 1, level: 13, name: 'The Great Hall Banquet Brawl',
        roomType: 'hall', theme: 'castle', objective: 'Clear the four house tables of dark specters.',
        waves: [{ enemies: ['dark_student', 'dark_student', 'dark_student'] }, { enemies: ['cursed_armor', 'cursed_armor', 'dark_student'] }],
        gold: 260, xp: 380, parTime: 70, boss: null, lore: 'Floating candles ignite with violet flames as tables overturn!'
      },
      {
        id: 'w1_l14', world: 1, level: 14, name: 'The Third Floor Forbidden Corridor',
        roomType: 'corridor', theme: 'dungeon', objective: 'Breach the gauntlet of ancient wards.',
        waves: [{ enemies: ['gargoyle', 'gargoyle'] }, { enemies: ['cursed_armor', 'cursed_armor', 'dark_student', 'dark_student'] }],
        gold: 290, xp: 420, parTime: 75, boss: null, lore: 'Those who do not wish to suffer a most painful death must turn back.'
      },
      {
        id: 'w1_l15', world: 1, level: 15, name: 'Castle Sanctum — Stone Colossus',
        roomType: 'boss_arena', theme: 'castle', objective: 'CONQUER THE CASTLE STONE GUARDIAN!',
        waves: [{ enemies: ['boss_castle_guardian'] }],
        gold: 750, xp: 900, parTime: 90, boss: 'boss_castle_guardian', isBossLevel: true,
        lore: 'The very bedrock of Hogwarts rises to test whether you are worthy of its secrets!'
      }
    ]
  },

  {
    id: 'world2',
    number: 2,
    name: 'Forbidden Forest',
    subtitle: 'The Untamed Ancient Woodland',
    description: 'Venture beneath towering twisted oaks, spider-infested hollows, and forgotten druidic ruins.',
    theme: 'forest',
    bgGradient: 'radial-gradient(ellipse at bottom, #132A13 0%, #061A08 100%)',
    ambientColor: '#0F2410',
    lightIntensity: 0.70,
    levels: [
      {
        id: 'w2_l1', world: 2, level: 1, name: 'The Forest Edge & Brambles',
        roomType: 'forest', theme: 'forest', objective: 'Clear venom spiders near Hagrid’s clearing.',
        waves: [{ enemies: ['spider', 'spider', 'spider'] }, { enemies: ['spider', 'spider', 'werewolf'] }],
        gold: 150, xp: 220, parTime: 50, boss: null, lore: 'Leaves crunch underfoot as chittering echoes from deep between mossy boughs.'
      },
      {
        id: 'w2_l2', world: 2, level: 2, name: 'The Spider Nest Hollow',
        roomType: 'cave', theme: 'spider_cave', objective: 'Cut through thick webs and destroy the swarm.',
        waves: [{ enemies: ['spider', 'spider', 'spider', 'spider'] }, { enemies: ['spider', 'spider', 'spider', 'werewolf'] }],
        gold: 180, xp: 260, parTime: 55, boss: null, lore: 'Egg sacs hang from branches like sinister cocoons.'
      },
      {
        id: 'w2_l3', world: 2, level: 3, name: 'The Corrupted Centaur Glade',
        roomType: 'forest', theme: 'forest', objective: 'Evade arrow barrages and defeat the renegades.',
        waves: [{ enemies: ['centaur_renegade', 'spider'] }, { enemies: ['centaur_renegade', 'centaur_renegade', 'werewolf'] }],
        gold: 210, xp: 300, parTime: 60, boss: null, lore: 'The stars have whispered of bloodshed. Bowstrings twang in the gloom.'
      },
      {
        id: 'w2_l4', world: 2, level: 4, name: 'The Werewolf Den by Moonlight',
        roomType: 'cave', theme: 'forest', objective: 'Survive the rapid pincer attacks of the pack.',
        waves: [{ enemies: ['werewolf', 'werewolf'] }, { enemies: ['werewolf', 'werewolf', 'centaur_renegade'] }],
        gold: 240, xp: 340, parTime: 65, boss: null, lore: 'Pale moonlight pierces the canopy as yellow eyes gleam.'
      },
      {
        id: 'w2_l5', world: 2, level: 5, name: 'The Deep Hollow — Acromantula Broodmother',
        roomType: 'boss_arena', theme: 'spider_cave', objective: 'SLAY THE ACROMANTULA BROODMOTHER!',
        waves: [{ enemies: ['boss_acromantula'] }],
        gold: 900, xp: 1200, parTime: 85, boss: 'boss_acromantula', isBossLevel: true,
        lore: 'A monstrous spider eight meters across drops down on silk thread with venom fangs bared!'
      },
      {
        id: 'w2_l6', world: 2, level: 6, name: 'The Ford Anglia Graveyard',
        roomType: 'forest', theme: 'forest', objective: 'Defeat the ambush among the rusting chassis.',
        waves: [{ enemies: ['spider', 'spider', 'werewolf'] }, { enemies: ['centaur_renegade', 'spider', 'spider'] }],
        gold: 270, xp: 380, parTime: 55, boss: null, unlockSpell: 'depulso',
        lore: 'The wild blue car honks somewhere in the distance among tangled briars.'
      },
      {
        id: 'w2_l7', world: 2, level: 7, name: 'The Mist-Veiled Ravine',
        roomType: 'forest', theme: 'forest', objective: 'Advance through heavy fog while defending against flankers.',
        waves: [{ enemies: ['werewolf', 'spider', 'spider'] }, { enemies: ['centaur_renegade', 'werewolf', 'werewolf'] }],
        gold: 300, xp: 420, parTime: 65, boss: null, lore: 'Cold mist wraps around your ankles like icy tendrils.'
      },
      {
        id: 'w2_l8', world: 2, level: 8, name: 'Ruins of the Ancient Grove',
        roomType: 'ruins', theme: 'forest', objective: 'Cleanse the corrupted runic stones.',
        waves: [{ enemies: ['centaur_renegade', 'centaur_renegade'] }, { enemies: ['werewolf', 'werewolf', 'centaur_renegade'] }],
        gold: 330, xp: 460, parTime: 65, boss: null, lore: 'Cracked monoliths hum with corrupted astral resonance.'
      },
      {
        id: 'w2_l9', world: 2, level: 9, name: 'The Poison Bog Crossing',
        roomType: 'forest', theme: 'forest', objective: 'Vanquish the swarming predators across the wetlands.',
        waves: [{ enemies: ['spider', 'spider', 'spider', 'werewolf'] }, { enemies: ['spider', 'spider', 'centaur_renegade', 'centaur_renegade'] }],
        gold: 360, xp: 500, parTime: 70, boss: null, lore: 'Bubbles of foul swamp gas pop with quiet hisses.'
      },
      {
        id: 'w2_l10', world: 2, level: 10, name: 'The Heart of Thorns — Blighted Forest Spirit',
        roomType: 'boss_arena', theme: 'forest', objective: 'CLEANSE THE BLIGHTED FOREST SPIRIT!',
        waves: [{ enemies: ['boss_forest_guardian'] }],
        gold: 1200, xp: 1600, parTime: 90, boss: 'boss_forest_guardian', isBossLevel: true,
        lore: 'A towering ent-like titan woven from twisted thorns and spectral wrath rises before you!'
      },
      {
        id: 'w2_l11', world: 2, level: 11, name: 'The Sunken Druid Barrow',
        roomType: 'ruins', theme: 'forest', objective: 'Clear ancient forest monstrosities.',
        waves: [{ enemies: ['werewolf', 'werewolf', 'spider'] }, { enemies: ['centaur_renegade', 'centaur_renegade', 'werewolf'] }],
        gold: 400, xp: 550, parTime: 65, boss: null, unlockSpell: 'confringo',
        lore: 'Moss-covered sarcophagi radiate forgotten runic energy.'
      },
      {
        id: 'w2_l12', world: 2, level: 12, name: 'The Canopy Walkways',
        roomType: 'forest', theme: 'forest', objective: 'Fight across high wooden suspension platforms.',
        waves: [{ enemies: ['spider', 'spider', 'spider', 'centaur_renegade'] }, { enemies: ['centaur_renegade', 'centaur_renegade', 'werewolf'] }],
        gold: 430, xp: 600, parTime: 70, boss: null, lore: 'Rope bridges sway precariously hundreds of feet above the dark forest floor.'
      },
      {
        id: 'w2_l13', world: 2, level: 13, name: 'The Lunar Altar Cleansing',
        roomType: 'ruins', theme: 'forest', objective: 'Defeat the werewolf alphas guarding the lunar crystal.',
        waves: [{ enemies: ['werewolf', 'werewolf', 'werewolf'] }, { enemies: ['werewolf', 'werewolf', 'centaur_renegade', 'centaur_renegade'] }],
        gold: 470, xp: 650, parTime: 70, boss: null, lore: 'Silver light pours down upon an archaic sacrifice stone.'
      },
      {
        id: 'w2_l14', world: 2, level: 14, name: 'The Gate of Dark Thorns',
        roomType: 'forest', theme: 'forest', objective: 'Shatter the bramble blockade.',
        waves: [{ enemies: ['centaur_renegade', 'centaur_renegade', 'spider', 'spider'] }, { enemies: ['werewolf', 'werewolf', 'werewolf', 'centaur_renegade'] }],
        gold: 510, xp: 700, parTime: 75, boss: null, lore: 'Thorny vines thick as trees block the mountain pass to Dark Wizard lands.'
      },
      {
        id: 'w2_l15', world: 2, level: 15, name: 'The Forgotten Colosseum — Dark Chimera',
        roomType: 'boss_arena', theme: 'forest', objective: 'VANQUISH THE PRIMEVAL DARK CHIMERA!',
        waves: [{ enemies: ['boss_dark_chimera'] }],
        gold: 1600, xp: 2200, parTime: 95, boss: 'boss_dark_chimera', isBossLevel: true,
        lore: 'A three-headed beast of lion, serpent and goat roars with tri-elemental fury!'
      }
    ]
  },

  {
    id: 'world3',
    number: 3,
    name: 'Dark Wizard Territory',
    subtitle: 'The Shadow of the Dark Mark',
    description: 'Trek through cursed alleys, abandoned villages, fortified manor hideouts, and forgotten dark catacombs.',
    theme: 'dark_village',
    bgGradient: 'radial-gradient(ellipse at bottom, #2B1E3A 0%, #110B1D 100%)',
    ambientColor: '#181022',
    lightIntensity: 0.65,
    levels: [
      {
        id: 'w3_l1', world: 3, level: 1, name: 'Knockturn Alley Infiltration',
        roomType: 'village', theme: 'dark_village', objective: 'Eliminate the Death Eater lookouts in the alleyways.',
        waves: [{ enemies: ['death_eater_initiate', 'death_eater_initiate'] }, { enemies: ['death_eater_initiate', 'inferius', 'inferius'] }],
        gold: 300, xp: 450, parTime: 55, boss: null, lore: 'Crooked shop windows display shrunken heads and cursed daggers.'
      },
      {
        id: 'w3_l2', world: 3, level: 2, name: 'Borgin & Burkes Backrooms',
        roomType: 'building', theme: 'dark_village', objective: 'Neutralize the dark artifact smugglers.',
        waves: [{ enemies: ['death_eater_initiate', 'inferius', 'inferius'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'cursed_armor'] }],
        gold: 340, xp: 500, parTime: 60, boss: null, lore: 'The Hand of Glory flickers on a shelf beside the Vanishing Cabinet.'
      },
      {
        id: 'w3_l3', world: 3, level: 3, name: 'Cursed Village of Godric Outskirts',
        roomType: 'village', theme: 'dark_village', objective: 'Purge the Inferi rising from the frozen village graveyard.',
        waves: [{ enemies: ['inferius', 'inferius', 'inferius', 'inferius'] }, { enemies: ['inferius', 'inferius', 'death_eater_initiate', 'death_eater_initiate'] }],
        gold: 380, xp: 550, parTime: 65, boss: null, lore: 'Tombstones tilt in the gloom as skeletal hands break through snowy turf.'
      },
      {
        id: 'w3_l4', world: 3, level: 4, name: 'The Snatcher Camp Ambush',
        roomType: 'camp', theme: 'dark_village', objective: 'Disrupt the mercenary patrol encampment.',
        waves: [{ enemies: ['death_eater_initiate', 'death_eater_initiate', 'inferius'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'werewolf'] }],
        gold: 420, xp: 600, parTime: 65, boss: null, lore: 'Campfires flicker with harsh sulfur smoke around iron cages.'
      },
      {
        id: 'w3_l5', world: 3, level: 5, name: 'Malfoy Manor Gates — Death Eater Commander',
        roomType: 'boss_arena', theme: 'dark_village', objective: 'DEFEAT THE DEATH EATER COMMANDER!',
        waves: [{ enemies: ['boss_de_commander'] }],
        gold: 1800, xp: 2400, parTime: 85, boss: 'boss_de_commander', isBossLevel: true,
        lore: 'A high-ranking Death Eater apparition materializes, wand ablaze with green lightning!'
      },
      {
        id: 'w3_l6', world: 3, level: 6, name: 'The Drawing Room Duel',
        roomType: 'manor', theme: 'dark_village', objective: 'Cleanse the ornate cursed ballroom.',
        waves: [{ enemies: ['death_eater_initiate', 'death_eater_initiate', 'death_eater_initiate'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'inferius', 'inferius'] }],
        gold: 460, xp: 650, parTime: 60, boss: null, unlockSpell: 'diffindo',
        lore: 'Peacocks scatter outside as crystal chandeliers shatter in the crossfire.'
      },
      {
        id: 'w3_l7', world: 3, level: 7, name: 'The Cellar Prison Cells',
        roomType: 'dungeon', theme: 'dark_village', objective: 'Rescue captured allies and defeat jailers.',
        waves: [{ enemies: ['inferius', 'inferius', 'inferius', 'death_eater_initiate'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'inferius', 'inferius'] }],
        gold: 500, xp: 700, parTime: 65, boss: null, lore: 'Cold iron bars echo with the despair of imprisoned wandmakers.'
      },
      {
        id: 'w3_l8', world: 3, level: 8, name: 'The Dark Lake of the Cave',
        roomType: 'cave', theme: 'dark_village', objective: 'Fight off swarming Inferi from the black water.',
        waves: [{ enemies: ['inferius', 'inferius', 'inferius', 'inferius', 'inferius'] }, { enemies: ['inferius', 'inferius', 'inferius', 'death_eater_initiate'] }],
        gold: 540, xp: 760, parTime: 70, boss: null, lore: 'The potion basin glows with eerie emerald light upon the island.'
      },
      {
        id: 'w3_l9', world: 3, level: 9, name: 'The Black Moor Watchtower',
        roomType: 'tower', theme: 'dark_village', objective: 'Storm the hilltop watchtower.',
        waves: [{ enemies: ['death_eater_initiate', 'death_eater_initiate', 'death_eater_initiate'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'inferius', 'inferius', 'inferius'] }],
        gold: 580, xp: 820, parTime: 70, boss: null, lore: 'The Dark Mark hovers like a skull of emerald smoke in the clouds above.'
      },
      {
        id: 'w3_l10', world: 3, level: 10, name: 'The Cursed Courtyard — Bellatrix',
        roomType: 'boss_arena', theme: 'dark_village', objective: 'DEFEAT BELLATRIX!',
        waves: [{ enemies: ['boss_bellatrix'] }],
        gold: 2400, xp: 3200, parTime: 90, boss: 'boss_bellatrix', isBossLevel: true,
        lore: 'Her maniacal laughter echoes through the night as dark flames erupt from her curved wand!'
      },
      {
        id: 'w3_l11', world: 3, level: 11, name: 'The Ruined Ministry Sub-Vaults',
        roomType: 'dungeon', theme: 'dark_village', objective: 'Retrieve prophesy orbs amidst dark wizard patrols.',
        waves: [{ enemies: ['death_eater_initiate', 'death_eater_initiate', 'death_eater_initiate'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'inferius', 'inferius'] }],
        gold: 630, xp: 890, parTime: 70, boss: null, unlockSpell: 'patronum',
        lore: 'Shelves of spinning glass orbs whisper prophecies of victory and doom.'
      },
      {
        id: 'w3_l12', world: 3, level: 12, name: 'The Black Lake Ferry Crossing',
        roomType: 'cave', theme: 'dark_village', objective: 'Survive the aquatic assault.',
        waves: [{ enemies: ['inferius', 'inferius', 'inferius', 'inferius'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'death_eater_initiate'] }],
        gold: 680, xp: 960, parTime: 70, boss: null, lore: 'The tiny boat slides over dark water as corpses stir beneath the surface.'
      },
      {
        id: 'w3_l13', world: 3, level: 13, name: 'The Dark Altar of the Deathly Hallows',
        roomType: 'ruins', theme: 'dark_village', objective: 'Disrupt the dark ritual.',
        waves: [{ enemies: ['death_eater_initiate', 'death_eater_initiate', 'inferius', 'inferius'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'death_eater_initiate', 'death_eater_initiate'] }],
        gold: 730, xp: 1030, parTime: 75, boss: null, lore: 'Carved runes glow with necrotic purple energy.'
      },
      {
        id: 'w3_l14', world: 3, level: 14, name: 'The Citadel Gatekeeper Gauntlet',
        roomType: 'fortress', theme: 'dark_village', objective: 'Breach the fortified gates of the Dark Citadel.',
        waves: [{ enemies: ['death_eater_initiate', 'death_eater_initiate', 'death_eater_initiate'] }, { enemies: ['death_eater_initiate', 'death_eater_initiate', 'inferius', 'inferius', 'inferius'] }],
        gold: 790, xp: 1100, parTime: 80, boss: null, lore: 'Gargoyles carved in the likeness of snakes watch every step.'
      },
      {
        id: 'w3_l15', world: 3, level: 15, name: 'High Citadel Throne — Inquisitor Malakor',
        roomType: 'boss_arena', theme: 'dark_village', objective: 'VANQUISH HIGH INQUISITOR MALAKOR!',
        waves: [{ enemies: ['boss_dark_sorcerer'] }],
        gold: 3000, xp: 4000, parTime: 95, boss: 'boss_dark_sorcerer', isBossLevel: true,
        lore: 'The architect of the dark inquisition summons the void itself to crush you!'
      }
    ]
  },

  {
    id: 'world4',
    number: 4,
    name: 'The Dark Realm',
    subtitle: 'The Void of Lord Voldemort',
    description: 'A twisted netherworld where cursed magic tears reality, infested with Dementors and elite Death Eaters.',
    theme: 'dark_realm',
    bgGradient: 'radial-gradient(ellipse at bottom, #1E0528 0%, #05010A 100%)',
    ambientColor: '#12021A',
    lightIntensity: 0.55,
    levels: [
      {
        id: 'w4_l1', world: 4, level: 1, name: 'The Obsidian Threshold',
        roomType: 'void', theme: 'dark_realm', objective: 'Survive the Dementor welcoming horde.',
        waves: [{ enemies: ['dementor', 'dementor'] }, { enemies: ['dementor', 'void_wraith'] }],
        gold: 500, xp: 750, parTime: 60, boss: null, lore: 'The air turns to bitter frost; hope seems an impossible dream.'
      },
      {
        id: 'w4_l2', world: 4, level: 2, name: 'The Shattered Mirror Hall',
        roomType: 'void', theme: 'dark_realm', objective: 'Cleanse the phantom mirrors of void fiends.',
        waves: [{ enemies: ['void_wraith', 'void_wraith'] }, { enemies: ['dementor', 'void_wraith', 'void_wraith'] }],
        gold: 560, xp: 840, parTime: 65, boss: null, lore: 'Reflections distort into hideous grinning visages.'
      },
      {
        id: 'w4_l3', world: 4, level: 3, name: 'The Chasm of Screams',
        roomType: 'void', theme: 'dark_realm', objective: 'Cross floating stones under crossfire.',
        waves: [{ enemies: ['dementor', 'dementor', 'void_wraith'] }, { enemies: ['void_wraith', 'void_wraith', 'void_wraith'] }],
        gold: 620, xp: 930, parTime: 65, boss: null, lore: 'Disembodied wails echo from the boundless abyss.'
      },
      {
        id: 'w4_l4', world: 4, level: 4, name: 'The Hall of Broken Wands',
        roomType: 'sanctum', theme: 'dark_realm', objective: 'Defeat the elite inquisitor phantoms.',
        waves: [{ enemies: ['void_wraith', 'void_wraith', 'dementor'] }, { enemies: ['dementor', 'dementor', 'void_wraith', 'void_wraith'] }],
        gold: 680, xp: 1020, parTime: 70, boss: null, lore: 'Piles of snapped wands litter the black glass floor.'
      },
      {
        id: 'w4_l5', world: 4, level: 5, name: 'The Inner Sanctum — Elite Death Eater Coven',
        roomType: 'boss_arena', theme: 'dark_realm', objective: 'DECIMATE THE INNER CIRCLE COVEN!',
        waves: [{ enemies: ['boss_elite_coven'] }],
        gold: 3800, xp: 5000, parTime: 90, boss: 'boss_elite_coven', isBossLevel: true,
        lore: 'The Dark Lord’s most fanatical zealots cross their wands in a ritual of death!'
      },
      {
        id: 'w4_l6', world: 4, level: 6, name: 'The Horcrux Siphon Chamber',
        roomType: 'sanctum', theme: 'dark_realm', objective: 'Shatter the dark conduits.',
        waves: [{ enemies: ['void_wraith', 'dementor', 'dementor'] }, { enemies: ['void_wraith', 'void_wraith', 'dementor', 'dementor'] }],
        gold: 750, xp: 1120, parTime: 65, boss: null, unlockSpell: 'avadakedavra',
        lore: 'Black ichor pulses through pulsating veins embedded in the stone.'
      },
      {
        id: 'w4_l7', world: 4, level: 7, name: 'The Ring of Emerald Fire',
        roomType: 'void', theme: 'dark_realm', objective: 'Withstand the Fiendfyre crucible.',
        waves: [{ enemies: ['void_wraith', 'void_wraith', 'void_wraith'] }, { enemies: ['dementor', 'dementor', 'void_wraith', 'void_wraith'] }],
        gold: 820, xp: 1220, parTime: 70, boss: null, lore: 'Fire shaped like serpents and chimera leaps along the perimeter.'
      },
      {
        id: 'w4_l8', world: 4, level: 8, name: 'The Spiral of Despair',
        roomType: 'void', theme: 'dark_realm', objective: 'Climb the winding obsidian spire.',
        waves: [{ enemies: ['dementor', 'dementor', 'dementor'] }, { enemies: ['void_wraith', 'void_wraith', 'dementor', 'dementor'] }],
        gold: 890, xp: 1320, parTime: 70, boss: null, lore: 'Gravity bends as you ascend toward the throne of shadows.'
      },
      {
        id: 'w4_l9', world: 4, level: 9, name: 'The Chamber of Shadows',
        roomType: 'sanctum', theme: 'dark_realm', objective: 'Purge the shadow duplicates.',
        waves: [{ enemies: ['void_wraith', 'void_wraith', 'void_wraith', 'void_wraith'] }, { enemies: ['dementor', 'dementor', 'dementor', 'void_wraith'] }],
        gold: 960, xp: 1420, parTime: 75, boss: null, lore: 'Shadows detach from the walls and take up cursed wands.'
      },
      {
        id: 'w4_l10', world: 4, level: 10, name: 'The Serpent Den — Nagini & Shadow Soul',
        roomType: 'boss_arena', theme: 'dark_realm', objective: 'SLAY NAGINI & THE SHADOW HORCRUX!',
        waves: [{ enemies: ['boss_nagini'] }],
        gold: 4800, xp: 6200, parTime: 95, boss: 'boss_nagini', isBossLevel: true,
        lore: 'The colossal serpent lunges through ethereal smoke, venom dripping from daggers of bone!'
      },
      {
        id: 'w4_l11', world: 4, level: 11, name: 'The Precipice of Eternity',
        roomType: 'void', theme: 'dark_realm', objective: 'Battle through the final protective vanguard.',
        waves: [{ enemies: ['dementor', 'dementor', 'void_wraith', 'void_wraith'] }, { enemies: ['void_wraith', 'void_wraith', 'void_wraith', 'dementor', 'dementor'] }],
        gold: 1050, xp: 1550, parTime: 75, boss: null, lore: 'Stars die out in the black heavens as the final gate approaches.'
      },
      {
        id: 'w4_l12', world: 4, level: 12, name: 'The Archway of the Veil',
        roomType: 'void', theme: 'dark_realm', objective: 'Hold your ground against the spectral tempest.',
        waves: [{ enemies: ['dementor', 'dementor', 'dementor', 'dementor'] }, { enemies: ['void_wraith', 'void_wraith', 'void_wraith', 'void_wraith'] }],
        gold: 1150, xp: 1700, parTime: 75, boss: null, lore: 'The tattered black curtain flutters gently though there is no wind.'
      },
      {
        id: 'w4_l13', world: 4, level: 13, name: 'The Throne of Bones',
        roomType: 'sanctum', theme: 'dark_realm', objective: 'Crush the elite royal guard.',
        waves: [{ enemies: ['void_wraith', 'void_wraith', 'dementor', 'dementor'] }, { enemies: ['void_wraith', 'void_wraith', 'void_wraith', 'dementor', 'dementor'] }],
        gold: 1250, xp: 1850, parTime: 80, boss: null, lore: 'A throne sculpted from petrified skulls overlooks the wasteland.'
      },
      {
        id: 'w4_l14', world: 4, level: 14, name: 'The Eye of the Void Storm',
        roomType: 'void', theme: 'dark_realm', objective: 'Breach the final barrier before the Dark Lord.',
        waves: [{ enemies: ['dementor', 'dementor', 'dementor', 'void_wraith', 'void_wraith'] }, { enemies: ['void_wraith', 'void_wraith', 'void_wraith', 'dementor', 'dementor'] }],
        gold: 1400, xp: 2000, parTime: 85, boss: null, lore: 'Lightning crackles with sinister green malice as the finale dawns.'
      },
      {
        id: 'w4_l15', world: 4, level: 15, name: 'The Final Confrontation — Lord Voldemort',
        roomType: 'boss_arena', theme: 'dark_realm', objective: 'DEFEAT LORD VOLDEMORT & SAVE THE WIZARDING WORLD!',
        waves: [{ enemies: ['boss_voldemort'] }],
        gold: 12000, xp: 15000, parTime: 120, boss: 'boss_voldemort', isBossLevel: true,
        lore: 'He Who Must Not Be Named raises the Elder Wand. “There is no good and evil, only power, and those too weak to seek it!”'
      }
    ]
  }
];
