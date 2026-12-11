/**
 * HOGWARTS: THE LOST SPELLS - Wand Data
 * Defines the 6 legendary wands with specific stat modifiers, passives, and store requirements.
 */

window.GAME_WANDS = {
  phoenix: {
    id: 'phoenix',
    name: 'Phoenix Feather Wand',
    wood: 'Holly & Phoenix Feather',
    length: '11 inches, supple',
    description: 'Possesses immense range of magic and a warm affinity with its wielder. Reclaims vital energy in battle.',
    color: '#D47327',
    glowColor: '#FF9E3B',
    stats: {
      powerMod: 1.15,
      cooldownMod: 0.95,
      manaCostMod: 0.95,
      manaRegenMod: 1.15
    },
    passive: {
      name: 'Phoenix Vitality',
      desc: 'Restores 4 HP upon defeating any enemy; fire spells deal +25% burn damage.'
    },
    unlockedByDefault: true,
    price: 0
  },

  dragon: {
    id: 'dragon',
    name: 'Dragon Heartstring Wand',
    wood: 'Black Walnut & Dragon Heartstring',
    length: '12.5 inches, rigid',
    description: 'Produces the most flamboyant and raw magical devastation. Overwhelms enemy defenses with brute force.',
    color: '#8B1E0F',
    glowColor: '#FF4136',
    stats: {
      powerMod: 1.35,
      cooldownMod: 1.05,
      manaCostMod: 1.10,
      manaRegenMod: 1.0
    },
    passive: {
      name: 'Draconic Fury',
      desc: '+40% spell knockback force; direct spell impacts have a 25% chance to trigger an explosive shockwave.'
    },
    unlockedByDefault: false,
    price: 450
  },

  unicorn: {
    id: 'unicorn',
    name: 'Unicorn Hair Wand',
    wood: 'Slender Willow & Unicorn Mane',
    length: '10.25 inches, swishy',
    description: 'Known for producing consistent and pure magic without fluctuating. Exceptionally swift and stable.',
    color: '#E0E8F0',
    glowColor: '#A8DADC',
    stats: {
      powerMod: 1.10,
      cooldownMod: 0.75,
      manaCostMod: 0.85,
      manaRegenMod: 1.40
    },
    passive: {
      name: 'Purity of Flow',
      desc: 'All spell cooldowns recharge 25% faster; Protego shield lasts 2 seconds longer and absorbs 50% more damage.'
    },
    unlockedByDefault: false,
    price: 500
  },

  dark: {
    id: 'dark',
    name: 'Dark Wand of Yew',
    wood: 'Cursed Yew & Thestral Tail Hair',
    length: '13 inches, unyielding',
    description: 'Attuned to forbidden arts and dark hexes. Hungers for the magical essence of conquered adversaries.',
    color: '#2B2B36',
    glowColor: '#9B51E0',
    stats: {
      powerMod: 1.30,
      cooldownMod: 0.90,
      manaCostMod: 1.0,
      manaRegenMod: 1.10
    },
    passive: {
      name: 'Life Drain Hex',
      desc: 'Siphons 8% of all spell damage as health to the wielder; critical strikes inflict lingering dark decay.'
    },
    unlockedByDefault: false,
    price: 950
  },

  ancient: {
    id: 'ancient',
    name: 'Ancient Arcane Wand',
    wood: 'Petrified Oak & Primordial Rune Core',
    length: '12 inches, balanced',
    description: 'Channeling forgotten primordial magic from the foundations of Hogwarts. Generates cascading lightning chains.',
    color: '#2A5C70',
    glowColor: '#00F0FF',
    stats: {
      powerMod: 1.25,
      cooldownMod: 0.85,
      manaCostMod: 0.90,
      manaRegenMod: 1.30
    },
    passive: {
      name: 'Chain Surge',
      desc: 'Every 3rd spell cast discharges a chain of ancient azure lightning hitting up to 3 nearby enemies.'
    },
    unlockedByDefault: false,
    price: 1350
  },

  elder: {
    id: 'elder',
    name: 'The Elder Wand',
    wood: 'Elder Wood & Thestral Hair Core',
    length: '15 inches, Deathly Hallow',
    description: 'The Wand of Destiny. Unbeatable in legitimate duel. Crushes any obstacle and pierces all defensive wards.',
    color: '#D8C3A5',
    glowColor: '#FFD700',
    stats: {
      powerMod: 1.60,
      cooldownMod: 0.70,
      manaCostMod: 0.80,
      manaRegenMod: 1.60
    },
    passive: {
      name: 'Master of Death',
      desc: 'Spells pierce through all enemies in their path and detonate into cataclysmic golden bursts upon maximum range.'
    },
    unlockedByDefault: false,
    price: 2500
  }
};
