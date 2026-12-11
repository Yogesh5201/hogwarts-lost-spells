/**
 * HOGWARTS: THE LOST SPELLS - 2D Side-Scrolling Platformer Level Architecture
 * Tuned for 480x270 Virtual Pixel Resolution:
 * - 10-Row Level Grid (320px high): perfectly fits vertical camera tracking without black voids
 * - Wide Side-scrolling stages (80 cols = 2560px): starting courtyard, chasm jumps, elevated balconies
 * - Mario-style floating Galleon arcs and elevated treasure chests
 * - Strictly bounded platformer enemy patrols
 * - 64x96 Arcane Gateway at the end of each stage
 * - Focused 36-col boss colosseum for Mountain Troll arena
 */

class Level {
  constructor(worldNum, levelNum) {
    this.worldNum = worldNum;
    this.levelNum = levelNum;

    const worldData = window.GAME_WORLDS.find(w => w.number === worldNum) || window.GAME_WORLDS[0];
    this.levelData = worldData.levels.find(l => l.level === levelNum) || worldData.levels[0];
    this.theme = this.levelData.theme || 'castle';
    this.tileSize = 32;

    // Boss arenas are 36 cols (1152px); regular stages are wide side-scrollers (80 cols = 2560px)
    this.cols = this.isBossLevel() ? 36 : 80;
    this.rows = 10;
    this.width = this.cols * this.tileSize;
    this.height = this.rows * this.tileSize;

    this.tiles = [];
    this.coins = [];
    this.props = [];
    this.torches = [];
    this.enemies = [];
    this.portalProp = null;
    this.bossEnemy = null;
    this.isCleared = false;
    this.levelTime = 0;

    this.buildPlatformerStage();
  }

  isBossLevel() {
    return !!this.levelData.isBossLevel;
  }

  isSolidAt(tx, ty) {
    if (isNaN(tx) || isNaN(ty) || tx < 0 || tx >= this.cols || ty < 0 || ty >= this.rows || !this.tiles[ty]) return true;
    const t = this.tiles[ty][tx];
    return t === 1 || t === 2 || t === 4 || t === 5 || t === 6;
  }

  isOneWayAt(tx, ty) {
    if (isNaN(tx) || isNaN(ty) || tx < 0 || tx >= this.cols || ty < 0 || ty >= this.rows || !this.tiles[ty]) return false;
    return this.tiles[ty][tx] === 3;
  }

  isSpikeAt(tx, ty) {
    if (isNaN(tx) || isNaN(ty) || tx < 0 || tx >= this.cols || ty < 0 || ty >= this.rows || !this.tiles[ty]) return false;
    return this.tiles[ty][tx] === 6;
  }

  isWallAt(px, py) {
    const tx = Math.floor(px / this.tileSize);
    const ty = Math.floor(py / this.tileSize);
    return this.isSolidAt(tx, ty);
  }

  buildPlatformerStage() {
    this.tiles = [];
    for (let r = 0; r < this.rows; r++) {
      this.tiles[r] = new Array(this.cols).fill(0);
    }

    if (this.isBossLevel()) {
      this.buildBossArena();
    } else {
      this.buildSideScrollingLevel();
    }

    // Place Wall Torches along row 2/3
    for (let c = 3; c < this.cols - 2; c += 6) {
      this.torches.push({ x: c * this.tileSize + 16, y: 2 * this.tileSize + 16 });
    }
  }

  buildSideScrollingLevel() {
    const groundY = 7; // Row 7 is ground surface (y = 224px)

    // SECTION 1: Starting Castle Courtyard (Cols 0 to 18)
    this.createPlatform(0, groundY, 18, 3);

    // GAP 1: Cols 18 to 22 (Spike Hazard pit with floating one-way wooden beam)
    for (let c = 18; c < 22; c++) {
      this.tiles[groundY + 1][c] = 6; // Hazard Spikes at row 8
      this.tiles[groundY + 2][c] = 5; // Subterranean masonry base at row 9
    }
    this.createOneWayPlatform(18, groundY - 2, 4); // Floating beam at row 5

    // SECTION 2: Grand Corridor & Elevated Balcony (Cols 22 to 46)
    this.createPlatform(22, groundY, 24, 3);

    // Elevated Stone Balcony (Cols 28 to 38, Height: groundY - 3 = Row 4)
    this.createPlatform(28, groundY - 3, 10, 1);
    this.createOneWayPlatform(25, groundY - 1, 3); // Step-up beam
    this.createOneWayPlatform(38, groundY - 1, 3); // Step-down beam

    // GAP 2: Cols 46 to 52 (Double Spike Pit with Stepping Platforms)
    for (let c = 46; c < 52; c++) {
      this.tiles[groundY + 1][c] = 6; // Hazard Spikes at row 8
      this.tiles[groundY + 2][c] = 5; // Subterranean masonry base at row 9
    }
    this.createOneWayPlatform(46, groundY - 2, 3);
    this.createOneWayPlatform(49, groundY - 3, 3);

    // SECTION 3: High Balcony Approach (Cols 52 to 64, Height: groundY - 2 = Row 5)
    this.createPlatform(52, groundY - 2, 12, 5);

    // SECTION 4: Final Arcane Portal Dais (Cols 64 to this.cols, Ground at Row 7)
    this.createPlatform(64, groundY, this.cols - 64, 3);
    this.createOneWayPlatform(68, groundY - 3, 5);

    // 2. COLLECTIBLE GALLEON ARCS (Mario style floating coin arcs)
    this.addCoinArc(6, groundY - 2, 4);
    this.addCoinArc(18, groundY - 3, 4);
    this.addCoinArc(29, groundY - 5, 5);
    this.addCoinArc(47, groundY - 4, 4);
    this.addCoinArc(69, groundY - 4, 4);

    // 3. TREASURE CHESTS & LOST SPELL SCROLLS
    // Chest on Elevated Balcony
    this.props.push(new window.InteractiveProp('chest', 33 * this.tileSize, (groundY - 4) * this.tileSize + 16, {
      loot: { gold: 60 }
    }));

    // Health Potion on High Terrace
    this.props.push(new window.InteractiveProp('potion_hp', 56 * this.tileSize, (groundY - 3) * this.tileSize + 16));

    // Lost Spell Scroll if unlocked on this level
    if (this.levelData.unlockSpell) {
      this.props.push(new window.InteractiveProp('scroll', 60 * this.tileSize, (groundY - 3) * this.tileSize + 16, {
        unlockSpellId: this.levelData.unlockSpell
      }));
    }

    // 4. PLATFORM GUARDIAN ENEMIES (16 active enemies strategically placed across all chamber sectors)
    let availableEnemyTypes = [];
    if (this.levelData && this.levelData.waves && this.levelData.waves.length > 0) {
      this.levelData.waves.forEach(w => {
        if (w.enemies) availableEnemyTypes.push(...w.enemies);
      });
    }

    // World-specific theme fallback enemy pool
    const worldFallbacks = {
      1: ['pixie', 'cursed_armor', 'dark_student', 'gargoyle', 'ashwinder'],
      2: ['spider', 'spider', 'werewolf', 'centaur_renegade'],
      3: ['death_eater_initiate', 'inferius', 'dark_sorcerer', 'cursed_armor'],
      4: ['dementor', 'void_wraith', 'dark_sorcerer', 'dementor']
    };
    const pool = worldFallbacks[this.worldNum] || worldFallbacks[1];
    while (availableEnemyTypes.length < 16) {
      availableEnemyTypes.push(pool[availableEnemyTypes.length % pool.length]);
    }

    // 16 strategic spawn posts covering ground platforms, elevated stone balconies, and airspace
    // Every single post is verified against the actual terrain geometry with safe clearance:
    // - Safe player buffer: zero enemies spawned before Col 12 (player at Col 3.4)
    // - Zero enemies inside solid walls or embedded in blocks
    // - Zero enemies floating over spike chasms or empty air
    // - Clean clearance from the Exit Gateway Dais at Col 76
    const spawnPosts = [
      // Sector 1: Grand Courtyard (Cols 0 - 17, Floor at Row 7)
      { col: 13, surfaceRow: 7, airRow: 4 },
      { col: 16, surfaceRow: 7, airRow: 4 },

      // Sector 2: Chasm 1 (Cols 18 - 21, Spike pit floor at Row 8, High beam at Row 5)
      { col: 19, surfaceRow: 5, airRow: 3 },
      { col: 21, surfaceRow: 5, airRow: 3 },

      // Sector 3: Grand Walkway & Balconies (Cols 22 - 45)
      { col: 24, surfaceRow: 7, airRow: 4 }, // Lower floor before balcony
      { col: 26, surfaceRow: 6, airRow: 3 }, // Step-up wooden beam at Row 6
      { col: 30, surfaceRow: 4, airRow: 2 }, // On top of Elevated Stone Balcony (Row 4)
      { col: 35, surfaceRow: 4, airRow: 2 }, // On top of Elevated Stone Balcony near chest (Row 4)
      { col: 39, surfaceRow: 6, airRow: 3 }, // Step-down wooden beam at Row 6
      { col: 42, surfaceRow: 7, airRow: 4 }, // Lower floor after balcony
      { col: 45, surfaceRow: 7, airRow: 4 }, // Lower floor approaching chasm 2

      // Sector 4: Chasm 2 (Cols 46 - 51, Stepping beam 1 at Row 5, beam 2 at Row 4)
      { col: 47, surfaceRow: 5, airRow: 2 }, // On Stepping Beam 1 (Row 5)
      { col: 50, surfaceRow: 4, airRow: 2 }, // On Stepping Beam 2 (Row 4)

      // Sector 5: High Balcony Approach (Cols 52 - 63, Platform surface at Row 5!)
      { col: 54, surfaceRow: 5, airRow: 3 }, // On High Balcony (Row 5)
      { col: 58, surfaceRow: 5, airRow: 3 }, // On High Balcony near Health Potion (Row 5)
      { col: 62, surfaceRow: 5, airRow: 3 }, // On High Balcony near Lost Scroll (Row 5)

      // Sector 6: Final Portal Dais (Cols 64 - 79, Floor at Row 7, High Archway beam at Row 4)
      { col: 66, surfaceRow: 7, airRow: 4 }, // Dais floor
      { col: 70, surfaceRow: 4, airRow: 2 }, // High archway beam overlooking Dais
      { col: 72, surfaceRow: 7, airRow: 4 }  // Dais floor approaching portal
    ];

    spawnPosts.slice(0, 16).forEach((post, idx) => {
      const eType = availableEnemyTypes[idx % availableEnemyTypes.length];
      const eData = window.GAME_ENEMIES[eType] || window.GAME_ENEMIES.pixie;
      const isFlying = !!eData.flying;
      const prefRow = isFlying ? post.airRow : post.surfaceRow;
      this.spawnEnemySafe(eType, post.col, prefRow, isFlying);
    });

    // 5. EXIT ARCANE GATEWAY (Placed at end dais - Initially SEALED until chamber is cleared)
    const portalX = (this.cols - 4) * this.tileSize;
    const portalY = (groundY - 1) * this.tileSize + 16;
    this.portalProp = new window.InteractiveProp('portal', portalX, portalY, { active: false });
    this.portalProp.remainingEnemies = this.enemies.length;
    this.props.push(this.portalProp);
  }

  // Safe enemy spawner with automatic surface detection and platform patrol clamping
  spawnEnemySafe(enemyType, col, preferredRow, isFlying) {
    const eData = window.GAME_ENEMIES[enemyType] || window.GAME_ENEMIES.pixie;
    const flying = isFlying !== undefined ? isFlying : !!eData.flying;
    const ts = this.tileSize;
    const enemyHeight = eData.isBoss ? 56 : 38;

    let targetX = col * ts + Math.floor(ts / 2);
    let targetY;
    let patrolMinX = targetX - 140;
    let patrolMaxX = targetX + 140;

    if (flying) {
      // Find open air row at or above preferredRow
      let airRow = Math.max(1, Math.min(this.rows - 2, preferredRow));
      while (airRow > 1 && (this.isSolidAt(col, airRow) || this.isOneWayAt(col, airRow))) {
        airRow--;
      }
      targetY = airRow * ts + Math.floor(ts / 2);
    } else {
      // Ground enemy: Scan downwards from preferredRow to find valid solid surface or one-way beam
      let surfaceRow = -1;
      for (let r = preferredRow; r < this.rows; r++) {
        const isSolid = this.isSolidAt(col, r);
        const isOneWay = this.isOneWayAt(col, r);
        const isSpike = this.tiles[r] && this.tiles[r][col] === 6;

        if ((isSolid || isOneWay) && !isSpike) {
          if (!this.isSolidAt(col, r - 1)) {
            surfaceRow = r;
            break;
          }
        }
      }

      // Fallback scan from row 2 downwards
      if (surfaceRow === -1) {
        for (let r = 2; r < this.rows; r++) {
          const isSolid = this.isSolidAt(col, r);
          const isOneWay = this.isOneWayAt(col, r);
          const isSpike = this.tiles[r] && this.tiles[r][col] === 6;
          if ((isSolid || isOneWay) && !isSpike && !this.isSolidAt(col, r - 1)) {
            surfaceRow = r;
            break;
          }
        }
      }

      if (surfaceRow === -1) surfaceRow = 7;

      // Position enemy's feet exactly on top of surfaceRow
      targetY = surfaceRow * ts - Math.floor(enemyHeight / 2);

      // Scan platform boundaries to bound patrol range safely
      let leftCol = col;
      while (leftCol > 0) {
        const c = leftCol - 1;
        const valid = (this.isSolidAt(c, surfaceRow) || this.isOneWayAt(c, surfaceRow)) &&
                      this.tiles[surfaceRow][c] !== 6 &&
                      !this.isSolidAt(c, surfaceRow - 1);
        if (!valid) break;
        leftCol--;
      }

      let rightCol = col;
      while (rightCol < this.cols - 1) {
        const c = rightCol + 1;
        const valid = (this.isSolidAt(c, surfaceRow) || this.isOneWayAt(c, surfaceRow)) &&
                      this.tiles[surfaceRow][c] !== 6 &&
                      !this.isSolidAt(c, surfaceRow - 1);
        if (!valid) break;
        rightCol++;
      }

      patrolMinX = (leftCol + 0.3) * ts;
      patrolMaxX = (rightCol + 0.7) * ts;
    }

    const enemy = new window.Enemy(targetX, targetY, enemyType);
    enemy.patrolMinX = patrolMinX;
    enemy.patrolMaxX = patrolMaxX;
    this.enemies.push(enemy);
    return enemy;
  }

  buildBossArena() {
    const groundY = 7; // Row 7 is arena floor

    // Solid Floor
    this.createPlatform(0, groundY, this.cols, 3);

    // High Castle Wall Barriers (Left & Right single boundary columns)
    for (let r = 0; r < groundY; r++) {
      this.tiles[r][0] = 2;
      this.tiles[r][this.cols - 1] = 2;
    }

    // Multi-tier Dodging Beams (Left shelf, Right shelf, Center high bridge)
    this.createOneWayPlatform(4, groundY - 2, 6);
    this.createOneWayPlatform(this.cols - 10, groundY - 2, 6);
    this.createOneWayPlatform(12, groundY - 4, 12); // High central vantage

    // Collectible Galleons on high beam
    this.addCoinArc(14, groundY - 5, 5);

    // Health Potion and Galleon Pouch on side shelves
    this.props.push(new window.InteractiveProp('potion_hp', 6 * this.tileSize, (groundY - 3) * this.tileSize + 16));
    this.props.push(new window.InteractiveProp('galleon', (this.cols - 7) * this.tileSize, (groundY - 3) * this.tileSize + 16, { loot: { gold: 50 } }));

    // Spawn Boss: Mountain Troll (Placed cleanly with feet resting exactly on the arena floor)
    const bossKey = this.levelData.boss || 'boss_troll';
    const bossX = Math.floor(this.cols / 2) * this.tileSize;
    const bossY = groundY * this.tileSize - 28;
    const boss = new window.Enemy(bossX, bossY, bossKey);
    boss.patrolMinX = 2 * this.tileSize;
    boss.patrolMaxX = (this.cols - 3) * this.tileSize;
    this.enemies.push(boss);
    this.bossEnemy = boss;

    // Portal gateway initially inactive; activates upon boss defeat
    const portalX = (this.cols - 5) * this.tileSize;
    const portalY = (groundY - 1) * this.tileSize + 16;
    this.portalProp = new window.InteractiveProp('portal', portalX, portalY, { active: false });
    this.props.push(this.portalProp);
  }

  createPlatform(startCol, startRow, width, height = 3) {
    for (let c = startCol; c < startCol + width && c < this.cols; c++) {
      this.tiles[startRow][c] = 1; // Stone ledge top
      for (let r = startRow + 1; r < startRow + height && r < this.rows; r++) {
        this.tiles[r][c] = 2; // Brick fill
      }
    }
  }

  createOneWayPlatform(startCol, row, width) {
    for (let c = startCol; c < startCol + width && c < this.cols; c++) {
      this.tiles[row][c] = 3; // One-way wooden/marble beam
    }
  }

  addCoinArc(startCol, startRow, count) {
    for (let i = 0; i < count; i++) {
      const col = startCol + i;
      const rowOffset = Math.sin((i / (count - 1)) * Math.PI) * 1.2;
      const row = startRow - Math.round(rowOffset);
      this.coins.push({
        x: col * this.tileSize + 16,
        y: row * this.tileSize + 16,
        collected: false
      });
    }
  }

  update(dt, player) {
    this.levelTime += dt;

    // 1. Update Props (Chests, Portals, Potions)
    for (let i = this.props.length - 1; i >= 0; i--) {
      this.props[i].update(dt, player);
    }

    // 2. Collect Floating Coins (Mario Galleon pickup)
    this.coins.forEach(coin => {
      if (!coin.collected) {
        const d = Math.hypot(player.x - coin.x, player.y - coin.y);
        if (d < player.radius + 12) {
          coin.collected = true;
          window.saveSystem.addGalleons(10);
          window.soundEngine.playCoin();
          window.particleEngine.spawnBurst(coin.x, coin.y, 8, '#FFD700', 2.0, 2);
          window.particleEngine.addText('+10', coin.x, coin.y - 12, '#FFD700');
        }
      }
    });

    // 3. Update Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(dt, player, this);
      if (!enemy.alive) {
        this.enemies.splice(i, 1);
      }
    }

    // 4. Chamber Guardian Defeat Check (Boss and Regular Chambers)
    const livingEnemies = this.enemies.filter(e => e.alive && !e.isDying).length;
    this.remainingEnemies = livingEnemies;

    if (this.portalProp) {
      this.portalProp.remainingEnemies = livingEnemies;

      if (!this.portalProp.active && livingEnemies === 0) {
        this.portalProp.active = true;
        window.soundEngine.playVictory();
        window.particleEngine.addShockwave(this.portalProp.x, this.portalProp.y - 20, 110, '#4CC9F0', 5);
        window.particleEngine.addText('✧ CHAMBER CLEARED! ✧', this.portalProp.x, this.portalProp.y - 85, '#FFD700', true);
        window.particleEngine.addText('GATEWAY UNSEALED', this.portalProp.x, this.portalProp.y - 72, '#4CC9F0', true);
      }
    }

    // 5. Level Exit Check
    if (this.portalProp && this.portalProp.active) {
      const distToExit = Math.hypot(player.x - this.portalProp.x, player.y - this.portalProp.y);
      if (distToExit < 28 && window.gameEngine) {
        window.gameEngine.completeCurrentLevel();
      }
    }
  }

  draw(ctx, camera) {
    const ts = this.tileSize;
    const startCol = Math.max(0, Math.floor(camera.x / ts));
    const endCol = Math.min(this.cols - 1, Math.ceil((camera.x + camera.w) / ts));
    const startRow = Math.max(0, Math.floor(camera.y / ts));
    const endRow = Math.min(this.rows - 1, Math.ceil((camera.y + camera.h) / ts));

    // 1. DRAW PLATFORM TILES
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const cell = this.tiles[r][c];
        if (cell === 0) continue;

        const px = Math.floor(c * ts - camera.x);
        const py = Math.floor(r * ts - camera.y);

        let tileImg;
        if (cell === 1) tileImg = window.spriteEngine.getPlatformTile('plat_stone_top');
        else if (cell === 2) tileImg = window.spriteEngine.getPlatformTile('plat_stone_fill');
        else if (cell === 3) tileImg = window.spriteEngine.getPlatformTile('plat_wood_oneway');
        else if (cell === 4) tileImg = window.spriteEngine.getPlatformTile('plat_corner_left');
        else if (cell === 5) tileImg = window.spriteEngine.getPlatformTile('plat_corner_right');
        else if (cell === 6) tileImg = window.spriteEngine.getPlatformTile('hazard_spikes');
        else tileImg = window.spriteEngine.getPlatformTile('plat_stone_fill');

        ctx.drawImage(tileImg, px, py);
      }
    }

    // 2. DRAW COLLECTIBLE GALLEONS (4-Frame Spin)
    const coinFrame = Math.floor(this.levelTime * 8);
    const coinSpr = window.spriteEngine.getCoinFrame(coinFrame);
    this.coins.forEach(c => {
      if (!c.collected) {
        const cx = Math.floor(c.x - camera.x);
        const cy = Math.floor(c.y - camera.y);
        if (cx > -20 && cx < camera.w + 20 && cy > -20 && cy < camera.h + 20) {
          ctx.drawImage(coinSpr, cx - 8, cy - 8, 16, 16);
        }
      }
    });

    // 3. DRAW TORCHES (Flickering animated flames)
    const animFrame = Math.floor(this.levelTime * 8);
    this.torches.forEach(t => {
      const tx = Math.floor(t.x - camera.x);
      const ty = Math.floor(t.y - camera.y);
      if (tx > -30 && tx < camera.w + 30) {
        const torch = window.spriteEngine.getAnimatedProp('torch_sconce', animFrame);
        ctx.drawImage(torch, tx - 16, ty - 16);
      }
    });

    // 4. DRAW PROPS (Chests, Scrolls, Potions, Arcane Gateway)
    this.props.forEach(p => p.draw(ctx, camera));

    // 5. DRAW ENEMIES
    this.enemies.forEach(e => e.draw(ctx, camera));
  }

  getLights() {
    const lights = [];
    this.torches.forEach(t => {
      lights.push({
        x: t.x,
        y: t.y,
        radius: 90,
        color: 'rgba(255, 170, 50, 0.45)',
        intensity: 0.95,
        flicker: true
      });
    });

    if (this.portalProp && this.portalProp.active) {
      lights.push({
        x: this.portalProp.x,
        y: this.portalProp.y - 20,
        radius: 120,
        color: 'rgba(76, 201, 240, 0.65)',
        intensity: 1.0,
        flicker: false
      });
    }

    return lights;
  }
}

window.Level = Level;
