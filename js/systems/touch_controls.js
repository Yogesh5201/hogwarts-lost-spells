/**
 * HOGWARTS: THE LOST SPELLS - Mobile Touch Control System
 * Provides a dedicated, responsive, multi-touch virtual controller for mobile & tablet gameplay.
 * Features:
 * - Multi-touch tracking via touch.identifier (simultaneous move + jump + cast)
 * - Configurable movement: Virtual Analog Joystick OR Dual D-Pad buttons (◀ Left, ▶ Right)
 * - Ergonomic right-hand action cluster: Large Jump button, 4 circular Spell slots [1, 2, 3, 4] with cooldown sweeps,
 *   Special Ability [⚡ ULT] button with charging aura, and Contextual Interact [💬 E] button
 * - Handedness toggle: Right-Handed (movement left, spells right) vs Left-Handed (movement right, spells left)
 * - Custom button sizing (small, medium, large) & opacity (30% to 100%)
 * - Auto-detection of touch-capable devices ('ontouchstart' in window || navigator.maxTouchPoints > 0)
 * - Interactive testing preview area inside Settings
 */

class TouchControls {
  constructor() {
    this.canvas = null;
    this.touches = {}; // Map of touchId -> { id, startX, startY, currentX, currentY, targetButton }

    // Virtual action states (read by GameEngine inputAdapter)
    this.actions = {
      moveLeft: false,
      moveRight: false,
      jump: false,
      jumpPressed: false,
      castSlot1: false,
      castSlot2: false,
      castSlot3: false,
      castSlot4: false,
      special: false,
      interact: false,
      pause: false
    };

    // Frame press triggers (reset each endFrame)
    this.actionPressed = {
      jump: false,
      castSlot1: false,
      castSlot2: false,
      castSlot3: false,
      castSlot4: false,
      special: false,
      interact: false,
      pause: false
    };

    // Joystick state
    this.joystick = {
      active: false,
      touchId: null,
      baseX: 0,
      baseY: 0,
      knobX: 0,
      knobY: 0,
      radius: 40,
      dx: 0,
      dy: 0
    };

    // Button layout cache
    this.buttons = {};
    this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    this.forceShow = false;

    this.setupListeners();
  }

  setupListeners() {
    const target = window;

    const handleTouchStart = (e) => {
      this.isTouchDevice = true;
      const rect = this.getCanvasRect();
      if (!rect) return;

      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const vPos = this.screenToVirtual(t.clientX, t.clientY, rect);
        if (!vPos) continue;

        this.touches[t.identifier] = {
          id: t.identifier,
          startX: vPos.x,
          startY: vPos.y,
          currentX: vPos.x,
          currentY: vPos.y
        };

        this.processTouchPress(t.identifier, vPos.x, vPos.y);
      }

      // Prevent default browser scrolling and gestures while touching game
      if (this.shouldInterceptTouch(e)) {
        e.preventDefault();
      }
    };

    const handleTouchMove = (e) => {
      const rect = this.getCanvasRect();
      if (!rect) return;

      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const vPos = this.screenToVirtual(t.clientX, t.clientY, rect);
        if (!vPos) continue;

        if (this.touches[t.identifier]) {
          this.touches[t.identifier].currentX = vPos.x;
          this.touches[t.identifier].currentY = vPos.y;
          this.processTouchMove(t.identifier, vPos.x, vPos.y);
        }
      }

      if (this.shouldInterceptTouch(e)) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        this.processTouchRelease(t.identifier);
        delete this.touches[t.identifier];
      }
    };

    target.addEventListener('touchstart', handleTouchStart, { passive: false });
    target.addEventListener('touchmove', handleTouchMove, { passive: false });
    target.addEventListener('touchend', handleTouchEnd, { passive: false });
    target.addEventListener('touchcancel', handleTouchEnd, { passive: false });
  }

  shouldInterceptTouch(e) {
    if (window.gameEngine && window.gameEngine.state === 'playing') {
      return true;
    }
    return false;
  }

  getCanvasRect() {
    if (!this.canvas) {
      this.canvas = document.getElementById('game-canvas');
    }
    return this.canvas ? this.canvas.getBoundingClientRect() : null;
  }

  screenToVirtual(screenX, screenY, rect) {
    const pe = window.pixelEngine;
    if (!pe) return null;

    const sx = screenX - rect.left;
    const sy = screenY - rect.top;

    const vx = Math.floor((sx - pe.offsetX) / pe.scale);
    const vy = Math.floor((sy - pe.offsetY) / pe.scale);

    return {
      x: Math.max(0, Math.min(pe.virtualWidth - 1, vx)),
      y: Math.max(0, Math.min(pe.virtualHeight - 1, vy))
    };
  }

  getSettings() {
    const s = window.saveSystem ? window.saveSystem.data.settings : null;
    return (s && s.touch) ? s.touch : {
      enabled: 'auto',
      layout: 'buttons',
      handedness: 'right',
      buttonSize: 'medium',
      opacity: 0.75,
      sensitivity: 1.0
    };
  }

  isActive() {
    const cfg = this.getSettings();
    if (cfg.enabled === 'off') return false;
    if (cfg.enabled === 'always') return true;
    return this.isTouchDevice;
  }

  shouldShowControls() {
    return this.isActive();
  }

  // Calculate pixel bounds of on-screen virtual buttons
  computeLayout(virtualW = 480, virtualH = 270) {
    const cfg = this.getSettings();
    const isLeftHanded = cfg.handedness === 'left';
    const isJoystick = cfg.layout === 'joystick';

    let scale = 1.0;
    if (cfg.buttonSize === 'small') scale = 0.85;
    if (cfg.buttonSize === 'large') scale = 1.2;

    const buttons = {};

    // Base button dimensions
    const dpadW = Math.round(36 * scale);
    const dpadH = Math.round(34 * scale);
    const jumpR = Math.round(24 * scale);
    const spellR = Math.round(18 * scale);
    const utilR = Math.round(15 * scale);

    // Padding from virtual screen edges
    const marginX = 14;
    const marginY = 16;

    if (!isLeftHanded) {
      // Standard Right-Handed Layout:
      // Left side: Movement controls (D-Pad or Joystick)
      if (isJoystick) {
        buttons.joystick = {
          type: 'joystick',
          baseX: marginX + 38,
          baseY: virtualH - marginY - 38,
          radius: Math.round(38 * scale)
        };
      } else {
        buttons.dpadLeft = {
          type: 'button',
          action: 'moveLeft',
          x: marginX,
          y: virtualH - marginY - dpadH,
          w: dpadW,
          h: dpadH,
          label: '◀'
        };
        buttons.dpadRight = {
          type: 'button',
          action: 'moveRight',
          x: marginX + dpadW + 8,
          y: virtualH - marginY - dpadH,
          w: dpadW,
          h: dpadH,
          label: '▶'
        };
      }

      // Right side: Action cluster (Jump, Spells 1-4, Special / ULT)
      // Primary Jump Button at bottom-right
      const jumpCx = virtualW - marginX - Math.round(32 * scale);
      const jumpCy = virtualH - marginY - Math.round(30 * scale);

      buttons.jump = {
        type: 'circle',
        action: 'jump',
        cx: jumpCx,
        cy: jumpCy,
        r: jumpR,
        label: '▲ JUMP',
        color: '#EAB308'
      };

      // 4 Spell buttons arranged cleanly with generous clearance (NO OVERLAP):
      // Spell 1: Directly left of Jump
      // Spell 2: Diagonally top-left of Jump
      // Spell 3: Directly above Jump
      // Spell 4: Left of Spell 2
      const spellPositions = [
        { cx: jumpCx - Math.round(60 * scale), cy: jumpCy },
        { cx: jumpCx - Math.round(46 * scale), cy: jumpCy - Math.round(52 * scale) },
        { cx: jumpCx, cy: jumpCy - Math.round(68 * scale) },
        { cx: jumpCx - Math.round(98 * scale), cy: jumpCy - Math.round(24 * scale) }
      ];

      for (let s = 0; s < 4; s++) {
        buttons[`spell${s + 1}`] = {
          type: 'circle',
          action: `castSlot${s + 1}`,
          slotIndex: s,
          cx: spellPositions[s].cx,
          cy: spellPositions[s].cy,
          r: spellR,
          label: `${s + 1}`,
          color: '#38BDF8'
        };
      }

      // Special Ability [F] (⚡ ULT) — Positioned distinctly above Spells 2 & 4 with generous clearance
      buttons.special = {
        type: 'circle',
        action: 'special',
        cx: jumpCx - Math.round(92 * scale),
        cy: jumpCy - Math.round(82 * scale),
        r: utilR,
        label: '⚡ ULT',
        color: '#F59E0B'
      };
    } else {
      // Left-Handed Layout (Flipped)
      // Right side: Movement
      if (isJoystick) {
        buttons.joystick = {
          type: 'joystick',
          baseX: virtualW - marginX - 38,
          baseY: virtualH - marginY - 38,
          radius: Math.round(38 * scale)
        };
      } else {
        buttons.dpadLeft = {
          type: 'button',
          action: 'moveLeft',
          x: virtualW - marginX - dpadW * 2 - 8,
          y: virtualH - marginY - dpadH,
          w: dpadW,
          h: dpadH,
          label: '◀'
        };
        buttons.dpadRight = {
          type: 'button',
          action: 'moveRight',
          x: virtualW - marginX - dpadW,
          y: virtualH - marginY - dpadH,
          w: dpadW,
          h: dpadH,
          label: '▶'
        };
      }

      // Left side: Actions (Mirrored)
      const jumpCx = marginX + Math.round(32 * scale);
      const jumpCy = virtualH - marginY - Math.round(30 * scale);

      buttons.jump = {
        type: 'circle',
        action: 'jump',
        cx: jumpCx,
        cy: jumpCy,
        r: jumpR,
        label: '▲ JUMP',
        color: '#EAB308'
      };

      const spellPositionsLeft = [
        { cx: jumpCx + Math.round(60 * scale), cy: jumpCy },
        { cx: jumpCx + Math.round(46 * scale), cy: jumpCy - Math.round(52 * scale) },
        { cx: jumpCx, cy: jumpCy - Math.round(68 * scale) },
        { cx: jumpCx + Math.round(98 * scale), cy: jumpCy - Math.round(24 * scale) }
      ];

      for (let s = 0; s < 4; s++) {
        buttons[`spell${s + 1}`] = {
          type: 'circle',
          action: `castSlot${s + 1}`,
          slotIndex: s,
          cx: spellPositionsLeft[s].cx,
          cy: spellPositionsLeft[s].cy,
          r: spellR,
          label: `${s + 1}`,
          color: '#38BDF8'
        };
      }

      // Special Ability [F] (⚡ ULT) — Mirrored with generous clearance
      buttons.special = {
        type: 'circle',
        action: 'special',
        cx: jumpCx + Math.round(92 * scale),
        cy: jumpCy - Math.round(82 * scale),
        r: utilR,
        label: '⚡ ULT',
        color: '#F59E0B'
      };
    }

    // Pause Button (Always top corner opposite to player vitals, x: 340, y: 6)
    buttons.pause = {
      type: 'rect',
      action: 'pause',
      x: 338,
      y: 6,
      w: 44,
      h: 16,
      label: '⏸ ESC'
    };

    this.buttons = buttons;
    return buttons;
  }

  processTouchPress(touchId, vx, vy) {
    const btns = this.buttons;
    const cfg = this.getSettings();

    // Check Health Potion touch (top HUD beside hero vitals, x: 154, y: 6)
    if (vx >= 150 && vx <= 188 && vy >= 4 && vy <= 34) {
      if (window.gameEngine && window.gameEngine.player) {
        window.gameEngine.player.useHealthPotion();
      }
      return;
    }

    // Check Joystick base
    if (btns.joystick) {
      const j = btns.joystick;
      const dist = Math.hypot(vx - j.baseX, vy - j.baseY);
      if (dist <= j.radius * 1.35) {
        this.joystick.active = true;
        this.joystick.touchId = touchId;
        this.joystick.baseX = j.baseX;
        this.joystick.baseY = j.baseY;
        this.updateJoystickKnob(vx, vy);
        return;
      }
    }

    // Check circular buttons
    for (const key in btns) {
      const b = btns[key];
      if (b.type === 'circle') {
        const dist = Math.hypot(vx - b.cx, vy - b.cy);
        if (dist <= b.r * 1.25) {
          this.triggerAction(b.action, true);
          return;
        }
      } else if (b.type === 'button' || b.type === 'rect') {
        if (vx >= b.x && vx <= b.x + b.w && vy >= b.y && vy <= b.y + b.h) {
          this.triggerAction(b.action, true);
          return;
        }
      }
    }
  }

  processTouchMove(touchId, vx, vy) {
    if (this.joystick.active && this.joystick.touchId === touchId) {
      this.updateJoystickKnob(vx, vy);
      return;
    }

    // Check if dragging onto D-Pad
    const btns = this.buttons;
    if (btns.dpadLeft && btns.dpadRight) {
      const inLeft = vx >= btns.dpadLeft.x && vx <= btns.dpadLeft.x + btns.dpadLeft.w &&
                     vy >= btns.dpadLeft.y - 10 && vy <= btns.dpadLeft.y + btns.dpadLeft.h + 10;
      const inRight = vx >= btns.dpadRight.x && vx <= btns.dpadRight.x + btns.dpadRight.w &&
                      vy >= btns.dpadRight.y - 10 && vy <= btns.dpadRight.y + btns.dpadRight.h + 10;

      this.actions.moveLeft = inLeft;
      this.actions.moveRight = inRight;
    }
  }

  processTouchRelease(touchId) {
    if (this.joystick.active && this.joystick.touchId === touchId) {
      this.joystick.active = false;
      this.joystick.touchId = null;
      this.joystick.knobX = this.joystick.baseX;
      this.joystick.knobY = this.joystick.baseY;
      this.joystick.dx = 0;
      this.joystick.dy = 0;
      this.actions.moveLeft = false;
      this.actions.moveRight = false;
      return;
    }

    // Re-evaluate button holds based on remaining touches
    const remainingActions = {};
    const btns = this.buttons;

    for (const tId in this.touches) {
      if (parseInt(tId, 10) === touchId) continue;
      const t = this.touches[tId];
      for (const key in btns) {
        const b = btns[key];
        if (b.type === 'circle') {
          if (Math.hypot(t.currentX - b.cx, t.currentY - b.cy) <= b.r * 1.25) {
            remainingActions[b.action] = true;
          }
        } else if (b.type === 'button' || b.type === 'rect') {
          if (t.currentX >= b.x && t.currentX <= b.x + b.w &&
              t.currentY >= b.y && t.currentY <= b.y + b.h) {
            remainingActions[b.action] = true;
          }
        }
      }
    }

    // Release actions no longer touched
    for (const act in this.actions) {
      if (!remainingActions[act] && act !== 'moveLeft' && act !== 'moveRight') {
        this.actions[act] = false;
      }
    }

    if (!btns.joystick) {
      this.actions.moveLeft = !!remainingActions.moveLeft;
      this.actions.moveRight = !!remainingActions.moveRight;
    }
  }

  updateJoystickKnob(vx, vy) {
    const j = this.joystick;
    let dx = vx - j.baseX;
    let dy = vy - j.baseY;
    const dist = Math.hypot(dx, dy);

    if (dist > j.radius) {
      dx = (dx / dist) * j.radius;
      dy = (dy / dist) * j.radius;
    }

    j.knobX = j.baseX + dx;
    j.knobY = j.baseY + dy;
    j.dx = dx / j.radius;
    j.dy = dy / j.radius;

    // Deadzone threshold 0.22
    const threshold = 0.22;
    this.actions.moveLeft = j.dx < -threshold;
    this.actions.moveRight = j.dx > threshold;

    // Upward deflection can trigger jump
    if (j.dy < -0.65) {
      if (!this.actions.jump) {
        this.actionPressed.jump = true;
      }
      this.actions.jump = true;
    } else {
      this.actions.jump = false;
    }
  }

  triggerAction(action, isPressed) {
    if (isPressed) {
      this.actions[action] = true;
      this.actionPressed[action] = true;

      // Handle pause directly
      if (action === 'pause' && window.gameEngine) {
        if (window.gameEngine.state === 'playing') {
          window.gameEngine.pauseGame();
        } else if (window.gameEngine.state === 'paused') {
          window.gameEngine.resumeGameplay();
        }
      }
    } else {
      this.actions[action] = false;
    }
  }

  // --- QUERY INTERFACE FOR GAME ENGINE INPUT ADAPTER ---
  isActionDown(actionName) {
    if (this.actions[actionName] !== undefined) {
      return !!this.actions[actionName];
    }
    const map = {
      'KeyA': 'moveLeft',
      'ArrowLeft': 'moveLeft',
      'KeyD': 'moveRight',
      'ArrowRight': 'moveRight',
      'Space': 'jump',
      'KeyW': 'jump',
      'ArrowUp': 'jump',
      'Digit1': 'castSlot1',
      'Digit2': 'castSlot2',
      'Digit3': 'castSlot3',
      'Digit4': 'castSlot4',
      'KeyF': 'special',
      'KeyE': 'interact',
      'Escape': 'pause'
    };
    const act = map[actionName];
    return act ? !!this.actions[act] : false;
  }

  wasActionPressed(actionName) {
    if (this.actionPressed[actionName] !== undefined) {
      return !!this.actionPressed[actionName];
    }
    const map = {
      'Space': 'jump',
      'KeyW': 'jump',
      'ArrowUp': 'jump',
      'Digit1': 'castSlot1',
      'Digit2': 'castSlot2',
      'Digit3': 'castSlot3',
      'Digit4': 'castSlot4',
      'KeyF': 'special',
      'KeyE': 'interact',
      'Escape': 'pause'
    };
    const act = map[actionName];
    return act ? !!this.actionPressed[act] : false;
  }

  endFrame() {
    // Reset one-shot presses
    for (const k in this.actionPressed) {
      this.actionPressed[k] = false;
    }
  }

  // --- IN-CANVAS PIXEL-ART RENDERING ---
  draw(ctx, player) {
    if (!this.isActive()) return;
    if (!window.gameEngine || window.gameEngine.state !== 'playing') return;

    const btns = this.computeLayout(480, 270);
    const cfg = this.getSettings();
    const opacity = Math.max(0.3, Math.min(1.0, cfg.opacity || 0.75));

    ctx.save();
    ctx.globalAlpha = opacity;

    // 1. Draw Joystick OR D-Pad
    if (btns.joystick) {
      this.drawJoystick(ctx, btns.joystick);
    } else {
      if (btns.dpadLeft) this.drawButton(ctx, btns.dpadLeft, this.actions.moveLeft);
      if (btns.dpadRight) this.drawButton(ctx, btns.dpadRight, this.actions.moveRight);
    }

    // 2. Draw Jump Button
    if (btns.jump) {
      this.drawCircularButton(ctx, btns.jump, this.actions.jump);
    }

    // 3. Draw 4 Spell Slots with Cooldown Sweeps & Icons
    for (let s = 0; s < 4; s++) {
      const b = btns[`spell${s + 1}`];
      if (b && player) {
        const spellId = player.equippedSpells[s];
        const cd = player.spellCooldowns[spellId] || 0;
        const spellData = window.GAME_SPELLS[spellId];
        const maxCd = spellData ? spellData.cooldown : 2.0;
        const cdRatio = Math.max(0, Math.min(1, cd / maxCd));

        this.drawSpellButton(ctx, b, spellId, cdRatio, this.actions[`castSlot${s + 1}`]);
      }
    }

    // 4. Special Ability Button [⚡ ULT]
    if (btns.special && player) {
      const isReady = player.specialCooldown <= 0;
      this.drawSpecialButton(ctx, btns.special, isReady, this.actions.special, player.specialCooldown);
    }

    ctx.restore();
  }

  drawJoystick(ctx, j) {
    const isTouched = this.joystick.active;
    const kx = isTouched ? this.joystick.knobX : j.baseX;
    const ky = isTouched ? this.joystick.knobY : j.baseY;

    // Base circle
    ctx.fillStyle = 'rgba(10, 8, 18, 0.75)';
    ctx.beginPath();
    ctx.arc(j.baseX, j.baseY, j.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isTouched ? '#F59E0B' : '#64748B';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Directional Cross Guide
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.moveTo(j.baseX - j.radius + 6, j.baseY);
    ctx.lineTo(j.baseX + j.radius - 6, j.baseY);
    ctx.moveTo(j.baseX, j.baseY - j.radius + 6);
    ctx.lineTo(j.baseX, j.baseY + j.radius - 6);
    ctx.stroke();

    // Knob
    ctx.fillStyle = isTouched ? '#F59E0B' : '#D4AF37';
    ctx.beginPath();
    ctx.arc(kx, ky, Math.round(j.radius * 0.44), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Knob center gem
    ctx.fillStyle = '#181424';
    ctx.fillRect(kx - 3, ky - 3, 6, 6);
  }

  drawButton(ctx, b, isHeld) {
    const pe = window.pixelEngine;
    if (pe) {
      pe.drawPixelBox(ctx, b.x, b.y, b.w, b.h, isHeld ? 'primary' : 'gold');
      pe.drawText(ctx, b.label, b.x + Math.floor(b.w / 2), b.y + Math.floor(b.h / 2) - 4, {
        align: 'center',
        size: 8,
        color: isHeld ? '#FFE169' : '#FFFFFF',
        shadow: true
      });
    }
  }

  drawCircularButton(ctx, b, isHeld) {
    const pe = window.pixelEngine;

    // Body
    ctx.fillStyle = isHeld ? '#780000' : 'rgba(15, 12, 24, 0.88)';
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.fill();

    // Outer Gilded Bevel
    ctx.strokeStyle = isHeld ? '#FF6B6B' : (b.color || '#D4AF37');
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r - 3, 0, Math.PI * 2);
    ctx.stroke();

    if (pe) {
      pe.drawText(ctx, b.label, b.cx, b.cy - 4, {
        align: 'center',
        size: b.r > 20 ? 7 : 6,
        color: isHeld ? '#FFE169' : '#FFFFFF',
        shadow: true
      });
    }
  }

  drawSpellButton(ctx, b, spellId, cdRatio, isHeld) {
    const pe = window.pixelEngine;

    // Body
    ctx.fillStyle = isHeld ? '#1E3A5F' : 'rgba(12, 10, 20, 0.88)';
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.fill();

    // Spell Icon
    if (window.spriteEngine && spellId) {
      const icon = window.spriteEngine.getSpellIcon(spellId);
      const iconSize = Math.round(b.r * 1.35);
      ctx.drawImage(icon, 0, 0, 44, 44, b.cx - iconSize / 2, b.cy - iconSize / 2, iconSize, iconSize);
    }

    // Cooldown Sweep Overlay (Radial clock sweep)
    if (cdRatio > 0) {
      ctx.fillStyle = 'rgba(5, 4, 10, 0.72)';
      ctx.beginPath();
      ctx.moveTo(b.cx, b.cy);
      ctx.arc(b.cx, b.cy, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cdRatio, false);
      ctx.closePath();
      ctx.fill();
    }

    // Outer Bevel
    ctx.strokeStyle = isHeld ? '#38BDF8' : (cdRatio > 0 ? '#475569' : '#D4AF37');
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.stroke();

    // Number Badge (Top-left)
    if (pe) {
      ctx.fillStyle = 'rgba(10, 8, 16, 0.9)';
      ctx.fillRect(b.cx - b.r, b.cy - b.r, 9, 9);
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(b.cx - b.r + 0.5, b.cy - b.r + 0.5, 8, 8);

      pe.drawText(ctx, b.label, b.cx - b.r + 2, b.cy - b.r + 1, {
        size: 5.5,
        color: '#FFD700',
        shadow: false
      });
    }
  }

  drawSpecialButton(ctx, b, isReady, isHeld, cd = 0) {
    const pe = window.pixelEngine;

    // Glowing charging aura if ready
    if (isReady) {
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
      ctx.strokeStyle = `rgba(245, 158, 11, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, b.r + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = isHeld ? '#78350F' : (isReady ? '#B45309' : 'rgba(20, 16, 28, 0.88)');
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isReady ? '#FCD34D' : '#64748B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.stroke();

    if (pe) {
      if (isReady) {
        pe.drawText(ctx, '⚡ ULT', b.cx, b.cy - 3, {
          align: 'center',
          size: 5.5,
          color: '#FFE169',
          shadow: true
        });
      } else {
        const cdStr = cd > 0 ? `${Math.ceil(cd)}s` : 'WAIT';
        pe.drawText(ctx, cdStr, b.cx, b.cy - 3, {
          align: 'center',
          size: 6,
          color: '#94A3B8',
          shadow: true
        });
      }
    }
  }

  // --- INTERACTIVE PREVIEW INSIDE SETTINGS MENU ---
  drawSettingsPreview(ctx, x, y, w, h) {
    const pe = window.pixelEngine;
    pe.drawPixelBox(ctx, x, y, w, h, 'dark');

    pe.drawText(ctx, 'TOUCH CONTROLS INTERACTIVE TEST FIELD', x + w / 2, y + 6, {
      align: 'center',
      size: 6.5,
      color: '#FFE169'
    });

    const isJoy = this.getSettings().layout === 'joystick';
    pe.drawText(ctx, `MODE: ${isJoy ? 'VIRTUAL JOYSTICK' : 'D-PAD BUTTONS'}  •  TRY TAPPING BUTTONS BELOW`, x + w / 2, y + 17, {
      align: 'center',
      size: 5.5,
      color: '#94A3B8'
    });

    // Mini test buttons inside the preview box
    const leftHeld = this.actions.moveLeft;
    const rightHeld = this.actions.moveRight;
    const jumpHeld = this.actions.jump;

    const btnY = y + 28;
    const bW = 34;
    const bH = 22;

    // Movement test
    pe.drawButton(ctx, x + 16, btnY, bW, bH, '◀', { style: leftHeld ? 'primary' : 'gold', size: 6 });
    pe.drawButton(ctx, x + 16 + bW + 6, btnY, bW, bH, '▶', { style: rightHeld ? 'primary' : 'gold', size: 6 });

    // Jump test
    pe.drawButton(ctx, x + w - 16 - bW * 2 - 6, btnY, bW * 2 + 6, bH, '▲ JUMP', { style: jumpHeld ? 'primary' : 'secondary', size: 6 });

    // Spells 1-4 test
    for (let s = 0; s < 4; s++) {
      const isSlotHeld = this.actions[`castSlot${s + 1}`];
      pe.drawButton(ctx, x + 104 + s * 24, btnY, 20, bH, `${s + 1}`, {
        style: isSlotHeld ? 'primary' : 'dark',
        size: 6
      });
    }
  }
}

window.touchControls = new TouchControls();
