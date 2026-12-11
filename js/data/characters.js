/**
 * HOGWARTS: THE LOST SPELLS - Character Data
 * Defines the 6 playable heroes with stats, passives, and special abilities.
 */

window.GAME_CHARACTERS = {
  harry: {
    id: 'harry',
    name: 'Harry Potter',
    title: 'The Chosen One',
    house: 'Gryffindor',
    houseColor: '#740001',
    accentColor: '#D3A625',
    bio: 'The Boy Who Lived. Master seeker and fearless duelist equipped with legendary reflexes and heroic resolve.',
    description: 'The Boy Who Lived. Master seeker and fearless duelist equipped with legendary reflexes and heroic resolve.',
    stats: {
      hp: 120,
      maxHp: 120,
      mana: 100,
      maxMana: 100,
      speed: 3.2,
      spellPower: 1.05,
      defense: 1.0,
      manaRegen: 14
    },
    passive: {
      name: 'Seeker Reflexes',
      desc: '15% chance to evade incoming attacks, and dodge roll distance increased by 25%.'
    },
    special: {
      name: 'Golden Snitch Surge',
      key: 'F',
      cooldown: 22,
      desc: 'Calls the Golden Snitch: grants +50% movement speed and -40% spell cooldowns for 6s.',
      description: 'Calls the Golden Snitch: grants +50% movement speed and -40% spell cooldowns for 6s.',
      duration: 6
    },
    unlockedByDefault: true,
    price: 0
  },

  hermione: {
    id: 'hermione',
    name: 'Hermione Granger',
    title: 'Brightest Witch of Her Age',
    house: 'Gryffindor',
    houseColor: '#740001',
    accentColor: '#D3A625',
    bio: 'Supreme spellcaster of Gryffindor. Wields unmatched encyclopedic knowledge and rapid cooldown mastery.',
    description: 'Supreme spellcaster of Gryffindor. Wields unmatched encyclopedic knowledge and rapid cooldown mastery.',
    stats: {
      hp: 95,
      maxHp: 95,
      mana: 150,
      maxMana: 150,
      speed: 3.0,
      spellPower: 1.35,
      defense: 0.85,
      manaRegen: 20
    },
    passive: {
      name: 'Encyclopedic Knowledge',
      desc: 'All spell cooldowns reduced by 20%; spell splash radius increased by 25%.'
    },
    special: {
      name: 'Time-Turner Rewind',
      key: 'F',
      cooldown: 28,
      desc: 'Rewinds time: instantly recharges all equipped spells and recovers 35 HP.',
      description: 'Rewinds time: instantly recharges all equipped spells and recovers 35 HP.',
      duration: 0.5
    },
    unlockedByDefault: true,
    price: 0
  },

  ron: {
    id: 'ron',
    name: 'Ron Weasley',
    title: 'The Valiant Knight',
    house: 'Gryffindor',
    houseColor: '#740001',
    accentColor: '#D3A625',
    bio: 'Fiercely loyal strategist. Boasts sturdy health, damage resistance, and spectral chess sentinels.',
    description: 'Fiercely loyal strategist. Boasts sturdy health, damage resistance, and spectral chess sentinels.',
    stats: {
      hp: 155,
      maxHp: 155,
      mana: 90,
      maxMana: 90,
      speed: 2.85,
      spellPower: 0.95,
      defense: 1.35,
      manaRegen: 11
    },
    passive: {
      name: "Wizard's Chess Fortitude",
      desc: 'Takes 30% less damage when health drops below 50% and resists knockback.'
    },
    special: {
      name: "Knight's Gambit",
      key: 'F',
      cooldown: 24,
      desc: 'Summons spectral stone chess sentinels that absorb damage and pulverize surrounding enemies.',
      description: 'Summons spectral stone chess sentinels that absorb damage and pulverize surrounding enemies.',
      duration: 6
    },
    unlockedByDefault: true,
    price: 0
  },

  dumbledore: {
    id: 'dumbledore',
    name: 'Albus Dumbledore',
    title: 'Headmaster of Hogwarts',
    house: 'Order of Phoenix',
    houseColor: '#4A154B',
    accentColor: '#F3C623',
    bio: 'Supreme Archmage of the Wizarding World. Commands devastating elemental magic and phoenix rebirth.',
    description: 'Supreme Archmage of the Wizarding World. Commands devastating elemental magic and phoenix rebirth.',
    stats: {
      hp: 115,
      maxHp: 115,
      mana: 210,
      maxMana: 210,
      speed: 3.05,
      spellPower: 1.65,
      defense: 1.15,
      manaRegen: 24
    },
    passive: {
      name: 'Archmage Mastery',
      desc: 'Spell projectiles pierce through enemies and unleash secondary arcane sparks.'
    },
    special: {
      name: "Fawkes' Rebirth",
      key: 'F',
      cooldown: 35,
      desc: 'Fawkes the Phoenix sweeps the battlefield, immolating all foes and healing Dumbledore to full HP.',
      description: 'Fawkes the Phoenix sweeps the battlefield, immolating all foes and healing Dumbledore to full HP.',
      duration: 4
    },
    unlockedByDefault: false,
    price: 1500
  },

  snape: {
    id: 'snape',
    name: 'Severus Snape',
    title: 'Potions Master & Slytherin Head',
    house: 'Slytherin',
    houseColor: '#1A472A',
    accentColor: '#AAAAAA',
    bio: 'Master of Dark Arts defense and dark curses. Crafts lethal blade force and lifesteal hexes.',
    description: 'Master of Dark Arts defense and dark curses. Crafts lethal blade force and lifesteal hexes.',
    stats: {
      hp: 105,
      maxHp: 105,
      mana: 130,
      maxMana: 130,
      speed: 3.15,
      spellPower: 1.25,
      defense: 1.1,
      manaRegen: 15
    },
    passive: {
      name: 'Occlumency',
      desc: 'Immune to stun and freeze effects; afflicted enemies bleed dark magical essence.'
    },
    special: {
      name: 'Sectumsempra Sever',
      key: 'F',
      cooldown: 25,
      desc: 'Unleashes lacerating dark ribbons of blade force that pierce foes and siphon 40% health.',
      description: 'Unleashes lacerating dark ribbons of blade force that pierce foes and siphon 40% health.',
      duration: 2
    },
    unlockedByDefault: false,
    price: 1000
  },

  malfoy: {
    id: 'malfoy',
    name: 'Draco Malfoy',
    title: 'Slytherin Prodigy',
    house: 'Slytherin',
    houseColor: '#1A472A',
    accentColor: '#AAAAAA',
    bio: 'Slytherin aristocrat. Agile duelist boasting high critical strikes and venomous serpent summons.',
    description: 'Slytherin aristocrat. Agile duelist boasting high critical strikes and venomous serpent summons.',
    stats: {
      hp: 100,
      maxHp: 100,
      mana: 115,
      maxMana: 115,
      speed: 3.35,
      spellPower: 1.15,
      defense: 0.95,
      manaRegen: 14
    },
    passive: {
      name: 'Pureblood Ambition',
      desc: '+25% Critical Strike chance and +20% movement speed after defeating any foe for 4s.'
    },
    special: {
      name: 'Serpensortia Viper',
      key: 'F',
      cooldown: 20,
      desc: 'Conjures a venomous emerald serpent that seeks out targets, inflicting deadly poison.',
      description: 'Conjures a venomous emerald serpent that seeks out targets, inflicting deadly poison.',
      duration: 6
    },
    unlockedByDefault: false,
    price: 600
  }
};
