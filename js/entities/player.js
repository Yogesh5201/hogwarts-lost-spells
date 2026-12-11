/**
 * HOGWARTS: THE LOST SPELLS - 2D Platformer Player Entity
 * Responsive side-scrolling action platformer physics:
 * - Gravity, acceleration, friction, ground detection
 * - Variable jump height, Coyote Time (0.12s), Jump Buffering (0.12s)
 * - Double jump, Dodge Roll with i-frames
 * - Casting spells in mid-air and while running (Keys 1-4)
 * - Platform collision (Solid walls + One-way jump-through platforms)
 */

class Player {
  constructor(x, y, charId = 'harry', wandId = 'phoenix') {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;

    // Platformer Hitbox (Width: 26, Height: 42)
    this.width = 26;
    this.height = 42;
    this.radius = 16; // for circular combat hitboxes

    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.wasOnGround = false;

    // Platformer Physics Constants
    this.gravity = 32.0;
    this.maxFallSpeed = 16.0;
    this.accel = 32.0;
    this.friction = 26.0;
    this.jumpForce = -13.0;

    // Coyote Time & Jump Buffering
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.hasDoubleJumped = false;

    // Animation System
    this.animState = 'idle'; // 'idle', 'run', 'jump_up', 'jump_down', 'cast', 'hurt'
    this.animTimer = 0;
    this.animFrame = 0;
    this.castTimer = 0;

    // Character & Wand Data
    this.initCharacter(charId);
    this.initWand(wandId);

    // 4 Equipped Spell slots mapped to Keys 1, 2, 3, 4!
    this.equippedSpells = window.saveSystem.data.equippedSpells.slice(0, 4);
    this.spellCooldowns = {};
    this.equippedSpells.forEach(id => (this.spellCooldowns[id] = 0));

    // Dodge Roll
    this.isDashing = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;

    // Protego Shield
    this.shieldActive = false;
    this.shieldTimer = 0;

    // Special Ability (Key F)
    this.specialCooldown = 0;
    this.specialActive = false;
    this.specialTimer = 0;

    this.hurtTimer = 0;
    this.alive = true;
  }

  initCharacter(charId) {
    this.character = window.GAME_CHARACTERS[charId] || window.GAME_CHARACTERS.harry;
    this.hp = this.character.stats.hp;
    this.maxHp = this.character.stats.maxHp;
    this.mana = this.character.stats.mana;
    this.maxMana = this.character.stats.maxMana;
    this.speed = this.character.stats.speed;
    this.spellPower = this.character.stats.spellPower;
    this.defense = this.character.stats.defense;
    this.manaRegen = this.character.stats.manaRegen;
    this.slowTimer = 0;
  }

  initWand(wandId) {
    this.wand = window.GAME_WANDS[wandId] || window.GAME_WANDS.phoenix;
  }

  updateLoadout() {
    this.equippedSpells = window.saveSystem.data.equippedSpells.slice(0, 4);
    this.initCharacter(window.saveSystem.data.selectedCharacter);
    this.initWand(window.saveSystem.data.selectedWand);
  }

  update(dt, input, level, camera, enemies) {
    if (!this.alive) return;

    // 1. Cooldowns & Regeneration
    for (const s in this.spellCooldowns) {
      if (this.spellCooldowns[s] > 0) {
        let cdRate = dt;
        // Harry's Golden Snitch Surge accelerates cooldowns 2.5x faster!
        if (this.specialActive && this.character.id === 'harry') cdRate *= 2.5;
        this.spellCooldowns[s] = Math.max(0, this.spellCooldowns[s] - cdRate);
      }
    }
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);
    if (this.hurtTimer > 0) this.hurtTimer = Math.max(0, this.hurtTimer - dt);

    const regenRate = this.manaRegen * (this.wand ? this.wand.stats.manaRegenMod : 1.0);
    this.mana = Math.min(this.maxMana, this.mana + regenRate * dt);

    if (this.shieldActive) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) this.shieldActive = false;
    }
    if (this.specialActive) {
      this.specialTimer -= dt;
      if (this.specialTimer <= 0) this.specialActive = false;
    }

    // Ron's Knight's Gambit Sentinel Pulverizer:
    // Orbiting spectral stone knights smash any on-screen enemy within 68px!
    if (this.specialActive && this.character.id === 'ron') {
      this.sentinelAttackTimer = (this.sentinelAttackTimer || 0) - dt;
      if (this.sentinelAttackTimer <= 0 && enemies) {
        for (const enemy of enemies) {
          if (!enemy.alive) continue;
          if (camera) {
            if (enemy.x + 20 < camera.x || enemy.x - 20 > camera.x + camera.w ||
                enemy.y + 20 < camera.y || enemy.y - 20 > camera.y + camera.h) continue;
          }
          const distE = Math.hypot(enemy.x - this.x, enemy.y - this.y);
          if (distE < 68) {
            enemy.takeDamage(75, true, this.x, this.y, 'knight_gambit');
            enemy.applyKnockback(Math.sign(enemy.x - this.x) * 22, -10);
            window.particleEngine.spawnBurst(enemy.x, enemy.y, 14, '#94A3B8', 3.0, 3, '#FFFFFF');
            window.particleEngine.addText('PULVERIZED!', enemy.x, enemy.y - 25, '#F59E0B', true);
            if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(true);
            this.sentinelAttackTimer = 0.35;
            break;
          }
        }
      }
    }

    // 2. Dodge Roll Update
    if (this.isDashing) {
      this.dashTimer -= dt;
      this.vx = this.facing * 11.5;
      this.vy = 0; // suspend gravity during dash roll

      // Ghost trail
      if (Math.random() < 0.75) {
        window.particleEngine.particles.push({
          x: this.x + (Math.random() - 0.5) * 6,
          y: this.y + (Math.random() - 0.5) * 6,
          vx: 0,
          vy: 0,
          color: 'rgba(244, 180, 26, 0.45)',
          glow: '#FFD700',
          size: 10,
          initialSize: 10,
          shrink: true,
          life: 0.2,
          maxLife: 0.2,
          alpha: 0.7,
          shape: 'circle'
        });
      }

      this.moveAndCollide(dt, level);
      if (this.dashTimer <= 0) this.isDashing = false;
      return;
    }

    // 3. Horizontal Input & Movement
    let moveDir = 0;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) moveDir -= 1;
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) moveDir += 1;

    if (this.slowTimer > 0) {
      this.slowTimer = Math.max(0, this.slowTimer - dt);
    }

    if (moveDir !== 0) {
      this.facing = moveDir;
      let targetSpeed = moveDir * (this.speed * 1.55);
      if (this.slowTimer > 0) targetSpeed *= 0.45;
      if (this.specialActive && this.character.id === 'harry') targetSpeed *= 1.45;

      // Acceleration
      this.vx += (targetSpeed - this.vx) * Math.min(1, this.accel * dt);
    } else {
      // Friction deceleration
      this.vx -= this.vx * Math.min(1, this.friction * dt);
      if (Math.abs(this.vx) < 0.1) this.vx = 0;
    }

    // 4. Gravity & Fall Speed
    this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

    // 5. Coyote Time & Jump Buffering
    if (this.onGround) {
      this.coyoteTimer = 0.12;
      this.hasDoubleJumped = false;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.wasPressed('KeyW') || input.wasPressed('Space') || input.wasPressed('ArrowUp')) {
      this.jumpBufferTimer = 0.12;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Execute Jump
    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        // Ground Jump
        this.vy = this.jumpForce;
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        this.onGround = false;
        window.soundEngine.playDash();
        window.particleEngine.spawnBurst(this.x, this.y + this.height / 2, 8, '#CED4DA', 2.0, 2.5);
      } else if (!this.hasDoubleJumped) {
        // Double Jump (Magical leap with spark ring)
        this.vy = this.jumpForce * 0.95;
        this.hasDoubleJumped = true;
        this.jumpBufferTimer = 0;
        window.soundEngine.playSpellCast('protego');
        window.particleEngine.addShockwave(this.x, this.y + 10, 30, '#F4B41A', 2);
      }
    }

    // Variable Jump Height: release jump early to cut ascent
    const jumpHeld = input.isDown('KeyW') || input.isDown('Space') || input.isDown('ArrowUp');
    if (!jumpHeld && this.vy < -4.0) {
      this.vy *= 0.55;
    }

    // 6. Platformer Physics & Tile Collision
    const dropThrough = input.isDown('KeyS') || input.isDown('ArrowDown');
    this.moveAndCollide(dt, level, dropThrough);

    // 7. Dodge Roll (Shift or Down + Jump)
    if (input.wasPressed('ShiftLeft') && this.dashCooldown <= 0) {
      this.performDodgeRoll();
    }

    // 8. Animation State
    if (this.castTimer > 0) {
      this.castTimer -= dt;
      this.animState = 'cast';
    } else if (!this.onGround) {
      this.animState = this.vy < 0 ? 'jump_up' : 'jump_down';
    } else if (Math.abs(this.vx) > 0.4) {
      this.animState = 'run';
      this.animTimer += dt * 11;
      this.animFrame = Math.floor(this.animTimer) % 6;
      if (this.animFrame === 1 || this.animFrame === 4) {
        if (Math.random() < 0.4) {
          window.particleEngine.particles.push({
            x: this.x - this.facing * 8,
            y: this.y + this.height / 2 - 2,
            vx: -this.facing * 1.5,
            vy: -0.6,
            color: 'rgba(210, 195, 170, 0.5)',
            glow: null,
            size: 3,
            initialSize: 3,
            shrink: true,
            life: 0.25,
            maxLife: 0.25,
            alpha: 0.6,
            shape: 'circle'
          });
        }
      }
    } else {
      this.animState = 'idle';
      this.animTimer += dt * 3.5;
      this.animFrame = Math.floor(this.animTimer) % 4;
    }

    // 9. Special Ability [F]
    if (input.wasPressed('KeyF') && this.specialCooldown <= 0) {
      this.activateSpecial();
    }

    // 10. Health Potion [E]
    if (input.wasPressed('KeyE')) this.useHealthPotion();

    // 11. Spell Casting: Strictly horizontal forward trajectory by default!
    // Spells travel forward at wand tip height across the screen.
    // They NEVER dive downwards into the platform floor when above an enemy!
    let castAngle = this.facing === 1 ? 0 : Math.PI;

    if (input.isDown('KeyW') || input.isDown('ArrowUp')) {
      castAngle = this.facing === 1 ? -Math.PI / 6 : -5 * Math.PI / 6; // gentle 30 deg upward
    } else if ((input.isDown('KeyS') || input.isDown('ArrowDown')) && !this.onGround) {
      castAngle = this.facing === 1 ? Math.PI / 6 : 5 * Math.PI / 6; // gentle 30 deg downward ONLY when airborne
    }

    // Default target: directly forward horizontally at wand tip height!
    let targetX = this.x + Math.cos(castAngle) * 500;
    let targetY = (this.y - 6) + Math.sin(castAngle) * 500;

    ['Digit1', 'Digit2', 'Digit3', 'Digit4'].forEach((key, slotIdx) => {
      if (input.wasPressed(key)) {
        this.castEquippedSpell(slotIdx, targetX, targetY);
      }
    });

    if (input.mouseLeftPressed) {
      const worldMouseX = input.mouseX + camera.x;
      const worldMouseY = input.mouseY + camera.y;
      this.facing = worldMouseX >= this.x ? 1 : -1;

      // Mouse cast: keep horizontal unless deliberately aiming upward
      let mCastAngle = this.facing === 1 ? 0 : Math.PI;
      if (worldMouseY < this.y - 40) {
        mCastAngle = this.facing === 1 ? -Math.PI / 6 : -5 * Math.PI / 6; // 30 deg upward
      } else if (worldMouseY > this.y + 40 && !this.onGround) {
        mCastAngle = this.facing === 1 ? Math.PI / 6 : 5 * Math.PI / 6; // 30 deg downward ONLY in mid-air
      }

      const mTargetX = this.x + Math.cos(mCastAngle) * 500;
      const mTargetY = (this.y - 6) + Math.sin(mCastAngle) * 500;
      this.castEquippedSpell(0, mTargetX, mTargetY);
    }

    if (input.mouseRightPressed) {
      const pIdx = this.equippedSpells.indexOf('protego');
      this.castEquippedSpell(pIdx !== -1 ? pIdx : 3, targetX, targetY);
    }
  }

  performDodgeRoll() {
    this.isDashing = true;
    this.dashTimer = 0.22;
    this.dashCooldown = 1.0;
    window.soundEngine.playDash();
    window.particleEngine.addShockwave(this.x, this.y, 35, '#F4B41A', 3);
  }

  moveAndCollide(dt, level, dropThrough = false) {
    const ts = level.tileSize;

    // --- HORIZONTAL MOVEMENT & WALL COLLISION ---
    this.x += this.vx * dt * 60;

    const left = this.x - this.width / 2;
    const right = this.x + this.width / 2;
    const top = this.y - this.height / 2;
    const bottom = this.y + this.height / 2;

    const minTileX = Math.floor(left / ts);
    const maxTileX = Math.floor(right / ts);
    const minTileY = Math.floor(top / ts);
    const maxTileY = Math.floor((bottom - 1) / ts);

    for (let ty = minTileY; ty <= maxTileY; ty++) {
      for (let tx = minTileX; tx <= maxTileX; tx++) {
        if (level.isSolidAt(tx, ty)) {
          if (this.vx > 0) {
            this.x = tx * ts - this.width / 2;
            this.vx = 0;
          } else if (this.vx < 0) {
            this.x = (tx + 1) * ts + this.width / 2;
            this.vx = 0;
          }
        }
      }
    }

    // Safety Boundary Enforcement: Prevent player from ever getting embedded in level perimeter
    const minAllowedX = ts + this.width / 2 + 2;
    const maxAllowedX = level.width - ts - this.width / 2 - 2;
    this.x = Math.max(minAllowedX, Math.min(maxAllowedX, this.x));

    // --- VERTICAL MOVEMENT & PLATFORM COLLISION ---
    this.wasOnGround = this.onGround;
    this.onGround = false;
    this.y += this.vy * dt * 60;

    const newLeft = this.x - this.width / 2;
    const newRight = this.x + this.width / 2;
    const newTop = this.y - this.height / 2;
    const newBottom = this.y + this.height / 2;

    const vMinTileX = Math.floor(newLeft / ts);
    const vMaxTileX = Math.floor(newRight / ts);
    const vMinTileY = Math.floor(newTop / ts);
    const vMaxTileY = Math.floor(newBottom / ts);

    // Ceiling Collision
    if (this.vy < 0) {
      for (let tx = vMinTileX; tx <= vMaxTileX; tx++) {
        if (level.isSolidAt(tx, vMinTileY)) {
          this.y = (vMinTileY + 1) * ts + this.height / 2;
          this.vy = 0;
          break;
        }
      }
    }

    // Floor / Ground Collision & One-Way Platform Detection
    if (this.vy >= 0) {
      for (let tx = vMinTileX; tx <= vMaxTileX; tx++) {
        const isSolid = level.isSolidAt(tx, vMaxTileY);
        const isOneWay = level.isOneWayAt(tx, vMaxTileY);

        if (isSolid) {
          this.y = vMaxTileY * ts - this.height / 2;
          this.vy = 0;
          this.onGround = true;
          break;
        } else if (isOneWay && !dropThrough) {
          // Landing on top of one-way platform
          const platformTop = vMaxTileY * ts;
          const previousBottom = (this.y - this.vy * dt * 60) + this.height / 2;
          if (previousBottom <= platformTop + 6 && newBottom >= platformTop) {
            this.y = platformTop - this.height / 2;
            this.vy = 0;
            this.onGround = true;
            break;
          }
        }
      }
    }

    // Boundary constraints
    this.x = Math.max(this.width / 2, Math.min(level.width - this.width / 2, this.x));

    // Bottomless Pit Check
    if (this.y > level.height + 50) {
      this.takeDamage(35, this.x, this.y, true);
      // Respawn at last safe platform ledge
      this.x = 80;
      this.y = 200;
      this.vx = 0;
      this.vy = 0;
    }

    // Spike Hazard Collision Check
    this.checkSpikeHazards(level);
  }

  checkSpikeHazards(level) {
    if (!this.alive || !level) return;

    const ts = level.tileSize;
    // Check player's collision bounds (with 3px inset for fair, tight platforming)
    const pLeft = this.x - this.width / 2 + 3;
    const pRight = this.x + this.width / 2 - 3;
    const feetTileY = Math.floor((this.y + this.height / 2 + 2) / ts);
    const bodyTileY = Math.floor(this.y / ts);
    const minTX = Math.floor(pLeft / ts);
    const maxTX = Math.floor(pRight / ts);

    for (let tx = minTX; tx <= maxTX; tx++) {
      if (level.isSpikeAt(tx, feetTileY) || level.isSpikeAt(tx, bodyTileY)) {
        this.hitSpikes(tx * ts + ts / 2, feetTileY * ts);
        return;
      }
    }
  }

  hitSpikes(spikeCenterX, spikeCenterY) {
    if (!this.alive || this.hurtTimer > 0) return;

    // Cancel dodge roll so player cannot roll across lethal floor spikes without penalty
    this.isDashing = false;

    const spikeDamage = 35;
    this.takeDamage(spikeDamage, spikeCenterX, spikeCenterY, true);

    // Hazard bounce: Launch player upwards into the air to give a chance to escape!
    this.vy = -7.5;
    this.vx = (this.x < spikeCenterX ? -1 : 1) * 3.5;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    // Sparks, dust, and visual feedback
    window.particleEngine.spawnBurst(this.x, this.y + this.height / 2, 16, '#EF4444', 3.5, 4, '#FFE169');
    window.particleEngine.addShockwave(this.x, this.y + this.height / 2, 45, '#EF4444', 3);
    window.particleEngine.addText('SPIKED!', this.x, this.y - 25, '#EF4444', true);

    if (window.soundEngine) {
      if (typeof window.soundEngine.playPlayerHurt === 'function') window.soundEngine.playPlayerHurt();
      if (typeof window.soundEngine.playImpact === 'function') window.soundEngine.playImpact(true);
    }
    if (window.gameEngine && typeof window.gameEngine.triggerScreenShake === 'function') {
      window.gameEngine.triggerScreenShake(7);
    }
  }

  activateShield(wandData) {
    this.shieldActive = true;
    let duration = 3.5;
    if (wandData && wandData.id === 'unicorn') duration += 2.0;
    this.shieldTimer = duration;
  }

  castEquippedSpell(slotIndex, targetX, targetY) {
    if (slotIndex < 0 || slotIndex >= this.equippedSpells.length) return false;
    const spellId = this.equippedSpells[slotIndex];
    if (!spellId) return false;

    const spell = window.GAME_SPELLS[spellId];
    if (!spell) return false;

    if (this.spellCooldowns[spellId] > 0) return false;

    let cd = spell.cooldown * (this.wand ? this.wand.stats.cooldownMod : 1.0);
    if (this.character.id === 'hermione') cd *= 0.8;
    if (this.specialActive && this.character.id === 'harry') cd *= 0.6;
    // Strict clamp: every cooldown is strictly between 1.0s and 3.0s based on spell power
    cd = Math.max(1.0, Math.min(3.0, cd));
    this.spellCooldowns[spellId] = cd;

    this.castTimer = 0.38;
    window.combatSystem.castPlayerSpell(spellId, this, targetX, targetY, this.wand, this.character);
    return true;
  }

  activateSpecial() {
    this.specialCooldown = this.character.special.cooldown;
    this.specialActive = true;
    this.specialTimer = this.character.special.duration;

    window.particleEngine.addShockwave(this.x, this.y, 85, this.character.accentColor || '#F59E0B', 4);
    window.particleEngine.addText(this.character.special.name.toUpperCase() + '!', this.x, this.y - 30, this.character.accentColor || '#FFE169', true);

    switch (this.character.id) {
      case 'harry':
        window.soundEngine.playSpellCast('patronum');
        window.particleEngine.spawnBurst(this.x, this.y, 25, '#FFE169', 4.0, 4, '#FFFFFF');
        break;

      case 'hermione':
        for (const s in this.spellCooldowns) this.spellCooldowns[s] = 0;
        this.heal(45);
        this.mana = Math.min(this.maxMana, this.mana + 50);
        window.soundEngine.playVictory();
        window.particleEngine.addShockwave(this.x, this.y, 100, '#38BDF8', 5);
        break;

      case 'ron':
        this.activateShield(this.wand);
        this.defense *= 1.5;
        window.soundEngine.playImpact(true);
        window.particleEngine.spawnBurst(this.x, this.y, 25, '#94A3B8', 3.5, 4, '#F59E0B');
        break;

      case 'dumbledore':
        this.heal(this.maxHp);
        this.mana = this.maxMana;
        window.particleEngine.spawnBurst(this.x, this.y, 40, '#FF4500', 5.0, 5, '#FFE169');
        window.soundEngine.playSpellCast('patronum');
        if (window.combatSystem && window.combatSystem.castPhoenixProjectile) {
          window.combatSystem.castPhoenixProjectile(this);
        }
        break;

      case 'snape':
        window.soundEngine.playSpellCast('diffindo');
        window.particleEngine.spawnBurst(this.x, this.y, 20, '#DC2626', 3.5, 3, '#18181B');
        if (window.combatSystem && window.combatSystem.castSectumsempraProjectiles) {
          window.combatSystem.castSectumsempraProjectiles(this);
        }
        break;

      case 'malfoy':
        window.soundEngine.playSpellCast('depulso');
        window.particleEngine.spawnBurst(this.x, this.y, 20, '#10B981', 3.5, 3, '#059669');
        if (window.combatSystem && window.combatSystem.castSerpensortiaProjectile) {
          window.combatSystem.castSerpensortiaProjectile(this);
        }
        break;

      default:
        window.soundEngine.playSpellCast('expelliarmus');
        break;
    }
  }

  useHealthPotion() {
    const save = window.saveSystem ? window.saveSystem.data : null;
    const potionCount = (save && save.potions) ? save.potions.health : 0;
    if (potionCount <= 0) {
      if (window.particleEngine) {
        window.particleEngine.addText('NO POTIONS', this.x, this.y - 25, '#EF4444', true);
      }
      return;
    }
    if (this.hp >= this.maxHp) {
      if (window.particleEngine) {
        window.particleEngine.addText('MAX HP', this.x, this.y - 25, '#FFD700', true);
      }
      return;
    }
    save.potions.health -= 1;
    window.saveSystem.save();
    this.heal(55);
    if (window.soundEngine) window.soundEngine.playChestOpen();
    if (window.particleEngine) {
      window.particleEngine.addText('+55 HP', this.x, this.y - 25, '#2EC4B6', true);
    }
  }

  useManaPotion() {
    if (window.saveSystem.data.potions.mana > 0 && this.mana < this.maxMana) {
      window.saveSystem.data.potions.mana -= 1;
      window.saveSystem.save();
      this.mana = Math.min(this.maxMana, this.mana + 70);
      window.soundEngine.playChestOpen();
      window.particleEngine.addText('+70 MP', this.x, this.y - 25, '#4CC9F0', true);
    }
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    window.particleEngine.spawnBurst(this.x, this.y, 10, '#2EC4B6', 2.0, 3);
  }

  takeDamage(amount, sourceX, sourceY, isHazard = false) {
    if (!this.alive || (this.isDashing && !isHazard) || this.hurtTimer > 0) return;

    let finalDamage = amount / this.defense;

    // Difficulty scaling
    const diff = window.saveSystem && window.saveSystem.data.settings && window.saveSystem.data.settings.gameplay && window.saveSystem.data.settings.gameplay.difficulty;
    if (diff === 'easy') finalDamage *= 0.75;
    else if (diff === 'hard') finalDamage *= 1.4;

    if (this.character.id === 'ron' && this.hp < this.maxHp * 0.5) finalDamage *= 0.7;
    if (!isHazard && this.character.id === 'harry' && Math.random() < 0.15) {
      window.particleEngine.addText('EVADED!', this.x, this.y - 20, '#FFD700');
      return;
    }

    this.hp = Math.max(0, this.hp - Math.floor(finalDamage));
    this.hurtTimer = 0.9; // Generous invulnerability window (i-frames)

    // Platformer knockback: gentle flinch bounce so player retains full control
    this.vx = (this.x < sourceX ? -1 : 1) * 3.2;
    this.vy = -2.5;

    // Damage numbers setting
    const showDmg = !window.saveSystem || !window.saveSystem.data.settings || !window.saveSystem.data.settings.gameplay || window.saveSystem.data.settings.gameplay.damageNumbers !== false;
    if (showDmg) {
      window.particleEngine.addText(`-${Math.floor(finalDamage)}`, this.x, this.y - 20, '#E63946', true);
    }

    if (this.hp <= 0) {
      this.alive = false;
      window.soundEngine.playDefeat();
      window.particleEngine.spawnBurst(this.x, this.y, 35, '#111116', 4.0, 4);
    }
  }

  draw(ctx, camera) {
    const px = Math.floor(this.x - camera.x);
    const py = Math.floor(this.y - camera.y);

    // Protego Shield Bubble (Image 3 Dome)
    if (this.shieldActive) {
      ctx.save();
      ctx.strokeStyle = '#4CC9F0';
      ctx.fillStyle = 'rgba(76, 201, 240, 0.22)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#72EFDD';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(px, py, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Classic Retro Invulnerability Flashing during hurtTimer
    if (this.hurtTimer > 0) {
      ctx.save();
      ctx.filter = 'brightness(2.2) drop-shadow(0 0 10px #D90429)';
      if (Math.floor(this.hurtTimer * 20) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }
    }

    // Ground anchor shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(px, py + 22, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Prominent, crisp, large hero sprite with distinct equipped wand & fluid cast swing
    const wandId = this.wand ? this.wand.id : 'phoenix';
    const frameIndex = this.animState === 'cast'
      ? Math.max(0, Math.min(3, Math.floor((1 - (this.castTimer / 0.38)) * 4)))
      : this.animFrame;
    const sprite = window.spriteEngine.getCharacterSprite(this.character.id, this.facing, this.animState, frameIndex, wandId);
    ctx.drawImage(sprite, px - 28, py - 30, 56, 56);

    // Harry's Golden Snitch Surge Visual:
    // Animated Golden Snitch with flapping silver wings actively orbiting Harry!
    if (this.specialActive && this.character.id === 'harry') {
      ctx.save();
      const snitchAngle = (performance.now() * 0.007);
      const snitchX = px + Math.cos(snitchAngle) * 32;
      const snitchY = py - 8 + Math.sin(snitchAngle * 2) * 14;
      // Gold orb with gleam
      ctx.fillStyle = '#FFE169';
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(snitchX, snitchY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(snitchX - 1, snitchY - 1, 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Flapping silver wings
      const wingFlap = Math.sin(performance.now() * 0.035) * 4;
      ctx.strokeStyle = '#F1F5F9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(snitchX - 2, snitchY);
      ctx.lineTo(snitchX - 8, snitchY - 6 + wingFlap);
      ctx.moveTo(snitchX + 2, snitchY);
      ctx.lineTo(snitchX + 8, snitchY - 6 - wingFlap);
      ctx.stroke();
      ctx.restore();
    }

    // Ron's Knight's Gambit Visual:
    // 2 Spectral Stone Chess Knights rotating around Ron
    if (this.specialActive && this.character.id === 'ron') {
      ctx.save();
      const knightAngle = (performance.now() * 0.004);
      for (let k = 0; k < 2; k++) {
        const kAng = knightAngle + k * Math.PI;
        const kx = px + Math.cos(kAng) * 36;
        const ky = py + Math.sin(kAng) * 20;
        // Stone Knight piece
        ctx.fillStyle = '#64748B';
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 10;
        ctx.fillRect(kx - 5, ky - 6, 10, 12);
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(kx - 4, ky - 9, 8, 4); // horse mane
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(kx + (Math.cos(kAng) > 0 ? 1 : -3), ky - 8, 2, 2); // glowing cyan eyes
      }
      ctx.restore();
    }

    if (this.hurtTimer > 0) {
      ctx.restore();
    }
  }
}

window.Player = Player;
