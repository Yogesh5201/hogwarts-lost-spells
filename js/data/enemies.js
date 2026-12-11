/**
 * HOGWARTS: THE LOST SPELLS - Enemies and Bosses Data
 * Complete registry of common enemies, elites, and multi-phase bosses.
 */

window.GAME_ENEMIES = {
  // --- WORLD 1: HOGWARTS CASTLE ENEMIES ---
  pixie: {
    id: 'pixie',
    name: 'Cornish Pixie',
    type: 'swarmer',
    hp: 95,
    speed: 3.2,
    damage: 10,
    attackRange: 45,
    attackCooldown: 1.0,
    xp: 25,
    gold: [5, 15],
    color: '#3A86FF',
    radius: 12,
    flying: true,
    power: 'erratic_flight',
    desc: 'Pesky flying nuisance that darts in erratic patterns to nip at wizards.'
  },

  cursed_armor: {
    id: 'cursed_armor',
    name: 'Cursed Armor',
    type: 'bruiser',
    hp: 260,
    speed: 1.5,
    damage: 24,
    attackRange: 55,
    attackCooldown: 1.6,
    xp: 55,
    gold: [20, 35],
    color: '#8D99AE',
    radius: 18,
    armor: 0.35,
    power: 'iron_shield',
    desc: 'Ancient knight plate wielding an enchanted tower shield that blocks frontal spells.'
  },

  dark_student: {
    id: 'dark_student',
    name: 'Rogue Duelist',
    type: 'caster',
    hp: 190,
    speed: 2.3,
    damage: 18,
    attackRange: 240,
    attackCooldown: 1.8,
    projectileType: 'enemy_stupefy',
    xp: 45,
    gold: [15, 30],
    color: '#2B9348',
    radius: 14,
    armor: 0.15,
    power: 'shield_hex',
    desc: 'Wayward apprentice casting jinxes from range and dodging counterspells.'
  },

  gargoyle: {
    id: 'gargoyle',
    name: 'Dungeon Gargoyle',
    type: 'tank',
    hp: 360,
    speed: 1.3,
    damage: 28,
    attackRange: 60,
    attackCooldown: 2.0,
    xp: 75,
    gold: [30, 50],
    color: '#555555',
    radius: 20,
    armor: 0.45,
    power: 'stone_hardening',
    desc: 'Heavily armored stone guardian that awakens from castle walls when magical wards are disturbed.'
  },

  ashwinder: {
    id: 'ashwinder',
    name: 'Ashwinder Serpent',
    type: 'swarmer',
    hp: 180,
    speed: 2.8,
    damage: 18,
    attackRange: 50,
    attackCooldown: 1.2,
    xp: 40,
    gold: [15, 25],
    color: '#E85D04',
    radius: 14,
    power: 'fire_trail',
    desc: 'Slithering beast born of magical fire that leaves burning ember trails.'
  },

  // --- WORLD 1 BOSSES ---
  boss_troll: {
    id: 'boss_troll',
    name: 'Mountain Troll',
    title: 'Dungeon Scourge',
    type: 'boss',
    hp: 650,
    maxHp: 650,
    speed: 1.7,
    damage: 38,
    attackRange: 75,
    attackCooldown: 2.0,
    xp: 250,
    gold: [150, 250],
    color: '#588157',
    radius: 36,
    isBoss: true,
    world: 1,
    level: 5,
    phases: [
      { hpThreshold: 1.0, name: 'Club Sweep & Slam' },
      { hpThreshold: 0.5, name: 'Enraged Boulder Fling & Stomp' }
    ],
    desc: 'A twelve-foot monstrosity wielding a colossal wooden club with devastating force.'
  },

  boss_basilisk: {
    id: 'boss_basilisk',
    name: 'The Basilisk',
    title: 'King of Serpents',
    type: 'boss',
    hp: 950,
    maxHp: 950,
    speed: 2.4,
    damage: 46,
    attackRange: 120,
    attackCooldown: 1.7,
    xp: 400,
    gold: [300, 450],
    color: '#2D6A4F',
    radius: 40,
    isBoss: true,
    world: 1,
    level: 10,
    phases: [
      { hpThreshold: 1.0, name: 'Venomous Slither & Acid Spit' },
      { hpThreshold: 0.5, name: 'Petrifying Gaze Beam & Tail Thrash' }
    ],
    desc: 'The ancient horror of the Chamber. Its venom dissolves flesh and its gaze immobilizes.'
  },

  boss_castle_guardian: {
    id: 'boss_castle_guardian',
    name: 'Castle Stone Colossus',
    title: 'Ancient Aegis of Hogwarts',
    type: 'boss',
    hp: 1300,
    maxHp: 1300,
    speed: 1.8,
    damage: 54,
    attackRange: 90,
    attackCooldown: 1.8,
    xp: 600,
    gold: [500, 750],
    color: '#D4AF37',
    radius: 44,
    isBoss: true,
    world: 1,
    level: 15,
    phases: [
      { hpThreshold: 1.0, name: 'Seismic Shockwaves & Bastion Slam' },
      { hpThreshold: 0.6, name: 'Falling Masonry Barrage' },
      { hpThreshold: 0.3, name: 'Ancient Core Overdrive & Laser Beam' }
    ],
    desc: 'The primordial animated stone sentinel forged to defend the Founders’ deepest sanctum.'
  },

  // --- WORLD 2: FORBIDDEN FOREST ENEMIES ---
  spider: {
    id: 'spider',
    name: 'Giant Forest Spider',
    type: 'swarmer',
    hp: 210,
    speed: 2.8,
    damage: 22,
    attackRange: 80,
    attackCooldown: 1.2,
    xp: 45,
    gold: [15, 30],
    color: '#264653',
    radius: 16,
    power: 'web_snare',
    projectileType: 'web_snare',
    desc: 'Spawn of Aragog that spits sticky webs to entrap and slow wizards before lunging.'
  },

  werewolf: {
    id: 'werewolf',
    name: 'Cursed Werewolf',
    type: 'bruiser',
    hp: 380,
    speed: 2.9,
    damage: 32,
    attackRange: 70,
    attackCooldown: 1.3,
    xp: 85,
    gold: [30, 60],
    color: '#6C584C',
    radius: 20,
    armor: 0.2,
    power: 'blood_pounce',
    desc: 'Ferocious beast driven by the lunar curse, leaping across distances with terrifying frenzy.'
  },

  centaur_renegade: {
    id: 'centaur_renegade',
    name: 'Corrupted Centaur',
    type: 'caster',
    hp: 310,
    speed: 2.5,
    damage: 28,
    attackRange: 320,
    attackCooldown: 1.7,
    projectileType: 'magic_arrow',
    xp: 80,
    gold: [35, 70],
    color: '#A98467',
    radius: 22,
    armor: 0.2,
    power: 'triple_arrow',
    desc: 'Stalks the tree lines firing volleys of enchanted arrows tipped with astral magic.'
  },

  // WORLD 2 BOSSES
  boss_acromantula: {
    id: 'boss_acromantula',
    name: 'Acromantula Broodmother',
    title: 'Terror of the Deep Thicket',
    type: 'boss',
    hp: 1600,
    maxHp: 1600,
    speed: 2.5,
    damage: 55,
    attackRange: 85,
    attackCooldown: 1.6,
    xp: 800,
    gold: [600, 900],
    color: '#1D3557',
    radius: 46,
    isBoss: true,
    world: 2,
    level: 5,
    phases: [
      { hpThreshold: 1.0, name: 'Web Spit & Venom Fang' },
      { hpThreshold: 0.5, name: 'Broodling Swarm & Acid Spray' }
    ]
  },

  boss_forest_guardian: {
    id: 'boss_forest_guardian',
    name: 'Blighted Forest Spirit',
    title: 'Wrath of the Ancient Woods',
    type: 'boss',
    hp: 2100,
    maxHp: 2100,
    speed: 2.2,
    damage: 62,
    attackRange: 100,
    attackCooldown: 1.7,
    xp: 1100,
    gold: [800, 1200],
    color: '#2A9D8F',
    radius: 46,
    isBoss: true,
    world: 2,
    level: 10,
    phases: [
      { hpThreshold: 1.0, name: 'Entangling Roots & Bramble Eruption' },
      { hpThreshold: 0.5, name: 'Cyclone Gale & Spectral Wolves' }
    ]
  },

  boss_dark_chimera: {
    id: 'boss_dark_chimera',
    name: 'Primeval Dark Chimera',
    title: 'Behemoth of the Forgotten Ruins',
    type: 'boss',
    hp: 2700,
    maxHp: 2700,
    speed: 2.6,
    damage: 72,
    attackRange: 90,
    attackCooldown: 1.5,
    xp: 1500,
    gold: [1000, 1600],
    color: '#9E2A2B',
    radius: 50,
    isBoss: true,
    world: 2,
    level: 15,
    phases: [
      { hpThreshold: 1.0, name: 'Triple Elemental Breath' },
      { hpThreshold: 0.5, name: 'Apex Pounce & Scorpion Stinger' }
    ]
  },

  // --- WORLD 3: DARK WIZARD TERRITORY ENEMIES ---
  death_eater_initiate: {
    id: 'death_eater_initiate',
    name: 'Death Eater Scout',
    type: 'caster',
    hp: 340,
    speed: 2.4,
    damage: 34,
    attackRange: 300,
    attackCooldown: 1.6,
    projectileType: 'enemy_curse',
    xp: 95,
    gold: [45, 80],
    color: '#343A40',
    radius: 16,
    armor: 0.2,
    power: 'smoke_apparition',
    desc: 'Hooded cultist wielding dark curses and apparating through smoke when attacked.'
  },

  inferius: {
    id: 'inferius',
    name: 'Cursed Inferius',
    type: 'swarmer',
    hp: 280,
    speed: 2.7,
    damage: 26,
    attackRange: 50,
    attackCooldown: 1.1,
    xp: 80,
    gold: [30, 55],
    color: '#495057',
    radius: 15,
    armor: 0.3,
    weakness: 'fire',
    power: 'undead_resilience',
    desc: 'Reanimated dark corpse immune to blades and charms, but takes double damage from fire.'
  },

  dark_sorcerer: {
    id: 'dark_sorcerer',
    name: 'Dark Sorcerer',
    type: 'caster',
    hp: 320,
    speed: 2.2,
    damage: 38,
    attackRange: 340,
    attackCooldown: 1.8,
    projectileType: 'homing_hex',
    xp: 110,
    gold: [50, 90],
    color: '#6A0572',
    radius: 17,
    armor: 0.25,
    power: 'homing_curse',
    desc: 'Sinister caster who fires seeking necrotic hexes that curve toward opponents.'
  },

  // WORLD 3 BOSSES
  boss_de_commander: {
    id: 'boss_de_commander',
    name: 'Death Eater Commander',
    title: 'Vanguard of the Dark Mark',
    type: 'boss',
    hp: 3200,
    maxHp: 3200,
    speed: 2.7,
    damage: 75,
    attackRange: 280,
    attackCooldown: 1.5,
    xp: 2000,
    gold: [1200, 1800],
    color: '#212529',
    radius: 38,
    isBoss: true,
    world: 3,
    level: 5,
    phases: [
      { hpThreshold: 1.0, name: 'Smoke Apparition & Hex Bolts' },
      { hpThreshold: 0.5, name: 'Cruciatus Shockwave & Shield Ward' }
    ]
  },

  boss_bellatrix: {
    id: 'boss_bellatrix',
    name: 'Bellatrix',
    title: 'Mistress of the Unforgivable',
    type: 'boss',
    hp: 3900,
    maxHp: 3900,
    speed: 3.1,
    damage: 85,
    attackRange: 320,
    attackCooldown: 1.3,
    xp: 2600,
    gold: [1500, 2400],
    color: '#5C1D24',
    radius: 36,
    isBoss: true,
    world: 3,
    level: 10,
    phases: [
      { hpThreshold: 1.0, name: 'Frenzied Dagger Barrage & Curse Flurry' },
      { hpThreshold: 0.5, name: 'Fiendfyre Serpent & Psychotic Teleport' }
    ]
  },

  boss_dark_sorcerer: {
    id: 'boss_dark_sorcerer',
    name: 'High Inquisitor Malakor',
    title: 'Lord of the Cursed Citadel',
    type: 'boss',
    hp: 4600,
    maxHp: 4600,
    speed: 2.5,
    damage: 92,
    attackRange: 340,
    attackCooldown: 1.4,
    xp: 3200,
    gold: [2000, 3000],
    color: '#3F1A5B',
    radius: 42,
    isBoss: true,
    world: 3,
    level: 15,
    phases: [
      { hpThreshold: 1.0, name: 'Void Portals & Abyssal Beams' },
      { hpThreshold: 0.5, name: 'Gravity Vortex & Horcrux Aura' }
    ]
  },

  // --- WORLD 4: THE DARK REALM ENEMIES ---
  dementor: {
    id: 'dementor',
    name: 'Rogue Dementor',
    type: 'swarmer',
    hp: 360,
    speed: 2.6,
    damage: 42,
    attackRange: 60,
    attackCooldown: 1.3,
    xp: 130,
    gold: [55, 100],
    color: '#0D1B2A',
    radius: 20,
    flying: true,
    power: 'despair_aura',
    weakness: 'patronus',
    desc: 'Soul-devouring specter radiating a freezing despair aura. Purged swiftly by Expecto Patronum.'
  },

  void_wraith: {
    id: 'void_wraith',
    name: 'Void Fiend',
    type: 'caster',
    hp: 390,
    speed: 2.4,
    damage: 48,
    attackRange: 350,
    attackCooldown: 1.5,
    xp: 150,
    gold: [65, 120],
    color: '#5A189A',
    radius: 18,
    armor: 0.3,
    power: 'abyssal_rift',
    projectileType: 'enemy_curse',
    desc: 'Entity forged from dark matter that fires homing necrotic orbs.'
  },

  // WORLD 4 BOSSES
  boss_elite_coven: {
    id: 'boss_elite_coven',
    name: 'Elite Death Eater Coven',
    title: 'Inner Circle Executioners',
    type: 'boss',
    hp: 5500,
    maxHp: 5500,
    speed: 2.9,
    damage: 98,
    attackRange: 320,
    attackCooldown: 1.4,
    xp: 4000,
    gold: [2500, 3800],
    color: '#1B1B1E',
    radius: 40,
    isBoss: true,
    world: 4,
    level: 5,
    phases: [
      { hpThreshold: 1.0, name: 'Synchronized Twin Beam Crossfire' },
      { hpThreshold: 0.5, name: 'Sacrificial Blood Ritual & Haste' }
    ]
  },

  boss_nagini: {
    id: 'boss_nagini',
    name: 'Nagini & Shadow Soul',
    title: 'The Living Horcrux',
    type: 'boss',
    hp: 6500,
    maxHp: 6500,
    speed: 3.2,
    damage: 108,
    attackRange: 130,
    attackCooldown: 1.4,
    xp: 5000,
    gold: [3200, 4800],
    color: '#0A3A20',
    radius: 48,
    isBoss: true,
    world: 4,
    level: 10,
    phases: [
      { hpThreshold: 1.0, name: 'Constriction Strike & Miasma Wave' },
      { hpThreshold: 0.5, name: 'Horcrux Invulnerability Shield & Phantom Clones' }
    ]
  },

  boss_voldemort: {
    id: 'boss_voldemort',
    name: 'Lord Voldemort',
    title: 'The Dark Lord — He Who Must Not Be Named',
    type: 'boss',
    hp: 8500,
    maxHp: 8500,
    speed: 3.3,
    damage: 130,
    attackRange: 380,
    attackCooldown: 1.2,
    xp: 10000,
    gold: [8000, 12000],
    color: '#0D0208',
    radius: 42,
    isBoss: true,
    world: 4,
    level: 15,
    phases: [
      { hpThreshold: 1.0, name: 'Duel of Destiny: Apparition & Piercing Curses' },
      { hpThreshold: 0.65, name: 'Fiendfyre Serpent & Horcrux Aegis Barrier' },
      { hpThreshold: 0.30, name: 'Avada Kedavra Storm & Cataclysmic Void' }
    ],
    desc: 'The supreme dark wizard. Armed with the Elder Wand and ruthless ambition.'
  }
};
