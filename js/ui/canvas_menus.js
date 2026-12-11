/**
 * HOGWARTS: THE LOST SPELLS - In-Canvas Retro Pixel-Art Menu System
 * 100% In-Canvas rendering. Zero DOM elements, zero web fonts, zero CSS overlays.
 * Manages: Main Menu, Character Selection, World/Level Map, Settings, Pause, Victory & Defeat.
 */

class CanvasMenus {
  constructor() {
    this.currentScreen = 'main_menu';
    this.selectedCharId = 'harry';
    this.selectedWorldNum = 1;
    this.selectedLevelNum = 1;
    this.time = 0;

    // Menu Navigation & Settings State
    this.mainMenuSelection = 0;
    this.settingsTab = 'display'; // 'display', 'audio', 'gameplay', 'keyboard', 'touch', 'save'
    this.rebindAction = null;     // Key being rebound
    this.saveNotificationTimer = 0;
    this.settingsConfirmReset = false;

    // Victory Screen Parameters
    this.victoryData = {
      worldNum: 1,
      levelNum: 1,
      goldEarned: 100,
      xpEarned: 150,
      clearTime: 45,
      stars: 3
    };
  }

  showScreen(screenName, options = {}) {
    this.currentScreen = screenName;
    if (window.gameEngine && window.gameEngine.state !== 'loading') {
      window.gameEngine.state = screenName === 'pause' ? 'paused' : screenName;
    }
    if (screenName === 'victory') {
      this.victoryData = {
        worldNum: options.worldNum || 1,
        levelNum: options.levelNum || 1,
        goldEarned: options.goldEarned || 120,
        xpEarned: options.xpEarned || 180,
        clearTime: Math.floor(options.clearTime || 40),
        stars: Math.min(3, Math.max(1, options.stars || 1))
      };
    } else if (screenName === 'level_select') {
      this.selectedWorldNum = options.worldNum || this.selectedWorldNum || 1;
    }

    if (window.soundEngine) {
      if (screenName === 'main_menu') window.soundEngine.startMusic('castle');
    }
  }

  update(dt) {
    this.time += dt;
    if (this.saveNotificationTimer > 0) {
      this.saveNotificationTimer = Math.max(0, this.saveNotificationTimer - dt);
    }

    // Key Rebinding detection inside Settings menu
    if (this.rebindAction && window.pixelEngine && window.saveSystem) {
      const pe = window.pixelEngine;
      const pressedCode = Object.keys(pe.keysPressed).find(k => pe.keysPressed[k]);
      if (pressedCode) {
        if (pressedCode === 'Escape') {
          this.rebindAction = null;
        } else {
          const controls = window.saveSystem.data.settings.controls;
          if (controls) {
            // Check conflicts and swap if already bound
            for (const act in controls) {
              if (controls[act] === pressedCode && act !== this.rebindAction) {
                controls[act] = controls[this.rebindAction];
              }
            }
            controls[this.rebindAction] = pressedCode;
          }
          this.rebindAction = null;
          window.saveSystem.save();
          if (window.soundEngine && window.soundEngine.playMenuSelect) {
            window.soundEngine.playMenuSelect();
          }
        }
      }
    }
  }

  draw(ctx) {
    if (window.pixelEngine) {
      window.pixelEngine.isHomeScreen = (this.currentScreen === 'main_menu');
    }
    switch (this.currentScreen) {
      case 'main_menu':
        this.drawMainMenu(ctx);
        break;
      case 'char_select':
        this.drawCharacterSelect(ctx);
        break;
      case 'world_select':
        this.drawWorldSelect(ctx);
        break;
      case 'level_select':
        this.drawLevelSelect(ctx);
        break;
      case 'settings':
        this.drawSettings(ctx);
        break;
      case 'victory':
        this.drawVictory(ctx);
        break;
      case 'game_over':
        this.drawGameOver(ctx);
        break;
      case 'pause':
        this.drawPauseMenu(ctx);
        break;
    }
  }

  // -------------------------------------------------------------------------
  // 1. MAIN MENU: Retro-Arcade Brutalist Title Screen
  // Directly matches reference layout (media_1793596526262_eed06b6d.png):
  // - Top status bar: ■ HOGWARTS: THE LOST SPELLS | [⛃ Galleons] [★ W:L] [% CLEAR] [🔊 AUDIO]
  // - Deep cosmic midnight sky with stars, glowing full moon in upper-right
  // - Wireframe perspective ground grid & distant atmospheric mountain silhouettes
  // - Centered badge: [■ 2D MAGICAL ACTION PLATFORMER]
  // - Massive two-tone title: HOGWARTS (white) LOST SPELLS (radiant amber) with 3D drop shadow
  // - Subtitle: // THE LOST SPELLS //
  // - Centered Hero Pedestal Showcase Card: Animated wizard sprite standing on pedestal
  // - Duelist identity badge pill: [ HARRY POTTER • GRYFFINDOR ]
  // - Two Centered Primary Action Buttons:
  //     [▶ CONTINUE EXPEDITION [W1:L11]] (Vibrant Amber/Gold)
  //     [🗺 WORLD MAP] (Dark Slate Teal)
  // - Bottom Navigation Bar (4 Horizontal Pill Buttons):
  //     [✨ DUELIST ROSTER] [📖 SPELLBOOK] [🪄 WAND FORGE] [⚙ SETTINGS]
  // - Footer: © 2026 Yogesh Kumar • Hogwarts: The Lost Spells  [⛶ Fullscreen]
  // -------------------------------------------------------------------------
  drawMainMenu(ctx) {
    const t = this.time;
    const pe = window.pixelEngine;
    const save = window.saveSystem.data;
    const char = window.GAME_CHARACTERS[save.selectedCharacter] || window.GAME_CHARACTERS.harry;
    const wand = window.GAME_WANDS[save.selectedWand] || window.GAME_WANDS.phoenix;

    // -----------------------------------------------------------------------
    // A. HIGH-DEFINITION HANDCRAFTED HOGWARTS BACKGROUND OR RETRO PROCEDURAL FALLBACK
    // -----------------------------------------------------------------------
    if (window.assetManager && window.assetManager.isReady('bg_title')) {
      // 1. Draw High-Definition 16-Bit Handcrafted Hogwarts Castle & Lake Vista
      window.assetManager.draw(ctx, 'bg_title', 0, 0, 480, 270);

      // 2. Atmospheric Vignette Scrim (Ensures text & buttons have 100% crisp contrast)
      const scrim = ctx.createLinearGradient(0, 0, 0, 270);
      scrim.addColorStop(0.0, 'rgba(4, 3, 10, 0.45)');
      scrim.addColorStop(0.25, 'rgba(4, 3, 10, 0.15)');
      scrim.addColorStop(0.65, 'rgba(4, 3, 10, 0.25)');
      scrim.addColorStop(1.0, 'rgba(4, 3, 10, 0.70)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, 480, 270);

      // 3. Subtle floating starlight particle embers
      const sparkColors = ['#FCD34D', '#38BDF8', '#F472B6', '#FFFFFF'];
      for (let i = 0; i < 18; i++) {
        const px = (i * 29 + t * (7 + (i % 5))) % 480;
        const py = 50 + ((i * 19 + Math.sin(t * 1.6 + i) * 18) % 190);
        const alpha = 0.2 + 0.6 * Math.abs(Math.sin(t * 2.2 + i));
        ctx.fillStyle = sparkColors[i % sparkColors.length];
        ctx.globalAlpha = alpha;
        ctx.fillRect(px, py, 1.5, 1.5);
      }
      ctx.globalAlpha = 1.0;
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, 210);
      sky.addColorStop(0.00, '#04030A'); // Deep cosmic void
      sky.addColorStop(0.45, '#0A0718'); // Midnight navy
      sky.addColorStop(0.80, '#120D26'); // Dark cosmic twilight
      sky.addColorStop(1.00, '#1A1435'); // Horizon luminescence
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 480, 270);

      // Drifting faint cosmic nebula clouds
      ctx.fillStyle = 'rgba(76, 29, 149, 0.12)';
      ctx.beginPath();
      ctx.arc(((120 + t * 2) % 600) - 60, 90, 80, 0, Math.PI * 2);
      ctx.arc(((380 + t * 1.5) % 600) - 60, 70, 95, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling stars
      const starCoords = [
        [25, 34, 1.2, 0.2], [48, 72, 1.0, 0.8], [75, 42, 1.5, 1.4], [110, 85, 0.8, 2.1],
        [145, 30, 1.2, 0.5], [178, 55, 1.0, 1.9], [210, 38, 1.4, 2.7], [260, 48, 1.0, 1.1],
        [295, 32, 1.5, 0.3], [328, 62, 0.8, 2.4], [415, 36, 1.2, 1.7], [450, 68, 1.0, 0.9]
      ];
      for (let i = 0; i < starCoords.length; i++) {
        const [sx, sy, sz, phase] = starCoords[i];
        const pulse = 0.3 + 0.7 * Math.sin(t * 2.8 + phase * 3.14);
        ctx.fillStyle = `rgba(255, 255, 255, ${pulse.toFixed(2)})`;
        ctx.fillRect(sx, sy, sz, sz);
      }

      // Moon disc
      const moonX = 368, moonY = 56, moonR = 25;
      ctx.fillStyle = '#F3E8C8';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Distant mountains
      ctx.fillStyle = '#100D22';
      ctx.beginPath();
      ctx.moveTo(0, 206);
      ctx.lineTo(125, 174);
      ctx.lineTo(240, 178);
      ctx.lineTo(355, 170);
      ctx.lineTo(480, 185);
      ctx.lineTo(480, 206);
      ctx.lineTo(0, 206);
      ctx.closePath();
      ctx.fill();

      // Ground grid
      ctx.fillStyle = '#06050E';
      ctx.fillRect(0, 206, 480, 64);
      const gridYs = [208, 212, 218, 226, 238, 253, 270];
      for (let gy of gridYs) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.beginPath();
        ctx.moveTo(0, gy + 0.5);
        ctx.lineTo(480, gy + 0.5);
        ctx.stroke();
      }
    }

    // -----------------------------------------------------------------------
    // F. TOP STATUS BAR (■ HOGWARTS: THE LOST SPELLS | Pills)
    // -----------------------------------------------------------------------
    ctx.fillStyle = '#070611';
    ctx.fillRect(0, 0, 480, 22);
    ctx.fillStyle = '#1D1A2F';
    ctx.fillRect(0, 21, 480, 1);

    // Left Title Marker: Amber square icon + Crisp Game Title
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(16, 7, 7, 7);
    pe.drawText(ctx, 'HOGWARTS: THE LOST SPELLS', 28, 6, {
      size: 6.5,
      color: '#E2E8F0',
      bold: true
    });

    // Right Status Pills:
    const pillY = 3;
    const pillH = 15;
    let rightEdge = 464;

    // Audio Toggle Pill (Interactive!)
    const audioLabel = window.soundEngine && window.soundEngine.muted ? '🔇 MUTED' : '🔊 AUDIO';
    const audioPillW = 56;
    const audioX = rightEdge - audioPillW;
    const audioHovered = pe.mouse.x >= audioX && pe.mouse.x < audioX + audioPillW &&
                         pe.mouse.y >= pillY && pe.mouse.y < pillY + pillH;
    ctx.fillStyle = audioHovered ? '#1E293B' : '#0F172A';
    ctx.fillRect(audioX, pillY, audioPillW, pillH);
    ctx.strokeStyle = audioHovered ? '#38BDF8' : '#334155';
    ctx.strokeRect(audioX + 0.5, pillY + 0.5, audioPillW - 1, pillH - 1);
    pe.drawText(ctx, audioLabel, audioX + Math.floor(audioPillW / 2), pillY + 3, {
      align: 'center',
      size: 5.5,
      color: audioHovered ? '#38BDF8' : '#94A3B8'
    });
    if (audioHovered && pe.mouse.released) {
      if (window.soundEngine) {
        window.soundEngine.toggleMute();
        if (save.settings && save.settings.audio) {
          save.settings.audio.muted = window.soundEngine.muted;
          window.saveSystem.save();
        }
      }
    }
    rightEdge = audioX - 6;

    // Pill 2: Percentage Clear
    const totalLevels = 60;
    const currentCompleted = Math.min(totalLevels, (save.highestUnlockedWorld - 1) * 15 + save.highestUnlockedLevel);
    const clearPct = Math.round((currentCompleted / totalLevels) * 100);
    const clearPillW = 60;
    const clearX = rightEdge - clearPillW;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(clearX, pillY, clearPillW, pillH);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(clearX + 0.5, pillY + 0.5, clearPillW - 1, pillH - 1);
    pe.drawText(ctx, `${clearPct}% CLEAR`, clearX + Math.floor(clearPillW / 2), pillY + 3, {
      align: 'center',
      size: 5.5,
      color: '#38BDF8'
    });
    rightEdge = clearX - 6;

    // Pill 3: Star / Chamber Progress
    const starPillW = 54;
    const starX = rightEdge - starPillW;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(starX, pillY, starPillW, pillH);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(starX + 0.5, pillY + 0.5, starPillW - 1, pillH - 1);
    pe.drawText(ctx, `★ ${currentCompleted}/60`, starX + Math.floor(starPillW / 2), pillY + 3, {
      align: 'center',
      size: 5.5,
      color: '#FBBF24'
    });
    rightEdge = starX - 6;

    // Pill 4: Galleons Vault
    const galPillW = 54;
    const galX = rightEdge - galPillW;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(galX, pillY, galPillW, pillH);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(galX + 0.5, pillY + 0.5, galPillW - 1, pillH - 1);
    pe.drawText(ctx, `⛃ ${save.galleons}`, galX + Math.floor(galPillW / 2), pillY + 3, {
      align: 'center',
      size: 5.5,
      color: '#FCD34D'
    });

    // -----------------------------------------------------------------------
    // G. CENTERED TITLE BLOCK (Badge + Two-Tone Title + Subtitle)
    // -----------------------------------------------------------------------
    // 1. Badge Pill above title: [■ 2D MAGICAL ACTION PLATFORMER]
    const badgeW = 168;
    const badgeH = 13;
    const badgeX = Math.floor(240 - badgeW / 2);
    const badgeY = 32;
    ctx.fillStyle = '#0A0816';
    ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
    ctx.strokeStyle = '#D97706';
    ctx.strokeRect(badgeX + 0.5, badgeY + 0.5, badgeW - 1, badgeH - 1);
    pe.drawText(ctx, '■ 2D MAGICAL ACTION PLATFORMER', 240, badgeY + 2.5, {
      align: 'center',
      size: 5.5,
      color: '#F59E0B',
      bold: true
    });

    // 2. Huge Bold Two-Tone Title: "HOGWARTS" (White) + "LOST SPELLS" (Radiant Amber)
    // Matching BOUNCE (White) + BOUND (Amber) in the reference image!
    const titleY = 48;
    // Deep 3D drop shadow (rendered at +2, +2)
    pe.drawText(ctx, 'HOGWARTS', 165 + 2, titleY + 2, {
      align: 'center',
      size: 16,
      color: '#05030A',
      bold: true
    });
    pe.drawText(ctx, 'LOST SPELLS', 315 + 2, titleY + 2, {
      align: 'center',
      size: 16,
      color: '#05030A',
      bold: true
    });

    // Front Title Text
    pe.drawText(ctx, 'HOGWARTS', 165, titleY, {
      align: 'center',
      size: 16,
      color: '#FFFFFF',
      bold: true
    });
    pe.drawText(ctx, 'LOST SPELLS', 315, titleY, {
      align: 'center',
      size: 16,
      color: '#F59E0B',
      bold: true
    });

    // 3. Subtitle: // THE LOST SPELLS //
    pe.drawText(ctx, '// THE LOST SPELLS //', 240, 72, {
      align: 'center',
      size: 6.5,
      color: '#38BDF8',
      bold: true
    });

    // -----------------------------------------------------------------------
    // H. CENTERED HERO SHOWCASE PEDESTAL (Matching Reference Character Box)
    // -----------------------------------------------------------------------
    const pedBoxW = 66;
    const pedBoxH = 62;
    const pedBoxX = Math.floor(240 - pedBoxW / 2); // 207
    const pedBoxY = 88;

    // Outer Container Frame
    ctx.fillStyle = '#080614';
    ctx.fillRect(pedBoxX, pedBoxY, pedBoxW, pedBoxH);
    ctx.strokeStyle = '#272242';
    ctx.lineWidth = 1;
    ctx.strokeRect(pedBoxX + 0.5, pedBoxY + 0.5, pedBoxW - 1, pedBoxH - 1);

    // Inner Corner Rivets
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(pedBoxX + 1, pedBoxY + 1, 2, 2);
    ctx.fillRect(pedBoxX + pedBoxW - 3, pedBoxY + 1, 2, 2);
    ctx.fillRect(pedBoxX + 1, pedBoxY + pedBoxH - 3, 2, 2);
    ctx.fillRect(pedBoxX + pedBoxW - 3, pedBoxY + pedBoxH - 3, 2, 2);

    // Pedestal floor platform & warm spotlight
    const spotGrad = ctx.createRadialGradient(240, 142, 4, 240, 142, 24);
    spotGrad.addColorStop(0, 'rgba(245, 158, 11, 0.45)');
    spotGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(240, 142, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone Pedestal Step
    ctx.fillStyle = '#342D4C';
    ctx.fillRect(218, 141, 44, 4);
    ctx.fillStyle = '#5A4E7E';
    ctx.fillRect(218, 140, 44, 1);
    ctx.fillStyle = '#1D182E';
    ctx.fillRect(218, 145, 44, 1);

    // Animated Hero Sprite standing on pedestal
    const pSprite = window.spriteEngine.getCharacterSprite(char.id, 1, 'idle', Math.floor(t * 4), save.selectedWand);
    ctx.drawImage(pSprite, 0, 0, 48, 48, 216, 94, 48, 48);

    // Floating subtle magical embers rising from pedestal
    for (let i = 0; i < 3; i++) {
      const eLife = (t * 2.0 + i * 0.7) % 1.5;
      const ex = 224 + i * 16 + Math.sin(t * 3 + i) * 3;
      const ey = 140 - eLife * 32;
      ctx.fillStyle = `rgba(252, 211, 77, ${(1 - eLife / 1.5).toFixed(2)})`;
      ctx.fillRect(ex, ey, 1.5, 1.5);
    }

    // Name Badge Pill under pedestal: [ HARRY POTTER • GRYFFINDOR ]
    const namePillW = 158;
    const namePillH = 15;
    const namePillX = Math.floor(240 - namePillW / 2);
    const namePillY = 155;
    ctx.fillStyle = '#080614';
    ctx.fillRect(namePillX, namePillY, namePillW, namePillH);
    ctx.strokeStyle = '#383056';
    ctx.strokeRect(namePillX + 0.5, namePillY + 0.5, namePillW - 1, namePillH - 1);
    pe.drawText(ctx, `${char.name.toUpperCase()} • ${char.house.toUpperCase()}`, 240, namePillY + 3.5, {
      align: 'center',
      size: 6,
      color: '#FCD34D',
      bold: true
    });

    // -----------------------------------------------------------------------
    // I. KEYBOARD NAVIGATION LOGIC (6 Interactive Elements)
    // 0: Continue Expedition | 1: World Map
    // 2: Duelist Roster | 3: Spellbook | 4: Wand Forge | 5: Settings
    // -----------------------------------------------------------------------
    if (pe.keysPressed['ArrowLeft'] || pe.keysPressed['KeyA']) {
      if (this.mainMenuSelection === 1) this.mainMenuSelection = 0;
      else if (this.mainMenuSelection >= 3) this.mainMenuSelection--;
      if (window.soundEngine && window.soundEngine.playMenuHover) window.soundEngine.playMenuHover();
    } else if (pe.keysPressed['ArrowRight'] || pe.keysPressed['KeyD']) {
      if (this.mainMenuSelection === 0) this.mainMenuSelection = 1;
      else if (this.mainMenuSelection >= 2 && this.mainMenuSelection < 5) this.mainMenuSelection++;
      if (window.soundEngine && window.soundEngine.playMenuHover) window.soundEngine.playMenuHover();
    } else if (pe.keysPressed['ArrowDown'] || pe.keysPressed['KeyS']) {
      if (this.mainMenuSelection < 2) {
        this.mainMenuSelection = this.mainMenuSelection === 0 ? 2 : 4;
        if (window.soundEngine && window.soundEngine.playMenuHover) window.soundEngine.playMenuHover();
      }
    } else if (pe.keysPressed['ArrowUp'] || pe.keysPressed['KeyW']) {
      if (this.mainMenuSelection >= 2) {
        this.mainMenuSelection = this.mainMenuSelection <= 3 ? 0 : 1;
        if (window.soundEngine && window.soundEngine.playMenuHover) window.soundEngine.playMenuHover();
      }
    }
    const triggerSelected = pe.keysPressed['Enter'] || pe.keysPressed['Space'];

    // -----------------------------------------------------------------------
    // J. TWO PRIMARY ACTION BUTTONS (Centered Side-by-Side below character)
    // -----------------------------------------------------------------------
    const actY = 177;
    const actH = 26;

    // 1. CONTINUE EXPEDITION (Radiant Amber - Matching Left Orange Button)
    const contX = 100;
    const contW = 160;
    const contHovered = pe.mouse.x >= contX && pe.mouse.x < contX + contW &&
                        pe.mouse.y >= actY && pe.mouse.y < actY + actH;
    const contSelected = this.mainMenuSelection === 0 || contHovered;
    if (contHovered && this.mainMenuSelection !== 0) this.mainMenuSelection = 0;

    // Amber button body
    ctx.fillStyle = contSelected ? '#FBBF24' : '#F59E0B';
    ctx.fillRect(contX, actY, contW, actH);
    ctx.strokeStyle = contSelected ? '#FEF08A' : '#D97706';
    ctx.lineWidth = contSelected ? 2 : 1;
    ctx.strokeRect(contX + 0.5, actY + 0.5, contW - 1, actH - 1);

    // Glowing Cursor indicator if selected
    if (contSelected) {
      const curPulse = Math.sin(t * 6) * 2;
      pe.drawText(ctx, '▶', contX - 10 + curPulse, actY + 9, { size: 7, color: '#FCD34D', shadow: true });
    }

    // Play icon + Button label
    const contText = `CONTINUE EXPEDITION [W${save.highestUnlockedWorld}:L${save.highestUnlockedLevel}]`;
    pe.drawText(ctx, `▶ ${contText}`, contX + Math.floor(contW / 2), actY + 8, {
      align: 'center',
      size: 6.5,
      color: '#0A0600',
      bold: true,
      shadow: false
    });

    if ((contHovered && pe.mouse.released) || (this.mainMenuSelection === 0 && triggerSelected)) {
      if (window.soundEngine) window.soundEngine.playVictory();
      window.gameEngine.startGameplay(save.highestUnlockedWorld, save.highestUnlockedLevel);
      return;
    }

    // 2. WORLD MAP (Dark Slate Teal - Matching Right Slate Button)
    const mapX = 268;
    const mapW = 112;
    const mapHovered = pe.mouse.x >= mapX && pe.mouse.x < mapX + mapW &&
                      pe.mouse.y >= actY && pe.mouse.y < actY + actH;
    const mapSelected = this.mainMenuSelection === 1 || mapHovered;
    if (mapHovered && this.mainMenuSelection !== 1) this.mainMenuSelection = 1;

    ctx.fillStyle = mapSelected ? '#2A3B52' : '#1E293B';
    ctx.fillRect(mapX, actY, mapW, actH);
    ctx.strokeStyle = mapSelected ? '#38BDF8' : '#334155';
    ctx.lineWidth = mapSelected ? 2 : 1;
    ctx.strokeRect(mapX + 0.5, actY + 0.5, mapW - 1, actH - 1);

    pe.drawText(ctx, '🗺 WORLD MAP', mapX + Math.floor(mapW / 2), actY + 8, {
      align: 'center',
      size: 6.5,
      color: mapSelected ? '#38BDF8' : '#E2E8F0',
      bold: true
    });

    if ((mapHovered && pe.mouse.released) || (this.mainMenuSelection === 1 && triggerSelected)) {
      if (window.soundEngine) window.soundEngine.playMenuSelect();
      this.showScreen('world_select');
      return;
    }

    // -----------------------------------------------------------------------
    // K. BOTTOM NAVIGATION BAR (Horizontal Row of 4 Sleek Pill Buttons)
    // [ 🧙 DUELIST ROSTER ]  [ 📖 SPELLBOOK ]  [ 🪄 WAND FORGE ]  [ ⚙ SETTINGS ]
    // -----------------------------------------------------------------------
    const navY = 218;
    const navH = 21;
    const navItems = [
      { id: 'roster', label: 'DUELIST ROSTER', icon: '✨', x: 38, w: 98, action: () => this.showScreen('char_select') },
      { id: 'spellbook', label: 'SPELLBOOK', icon: '📖', x: 142, w: 94, action: () => window.canvasSpellbook.open('spells') },
      { id: 'wandforge', label: 'WAND FORGE', icon: '🪄', x: 242, w: 94, action: () => window.canvasSpellbook.open('wands') },
      { id: 'settings', label: 'SETTINGS', icon: '⚙', x: 342, w: 98, action: () => this.showScreen('settings') }
    ];

    navItems.forEach((btn, idx) => {
      const selIdx = idx + 2;
      const isHovered = pe.mouse.x >= btn.x && pe.mouse.x < btn.x + btn.w &&
                        pe.mouse.y >= navY && pe.mouse.y < navY + navH;
      const isSelected = this.mainMenuSelection === selIdx || isHovered;
      if (isHovered && this.mainMenuSelection !== selIdx) this.mainMenuSelection = selIdx;

      // Dark translucent slate pill body
      ctx.fillStyle = isSelected ? '#1E293B' : '#0B0F19';
      ctx.fillRect(btn.x, navY, btn.w, navH);
      ctx.strokeStyle = isSelected ? '#38BDF8' : '#273549';
      ctx.lineWidth = isSelected ? 1.5 : 1;
      ctx.strokeRect(btn.x + 0.5, navY + 0.5, btn.w - 1, navH - 1);

      // Icon & Label
      pe.drawText(ctx, `${btn.icon} ${btn.label}`, btn.x + Math.floor(btn.w / 2), navY + 6, {
        align: 'center',
        size: 5.5,
        color: isSelected ? '#FFE169' : '#CBD5E1',
        bold: true
      });

      if ((isHovered && pe.mouse.released) || (this.mainMenuSelection === selIdx && triggerSelected)) {
        if (window.soundEngine) window.soundEngine.playMenuSelect();
        btn.action();
      }
    });

    // -----------------------------------------------------------------------
    // L. FOOTER (© 2026 Yogesh Kumar • Hogwarts: The Lost Spells)
    // -----------------------------------------------------------------------
    const footerY = 252;
    pe.drawText(ctx, '© 2026 Yogesh Kumar • Hogwarts: The Lost Spells', 240, footerY + 2, {
      align: 'center',
      size: 5.5,
      color: '#64748B'
    });
  }

  // -------------------------------------------------------------------------
  // 2. HEROIC CHARACTER SELECTION
  // Zero undefined values, no overflowing titles, guaranteed room for Special Lore & Buttons.
  // -------------------------------------------------------------------------
  drawCharacterSelect(ctx) {
    const pe = window.pixelEngine;
    const save = window.saveSystem.data;
    const allChars = Object.values(window.GAME_CHARACTERS);
    const currentChar = window.GAME_CHARACTERS[this.selectedCharId] || allChars[0];

    // Background Container
    pe.drawPixelBox(ctx, 10, 10, 460, 250, 'gold');

    pe.drawText(ctx, 'SELECT YOUR WIZARD DUELIST', 240, 20, { align: 'center', size: 9, color: '#FFE169' });

    if (pe.drawButton(ctx, 20, 18, 55, 16, '< BACK', { size: 6 })) {
      this.showScreen('main_menu');
      return;
    }

    // Left: Character Roster Grid (6 Heroes)
    const listX = 22;
    let listY = 42;
    allChars.forEach(char => {
      const isSelected = char.id === this.selectedCharId;
      const isEquipped = char.id === save.selectedCharacter;
      const btnStyle = isSelected ? 'primary' : 'gold';
      const label = `${isEquipped ? '★ ' : ''}${char.name}`;

      if (pe.drawButton(ctx, listX, listY, 142, 27, label, { style: btnStyle, size: 6 })) {
        this.selectedCharId = char.id;
      }
      listY += 32;
    });

    // Right: Character Showcase Card (Generous width & height with zero bleed)
    const cardX = 174;
    const cardY = 42;
    const cardW = 288;
    const cardH = 210;
    pe.drawPixelBox(ctx, cardX, cardY, cardW, cardH, 'dark');

    // Animated Character Preview (48x48 sprite rendered at 60x60)
    const frame = Math.floor(this.time * 6);
    const wandId = save.selectedWand || 'phoenix';
    const pSprite = window.spriteEngine.getCharacterSprite(currentChar.id, 1, 'cast', frame, wandId);
    ctx.drawImage(pSprite, 0, 0, 48, 48, cardX + 14, cardY + 12, 60, 60);

    // Hero Name & House Badge (Positioned cleanly to the right of the sprite)
    const textStartX = cardX + 82;
    const maxHeaderW = cardW - 94; // 194px wide

    const cTitle = pe.truncateText(ctx, currentChar.name.toUpperCase(), maxHeaderW, 8.5);
    pe.drawText(ctx, cTitle, textStartX, cardY + 10, { size: 8.5, color: '#FFE169' });

    const cSub = pe.truncateText(ctx, `${currentChar.house.toUpperCase()} • ${currentChar.title.toUpperCase()}`, maxHeaderW, 6.5);
    pe.drawText(ctx, cSub, textStartX, cardY + 23, { size: 6.5, color: currentChar.accentColor || '#38BDF8' });

    // Official Character Description (Guaranteed 100% defined in characters.js, NEVER undefined!)
    const charDesc = currentChar.description || currentChar.bio || 'Skilled combatant in magical dueling and ancient spellcraft.';
    pe.drawWrappedText(ctx, `"${charDesc}"`, textStartX, cardY + 36, maxHeaderW, 9.5, { size: 6, color: '#CBD5E1', maxLines: 2 });

    // Stat Meters (Clean Combat Stats)
    const statsY = cardY + 68;
    const stats = [
      { name: 'VITALITY (HP)', val: currentChar.stats.hp, max: 140, col1: '#EF4444', col2: '#B91C1C' },
      { name: 'MAGIC POWER', val: Math.floor(currentChar.stats.spellPower * 80), max: 120, col1: '#F59E0B', col2: '#D97706' },
      { name: 'COOLDOWN HASTE', val: Math.floor((1.2 - (currentChar.stats.cooldownMod || 0.8)) * 100), max: 100, col1: '#38BDF8', col2: '#0284C7' },
      { name: 'SPEED & DODGE', val: Math.floor(currentChar.stats.speed * 20), max: 100, col1: '#10B981', col2: '#047857' }
    ];

    stats.forEach((st, idx) => {
      const sy = statsY + idx * 15;
      pe.drawText(ctx, st.name, cardX + 16, sy, { size: 6.5, color: '#CBD5E1' });
      pe.drawProgressBar(ctx, cardX + 130, sy, 142, 8, st.val, st.max, st.col1, st.col2);
    });

    // Special Ability Box (Dedicated framed container, height: 40)
    const specY = cardY + 132;
    const specH = 40;
    pe.drawPixelBox(ctx, cardX + 14, specY, cardW - 28, specH, 'dark');

    const specName = (currentChar.special && currentChar.special.name) ? currentChar.special.name.toUpperCase() : 'HEROIC SURGE';
    pe.drawText(ctx, `✦ SPECIAL [F]: ${specName}`, cardX + 22, specY + 4, { size: 6.5, color: '#FCD34D' });

    // Official Special Ability Description (using desc property from characters.js!)
    const specDesc = (currentChar.special && (currentChar.special.desc || currentChar.special.description))
      ? (currentChar.special.desc || currentChar.special.description)
      : 'Unleashes innate wizarding potential in combat.';
    pe.drawWrappedText(ctx, specDesc, cardX + 22, specY + 15, cardW - 44, 9, { size: 6, color: '#CBD5E1', maxLines: 2 });

    // Choose Button (Padded inside bottom area with generous clearance)
    const isCurrent = save.selectedCharacter === currentChar.id;
    const btnLabel = isCurrent ? '✓ CURRENTLY CHOSEN' : 'CHOOSE AS DUELIST';
    const btnW = 210;
    const btnH = 22;
    const btnX = cardX + Math.floor((cardW - btnW) / 2);
    const btnY = cardY + 178;

    if (pe.drawButton(ctx, btnX, btnY, btnW, btnH, btnLabel, { style: isCurrent ? 'secondary' : 'primary', size: 7 })) {
      window.saveSystem.setSelectedCharacter(currentChar.id);
      window.soundEngine.playVictory();
    }
  }

  // -------------------------------------------------------------------------
  // 3. WORLD SELECTION (Enchanted Realms)
  // -------------------------------------------------------------------------
  drawWorldSelect(ctx) {
    const pe = window.pixelEngine;
    pe.drawPixelBox(ctx, 15, 15, 450, 240, 'gold');

    if (window.assetManager && window.assetManager.isReady('bg_marauders_map')) {
      window.assetManager.draw(ctx, 'bg_marauders_map', 18, 18, 444, 234, 0.35);
    }

    pe.drawText(ctx, 'SELECT ENCHANTED REALM', 240, 24, { align: 'center', size: 9, color: '#FFE169' });
    if (pe.drawButton(ctx, 25, 22, 55, 16, '< BACK', { size: 6 })) {
      this.showScreen('main_menu');
      return;
    }

    const worlds = window.GAME_WORLDS;
    const highestW = window.saveSystem.data.highestUnlockedWorld;

    const startY = 54;
    const cardH = 44;
    worlds.forEach((w, idx) => {
      const wy = startY + idx * 48;
      const isUnlocked = w.number <= highestW;
      const style = isUnlocked ? (w.number === this.selectedWorldNum ? 'primary' : 'gold') : 'dark';

      pe.drawPixelBox(ctx, 35, wy, 410, cardH, style);

      const titleColor = isUnlocked ? '#FFE169' : '#64748B';
      pe.drawText(ctx, `WORLD ${w.number}: ${w.name.toUpperCase()}`, 48, wy + 6, { size: 8, color: titleColor });
      
      // Bounded text that NEVER runs into the right-hand action buttons
      const descStr = pe.truncateText(ctx, w.description, 270, 7);
      pe.drawText(ctx, descStr, 48, wy + 18, { size: 7, color: '#94A3B8' });

      pe.drawText(ctx, `15 STAGES • BOSS: ${w.levels[14].bossName || 'ARCH-FOE'}`, 48, wy + 30, { size: 7, color: '#F59E0B' });

      if (isUnlocked) {
        if (pe.drawButton(ctx, 345, wy + 11, 85, 22, 'EXPLORE ▶', { style: 'primary', size: 7 })) {
          this.selectedWorldNum = w.number;
          this.showScreen('level_select', { worldNum: w.number });
        }
      } else {
        ctx.fillStyle = '#110E1B';
        ctx.fillRect(345, wy + 11, 85, 22);
        ctx.strokeStyle = '#475569';
        ctx.strokeRect(345.5, wy + 11.5, 84, 21);
        pe.drawText(ctx, '🔒 LOCKED', 387, wy + 22, { align: 'center', baseline: 'middle', size: 7, color: '#EF4444' });
      }
    });
  }

  // -------------------------------------------------------------------------
  // 4. AUTHENTIC HOGWARTS MARAUDER'S EXPEDITION ADVENTURE MAP
  // Transforms the previous sterile table into an illustrated parchment adventure map!
  // Features winding ink footprints, checkpoint waypoints, boss encounters & chamber inspector.
  // -------------------------------------------------------------------------
  drawLevelSelect(ctx) {
    const pe = window.pixelEngine;
    const wNum = this.selectedWorldNum;
    const worldData = window.GAME_WORLDS.find(w => w.number === wNum) || window.GAME_WORLDS[0];

    // 1. Vintage Parchment Map Canvas
    pe.drawPixelBox(ctx, 14, 14, 452, 242, 'parchment');

    if (window.assetManager && window.assetManager.isReady('bg_marauders_map')) {
      window.assetManager.draw(ctx, 'bg_marauders_map', 16, 16, 448, 238, 0.45);
    }

    // Subtle Cartographic Grid Lines
    ctx.strokeStyle = 'rgba(120, 80, 40, 0.15)';
    ctx.lineWidth = 1;
    for (let gx = 30; gx < 450; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx, 44); ctx.lineTo(gx, 204); ctx.stroke();
    }
    for (let gy = 50; gy < 200; gy += 35) {
      ctx.beginPath(); ctx.moveTo(25, gy); ctx.lineTo(455, gy); ctx.stroke();
    }

    // Top Navigation & Banner
    if (pe.drawButton(ctx, 22, 20, 58, 16, '< REALMS', { size: 7 })) {
      this.showScreen('world_select');
      return;
    }

    pe.drawText(ctx, `MARAUDER'S MAP: ${worldData.name.toUpperCase()}`, 240, 22, {
      align: 'center',
      size: 7,
      color: '#780000',
      shadow: false
    });

    // 2. Compute Serpentine Winding Node Coordinates (15 Stages)
    // Row 1 (L1 -> L5 BOSS): Left to Right
    // Row 2 (L10 BOSS <- L6): Right to Left
    // Row 3 (L11 -> L15 FINAL BOSS): Left to Right
    const nodeCoords = [];
    const xs = [58, 136, 214, 292, 370];
    const yRows = [64, 114, 164];

    // Row 1 (Levels 1 to 5)
    for (let c = 0; c < 5; c++) nodeCoords.push({ x: xs[c], y: yRows[0], level: c + 1 });
    // Row 2 (Levels 6 to 10 in reverse serpentine)
    for (let c = 0; c < 5; c++) nodeCoords.push({ x: xs[4 - c], y: yRows[1], level: c + 6 });
    // Row 3 (Levels 11 to 15)
    for (let c = 0; c < 5; c++) nodeCoords.push({ x: xs[c], y: yRows[2], level: c + 11 });

    // 3. Draw Connecting Ink Trails & Footprints
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);

    for (let i = 0; i < 14; i++) {
      const p1 = nodeCoords[i];
      const p2 = nodeCoords[i + 1];
      ctx.beginPath();
      if (i === 4 || i === 9) {
        // Curve linking snake turns
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(p1.x + 35, (p1.y + p2.y) / 2, p2.x, p2.y);
      } else {
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]); // Reset dash

    // 4. Draw Waypoint Nodes
    const highestLevel = window.saveSystem.data.highestUnlockedLevel;
    const highestWorld = window.saveSystem.data.highestUnlockedWorld;

    nodeCoords.forEach(node => {
      const i = node.level;
      const isUnlocked = window.saveSystem.isLevelUnlocked(wNum, i);
      const isBoss = i === 5 || i === 10 || i === 15;
      const isSelected = this.selectedLevelNum === i;
      const stars = window.saveSystem.getLevelStars(wNum, i);
      const r = isBoss ? 15 : 12;

      // Pulsing Selected Aura
      if (isSelected) {
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Waypoint Disc
      ctx.fillStyle = isUnlocked ? (isBoss ? '#780000' : '#FFF3B0') : '#94A3B8';
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isUnlocked ? '#8B5A2B' : '#475569';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Node Label
      if (isUnlocked) {
        if (isBoss) {
          pe.drawText(ctx, i === 15 ? '💀' : '👑', node.x, node.y - 5, { align: 'center', size: 8, shadow: false });
        } else {
          pe.drawText(ctx, `${i}`, node.x, node.y - 4, { align: 'center', size: 7, color: '#3E2723', shadow: false });
        }

        // Stars badge below node
        const starStr = stars >= 3 ? '★★★' : (stars >= 2 ? '★★☆' : (stars >= 1 ? '★☆☆' : '☆☆☆'));
        pe.drawMicroText(ctx, starStr, node.x, node.y + r + 2, {
          align: 'center',
          color: stars > 0 ? '#B45309' : '#64748B',
          shadow: false
        });
      } else {
        // Handcrafted crisp pixel padlock
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(node.x - 4, node.y - 1, 8, 7);
        ctx.fillStyle = '#475569';
        ctx.fillRect(node.x - 3, node.y - 4, 6, 4);
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(node.x - 2, node.y - 3, 4, 3);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(node.x - 1, node.y + 1, 2, 3);
      }

      // Mouse Click Node Selection
      const dist = Math.hypot(pe.mouse.x - node.x, pe.mouse.y - node.y);
      if (dist <= r + 4 && pe.mouse.released) {
        if (isUnlocked) {
          this.selectedLevelNum = i;
          try { if (window.soundEngine && window.soundEngine.playMenuSelect) window.soundEngine.playMenuSelect(); } catch(e){}
        }
      }
    });

    // 5. Selected Chamber Inspector Scroll Card (Bottom Shelf)
    const insX = 22;
    const insY = 206;
    const insW = 436;
    const insH = 42;

    pe.drawPixelBox(ctx, insX, insY, insW, insH, 'dark');

    const selI = this.selectedLevelNum || 1;
    const levelInfo = worldData.levels[selI - 1] || worldData.levels[0];
    const isBossChamber = selI === 5 || selI === 10 || selI === 15;
    const chamberStars = window.saveSystem.getLevelStars(wNum, selI);
    const starLabel = chamberStars >= 3 ? '★★★ (OUTSTANDING)' : (chamberStars >= 2 ? '★★☆ (EXCEEDS)' : (chamberStars >= 1 ? '★☆☆ (ACCEPTABLE)' : '☆☆☆ (UNATTEMPTED)'));

    // Chamber Name & Details (Left aligned inside card with safe padding)
    const title = pe.truncateText(ctx, `CHAMBER ${selI}: ${levelInfo.name.toUpperCase()}`, insW - 155, 8);
    pe.drawText(ctx, title, insX + 12, insY + 6, { size: 8, color: isBossChamber ? '#FF6B6B' : '#FFE169' });

    const statsLine = pe.truncateText(ctx, `PAR: ${levelInfo.parTime}S  •  RATING: ${starLabel}`, insW - 155, 7);
    pe.drawText(ctx, statsLine, insX + 12, insY + 22, { size: 7, color: '#94A3B8' });

    // Enter Chamber Action Button (Padded inside right card edge)
    const isLevelPlayable = window.saveSystem.isLevelUnlocked(wNum, selI);
    if (isLevelPlayable) {
      if (pe.drawButton(ctx, insX + insW - 138, insY + 9, 126, 24, 'ENTER CHAMBER ▶', { style: 'primary', size: 7 })) {
        window.gameEngine.startGameplay(wNum, selI);
      }
    } else {
      ctx.fillStyle = '#1A1528';
      ctx.fillRect(insX + insW - 138, insY + 9, 126, 24);
      pe.drawText(ctx, 'LOCKED', insX + insW - 75, insY + 15, { align: 'center', size: 7, color: '#64748B' });
    }
  }

  // -------------------------------------------------------------------------
  // 5. IN-CANVAS SETTINGS & PREFERENCES SYSTEM
  // Complete 6-tab suite: DISPLAY, AUDIO, GAMEPLAY, KEYBOARD, TOUCH, SAVE & SYSTEM
  // -------------------------------------------------------------------------
  drawSettings(ctx) {
    const pe = window.pixelEngine;
    const save = window.saveSystem.data;
    if (!save.settings) save.settings = window.saveSystem.getDefaultData().settings;
    if (!save.settings.display) save.settings.display = window.saveSystem.getDefaultData().settings.display;
    if (!save.settings.audio) save.settings.audio = window.saveSystem.getDefaultData().settings.audio;
    if (!save.settings.gameplay) save.settings.gameplay = window.saveSystem.getDefaultData().settings.gameplay;
    if (!save.settings.controls) save.settings.controls = window.saveSystem.getDefaultData().settings.controls;
    if (!save.settings.touch) save.settings.touch = window.saveSystem.getDefaultData().settings.touch;
    if (!save.settings.accessibility) save.settings.accessibility = window.saveSystem.getDefaultData().settings.accessibility;

    // Master Container
    pe.drawPixelBox(ctx, 16, 10, 448, 250, 'gold');

    // Header & Navigation
    if (pe.drawButton(ctx, 24, 15, 52, 16, '< BACK', { size: 6 })) {
      this.rebindAction = null;
      this.showScreen('main_menu');
      return;
    }
    pe.drawText(ctx, 'MAGICAL SETTINGS & PREFERENCES', 240, 16, { align: 'center', size: 8.5, color: '#FFE169' });

    // 6 Category Tabs
    const tabs = [
      { id: 'display', label: 'DISPLAY' },
      { id: 'audio', label: 'AUDIO' },
      { id: 'gameplay', label: 'GAMEPLAY' },
      { id: 'keyboard', label: 'KEYBOARD' },
      { id: 'touch', label: 'TOUCH' },
      { id: 'save', label: 'SYSTEM' }
    ];

    const tabW = 68;
    const tabH = 17;
    const tabStartX = 20;
    const tabY = 34;
    const tabGap = 4;

    for (let i = 0; i < tabs.length; i++) {
      const tab = tabs[i];
      const isTabActive = this.settingsTab === tab.id;
      const tx = tabStartX + i * (tabW + tabGap);
      if (pe.drawButton(ctx, tx, tabY, tabW, tabH, tab.label, {
        style: isTabActive ? 'primary' : 'gold',
        size: 5.5
      })) {
        this.settingsTab = tab.id;
        this.rebindAction = null;
      }
    }

    // Tab Contents Divider
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 54.5);
    ctx.lineTo(460, 54.5);
    ctx.stroke();

    // -----------------------------------------------------------------------
    // TAB 1: DISPLAY SETTINGS
    // -----------------------------------------------------------------------
    if (this.settingsTab === 'display') {
      const d = save.settings.display;
      const isFs = typeof document !== 'undefined' && !!document.fullscreenElement;

      // Fullscreen Toggle
      if (pe.drawButton(ctx, 30, 62, 420, 22, `FULLSCREEN MODE: ${isFs ? 'ACTIVE [ENTER TO EXIT]' : 'WINDOWED [CLICK TO EXPAND]'}`, { size: 6.5, icon: '🖥️' })) {
        pe.toggleFullscreen();
      }

      // Aspect Ratio Toggle
      const isFill = d.aspectRatio === 'fill';
      if (pe.drawButton(ctx, 30, 88, 420, 22, `ASPECT RATIO: ${isFill ? 'FILL VIEWPORT (STRETCHED)' : '16:9 LETTERBOX (CRISP BORDERS)'}`, { size: 6.5, icon: '📐' })) {
        d.aspectRatio = isFill ? '16:9' : 'fill';
        pe.resize();
        window.saveSystem.save();
      }

      // Pixel Scaling Toggle
      const isSharp = d.pixelScaling === 'sharp';
      if (pe.drawButton(ctx, 30, 114, 420, 22, `PIXEL SCALING: ${isSharp ? 'RETRO SHARP (NEAREST-NEIGHBOR)' : 'BILINEAR SMOOTH (INTERPOLATED)'}`, { size: 6.5, icon: '🔍' })) {
        d.pixelScaling = isSharp ? 'smooth' : 'sharp';
        pe.applyDisplaySettings();
        window.saveSystem.save();
      }

      // Brightness Adjustment Stepper
      pe.drawPixelBox(ctx, 30, 140, 420, 28, 'dark');
      pe.drawText(ctx, `SCREEN BRIGHTNESS: ${d.brightness}%`, 44, 149, { size: 6.5, color: '#FFE169' });

      if (pe.drawButton(ctx, 260, 143, 44, 22, '- 10%', { size: 6 })) {
        d.brightness = Math.max(70, d.brightness - 10);
        pe.applyDisplaySettings();
        window.saveSystem.save();
      }
      if (pe.drawButton(ctx, 310, 143, 50, 22, 'RESET', { size: 6 })) {
        d.brightness = 100;
        pe.applyDisplaySettings();
        window.saveSystem.save();
      }
      if (pe.drawButton(ctx, 366, 143, 44, 22, '+ 10%', { size: 6 })) {
        d.brightness = Math.min(140, d.brightness + 10);
        pe.applyDisplaySettings();
        window.saveSystem.save();
      }

      // Hardware VSync Note
      pe.drawPixelBox(ctx, 30, 174, 420, 36, 'dark');
      pe.drawText(ctx, 'REFRESH PACING: 60 FPS (VSYNC SYNCHRONIZED)', 44, 182, { size: 6.5, color: '#38BDF8' });
      pe.drawText(ctx, 'Directly locks canvas rendering to display hardware clock for zero screen tearing.', 44, 194, { size: 5.5, color: '#94A3B8' });
    }

    // -----------------------------------------------------------------------
    // TAB 2: AUDIO SETTINGS
    // -----------------------------------------------------------------------
    else if (this.settingsTab === 'audio') {
      const a = save.settings.audio;

      const drawSliderRow = (label, propName, y) => {
        pe.drawPixelBox(ctx, 30, y, 420, 26, 'dark');
        const val = Math.round((a[propName] || 0) * 100);
        pe.drawText(ctx, `${label}: ${val}%`, 44, y + 8, { size: 6.5, color: '#FFE169' });

        if (pe.drawButton(ctx, 280, y + 3, 40, 20, '- 10%', { size: 6 })) {
          a[propName] = Math.max(0, Math.round((a[propName] - 0.1) * 10) / 10);
          if (window.soundEngine) window.soundEngine.applySettings(a);
          window.saveSystem.save();
        }
        if (pe.drawButton(ctx, 326, y + 3, 40, 20, '100%', { size: 6 })) {
          a[propName] = 1.0;
          if (window.soundEngine) window.soundEngine.applySettings(a);
          window.saveSystem.save();
        }
        if (pe.drawButton(ctx, 372, y + 3, 40, 20, '+ 10%', { size: 6 })) {
          a[propName] = Math.min(1, Math.round((a[propName] + 0.1) * 10) / 10);
          if (window.soundEngine) window.soundEngine.applySettings(a);
          window.saveSystem.save();
        }
      };

      drawSliderRow('MASTER VOLUME', 'masterVolume', 62);
      drawSliderRow('ORCHESTRAL MUSIC', 'musicVolume', 92);
      drawSliderRow('SOUND EFFECTS', 'sfxVolume', 122);
      drawSliderRow('AMBIENT WINDS', 'ambientVolume', 152);

      // Mute Toggle & Test Magic SFX
      if (pe.drawButton(ctx, 30, 184, 204, 24, `AUDIO MUTE: ${a.muted ? 'MUTED [X]' : 'ACTIVE [✓]'}`, {
        style: a.muted ? 'gold' : 'primary',
        size: 6.5
      })) {
        a.muted = !a.muted;
        if (window.soundEngine) window.soundEngine.applySettings(a);
        window.saveSystem.save();
      }

      if (pe.drawButton(ctx, 246, 184, 204, 24, '🪄 TEST MAGIC SOUNDS', { style: 'primary', size: 6.5 })) {
        if (window.soundEngine) window.soundEngine.playSampleSound();
      }
    }

    // -----------------------------------------------------------------------
    // TAB 3: GAMEPLAY SETTINGS
    // -----------------------------------------------------------------------
    else if (this.settingsTab === 'gameplay') {
      const g = save.settings.gameplay;

      // Difficulty Selector
      const diffLabel = g.difficulty === 'easy' ? 'EASY (0.75x ENEMY DAMAGE)' : (g.difficulty === 'hard' ? 'HARD (1.4x ENEMY DAMAGE)' : 'NORMAL (STANDARD COMBAT)');
      if (pe.drawButton(ctx, 30, 62, 420, 22, `DIFFICULTY: ${diffLabel}`, { size: 6.5, icon: '⚔️' })) {
        g.difficulty = g.difficulty === 'easy' ? 'normal' : (g.difficulty === 'normal' ? 'hard' : 'easy');
        window.saveSystem.save();
      }

      // Combat Screen Shake
      if (pe.drawButton(ctx, 30, 87, 420, 22, `COMBAT SCREEN SHAKE: ${g.screenShake ? 'ENABLED [✓]' : 'DISABLED [X]'}`, { size: 6.5, icon: '💥' })) {
        g.screenShake = !g.screenShake;
        save.settings.screenShake = g.screenShake;
        window.saveSystem.save();
      }

      // Shake Intensity
      if (pe.drawButton(ctx, 30, 112, 420, 22, `SHAKE INTENSITY: ${g.cameraShakeIntensity.toUpperCase()}`, { size: 6.5, icon: '📳' })) {
        g.cameraShakeIntensity = g.cameraShakeIntensity === 'low' ? 'medium' : (g.cameraShakeIntensity === 'medium' ? 'high' : 'low');
        window.saveSystem.save();
      }

      // Floating Damage Numbers
      if (pe.drawButton(ctx, 30, 137, 420, 22, `DAMAGE NUMBERS: ${g.damageNumbers ? 'VISIBLE [✓]' : 'HIDDEN [X]'}`, { size: 6.5, icon: '🔢' })) {
        g.damageNumbers = !g.damageNumbers;
        window.saveSystem.save();
      }

      // Particle Density
      if (pe.drawButton(ctx, 30, 162, 420, 22, `SPELL PARTICLES: ${g.particleDensity.toUpperCase()} DENSITY`, { size: 6.5, icon: '✨' })) {
        g.particleDensity = g.particleDensity === 'low' ? 'medium' : (g.particleDensity === 'medium' ? 'high' : 'low');
        window.saveSystem.save();
      }

      // Auto-Pause on Window Blur
      if (pe.drawButton(ctx, 30, 187, 420, 22, `AUTO-PAUSE ON FOCUS LOST: ${g.autoPause ? 'ENABLED [✓]' : 'DISABLED [X]'}`, { size: 6.5, icon: '⏸️' })) {
        g.autoPause = !g.autoPause;
        window.saveSystem.save();
      }

      // Tutorial Hints
      if (pe.drawButton(ctx, 30, 212, 420, 22, `TUTORIAL HINTS & PROMPTS: ${g.tutorialHints ? 'ENABLED [✓]' : 'DISABLED [X]'}`, { size: 6.5, icon: '💡' })) {
        g.tutorialHints = !g.tutorialHints;
        window.saveSystem.save();
      }
    }

    // -----------------------------------------------------------------------
    // TAB 4: KEYBOARD REBINDING SETTINGS
    // -----------------------------------------------------------------------
    else if (this.settingsTab === 'keyboard') {
      const c = save.settings.controls;

      // Status Banner
      if (this.rebindAction) {
        pe.drawText(ctx, `>>> PRESS ANY KEY TO REBIND [${this.rebindAction.toUpperCase()}]  •  ESC TO CANCEL <<<`, 240, 60, {
          align: 'center',
          size: 6.5,
          color: '#FFE169'
        });
      } else {
        pe.drawText(ctx, 'CLICK ANY ACTION TO REBIND KEY. DUPLICATE ASSIGNMENTS SWAP AUTOMATICALLY.', 240, 60, {
          align: 'center',
          size: 6,
          color: '#94A3B8'
        });
      }

      const actions = [
        { id: 'moveLeft', name: 'MOVE LEFT' },
        { id: 'moveRight', name: 'MOVE RIGHT' },
        { id: 'jump', name: 'JUMP / ASCEND' },
        { id: 'castSlot1', name: 'CAST SPELL 1' },
        { id: 'castSlot2', name: 'CAST SPELL 2' },
        { id: 'castSlot3', name: 'CAST SPELL 3' },
        { id: 'castSlot4', name: 'CAST SPELL 4' },
        { id: 'special', name: 'SPECIAL (ULT)' },
        { id: 'interact', name: 'POTION / USE' },
        { id: 'pause', name: 'PAUSE MENU' }
      ];

      const formatKey = (code) => {
        if (!code) return 'NONE';
        if (code.startsWith('Key')) return code.substring(3);
        if (code.startsWith('Digit')) return code.substring(5);
        if (code === 'Space') return 'SPACE';
        if (code === 'ArrowLeft') return 'LEFT';
        if (code === 'ArrowRight') return 'RIGHT';
        if (code === 'ArrowUp') return 'UP';
        if (code === 'ArrowDown') return 'DOWN';
        return code;
      };

      for (let i = 0; i < actions.length; i++) {
        const act = actions[i];
        const col = i < 5 ? 0 : 1;
        const row = i % 5;
        const ax = col === 0 ? 30 : 246;
        const ay = 70 + row * 26;
        const isRebinding = this.rebindAction === act.id;

        const boundKey = formatKey(c[act.id]);
        const label = isRebinding ? `[ PRESS ANY KEY... ]` : `${act.name}: [ ${boundKey} ]`;

        if (pe.drawButton(ctx, ax, ay, 204, 22, label, {
          style: isRebinding ? 'primary' : 'gold',
          size: 6
        })) {
          this.rebindAction = isRebinding ? null : act.id;
        }
      }

      // Restore Defaults Button
      if (pe.drawButton(ctx, 130, 206, 220, 22, 'RESTORE DEFAULT KEYBINDINGS', { size: 6.5, icon: '🔄' })) {
        save.settings.controls = Object.assign({}, window.saveSystem.getDefaultData().settings.controls);
        this.rebindAction = null;
        window.saveSystem.save();
        if (window.soundEngine) window.soundEngine.playMenuSelect();
      }
    }

    // -----------------------------------------------------------------------
    // TAB 5: MOBILE TOUCH CONTROLS
    // -----------------------------------------------------------------------
    else if (this.settingsTab === 'touch') {
      const tc = save.settings.touch;

      // Mode Selector
      const modeLabel = tc.enabled === 'auto' ? 'AUTO-DETECT (ON TOUCH DEVICES)' : (tc.enabled === 'always' ? 'ALWAYS ON (FORCE CONTROLS)' : 'OFF (DISABLED)');
      if (pe.drawButton(ctx, 30, 62, 420, 20, `TOUCH CONTROLS: ${modeLabel}`, { size: 6.5, icon: '📱' })) {
        tc.enabled = tc.enabled === 'auto' ? 'always' : (tc.enabled === 'always' ? 'off' : 'auto');
        window.saveSystem.save();
      }

      // Movement Style & Handedness
      if (pe.drawButton(ctx, 30, 85, 205, 20, `STYLE: ${tc.layout === 'joystick' ? 'VIRTUAL JOYSTICK' : 'D-PAD BUTTONS'}`, { size: 6.5 })) {
        tc.layout = tc.layout === 'joystick' ? 'dpad' : 'joystick';
        window.saveSystem.save();
      }

      if (pe.drawButton(ctx, 245, 85, 205, 20, `HANDEDNESS: ${tc.handedness === 'right' ? 'RIGHT-HANDED' : 'LEFT-HANDED'}`, { size: 6.5 })) {
        tc.handedness = tc.handedness === 'right' ? 'left' : 'right';
        window.saveSystem.save();
      }

      // Sizing, Opacity & Sensitivity
      if (pe.drawButton(ctx, 30, 108, 130, 20, `SIZE: ${tc.buttonSize.toUpperCase()}`, { size: 6 })) {
        tc.buttonSize = tc.buttonSize === 'small' ? 'medium' : (tc.buttonSize === 'medium' ? 'large' : 'small');
        window.saveSystem.save();
      }

      pe.drawPixelBox(ctx, 166, 108, 140, 20, 'dark');
      pe.drawText(ctx, `OPACITY: ${Math.round(tc.opacity * 100)}%`, 172, 114, { size: 5.5, color: '#FFE169' });
      if (pe.drawButton(ctx, 248, 109, 26, 18, '-', { size: 6 })) {
        tc.opacity = Math.max(0.3, Math.round((tc.opacity - 0.1) * 10) / 10);
        window.saveSystem.save();
      }
      if (pe.drawButton(ctx, 276, 109, 26, 18, '+', { size: 6 })) {
        tc.opacity = Math.min(1.0, Math.round((tc.opacity + 0.1) * 10) / 10);
        window.saveSystem.save();
      }

      pe.drawPixelBox(ctx, 312, 108, 138, 20, 'dark');
      pe.drawText(ctx, `SENS: ${tc.sensitivity.toFixed(1)}x`, 318, 114, { size: 5.5, color: '#FFE169' });
      if (pe.drawButton(ctx, 392, 109, 26, 18, '-', { size: 6 })) {
        tc.sensitivity = Math.max(0.6, Math.round((tc.sensitivity - 0.2) * 10) / 10);
        window.saveSystem.save();
      }
      if (pe.drawButton(ctx, 420, 109, 26, 18, '+', { size: 6 })) {
        tc.sensitivity = Math.min(2.0, Math.round((tc.sensitivity + 0.2) * 10) / 10);
        window.saveSystem.save();
      }

      // Live Touch Test Area
      if (window.touchControls && window.touchControls.drawSettingsPreview) {
        window.touchControls.drawSettingsPreview(ctx, 30, 132, 420, 58);
      }

      // Restore Touch Defaults Button
      if (pe.drawButton(ctx, 130, 196, 220, 22, 'RESTORE TOUCH DEFAULTS', { size: 6.5, icon: '🔄' })) {
        save.settings.touch = Object.assign({}, window.saveSystem.getDefaultData().settings.touch);
        window.saveSystem.save();
        if (window.soundEngine) window.soundEngine.playMenuSelect();
      }
    }

    // -----------------------------------------------------------------------
    // TAB 6: SAVE & SYSTEM ACCESSIBILITY
    // -----------------------------------------------------------------------
    else if (this.settingsTab === 'save') {
      const acc = save.settings.accessibility;

      // Manual Save to LocalStorage
      if (pe.drawButton(ctx, 30, 62, 420, 24, '💾 SAVE CURRENT PROGRESS TO LOCALSTORAGE', { style: 'primary', size: 7 })) {
        window.saveSystem.save();
        this.saveNotificationTimer = 3.0;
        if (window.soundEngine) window.soundEngine.playVictory();
      }

      if (this.saveNotificationTimer > 0) {
        pe.drawText(ctx, '✓ PROGRESS SUCCESSFULLY SAVED TO LOCALSTORAGE!', 240, 92, {
          align: 'center',
          size: 6.5,
          color: '#4ADE80'
        });
      }

      // Reload Last Save
      if (pe.drawButton(ctx, 30, 100, 420, 22, '🔄 RELOAD LAST SAVED GAME STATE', { size: 6.5 })) {
        window.saveSystem.load();
        this.saveNotificationTimer = 2.0;
        if (window.soundEngine) window.soundEngine.playMenuSelect();
      }

      // Reduced Motion Toggle
      if (pe.drawButton(ctx, 30, 126, 205, 22, `REDUCED MOTION: ${acc.reducedMotion ? 'ON [✓]' : 'OFF [X]'}`, { size: 6.5 })) {
        acc.reducedMotion = !acc.reducedMotion;
        window.saveSystem.save();
      }

      // Restore All Settings to Defaults
      if (pe.drawButton(ctx, 245, 126, 205, 22, '⚙️ RESTORE SETTINGS DEFAULTS', { size: 6.5 })) {
        save.settings = window.saveSystem.getDefaultData().settings;
        window.saveSystem.save();
        pe.applyDisplaySettings();
        if (window.soundEngine) window.soundEngine.applySettings(save.settings.audio);
      }

      // Danger Zone Box
      pe.drawPixelBox(ctx, 30, 154, 420, 68, 'dark');
      pe.drawText(ctx, '⚠️ DANGER ZONE: OBLIVIATE WIZARDING MEMORY', 45, 162, { size: 7, color: '#EF4444' });
      pe.drawText(ctx, 'Erases all unlocked spells, wands, levels & Galleons back to fresh start.', 45, 175, { size: 5.5, color: '#94A3B8' });

      if (pe.drawButton(ctx, 45, 189, 250, 22, 'RESET ALL GAME PROGRESS', { style: 'primary', size: 6.5 })) {
        if (confirm('Are you certain? All wizarding progress will be permanently erased.')) {
          window.saveSystem.reset();
          if (window.soundEngine) window.soundEngine.playVictory();
          this.showScreen('main_menu');
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 6. IN-CANVAS OBSIDIAN & GOLD STAGE CONQUERED SCREEN
  // Matches Image 8 Reference: Golden Trophy, Stars, Ledger Card, Burgundy Action Buttons
  // -------------------------------------------------------------------------
  drawVictory(ctx) {
    const pe = window.pixelEngine;
    const v = this.victoryData;

    // Dark backdrop overlay
    ctx.fillStyle = 'rgba(5, 4, 10, 0.85)';
    ctx.fillRect(0, 0, 480, 270);

    // Deep Obsidian & Gold Card
    const sx = 70;
    const sy = 16;
    const sw = 340;
    const sh = 238;

    ctx.fillStyle = '#0F0D1C';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);

    // Corner golden accents
    ctx.fillStyle = '#FFE169';
    ctx.fillRect(sx, sy, 3, 3);
    ctx.fillRect(sx + sw - 3, sy, 3, 3);
    ctx.fillRect(sx, sy + sh - 3, 3, 3);
    ctx.fillRect(sx + sw - 3, sy + sh - 3, 3, 3);

    // 1. Pixel-Art Golden Trophy Icon 🏆
    const tx = 240;
    const ty = sy + 18;
    // Cup
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(tx - 9, ty - 8, 18, 10);
    ctx.fillStyle = '#FFE169';
    ctx.fillRect(tx - 7, ty - 6, 14, 6);
    // Handles
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx - 13, ty - 7, 4, 6);
    ctx.strokeRect(tx + 9, ty - 7, 4, 6);
    // Stem & Base
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(tx - 3, ty + 2, 6, 4);
    ctx.fillStyle = '#4A154B'; // Purple pedestal
    ctx.fillRect(tx - 8, ty + 6, 16, 5);
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(tx - 6, ty + 8, 12, 2);

    // 2. Headline & Subtitle
    pe.drawText(ctx, 'STAGE CONQUERED!', 240, sy + 36, {
      align: 'center',
      size: 10,
      color: '#FFD700',
      shadow: true
    });

    pe.drawText(ctx, `WORLD ${v.worldNum} — LEVEL ${v.levelNum} COMPLETE`, 240, sy + 50, {
      align: 'center',
      size: 7,
      color: '#CBD5E1',
      shadow: true
    });

    // 3. Glowing Golden Stars
    const starY = sy + 64;
    const starStr = `${v.stars >= 1 ? '★' : '☆'}   ${v.stars >= 2 ? '★' : '☆'}   ${v.stars >= 3 ? '★' : '☆'}`;
    pe.drawText(ctx, starStr, 240, starY, {
      align: 'center',
      size: 11,
      color: '#FFE169',
      shadow: true
    });

    // 4. Interior Bordered Ledger Box
    const lx = sx + 22;
    const ly = sy + 82;
    const lw = sw - 44;
    const lh = 56;

    ctx.fillStyle = '#151324';
    ctx.fillRect(lx, ly, lw, lh);
    ctx.strokeStyle = '#2D2845';
    ctx.lineWidth = 1;
    ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, lh - 1);

    pe.drawText(ctx, 'CLEAR TIME:', lx + 12, ly + 8, { size: 7, color: '#94A3B8' });
    pe.drawText(ctx, `${v.clearTime}S`, lx + lw - 12, ly + 8, { size: 7, color: '#FFFFFF', align: 'right' });

    pe.drawText(ctx, 'GALLEONS COLLECTED:', lx + 12, ly + 23, { size: 7, color: '#94A3B8' });
    pe.drawText(ctx, `+★ ${v.goldEarned}`, lx + lw - 12, ly + 23, { size: 7, color: '#FFD700', align: 'right' });

    pe.drawText(ctx, 'WIZARD EXPERIENCE:', lx + 12, ly + 38, { size: 7, color: '#94A3B8' });
    pe.drawText(ctx, `+${v.xpEarned} XP`, lx + lw - 12, ly + 38, { size: 7, color: '#38BDF8', align: 'right' });

    // 5. Stylized Navigation Buttons
    const hasNext = v.levelNum < 15 || v.worldNum < 4;
    const btnY = sy + 148;
    const bw = 250;
    const bx = Math.floor(240 - bw / 2);

    if (hasNext) {
      if (pe.drawButton(ctx, bx, btnY, bw, 22, 'PROCEED TO NEXT STAGE ▶', { style: 'primary', size: 7 })) {
        if (v.levelNum < 15) {
          window.gameEngine.startGameplay(v.worldNum, v.levelNum + 1);
        } else {
          window.gameEngine.startGameplay(v.worldNum + 1, 1);
        }
      }
    } else {
      if (pe.drawButton(ctx, bx, btnY, bw, 22, 'CHAMPION OF HOGWARTS! RETURN', { style: 'primary', size: 7 })) {
        this.showScreen('world_select');
      }
    }

    if (pe.drawButton(ctx, bx, btnY + 28, bw, 20, 'ADJUST SPELL DECK & WANDS', { size: 7 })) {
      window.canvasSpellbook.open('spells');
    }

    if (pe.drawButton(ctx, bx, btnY + 52, bw, 20, 'RETURN TO MAIN MENU', { size: 7 })) {
      this.showScreen('main_menu');
    }
  }

  // -------------------------------------------------------------------------
  // 7. IN-CANVAS GOTHIC DEFEAT SCREEN
  // -------------------------------------------------------------------------
  drawGameOver(ctx) {
    const pe = window.pixelEngine;

    // Dark crimson vignette backdrop
    ctx.fillStyle = 'rgba(10, 4, 8, 0.88)';
    ctx.fillRect(0, 0, 480, 270);

    const sx = 80;
    const sy = 32;
    const sw = 320;
    const sh = 206;

    ctx.fillStyle = '#100C14';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);

    // Corner rivets
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(sx, sy, 3, 3);
    ctx.fillRect(sx + sw - 3, sy, 3, 3);
    ctx.fillRect(sx, sy + sh - 3, 3, 3);
    ctx.fillRect(sx + sw - 3, sy + sh - 3, 3, 3);

    pe.drawText(ctx, '💀 YOU HAVE FALLEN 💀', 240, sy + 18, { align: 'center', size: 10, color: '#EF4444', shadow: true });
    pe.drawText(ctx, 'SHIELDS EXHAUSTED BY DARK MAGIC', 240, sy + 36, { align: 'center', size: 7, color: '#94A3B8' });
    pe.drawText(ctx, '"Happiness can be found in the darkest of times..."', 240, sy + 52, { align: 'center', size: 7, color: '#E2E8F0' });

    // Ledger summary
    const lx = sx + 25;
    const ly = sy + 70;
    const lw = sw - 50;
    const lh = 30;
    ctx.fillStyle = '#1A1422';
    ctx.fillRect(lx, ly, lw, lh);
    ctx.strokeStyle = '#372B48';
    ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, lh - 1);

    pe.drawText(ctx, 'PROGRESS & GALLEONS SAVED', 240, ly + 9, { align: 'center', size: 7, color: '#FFD700' });

    const btnY = sy + 112;
    const bw = 240;
    const bx = Math.floor(240 - bw / 2);

    if (pe.drawButton(ctx, bx, btnY, bw, 22, 'DRINK WIGGENWELD POTION (RETRY)', { style: 'primary', size: 7 })) {
      window.gameEngine.restartLevel();
    }

    if (pe.drawButton(ctx, bx, btnY + 28, bw, 20, 'ADJUST SPELL DECK & WANDS', { size: 7 })) {
      window.canvasSpellbook.open('spells');
    }

    if (pe.drawButton(ctx, bx, btnY + 52, bw, 20, 'RETREAT TO MAIN MENU', { size: 7 })) {
      this.showScreen('main_menu');
    }
  }

  // -------------------------------------------------------------------------
  // 8. IN-CANVAS PAUSE MENU (Esc or P key)
  // -------------------------------------------------------------------------
  drawPauseMenu(ctx) {
    const pe = window.pixelEngine;

    // Dim background
    ctx.fillStyle = 'rgba(5, 4, 10, 0.75)';
    ctx.fillRect(0, 0, 480, 270);

    const sx = 120;
    const sy = 45;
    const sw = 240;
    const sh = 180;
    pe.drawPixelBox(ctx, sx, sy, sw, sh, 'gold');

    pe.drawText(ctx, 'MAGICAL JOURNAL', 240, sy + 16, { align: 'center', size: 10, color: '#FFE169' });
    pe.drawText(ctx, '— GAME PAUSED —', 240, sy + 32, { align: 'center', size: 7, color: '#94A3B8' });

    const by = sy + 50;
    const bw = 180;
    const bh = 22;
    const bx = 150;

    if (pe.drawButton(ctx, bx, by, bw, bh, 'RESUME ADVENTURE', { style: 'primary', size: 7 })) {
      window.gameEngine.resumeGameplay();
    }

    if (pe.drawButton(ctx, bx, by + 28, bw, bh, 'OPEN SPELLBOOK', { size: 7 })) {
      window.canvasSpellbook.open('spells');
    }

    if (pe.drawButton(ctx, bx, by + 56, bw, bh, 'RESTART STAGE', { size: 7 })) {
      window.gameEngine.restartLevel();
    }

    if (pe.drawButton(ctx, bx, by + 84, bw, bh, 'ABANDON TO MENU', { size: 7 })) {
      this.showScreen('main_menu');
      window.gameEngine.state = 'main_menu';
    }
  }
}

window.canvasMenus = new CanvasMenus();
