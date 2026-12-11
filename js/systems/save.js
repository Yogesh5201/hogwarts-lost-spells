/**
 * HOGWARTS: THE LOST SPELLS - LocalStorage Persistence System
 * Handles saving, loading, versioning, and auto-saving progress.
 */

class SaveSystem {
  constructor() {
    this.SAVE_KEY = 'HOGWARTS_LOST_SPELLS_SAVE_v1';
    this.data = this.getDefaultData();
    this.load();
  }

  getDefaultData() {
    return {
      version: 1,
      selectedCharacter: 'harry',
      selectedWand: 'phoenix',
      // CRITICAL: Equipped spells must be exactly 4 slots!
      equippedSpells: ['stupefy', 'expelliarmus', 'incendio', 'protego'],
      ownedSpells: ['stupefy', 'expelliarmus', 'incendio', 'protego'],
      ownedWands: ['phoenix'],
      ownedCharacters: ['harry', 'hermione', 'ron'],
      galleons: 150,
      xp: 0,
      playerLevel: 1,
      potions: {
        health: 3,
        mana: 3
      },
      currentWorld: 1,
      currentLevel: 1,
      highestUnlockedWorld: 1,
      highestUnlockedLevel: 1,
      completedLevels: {
        // e.g. 'w1_l1': { stars: 3, bestTime: 32 }
      },
      settings: {
        // Display Settings
        display: {
          fullscreen: false,
          pixelScaling: 'sharp', // 'sharp' or 'smooth'
          aspectRatio: '16:9',   // '16:9' or 'fill'
          brightness: 100,       // 70 to 140%
          uiScale: 100,          // 80 to 120%
          targetFps: 60
        },
        // Audio Settings
        audio: {
          masterVolume: 0.8,
          musicVolume: 0.45,
          sfxVolume: 0.8,
          ambientVolume: 0.5,
          muted: false
        },
        // Gameplay Settings
        gameplay: {
          difficulty: 'normal',  // 'easy', 'normal', 'hard'
          screenShake: true,
          cameraShakeIntensity: 'medium', // 'low', 'medium', 'high'
          damageNumbers: true,
          particleDensity: 'high',        // 'low', 'medium', 'high'
          autoPause: true,
          tutorialHints: true
        },
        // Keyboard Controls
        controls: {
          moveLeft: 'KeyA',
          moveRight: 'KeyD',
          jump: 'Space',
          castSlot1: 'Digit1',
          castSlot2: 'Digit2',
          castSlot3: 'Digit3',
          castSlot4: 'Digit4',
          special: 'KeyF',
          interact: 'KeyE',
          pause: 'Escape'
        },
        // Mobile Touch Settings
        touch: {
          enabled: 'auto',      // 'auto', 'always', 'off'
          layout: 'joystick',   // 'joystick' or 'dpad'
          handedness: 'right',  // 'right' or 'left'
          buttonSize: 'medium', // 'small', 'medium', 'large'
          opacity: 0.85,
          sensitivity: 1.0
        },
        // Save & Accessibility
        accessibility: {
          reducedMotion: false,
          highContrast: false,
          textSize: 'normal'
        },
        // Legacy compatibility mirrors
        sfxVolume: 0.8,
        musicVolume: 0.45,
        screenShake: true,
        crtFilter: false
      }
    };
  }

  // Deep recursive object merge helper
  deepMerge(target, source) {
    for (const key of Object.keys(source)) {
      if (source[key] instanceof Object && !Array.isArray(source[key]) && key in target && target[key] instanceof Object) {
        Object.assign(source[key], this.deepMerge(target[key], source[key]));
      }
    }
    Object.assign(target || {}, source);
    return target;
  }

  load() {
    try {
      const raw = localStorage.getItem(this.SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const defaults = this.getDefaultData();
        // Deep merge preserves all unlocked progress while grafting new setting schemas
        this.data = this.deepMerge(defaults, parsed);
        // Enforce maximum 4 equipped spells rule
        if (!Array.isArray(this.data.equippedSpells) || this.data.equippedSpells.length !== 4) {
          this.data.equippedSpells = ['stupefy', 'expelliarmus', 'incendio', 'protego'];
        }
      }
    } catch (e) {
      console.warn('Could not load saved game from localStorage:', e);
      this.data = this.getDefaultData();
    }
    return this.data;
  }

  save() {
    try {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Could not write save to localStorage:', e);
    }
  }

  reset() {
    this.data = this.getDefaultData();
    this.save();
    return this.data;
  }

  // --- PROGRESSION HELPERS ---
  unlockLevel(worldNum, levelNum, stars = 3, clearTime = 45) {
    const levelId = `w${worldNum}_l${levelNum}`;
    if (!this.data.completedLevels[levelId] || this.data.completedLevels[levelId].stars < stars) {
      this.data.completedLevels[levelId] = {
        stars: Math.max(1, Math.min(3, stars)),
        bestTime: clearTime
      };
    }

    // Unlock next level
    if (levelNum < 15) {
      const nextLvl = levelNum + 1;
      if (worldNum === this.data.highestUnlockedWorld && nextLvl > this.data.highestUnlockedLevel) {
        this.data.highestUnlockedLevel = nextLvl;
      }
    } else if (levelNum === 15 && worldNum < 4) {
      // Completed world boss! Unlock next world
      const nextWorld = worldNum + 1;
      if (nextWorld > this.data.highestUnlockedWorld) {
        this.data.highestUnlockedWorld = nextWorld;
        this.data.highestUnlockedLevel = 1;
      }
    }
    this.save();
  }

  isLevelUnlocked(worldNum, levelNum) {
    if (worldNum < this.data.highestUnlockedWorld) return true;
    if (worldNum === this.data.highestUnlockedWorld) {
      return levelNum <= this.data.highestUnlockedLevel;
    }
    return false;
  }

  getLevelStars(worldNum, levelNum) {
    const levelId = `w${worldNum}_l${levelNum}`;
    const comp = this.data.completedLevels[levelId];
    return comp ? comp.stars || 0 : 0;
  }

  addGalleons(amount) {
    this.data.galleons = Math.max(0, this.data.galleons + amount);
    this.save();
    return this.data.galleons;
  }

  addXp(amount) {
    this.data.xp += amount;
    const neededForNext = this.data.playerLevel * 250;
    if (this.data.xp >= neededForNext) {
      this.data.xp -= neededForNext;
      this.data.playerLevel += 1;
    }
    this.save();
  }

  equipSpell(slotIndex, spellId) {
    if (slotIndex < 0 || slotIndex >= 4) return false;
    if (!this.data.ownedSpells.includes(spellId)) return false;

    // Check if already equipped in another slot, swap if so
    const existingIndex = this.data.equippedSpells.indexOf(spellId);
    if (existingIndex !== -1) {
      const old = this.data.equippedSpells[slotIndex];
      this.data.equippedSpells[slotIndex] = spellId;
      this.data.equippedSpells[existingIndex] = old;
    } else {
      this.data.equippedSpells[slotIndex] = spellId;
    }
    this.save();
    return true;
  }

  equipWand(wandId) {
    if (!this.data.ownedWands.includes(wandId)) {
      this.data.ownedWands.push(wandId);
    }
    this.data.selectedWand = wandId;
    this.save();
    return true;
  }

  setSelectedWand(wandId) {
    return this.equipWand(wandId);
  }

  selectCharacter(charId) {
    if (!this.data.ownedCharacters.includes(charId)) {
      this.data.ownedCharacters.push(charId);
    }
    this.data.selectedCharacter = charId;
    this.save();
    return true;
  }

  setSelectedCharacter(charId) {
    return this.selectCharacter(charId);
  }
}

window.saveSystem = new SaveSystem();
