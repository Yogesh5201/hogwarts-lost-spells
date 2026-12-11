/**
 * HOGWARTS: THE LOST SPELLS - Platformer Enemy & Boss Entity
 * Side-scrolling platformer enemy AI:
 * - Gravity and ground platform collision
 * - Ledge patrol & cliff turnaround detection
 * - Facing direction, ranged casting, melee charges, and flying sine waves
 * - Attack telegraphing (hazard rings/lines) and boss arena routines
 */

class Enemy {
  constructor(x, y, enemyTypeKey) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.enemyKey = enemyTypeKey;

    const data = window.GAME_ENEMIES[enemyTypeKey] || window.GAME_ENEMIES.pixie;
    this.id = data.id;
    this.name = data.name;
    this.title = data.title || null;
    this.type = data.type; // 'swarmer', 'caster', 'bruiser', 'boss'
    this.isBoss = !!data.isBoss;
    this.flying = !!data.flying;
    this.hp = data.hp;
    this.maxHp = data.maxHp || data.hp;
    this.speed = data.speed;
    this.damage = data.damage;
    this.attackRange = data.attackRange;
    this.attackCooldownMax = data.attackCooldown;
    this.attackCooldown = Math.random() * this.attackCooldownMax;
    this.xp = data.xp;
    this.gold = data.gold;
    this.radius = this.isBoss ? 32 : 18;
    this.color = data.color;
    this.projectileType = data.projectileType || 'enemy_stupefy';
    this.armor = data.armor || 0;
    this.power = data.power || null;
    this.weakness = data.weakness || null;
    this.fireTrailTimer = 0;
    this.phases = data.phases || null;
    this.currentPhaseIndex = 0;

    // Platformer Physics
    this.facing = -1; // 1 = right, -1 = left
    this.gravity = 30.0;
    this.onGround = false;
    this.width = this.isBoss ? 48 : 28;
    this.height = this.isBoss ? 56 : 38;

    // Territory & Patrol Boundaries (Enemies NEVER leave their designated sector)
    this.spawnX = x;
    this.spawnY = y;
    this.patrolRadius = this.isBoss ? 550 : 200;
    this.patrolMinX = this.spawnX - this.patrolRadius;
    this.patrolMaxX = this.spawnX + this.patrolRadius;

    // AI States: 'patrol', 'chase', 'telegraph', 'attack', 'dying'
    this.aiState = 'patrol';
    this.detectionRange = 360;
    this.patrolTimer = 2.0;
    this.telegraphTimer = 0;
    this.telegraphDuration = this.isBoss ? 0.9 : 0.5;

    // Status Effects
    this.stunTimer = 0;
    this.stunVulnerable = false;
    this.disarmTimer = 0;
    this.burnTimer = 0;
    this.burnTickTimer = 0;
    this.burnDamage = 0;
    this.freezeTimer = 0;
    this.levitateTimer = 0;
    this.levitateTargetY = null;
    this.wasLevitated = false;
    this.depulsoBanish = false;

    this.hurtTimer = 0;
    this.animTimer = 0;
    this.animFrame = 0;
    this.alive = true;
    this.isDying = false;
    this.deathTimer = 0;

    // Boss intro standoff delay so player can react on arena entry
    this.bossIntroTimer = this.isBoss ? 1.4 : 0;
    this.bossRoared = false;
  }

  update(dt, player, level) {
    if (this.isDying) {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) this.alive = false;
      return;
    }

    if (!this.alive) return;

    // Out-of-bounds failsafe: If an enemy is ever pushed or blown outside the stage boundaries,
    // kill them cleanly immediately so they do not get lost off-screen and prevent the gateway from opening!
    if (level) {
      if (this.y < -80 || this.y > level.height + 140 || this.x < -100 || this.x > level.width + 100) {
        this.die();
        return;
      }
    }

    // Anti-wall embedded safeguard: if spawned inside solid tile, shift up onto nearest clear floor
    if (!this.flying && level) {
      const ts = level.tileSize;
      const tx = Math.floor(this.x / ts);
      const ty = Math.floor(this.y / ts);
      if (level.isSolidAt(tx, ty)) {
        for (let r = ty - 1; r >= 1; r--) {
          if (!level.isSolidAt(tx, r)) {
            this.y = (r + 1) * ts - this.height / 2;
            this.spawnY = this.y;
            this.vy = 0;
            break;
          }
        }
      }
    }

    this.animTimer += dt * 5;
    this.animFrame = Math.floor(this.animTimer);

    if (this.hurtTimer > 0) this.hurtTimer = Math.max(0, this.hurtTimer - dt);
    if (this.disarmTimer > 0) this.disarmTimer = Math.max(0, this.disarmTimer - dt);

    // Boss intro standoff delay
    if (this.isBoss && this.bossIntroTimer > 0) {
      this.bossIntroTimer -= dt;
      this.vx = 0;
      if (!this.bossRoared) {
        this.bossRoared = true;
        try {
          if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(true);
          window.particleEngine.addText('ROAAAR!', this.x, this.y - 32, '#EF4444', true);
          window.particleEngine.addShockwave(this.x, this.y + 16, 40, '#FF4D6D', 3);
        } catch(e) {}
      }
      this.moveAndCollide(dt, level);
      return;
    }

    // 1. Status Effects
    if (this.burnTimer > 0) {
      this.burnTimer -= dt;
      this.burnTickTimer -= dt;
      if (this.burnTickTimer <= 0) {
        this.burnTickTimer = 0.5;
        this.hp -= this.burnDamage;
        window.particleEngine.addText(`-${this.burnDamage}`, this.x, this.y - 18, '#FF6F00');
        if (this.hp <= 0) this.die();
      }
    }

    if (this.freezeTimer > 0) {
      this.freezeTimer -= dt;
      return;
    }

    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    // LEVIOSO ANTI-GRAVITY SUSPENSION:
    // Smoothly lifts target ~45px into the air, where they HOVER helplessly in a rotating stasis field.
    // They cannot vanish off-screen, and when the duration expires, they slam into the ground for impact damage!
    if (this.levitateTimer > 0) {
      this.levitateTimer -= dt;
      if (!this.levitateTargetY) {
        this.levitateTargetY = Math.max(36, this.y - 45);
      }
      if (this.y > this.levitateTargetY) {
        this.vy = -2.5;
        this.y = Math.max(this.levitateTargetY, this.y + this.vy * dt * 60);
      } else {
        // Suspended in anti-gravity stasis
        this.vy = 0;
        this.y = this.levitateTargetY + Math.sin(this.animTimer * 5) * 3;
      }

      // Check ceiling collision so enemy never gets pushed through ceiling
      if (level && level.isSolidAt(Math.floor(this.x / level.tileSize), Math.floor((this.y - this.height / 2) / level.tileSize))) {
        this.y += 4;
        this.levitateTargetY = this.y;
      }

      // Emit anti-gravity stasis particles
      if (Math.random() < 0.3) {
        window.particleEngine.particles.push({
          x: this.x + (Math.random() - 0.5) * (this.width || 24),
          y: this.y + (this.height || 30) / 2,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -1.2,
          color: '#9D4EDD',
          glow: '#E0AAFF',
          size: 3,
          initialSize: 3,
          shrink: true,
          life: 0.35,
          maxLife: 0.35,
          alpha: 0.85,
          shape: 'circle'
        });
      }

      // Levitation just expired: trigger fall slam
      if (this.levitateTimer <= 0) {
        this.levitateTargetY = null;
        this.wasLevitated = true;
        this.vy = 5.0; // slam back toward ground
        window.particleEngine.addShockwave(this.x, this.y, 40, '#9D4EDD', 2);
      }
      return;
    }

    // Passive Powers
    if (this.power === 'despair_aura' && player && player.alive) {
      const distP = Math.hypot(player.x - this.x, player.y - this.y);
      if (distP < 80) {
        player.takeDamage(12 * dt, this.x, this.y);
        player.slowTimer = 0.5;
        if (Math.random() < 0.2) {
          window.particleEngine.spawnBurst(player.x, player.y, 2, '#A0E7E5', 1, 1.5);
        }
      }
    }

    if (this.power === 'fire_trail') {
      this.fireTrailTimer -= dt;
      if (this.fireTrailTimer <= 0) {
        this.fireTrailTimer = 0.4;
        window.particleEngine.spawnBurst(this.x, this.y + this.height / 2 - 2, 3, '#FF6F00', 0.8, 2, '#FFAA00');
        if (player && player.alive) {
          const distEmber = Math.hypot(player.x - this.x, player.y - (this.y + this.height / 2));
          if (distEmber < 20) {
            player.takeDamage(4, this.x, this.y);
          }
        }
      }
    }

    if (this.power === 'stone_hardening' && this.hp < this.maxHp * 0.5) {
      this.armor = 0.65;
    }

    // 2. Boss Phase Transitions
    if (this.isBoss && this.phases && this.phases.length > 1) {
      const hpPercent = this.hp / this.maxHp;
      for (let i = this.phases.length - 1; i >= 0; i--) {
        if (hpPercent <= this.phases[i].hpThreshold && this.currentPhaseIndex < i) {
          this.currentPhaseIndex = i;
          window.particleEngine.addShockwave(this.x, this.y, 120, '#FF4136', 6);
          window.particleEngine.addText(`PHASE ${i + 1}: ${this.phases[i].name}!`, this.x, this.y - 40, '#FFD700', true);
          if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(true);
          break;
        }
      }
    }

    // 3. Platformer Physics & Gravity (if not flying)
    if (!this.flying) {
      this.vy = Math.min(16, this.vy + this.gravity * dt);
      this.moveAndCollide(dt, level);
    } else {
      // Flying sine wave movement (Pixies) - anchored to spawn position
      this.y += Math.sin(this.animTimer * 2) * 1.2;
      if (Math.abs(this.y - this.spawnY) > 80) {
        this.y += (this.spawnY - this.y) * dt * 1.2;
      }
    }

    // 4. AI Behavior & Territory Enforcement
    const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
    const distFromSpawn = Math.abs(this.x - this.spawnX);
    const isPlayerInTerritory = player.x >= this.patrolMinX - 30 && player.x <= this.patrolMaxX + 30;
    const isOutOfBounds = this.x < this.patrolMinX || this.x > this.patrolMaxX;

    if (this.attackCooldown > 0) {
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    }

    if (this.aiState === 'telegraph') {
      this.telegraphTimer -= dt;
      if (this.telegraphTimer <= 0) {
        this.executeAttack(player);
        this.aiState = 'chase';
        this.attackCooldown = this.attackCooldownMax;
      }
      return;
    }

    const ts = level.tileSize;

    // Helper: Checks if there is solid or one-way ground 1 tile ahead in the given direction
    const hasGroundAhead = (dir) => {
      if (this.flying) return true;
      const checkX = this.x + dir * (this.width / 2 + 8);
      const checkTileX = Math.floor(checkX / ts);
      const checkTileY = Math.floor((this.y + this.height / 2 + 8) / ts);

      // 1. Spikes (tile 6) are lethal hazards, NOT safe walking ground!
      if (level.tiles[checkTileY] && level.tiles[checkTileY][checkTileX] === 6) {
        return false;
      }
      const feetTileY = Math.floor((this.y + this.height / 2) / ts);
      if (level.tiles[feetTileY] && level.tiles[feetTileY][checkTileX] === 6) {
        return false;
      }

      // 2. Solid wall obstacle directly ahead at body height - turn around cleanly!
      const bodyTileY = Math.floor(this.y / ts);
      if (level.isSolidAt(checkTileX, bodyTileY)) {
        return false;
      }

      return level.isSolidAt(checkTileX, checkTileY) || level.isOneWayAt(checkTileX, checkTileY);
    };

    // A. BOUNDARY CHECK: If enemy leaves its area or player ran far away, RETREAT TO SPAWN!
    if (!this.isBoss && (isOutOfBounds || (!isPlayerInTerritory && distFromSpawn > 40))) {
      this.facing = this.x > this.spawnX ? -1 : 1;
      if (!hasGroundAhead(this.facing)) {
        this.vx = 0; // Don't leap off cliff even when returning
      } else {
        this.vx = this.facing * (this.speed * 0.6);
      }
      if (distFromSpawn < 20) {
        this.vx = 0;
      }
      return;
    }

    // B. PATROL MODE: Wander calmly within designated area
    if ((distToPlayer > this.detectionRange || !isPlayerInTerritory) && !this.isBoss) {
      this.patrolTimer -= dt;
      if (this.patrolTimer <= 0) {
        this.patrolTimer = 2.0 + Math.random() * 2.0;
        this.facing *= -1; // turn around
      }

      // Check cliff ahead
      if (!hasGroundAhead(this.facing)) {
        this.facing *= -1; // Turn around cleanly at ledge!
      }

      // Keep within patrol bounds
      if (this.x + this.facing * 16 < this.patrolMinX) this.facing = 1;
      if (this.x + this.facing * 16 > this.patrolMaxX) this.facing = -1;

      this.vx = this.facing * (this.speed * 0.45);
    } else {
      // C. CHASE & COMBAT MODE: Bound strictly to patrol sector!
      this.facing = player.x >= this.x ? 1 : -1;

      if (this.type === 'caster') {
        // Keep ranged distance from player
        const xDist = Math.abs(player.x - this.x);
        let desiredVx = 0;
        if (xDist > 250) {
          desiredVx = this.facing * this.speed;
        } else if (xDist < 150) {
          desiredVx = -this.facing * this.speed;
        }

        const moveDir = Math.sign(desiredVx);
        if (moveDir !== 0 && !hasGroundAhead(moveDir)) {
          this.vx = 0; // Never jump off ledge
        } else if (this.x + desiredVx * dt * 60 < this.patrolMinX || this.x + desiredVx * dt * 60 > this.patrolMaxX) {
          this.vx = 0; // Stay inside territory
        } else {
          this.vx = desiredVx;
        }

        if (distToPlayer <= this.attackRange && this.attackCooldown <= 0) {
          this.aiState = 'telegraph';
          this.telegraphTimer = this.telegraphDuration;
        }
      } else {
        // Melee Swarmer / Bruiser charge
        let desiredVx = this.facing * this.speed;
        if (!hasGroundAhead(this.facing)) {
          this.vx = 0; // Never step into empty void
        } else if (this.x + desiredVx * dt * 60 < this.patrolMinX || this.x + desiredVx * dt * 60 > this.patrolMaxX) {
          this.vx = 0; // Stay inside territory
        } else {
          this.vx = desiredVx;
        }

        if (distToPlayer < this.attackRange && this.attackCooldown <= 0) {
          this.aiState = 'telegraph';
          this.telegraphTimer = this.telegraphDuration;
        }
      }
    }
  }

  moveAndCollide(dt, level) {
    const ts = level.tileSize;

    // Horizontal Movement
    this.x += this.vx * dt * 60;
    const left = this.x - this.width / 2;
    const right = this.x + this.width / 2;
    const top = this.y - this.height / 2;
    const bottom = this.y + this.height / 2;

    const minTX = Math.floor(left / ts);
    const maxTX = Math.floor(right / ts);
    const minTY = Math.floor(top / ts);
    const maxTY = Math.floor((bottom - 1) / ts);

    for (let ty = minTY; ty <= maxTY; ty++) {
      for (let tx = minTX; tx <= maxTX; tx++) {
        if (level.isSolidAt(tx, ty)) {
          if (this.depulsoBanish) {
            this.depulsoBanish = false;
            this.takeDamage(55, false, this.x, this.y, 'wall_slam');
            window.particleEngine.addText('WALL SLAM!', this.x, this.y - 25, '#EF4444', true);
            window.particleEngine.spawnBurst(this.x, this.y, 16, '#94A3B8', 3.0, 3, '#FFFFFF');
            if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(true);
          }
          if (this.vx > 0) {
            this.x = tx * ts - this.width / 2;
            this.vx = 0;
            this.facing = -1;
          } else if (this.vx < 0) {
            this.x = (tx + 1) * ts + this.width / 2;
            this.vx = 0;
            this.facing = 1;
          }
        }
      }
    }

    // Vertical Movement
    this.onGround = false;
    this.y += this.vy * dt * 60;

    const nLeft = this.x - this.width / 2;
    const nRight = this.x + this.width / 2;
    const nBottom = this.y + this.height / 2;

    const vMinTX = Math.floor(nLeft / ts);
    const vMaxTX = Math.floor(nRight / ts);
    const vMaxTY = Math.floor(nBottom / ts);

    if (this.vy >= 0) {
      for (let tx = vMinTX; tx <= vMaxTX; tx++) {
        const isSolid = level.isSolidAt(tx, vMaxTY);
        const isOneWay = level.isOneWayAt(tx, vMaxTY);

        if (isSolid || isOneWay) {
          this.y = vMaxTY * ts - this.height / 2;
          this.vy = 0;
          this.onGround = true;
          if (this.wasLevitated) {
            this.wasLevitated = false;
            this.takeDamage(35, false, this.x, this.y, 'fall');
            window.particleEngine.addText('SLAM!', this.x, this.y - 20, '#F59E0B', true);
            window.particleEngine.spawnBurst(this.x, this.y + this.height / 2, 12, '#CBD5E1', 2.0, 2);
            if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(false);
          }
          break;
        }
      }
    }

    // Check Spike Hazards for enemy
    if (this.alive && !this.isDying && !this.flying) {
      const feetTY = Math.floor((this.y + this.height / 2 + 2) / ts);
      const bodyTY = Math.floor(this.y / ts);
      for (let tx = vMinTX; tx <= vMaxTX; tx++) {
        if (level.isSpikeAt(tx, feetTY) || level.isSpikeAt(tx, bodyTY)) {
          this.takeDamage(55, true, this.x, feetTY * ts, 'spikes');
          this.vy = -5.0;
          window.particleEngine.addText('IMPALED!', this.x, this.y - 20, '#EF4444', true);
          window.particleEngine.spawnBurst(this.x, this.y + this.height / 2, 14, '#EF4444', 3.0, 3, '#FFE169');
          if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(true);
          break;
        }
      }
    }
  }

  executeAttack(player) {
    if (!this.alive || this.isDying) return;
    if (this.disarmTimer > 0) return; // Disarmed by Expelliarmus!

    if (this.isBoss) {
      switch (this.id) {
        case 'boss_troll':
          // Mountain Troll boulder throw + ground smash shockwave
          window.combatSystem.castEnemyProjectile(this, player.x, player.y, 'boulder');
          window.particleEngine.addShockwave(this.x, this.y + this.height / 2, 45, '#588157', 3);
          break;

        case 'boss_voldemort':
          // Lord Voldemort Avada Kedavra beam + dark curse bolts
          window.combatSystem.castEnemyProjectile(this, player.x, player.y, 'avada_beam');
          [-0.3, 0.3].forEach(off => {
            const angle = Math.atan2(player.y - this.y, player.x - this.x) + off;
            window.combatSystem.enemyProjectiles.push({
              type: 'curse',
              x: this.x,
              y: this.y,
              vx: Math.cos(angle) * 8.0,
              vy: Math.sin(angle) * 8.0,
              angle: angle,
              damage: this.damage * 0.75,
              rangeLeft: 550,
              radius: 6,
              color: '#9B51E0',
              glowColor: '#E0AAFF',
              animFrame: 0
            });
          });
          break;

        default:
          window.combatSystem.castEnemyProjectile(this, player.x, player.y, this.projectileType);
          break;
      }
    } else if (this.power === 'triple_arrow') {
      [-0.18, 0, 0.18].forEach(off => {
        window.combatSystem.castEnemyProjectile(this, player.x + Math.sin(off) * 50, player.y + Math.cos(off) * 50, 'magic_arrow');
      });
    } else if (this.power === 'web_snare') {
      window.combatSystem.castEnemyProjectile(this, player.x, player.y, 'web_snare');
    } else if (this.power === 'homing_curse') {
      window.combatSystem.castEnemyProjectile(this, player.x, player.y, 'homing_hex');
    } else if (this.type === 'caster') {
      window.combatSystem.castEnemyProjectile(this, player.x, player.y, this.projectileType);
    } else {
      // Melee attack
      const d = Math.hypot(player.x - this.x, player.y - this.y);
      if (d < this.radius + player.radius + 14) {
        player.takeDamage(this.damage, this.x, this.y);
        if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(false);
      }
    }
  }

  takeDamage(amount, isCrit = false, fromX = null, fromY = null, spellId = null) {
    if (!this.alive || this.isDying) return;

    // 1. Shield Defense check (Cursed Armor Iron Shield)
    if (this.power === 'iron_shield' && fromX !== null) {
      const hitFromFront = Math.sign(fromX - this.x) === this.facing;
      const isImpaired = this.stunTimer > 0 || this.freezeTimer > 0 || this.levitateTimer > 0;
      if (hitFromFront && !isImpaired) {
        if (spellId === 'expelliarmus') {
          this.applyStun(2.0);
          window.particleEngine.addText('GUARD BROKEN!', this.x, this.y - 25, '#FFD700', true);
          if (window.soundEngine && window.soundEngine.playImpact) window.soundEngine.playImpact(true);
        } else {
          window.particleEngine.spawnBurst(this.x + this.facing * 12, this.y, 6, '#FFE169', 2, 2);
          window.particleEngine.addText('BLOCKED!', this.x, this.y - 22, '#38BDF8', true);
          try { window.soundEngine.playImpact(false); } catch(e){}
          return;
        }
      }
    }

    // 2. Smoke Apparition (Death Eater Scout)
    if (this.power === 'smoke_apparition' && !this.isBoss) {
      if (this.stunTimer <= 0 && this.freezeTimer <= 0 && Math.random() < 0.4) {
        window.particleEngine.spawnBurst(this.x, this.y, 10, '#181824', 2.0, 2.5, '#A855F7');
        const shiftDir = Math.random() > 0.5 ? 1 : -1;
        this.x += shiftDir * 55;
        window.particleEngine.addText('APPARATED!', this.x, this.y - 25, '#C084FC', true);
      }
    }

    // 3. Status Multipliers & Elemental Weaknesses
    if (this.levitateTimer > 0) amount *= 1.5;
    if (this.power === 'despair_aura' && spellId === 'patronum') {
      amount *= 3.0;
      window.particleEngine.addText('PATRONUS PURGE!', this.x, this.y - 30, '#FFFFFF', true);
    } else if (this.weakness === 'fire' && (spellId === 'incendio' || spellId === 'confringo')) {
      amount *= 2.0;
      window.particleEngine.addText('FIRE WEAKNESS!', this.x, this.y - 30, '#FF6F00', true);
    }

    // 4. Armor Damage Reduction
    const armorMod = Math.max(0.15, 1 - (this.armor || 0));
    const finalDamage = Math.max(1, Math.floor(amount * armorMod));

    this.hp -= finalDamage;
    this.hurtTimer = 0.3;

    // Damage numbers setting
    const showDmg = !window.saveSystem || !window.saveSystem.data.settings || !window.saveSystem.data.settings.gameplay || window.saveSystem.data.settings.gameplay.damageNumbers !== false;
    if (showDmg) {
      window.particleEngine.addText(
        `${finalDamage}${isCrit ? '!' : ''}`,
        this.x,
        this.y - 20,
        isCrit ? '#FFD700' : '#FFFFFF',
        isCrit
      );
    }

    if (this.hp <= 0) this.die();
  }

  applyKnockback(vx, vy) {
    if (this.isBoss) {
      this.vx += vx * 0.2;
    } else {
      this.vx += vx * 0.8;
      this.vy = -4.0; // small upward pop
    }
  }

  applyStun(duration) {
    this.stunTimer = duration;
    this.aiState = 'chase';
  }

  applyBurn(duration, damagePerTick) {
    this.burnTimer = duration;
    this.burnTickTimer = 0.5;
    this.burnDamage = damagePerTick;
  }

  applyFreeze(duration) {
    this.freezeTimer = duration;
  }

  applyLevitate(duration) {
    this.levitateTimer = duration;
  }

  applyPetrify(duration) {
    this.stunTimer = duration;
  }

  die() {
    if (this.isDying) return;
    this.isDying = true;
    this.deathTimer = 0.35;
    this.hp = 0;

    window.particleEngine.spawnBurst(this.x, this.y, this.isBoss ? 45 : 18, this.color, 3.8, 4);

    const goldMin = Array.isArray(this.gold) ? this.gold[0] : 10;
    const goldMax = Array.isArray(this.gold) ? this.gold[1] : 25;
    const goldDrop = Math.floor(goldMin + Math.random() * (goldMax - goldMin));
    window.saveSystem.addGalleons(goldDrop);
    window.saveSystem.addXp(this.xp);
    if (window.soundEngine && typeof window.soundEngine.playCoin === 'function') {
      window.soundEngine.playCoin();
    }
    window.particleEngine.addText(`+${goldDrop} Galleons`, this.x, this.y - 25, '#FFD700', true);

    if (window.saveSystem.data.selectedWand === 'phoenix' && window.gameEngine && window.gameEngine.player) {
      window.gameEngine.player.heal(4);
    }
  }

  draw(ctx, camera) {
    if (!this.alive) return;

    const px = Math.floor(this.x - camera.x);
    const py = Math.floor(this.y - camera.y);

    // Telegraph Hazard Indicator
    if (this.aiState === 'telegraph') {
      ctx.save();
      const progress = 1 - this.telegraphTimer / this.telegraphDuration;
      ctx.strokeStyle = '#D90429';
      ctx.fillStyle = 'rgba(217, 4, 41, 0.25)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px, py, this.radius + 14 * progress, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (this.hurtTimer > 0) {
      ctx.save();
      ctx.filter = 'brightness(2.2) contrast(1.5)';
    }

    const sprite = window.spriteEngine.getEnemySprite(this.enemyKey, this.animFrame, this.facing);
    const size = this.isBoss ? 68 : 44;
    const offset = size / 2;
    ctx.drawImage(sprite, px - offset, py - offset, size, size);

    if (this.hurtTimer > 0) {
      ctx.restore();
    }

    // Overhead Health Bar & Name Tag
    if (!this.isBoss) {
      const barW = 32;
      const barH = 4;
      const hpRatio = Math.max(0, this.hp / this.maxHp);
      ctx.fillStyle = 'rgba(10, 8, 18, 0.85)';
      ctx.fillRect(px - barW / 2, py - this.height / 2 - 8, barW, barH);
      ctx.fillStyle = '#D90429';
      ctx.fillRect(px - barW / 2, py - this.height / 2 - 8, Math.floor(barW * hpRatio), barH);
      ctx.strokeStyle = '#591820';
      ctx.lineWidth = 1;
      ctx.strokeRect(px - barW / 2 - 0.5, py - this.height / 2 - 8.5, barW + 1, barH + 1);

      if (window.pixelEngine && (this.hp < this.maxHp || Math.hypot(this.x - (window.gameEngine && window.gameEngine.player ? window.gameEngine.player.x : 0), this.y - (window.gameEngine && window.gameEngine.player ? window.gameEngine.player.y : 0)) < 180)) {
        window.pixelEngine.drawText(ctx, this.name, px, py - this.height / 2 - 17, {
          size: 6,
          color: '#F1F5F9',
          align: 'center',
          shadow: true
        });
      }
    }

    // --- VISUAL SPELL STATUS OVERLAYS ---
    // 1. Frozen in Solid Ice Block (Glacius)
    if (this.freezeTimer > 0) {
      ctx.save();
      const bw = this.width + 10;
      const bh = this.height + 8;
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.fillRect(px - bw / 2, py - bh / 2, bw, bh);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - bw / 2, py - bh / 2, bw, bh);
      // Ice crack highlights
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(px - bw / 2 + 3, py - bh / 2 + 3, bw - 6, 2);
      ctx.fillRect(px - bw / 2 + 4, py - bh / 2 + 5, 2, 8);
      ctx.restore();
    }

    // 2. Ablaze in Roaring Fire & Embers (Incendio / Confringo)
    if (this.burnTimer > 0) {
      ctx.save();
      const fAnim = Math.floor(this.animTimer * 8);
      const flameH = 12 + (fAnim % 4) * 2;
      // Flickering orange/yellow flames around base and body
      ctx.fillStyle = '#FF6F00';
      ctx.fillRect(px - this.width / 2 + 2, py + this.height / 2 - flameH, 6, flameH);
      ctx.fillRect(px + this.width / 2 - 8, py + this.height / 2 - flameH + 2, 6, flameH - 2);
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(px - 4, py + this.height / 2 - flameH - 4, 8, flameH);
      ctx.fillStyle = '#FFF';
      ctx.fillRect(px - 2, py + this.height / 2 - flameH - 2, 4, flameH - 4);
      ctx.restore();
    }

    // 3. Levitation Rings (Levioso)
    if (this.levitateTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#F4D03F';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#F7DC6F';
      ctx.shadowBlur = 8;
      const ringY = py + Math.sin(this.animTimer * 4) * 6;
      ctx.beginPath();
      ctx.ellipse(px, ringY, this.width / 2 + 8, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#C084FC';
      ctx.beginPath();
      ctx.ellipse(px, ringY - 8, this.width / 2 + 4, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Stunned Dizzy Stars Orbiting Head (Stupefy / Expelliarmus)
    if (this.stunTimer > 0) {
      ctx.save();
      const starCount = 3;
      const headY = py - this.height / 2 - 6;
      for (let s = 0; s < starCount; s++) {
        const sAngle = this.animTimer * 5 + (s * (Math.PI * 2 / starCount));
        const sx = px + Math.cos(sAngle) * 14;
        const sy = headY + Math.sin(sAngle) * 4;
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(sx - 2, sy - 2, 4, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
      ctx.restore();
    }
  }
}

window.Enemy = Enemy;
