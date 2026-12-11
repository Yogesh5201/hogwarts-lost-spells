/**
 * HOGWARTS: THE LOST SPELLS - Master Retro Pixel Game Engine
 * Coordinates:
 * - Native 480x270 virtual pixel resolution pipeline with integer scaling
 * - 5.0-Second dedicated animated pixel loading screen on initial launch
 * - In-Canvas Menu System (Main Menu, Character Selection, World/Level Map, Settings, Victory, Defeat, Pause)
 * - In-Canvas Open Magical Grimoire Spellbook & Ollivander's Wand Shop
 * - 2D Side-scrolling platformer mechanics (Mario-style momentum, gravity, coyote time, double jump)
 * - 4 Equipped Spell combat deck, projectiles, enemy patrols, boss encounters, and HUD
 */

class GameEngine {
  constructor() {
    this.width = 480;
    this.height = 270;

    // Side-Scrolling Camera Tracking
    this.camera = {
      x: 0,
      y: 0,
      w: 480,
      h: 270,
      shake: 0,
      shakeX: 0,
      shakeY: 0
    };

    // Master Game State
    // States: 'loading', 'main_menu', 'char_select', 'world_select', 'level_select',
    //         'spellbook', 'settings', 'playing', 'paused', 'victory', 'game_over'
    this.state = 'loading';

    this.currentWorldNum = 1;
    this.currentLevelNum = 1;
    this.player = null;
    this.level = null;
    this.hud = new window.HUD();

    this.lastTime = 0;
    this.running = false;
  }

  init() {
    window.lightingEngine.resize(this.width, this.height);
    this.setupInputListeners();

    // Start with dedicated 5.0-second animated pixel loading screen
    this.state = 'loading';
    if (window.loadingScreen) {
      window.loadingScreen.reset();
    }

    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  setupInputListeners() {
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      if (window.soundEngine) {
        window.soundEngine.ensureContext();
      }

      if (e.code === 'Escape' || e.key === 'Escape' || e.code === 'KeyP' || e.key === 'p' || e.key === 'P') {
        if (this.state === 'spellbook') {
          window.canvasSpellbook.close();
        } else if (['char_select', 'world_select', 'level_select', 'settings'].includes(this.state)) {
          this.state = 'main_menu';
          window.canvasMenus.showScreen('main_menu');
        } else if (this.state === 'playing') {
          this.pauseGame();
        } else if (this.state === 'paused' || this.state === 'pause') {
          this.resumeGameplay();
        }
      }

      if (e.code === 'KeyB') {
        if (this.state === 'playing' || this.state === 'main_menu') {
          window.canvasSpellbook.open('spells');
        } else if (this.state === 'spellbook') {
          window.canvasSpellbook.close();
        }
      }
    });

    window.addEventListener('mousedown', () => {
      if (window.soundEngine) {
        window.soundEngine.ensureContext();
      }
    });

    window.addEventListener('blur', () => {
      if (this.state === 'playing') {
        const autoPause = window.saveSystem && window.saveSystem.data.settings && window.saveSystem.data.settings.gameplay && window.saveSystem.data.settings.gameplay.autoPause;
        if (autoPause !== false) {
          this.pauseGame();
        }
      }
    });
  }

  startGameplay(worldNum, levelNum) {
    this.currentWorldNum = worldNum;
    this.currentLevelNum = levelNum;

    window.combatSystem.reset();
    window.particleEngine.clear();

    this.level = new window.Level(worldNum, levelNum);

    // Platformer spawn: on solid courtyard ledge with generous clearance from boundaries
    const spawnX = 110;
    const spawnY = (7 - 1) * this.level.tileSize;

    const save = window.saveSystem.data;
    this.player = new window.Player(spawnX, spawnY, save.selectedCharacter, save.selectedWand);

    if (this.level.isBossLevel() && this.level.bossEnemy) {
      this.hud.setBoss(this.level.bossEnemy);
      if (window.soundEngine) window.soundEngine.startMusic('boss');
    } else {
      this.hud.setBoss(null);
      if (window.soundEngine) window.soundEngine.startMusic('castle');
    }

    this.state = 'playing';
  }

  restartLevel() {
    this.startGameplay(this.currentWorldNum, this.currentLevelNum);
  }

  pauseGame() {
    this.state = 'paused';
    window.canvasMenus.showScreen('pause');
  }

  resumeGameplay() {
    this.state = 'playing';
  }

  completeCurrentLevel() {
    if (this.state !== 'playing') return;
    this.state = 'victory';

    const goldReward = this.level.levelData.gold || 120;
    const xpReward = this.level.levelData.xp || 180;
    const clearTime = this.level.levelTime;

    let stars = 1;
    if (clearTime <= this.level.levelData.parTime) stars = 3;
    else if (clearTime <= this.level.levelData.parTime * 1.5) stars = 2;

    window.saveSystem.unlockLevel(this.currentWorldNum, this.currentLevelNum, stars, Math.floor(clearTime));
    window.saveSystem.addGalleons(goldReward);
    window.saveSystem.addXp(xpReward);

    if (window.soundEngine) window.soundEngine.playVictory();
    window.canvasMenus.showScreen('victory', {
      worldNum: this.currentWorldNum,
      levelNum: this.currentLevelNum,
      goldEarned: goldReward,
      xpEarned: xpReward,
      clearTime: clearTime,
      stars: stars
    });
  }

  triggerScreenShake(intensity = 5) {
    const s = window.saveSystem ? window.saveSystem.data.settings : null;
    if (!s) return;
    if (s.accessibility && s.accessibility.reducedMotion) return;
    if (s.gameplay && s.gameplay.screenShake === false) return;
    if (s.screenShake === false) return;

    let mult = 1.0;
    if (s.gameplay && s.gameplay.cameraShakeIntensity === 'low') mult = 0.55;
    else if (s.gameplay && s.gameplay.cameraShakeIntensity === 'high') mult = 1.6;

    this.camera.shake = intensity * mult;
  }

  // --- 60 FPS MASTER GAME LOOP ---
  gameLoop(currentTime) {
    const now = typeof currentTime === 'number' && !isNaN(currentTime) ? currentTime : performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - (this.lastTime || now)) / 1000));
    this.lastTime = now;

    const pe = window.pixelEngine;
    const ctx = pe.bufferCtx;

    // 1. Clear Virtual 480x270 Pixel Buffer
    ctx.fillStyle = '#05040A';
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. State Dispatcher
    if (this.state === 'loading') {
      window.loadingScreen.update(dt);
      window.loadingScreen.draw(ctx);
      if (window.loadingScreen.isFinished) {
        this.state = 'main_menu';
        window.canvasMenus.showScreen('main_menu');
        if (window.soundEngine) window.soundEngine.startMusic('castle');
      }
    } else if (this.state === 'spellbook') {
      window.canvasSpellbook.update(dt);
      window.canvasSpellbook.draw(ctx);
    } else if (this.state === 'paused' || this.state === 'pause') {
      // Draw frozen gameplay scene behind dimmed overlay
      this.renderGameplay(ctx);
      ctx.fillStyle = 'rgba(5, 4, 10, 0.75)';
      ctx.fillRect(0, 0, this.width, this.height);
      window.canvasMenus.update(dt);
      window.canvasMenus.draw(ctx);
    } else if (['main_menu', 'char_select', 'world_select', 'level_select', 'settings', 'victory', 'game_over'].includes(this.state)) {
      window.canvasMenus.update(dt);
      window.canvasMenus.draw(ctx);
    } else if (this.state === 'playing') {
      this.update(dt);
      this.renderGameplay(ctx);
    }

    // Mobile Orientation Guidance Banner (If portrait mode detected on mobile)
    if (pe && pe.drawOrientationBanner) {
      pe.drawOrientationBanner(ctx);
    }

    // 3. Blit Crisp 480x270 Integer Pixels to Display Canvas
    pe.renderToScreen();
    pe.endFrame();
    if (window.touchControls && window.touchControls.endFrame) {
      window.touchControls.endFrame();
    }

    if (this.running) {
      requestAnimationFrame((t) => this.gameLoop(t));
    }
  }

  update(dt) {
    const pe = window.pixelEngine;
    const save = window.saveSystem ? window.saveSystem.data : null;
    const controls = (save && save.settings && save.settings.controls) || {};
    const tc = window.touchControls;

    // Unified input checker: maps standard keys, remapped keys, and virtual touch controls
    const checkKeyDown = (k) => {
      if (pe.keysDown[k]) return true;

      if (k === 'KeyA' || k === 'ArrowLeft') {
        if (controls.moveLeft && pe.keysDown[controls.moveLeft]) return true;
        if (tc && tc.isActionDown('moveLeft')) return true;
      }
      if (k === 'KeyD' || k === 'ArrowRight') {
        if (controls.moveRight && pe.keysDown[controls.moveRight]) return true;
        if (tc && tc.isActionDown('moveRight')) return true;
      }
      if (k === 'Space' || k === 'KeyW' || k === 'ArrowUp') {
        if (controls.jump && pe.keysDown[controls.jump]) return true;
        if (tc && tc.isActionDown('jump')) return true;
      }
      if (k === 'KeyF') {
        if (controls.special && pe.keysDown[controls.special]) return true;
        if (tc && tc.isActionDown('special')) return true;
      }
      if (k === 'KeyE') {
        if (controls.interact && pe.keysDown[controls.interact]) return true;
        if (tc && tc.isActionDown('interact')) return true;
      }
      return false;
    };

    const checkKeyPressed = (k) => {
      if (pe.keysPressed[k]) return true;

      if (k === 'Space' || k === 'KeyW' || k === 'ArrowUp') {
        if (controls.jump && pe.keysPressed[controls.jump]) return true;
        if (tc && tc.wasActionPressed('jump')) return true;
      }
      if (k === 'Digit1') {
        if (controls.castSlot1 && pe.keysPressed[controls.castSlot1]) return true;
        if (tc && tc.wasActionPressed('castSlot1')) return true;
      }
      if (k === 'Digit2') {
        if (controls.castSlot2 && pe.keysPressed[controls.castSlot2]) return true;
        if (tc && tc.wasActionPressed('castSlot2')) return true;
      }
      if (k === 'Digit3') {
        if (controls.castSlot3 && pe.keysPressed[controls.castSlot3]) return true;
        if (tc && tc.wasActionPressed('castSlot3')) return true;
      }
      if (k === 'Digit4') {
        if (controls.castSlot4 && pe.keysPressed[controls.castSlot4]) return true;
        if (tc && tc.wasActionPressed('castSlot4')) return true;
      }
      if (k === 'KeyF') {
        if (controls.special && pe.keysPressed[controls.special]) return true;
        if (tc && tc.wasActionPressed('special')) return true;
      }
      if (k === 'KeyE') {
        if (controls.interact && pe.keysPressed[controls.interact]) return true;
        if (tc && tc.wasActionPressed('interact')) return true;
      }
      if (k === 'Escape') {
        if (controls.pause && pe.keysPressed[controls.pause]) return true;
        if (tc && tc.wasActionPressed('pause')) return true;
      }
      return false;
    };

    const inputAdapter = {
      keysDown: pe.keysDown,
      keysPressed: pe.keysPressed,
      mouseX: pe.mouse.x,
      mouseY: pe.mouse.y,
      mouseLeftPressed: pe.mouse.pressed,
      mouseRightPressed: pe.mouse.rightPressed,
      isDown: (k) => checkKeyDown(k),
      wasPressed: (k) => checkKeyPressed(k)
    };

    this.player.update(dt, inputAdapter, this.level, this.camera, this.level.enemies);

    if (!this.player.alive && this.state === 'playing') {
      this.state = 'game_over';
      setTimeout(() => {
        window.canvasMenus.showScreen('game_over');
      }, 700);
    }

    this.level.update(dt, this.player);
    window.combatSystem.update(dt, this.level, this.player, this.level.enemies, this.camera);
    window.particleEngine.update(dt);

    // Camera Tracking: Smooth Horizontal Lookahead & Gentle Vertical Clamping
    const lookahead = this.player.facing * 50;
    const targetCamX = this.player.x - this.camera.w / 2 + lookahead;
    const targetCamY = this.player.y - this.camera.h / 2 - 10;

    this.camera.x += (targetCamX - this.camera.x) * 0.12;
    this.camera.y += (targetCamY - this.camera.y) * 0.14;

    // Clamping within level boundaries
    this.camera.x = Math.max(0, Math.min(this.level.width - this.camera.w, this.camera.x));
    this.camera.y = Math.max(0, Math.min(this.level.height - this.camera.h, this.camera.y));

    // Screen shake decay
    if (this.camera.shake > 0) {
      this.camera.shakeX = (Math.random() - 0.5) * this.camera.shake;
      this.camera.shakeY = (Math.random() - 0.5) * this.camera.shake;
      this.camera.shake = Math.max(0, this.camera.shake - dt * 15);
    } else {
      this.camera.shakeX = 0;
      this.camera.shakeY = 0;
    }
  }

  renderGameplay(ctx) {
    if (!this.level || !this.player) return;
    if (window.pixelEngine) window.pixelEngine.isHomeScreen = false;

    ctx.save();
    ctx.translate(Math.floor(this.camera.shakeX), Math.floor(this.camera.shakeY));

    // 1. MULTI-LAYER PARALLAX BACKGROUNDS (Seamless 480x270 Wrapping)
    const drawWrappedBg = (img, factor) => {
      if (!img) return;
      const offsetX = Math.floor(-(this.camera.x * factor)) % this.width;
      ctx.drawImage(img, offsetX, 0, this.width, this.height);
      if (offsetX < 0) {
        ctx.drawImage(img, offsetX + this.width, 0, this.width, this.height);
      } else if (offsetX > 0) {
        ctx.drawImage(img, offsetX - this.width, 0, this.width, this.height);
      }
    };

    const theme = this.level.theme || 'castle';

    // High-Definition Gothic Grand Entrance Hall Parallax Layer
    if (theme === 'castle' && window.assetManager && window.assetManager.isReady('bg_grand_hall')) {
      const hallImg = window.assetManager.get('bg_grand_hall');
      drawWrappedBg(hallImg, 0.16);

      // Atmospheric ambient lighting wash
      ctx.fillStyle = 'rgba(7, 5, 14, 0.35)';
      ctx.fillRect(0, 0, this.width, this.height);

      // Midground procedural arches & floating sconces
      const bg2 = window.spriteEngine.getParallaxLayer(2, this.width, this.height, theme);
      drawWrappedBg(bg2, 0.40);
    } else {
      const bg0 = window.spriteEngine.getParallaxLayer(0, this.width, this.height, theme);
      drawWrappedBg(bg0, 0.06);

      const bg1 = window.spriteEngine.getParallaxLayer(1, this.width, this.height, theme);
      drawWrappedBg(bg1, 0.22);

      const bg2 = window.spriteEngine.getParallaxLayer(2, this.width, this.height, theme);
      drawWrappedBg(bg2, 0.45);
    }

    // 2. MAIN PLATFORM STAGE TILES, COINS, TORCHES, CHESTS & GATEWAY
    this.level.draw(ctx, this.camera);

    // 3. COMBAT PROJECTILES
    window.combatSystem.draw(ctx, this.camera);

    // 4. PLAYER HERO SPRITE & SHIELD
    this.player.draw(ctx, this.camera);

    // 5. PARTICLES, DAMAGE NUMBERS & SHOCKWAVES
    window.particleEngine.draw(ctx, this.camera);

    // 6. ATMOSPHERIC 2D LIGHTING & RADIANT GLOW BLOOMS (Zero player torch halo)
    const lights = [
      ...this.level.getLights(),
      ...window.combatSystem.getLights()
    ];
    window.lightingEngine.render(ctx, this.camera, this.level.theme, lights);

    ctx.restore();

    // 7. IN-CANVAS RETRO PIXEL HUD
    this.hud.draw(ctx, this.width, this.height, this.player, this.level);

    // 8. MOBILE MULTI-TOUCH CONTROLS (Rendered when touch device active or forced)
    if (window.touchControls && window.touchControls.shouldShowControls()) {
      window.touchControls.draw(ctx, this.player);
    }

    // 9. MOBILE ROTATE-DEVICE GUIDANCE BANNER (If portrait mode detected)
    if (window.pixelEngine && window.pixelEngine.drawOrientationBanner) {
      window.pixelEngine.drawOrientationBanner(ctx);
    }
  }
}

window.GameEngine = GameEngine;

// Robust multi-environment bootloader (handles iframes, mobile browsers, and async script loading)
function bootHogwartsGame() {
  if (window.gameEngine && window.gameEngine.running) return;
  try {
    window.gameEngine = new GameEngine();
    window.game = window.gameEngine; // alias for universal compatibility
    window.gameEngine.init();
  } catch (err) {
    console.error('[Hogwarts Boot Error]', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootHogwartsGame);
  window.addEventListener('load', bootHogwartsGame);
} else {
  bootHogwartsGame();
}
// Instant safety fallback timer
setTimeout(bootHogwartsGame, 50);
