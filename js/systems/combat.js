/**
 * HOGWARTS: THE LOST SPELLS - Advanced Combat & Spell Visuals Engine
 * Implements high-impact magical combat visuals matching Image 3 (Rappenem reference):
 * - Projectiles with inner core + outer magical aura + particle trails
 * - Distinct spell identities (Stupefy, Expelliarmus, Incendio, Protego, Confringo, Patronum, Avada)
 * - Shield reflections, multi-hit slicing (Diffindo), levitation float, status effects
 */

class CombatSystem {
  constructor() {
    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.activeAoE = [];
  }

  reset() {
    this.playerProjectiles = [];
    this.enemyProjectiles = [];
    this.activeAoE = [];
  }

  castPlayerSpell(spellId, caster, targetX, targetY, wandData, charData) {
    const spell = window.GAME_SPELLS[spellId];
    if (!spell) return false;

    // Protego: Instant Crystalline Dome Shield (Image 3 Top Right)
    if (spellId === 'protego') {
      caster.activateShield(wandData);
      window.soundEngine.playSpellCast('protego');
      window.particleEngine.spawnSpellImpact(caster.x, caster.y, 'protego');
      return true;
    }

    const startX = caster.x + (caster.facing || 1) * 16;
    const startY = caster.y - 6; // Wand tip elevation
    const angle = Math.atan2(targetY - startY, targetX - startX);
    const speed = spell.speed * (wandData ? wandData.stats.powerMod : 1.0);
    const isElder = wandData && wandData.id === 'elder';

    this.playerProjectiles.push({
      spellId: spellId,
      name: spell.name,
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: angle,
      damage: spell.damage * charData.stats.spellPower * (wandData ? wandData.stats.powerMod : 1.0),
      rangeLeft: spell.range,
      radius: spell.radius,
      color: spell.color,
      glowColor: spell.glowColor,
      particleType: spell.particleType,
      piercing: isElder || spellId === 'diffindo' || spellId === 'patronum',
      hitEnemies: new Set(),
      wandId: wandData ? wandData.id : null,
      casterCharId: charData.id,
      animFrame: 0
    });

    window.soundEngine.playSpellCast(spellId);
    return true;
  }

  // -------------------------------------------------------------------------
  // SPECIAL CHARACTER COMBAT ABILITIES
  // -------------------------------------------------------------------------
  castPhoenixProjectile(player) {
    const facing = player.facing || 1;
    const angle = facing === 1 ? 0 : Math.PI;
    const speed = 9.5;

    this.playerProjectiles.push({
      spellId: 'special_phoenix',
      x: player.x + facing * 20,
      y: player.y - 6,
      vx: Math.cos(angle) * speed,
      vy: 0,
      angle: angle,
      damage: 260,
      rangeLeft: 900,
      radius: 18,
      color: '#FF4500',
      glowColor: '#FFD700',
      particleType: 'fire',
      piercing: true,
      hitEnemies: new Set(),
      wandId: player.wand ? player.wand.id : 'elder',
      casterCharId: player.character.id,
      animFrame: 0
    });
    window.soundEngine.playSpellCast('patronum');
  }

  castSectumsempraProjectiles(player) {
    const facing = player.facing || 1;
    const baseAngle = facing === 1 ? 0 : Math.PI;
    const speed = 10.5;
    const spreads = [-0.18, 0, 0.18];

    spreads.forEach(offset => {
      const angle = baseAngle + offset;
      this.playerProjectiles.push({
        spellId: 'special_sectumsempra',
        x: player.x + facing * 20,
        y: player.y - 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle: angle,
        damage: 130,
        rangeLeft: 700,
        radius: 12,
        color: '#7F1D1D',
        glowColor: '#DC2626',
        particleType: 'spark',
        piercing: true,
        hitEnemies: new Set(),
        wandId: player.wand ? player.wand.id : null,
        casterCharId: player.character.id,
        animFrame: 0
      });
    });
    window.soundEngine.playSpellCast('diffindo');
  }

  castSerpensortiaProjectile(player) {
    const facing = player.facing || 1;
    const angle = facing === 1 ? 0 : Math.PI;
    const speed = 8.5;

    this.playerProjectiles.push({
      spellId: 'special_serpensortia',
      x: player.x + facing * 20,
      y: player.y - 6,
      vx: Math.cos(angle) * speed,
      vy: 0,
      angle: angle,
      damage: 110,
      rangeLeft: 650,
      radius: 10,
      color: '#10B981',
      glowColor: '#059669',
      particleType: 'spark',
      piercing: false,
      hitEnemies: new Set(),
      wandId: player.wand ? player.wand.id : null,
      casterCharId: player.character.id,
      animFrame: 0
    });
    window.soundEngine.playSpellCast('depulso');
  }

  castEnemyProjectile(enemy, targetX, targetY, type = 'enemy_stupefy') {
    const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
    const speed = 7.5;

    let color = '#E63946';
    let glow = '#FF758F';
    let radius = 6;
    let damage = enemy.damage;

    if (type === 'magic_arrow') {
      color = '#A98467';
      glow = '#D4A373';
      radius = 5;
    } else if (type === 'venom_spit') {
      color = '#2D6A4F';
      glow = '#52B788';
      radius = 6;
    } else if (type === 'web_snare') {
      color = '#E2E8F0';
      glow = '#FFFFFF';
      radius = 6;
    } else if (type === 'homing_hex') {
      color = '#9333EA';
      glow = '#C084FC';
      radius = 6;
    } else if (type === 'petrify_beam') {
      color = '#FFD166';
      glow = '#FFE494';
      radius = 7;
      damage *= 1.3;
    } else if (type === 'boulder') {
      color = '#7F4F24';
      glow = '#936639';
      radius = 9;
      damage *= 1.4;
    } else if (type === 'avada_beam') {
      color = '#25D366';
      glow = '#128C7E';
      radius = 8;
      damage *= 2.0;
    }

    this.enemyProjectiles.push({
      type: type,
      x: enemy.x,
      y: enemy.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: angle,
      damage: damage,
      rangeLeft: 550,
      radius: radius,
      color: color,
      glowColor: glow,
      animFrame: 0
    });

    window.soundEngine.playSpellCast('enemy');
  }

  update(dt, level, player, enemies, camera) {
    // 1. Update Player Projectiles
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const p = this.playerProjectiles[i];
      p.animFrame += dt * 12;
      const dist = Math.hypot(p.vx, p.vy) * dt * 60;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.rangeLeft -= dist;

      // Cull player projectile if it travels outside screen viewport
      if (camera) {
        if (p.x < camera.x - 40 || p.x > camera.x + camera.w + 40 ||
            p.y < camera.y - 40 || p.y > camera.y + camera.h + 40) {
          this.playerProjectiles.splice(i, 1);
          continue;
        }
      }

      // Spell Particle Trail (Image 3 sparks & smoke)
      if (Math.random() < 0.75) {
        window.particleEngine.particles.push({
          x: p.x + (Math.random() - 0.5) * 8,
          y: p.y + (Math.random() - 0.5) * 8,
          vx: -p.vx * 0.18,
          vy: -p.vy * 0.18,
          color: p.color,
          glow: p.glowColor,
          size: p.radius * 0.5,
          initialSize: p.radius * 0.5,
          shrink: true,
          life: 0.28,
          maxLife: 0.28,
          alpha: 0.95,
          shape: 'circle'
        });
      }

      // Wall collision
      if (level.isWallAt(p.x, p.y)) {
        window.particleEngine.spawnSpellImpact(p.x, p.y, p.particleType);
        window.soundEngine.playImpact(false);
        this.playerProjectiles.splice(i, 1);
        continue;
      }

      // Enemy hit detection (Platformer AABB cylinder collision)
      let hitSomething = false;
      for (const enemy of enemies) {
        if (!enemy.alive || p.hitEnemies.has(enemy)) continue;

        // STRICT SCREEN VIEWPORT CHECK:
        // Spells should NOT do damage to enemies that are not on screen!
        if (camera) {
          const eLeft = enemy.x - (enemy.width || 28) / 2;
          const eRight = enemy.x + (enemy.width || 28) / 2;
          const eTop = enemy.y - (enemy.height || 38) / 2;
          const eBottom = enemy.y + (enemy.height || 38) / 2;
          const isOnScreen = eRight >= camera.x - 10 && eLeft <= camera.x + camera.w + 10 &&
                             eBottom >= camera.y - 10 && eTop <= camera.y + camera.h + 10;
          if (!isOnScreen) continue;
        }

        const dx = Math.abs(enemy.x - p.x);
        const dy = Math.abs(enemy.y - p.y);
        const hitX = dx < ((enemy.width || 28) / 2 + p.radius + 4);
        const hitY = dy < ((enemy.height || 38) / 2 + p.radius + 6);

        if (hitX && hitY) {
          p.hitEnemies.add(enemy);
          hitSomething = true;

          const isCrit = Math.random() < 0.2;
          let finalDamage = p.damage * (isCrit ? 1.65 : 1.0);

          this.applySpellEffect(p.spellId, enemy, player, p, camera);
          enemy.takeDamage(finalDamage, isCrit, p.x, p.y, p.spellId);

          // Wand Passives
          if (p.wandId === 'dark') {
            player.heal(Math.max(1, Math.floor(finalDamage * 0.08)));
          } else if (p.wandId === 'dragon' && Math.random() < 0.3) {
            window.particleEngine.addShockwave(enemy.x, enemy.y, 50, '#FF4136', 4);
          }

          window.soundEngine.playImpact(isCrit);
          window.particleEngine.spawnSpellImpact(enemy.x, enemy.y, p.particleType);

          if (!p.piercing) {
            this.playerProjectiles.splice(i, 1);
            break;
          }
        }
      }

      if (!hitSomething && p.rangeLeft <= 0) {
        if (p.wandId === 'elder') {
          window.particleEngine.spawnBurst(p.x, p.y, 30, '#FFD700', 4.5, 5, '#FFFFFF');
          window.soundEngine.playImpact(true);
        }
        this.playerProjectiles.splice(i, 1);
      }
    }

    // 2. Update Enemy Projectiles
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.animFrame += dt * 10;
      const dist = Math.hypot(ep.vx, ep.vy) * dt * 60;
      ep.x += ep.vx * dt * 60;
      ep.y += ep.vy * dt * 60;
      ep.rangeLeft -= dist;

      if (level.isWallAt(ep.x, ep.y)) {
        window.particleEngine.spawnBurst(ep.x, ep.y, 10, ep.color, 2.5, 3);
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      // Player collision
      const pd = Math.hypot(player.x - ep.x, player.y - ep.y);
      if (pd < player.radius + ep.radius) {
        // Protego deflection!
        if (player.shieldActive) {
          window.soundEngine.playShieldReflect();
          window.particleEngine.spawnSpellImpact(player.x, player.y, 'protego');
          window.particleEngine.addText('DEFLECTED!', player.x, player.y - 25, '#4CC9F0', true);

          this.playerProjectiles.push({
            spellId: 'protego_reflect',
            name: 'Reflected Hex',
            x: ep.x,
            y: ep.y,
            vx: -ep.vx * 1.35,
            vy: -ep.vy * 1.35,
            angle: Math.atan2(-ep.vy, -ep.vx),
            damage: ep.damage * 1.6,
            rangeLeft: 450,
            radius: ep.radius,
            color: '#4CC9F0',
            glowColor: '#72EFDD',
            particleType: 'shield_hex',
            piercing: false,
            hitEnemies: new Set(),
            wandId: null,
            casterCharId: player.character.id,
            animFrame: 0
          });

          this.enemyProjectiles.splice(i, 1);
          continue;
        }

        // Dodge roll i-frames
        if (player.isDashing) {
          window.particleEngine.addText('DODGED!', player.x, player.y - 20, '#FFD700');
          this.enemyProjectiles.splice(i, 1);
          continue;
        }

        // Player takes hit
        player.takeDamage(ep.damage, ep.x, ep.y);
        if (ep.type === 'web_snare') {
          player.slowTimer = 2.5;
          window.particleEngine.addText('SNARED!', player.x, player.y - 24, '#E2E8F0', true);
        }
        window.soundEngine.playPlayerHurt();
        window.particleEngine.spawnBurst(player.x, player.y, 8, '#D90429', 2.0, 2.0);
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      if (ep.rangeLeft <= 0) {
        this.enemyProjectiles.splice(i, 1);
      }
    }

    // 3. Player - Enemy Body Contact Collision & Mario-style Jump Stomp
    if (player.alive && !player.isDashing && player.hurtTimer <= 0) {
      for (const enemy of enemies) {
        if (!enemy.alive || enemy.isDying) continue;

        const dx = Math.abs(player.x - enemy.x);
        const dy = Math.abs(player.y - enemy.y);
        const hitW = (player.width / 2 + (enemy.width || 28) / 2) - 6;
        const hitH = (player.height / 2 + (enemy.height || 38) / 2) - 6;

        if (dx < hitW && dy < hitH) {
          // Mario-style Stomp: Player falling onto non-boss enemy from above
          if (player.vy > 1.2 && (player.y + player.height / 2 - 10) < enemy.y && !enemy.isBoss) {
            player.vy = player.jumpForce * 0.72; // Bounce upward
            enemy.takeDamage(35, true, player.x, player.y);
            window.soundEngine.playImpact(true);
            window.particleEngine.addShockwave(enemy.x, enemy.y, 32, '#FFD700', 3);
            window.particleEngine.addText('STOMP!', enemy.x, enemy.y - 20, '#FFD700', true);
            break;
          } else {
            // Player takes body contact damage & gentle flinch knockback
            const contactDamage = Math.max(14, Math.floor(enemy.damage * 0.8));
            const knockDir = player.x < enemy.x ? -1 : 1;
            player.takeDamage(contactDamage, enemy.x, enemy.y);
            player.vx = knockDir * 2.8;
            player.vy = -2.2;
            player.hurtTimer = 0.9;
            player.onGround = false;
            window.soundEngine.playPlayerHurt();
            window.particleEngine.spawnBurst(player.x, player.y, 14, '#D90429', 2.0, 2.5);
            break;
          }
        }
      }
    }
  }

  applySpellEffect(spellId, enemy, player, projectile, camera) {
    const angle = projectile.angle;
    const knockback = 14;

    switch (spellId) {
      case 'expelliarmus':
        enemy.disarmTimer = 3.5; // Disarms enemy attacks for 3.5s!
        enemy.applyStun(1.5);
        enemy.applyKnockback(Math.cos(angle) * knockback * 2.2, Math.sin(angle) * knockback * 2.2);
        window.particleEngine.addText('DISARMED!', enemy.x, enemy.y - 22, '#FF2244', true);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 14, '#FFD700', 3.0, 3);
        break;

      case 'stupefy':
        enemy.applyStun(2.0);
        enemy.stunVulnerable = true; // Subsequent hit deals guaranteed massive critical damage!
        enemy.applyKnockback(Math.cos(angle) * knockback * 1.2, Math.sin(angle) * knockback * 1.2);
        window.particleEngine.addText('STUNNED!', enemy.x, enemy.y - 22, '#E63946', true);
        break;

      case 'incendio':
        enemy.applyBurn(4.5, 20);
        window.particleEngine.addText('BLAZING!', enemy.x, enemy.y - 22, '#FF6F00', true);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 18, '#FF4500', 3.5, 4);
        break;

      case 'levioso':
        enemy.applyLevitate(3.5); // Suspends enemy in aerial stasis (+50% combo damage), then fall slams
        window.particleEngine.addText('LEVITATED!', enemy.x, enemy.y - 22, '#F4D03F', true);
        window.particleEngine.addShockwave(enemy.x, enemy.y, 45, '#9D4EDD', 3);
        break;

      case 'accio': {
        const pullAngle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
        enemy.applyKnockback(Math.cos(pullAngle) * 32, Math.sin(pullAngle) * 32);
        window.particleEngine.addText('PULLED!', enemy.x, enemy.y - 22, '#00B4D8', true);
        // Pull nearby collectibles directly to player
        if (window.gameEngine && window.gameEngine.level && window.gameEngine.level.coins) {
          window.gameEngine.level.coins.forEach(c => {
            if (!c.collected) {
              const distC = Math.hypot(player.x - c.x, player.y - c.y);
              if (distC < 240) {
                c.x += (player.x - c.x) * 0.45;
                c.y += (player.y - c.y) * 0.45;
              }
            }
          });
        }
        break;
      }

      case 'depulso':
        enemy.applyKnockback(Math.cos(angle) * 42, Math.sin(angle) * 42);
        enemy.depulsoBanish = true; // Wall-slam collision deals +55 bonus destruction damage!
        window.particleEngine.addText('BANISHED!', enemy.x, enemy.y - 22, '#52B788', true);
        window.particleEngine.addShockwave(enemy.x, enemy.y, 55, '#52B788', 4);
        break;

      case 'confringo':
        enemy.applyKnockback(Math.cos(angle) * 26, Math.sin(angle) * 26);
        window.particleEngine.addShockwave(enemy.x, enemy.y, 70, '#F77F00', 5);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 22, '#FFBA08', 3.5, 4);
        window.particleEngine.addText('DETONATED!', enemy.x, enemy.y - 22, '#E85D04', true);
        // Splinters into 3 burning shrapnel embers targeting nearby on-screen enemies
        if (window.gameEngine && window.gameEngine.level && window.gameEngine.level.enemies) {
          let shrapnelCount = 0;
          window.gameEngine.level.enemies.forEach(other => {
            if (!other.alive || other === enemy || shrapnelCount >= 3) return;
            if (camera) {
              const eLeft = other.x - (other.width || 28) / 2;
              const eRight = other.x + (other.width || 28) / 2;
              const eTop = other.y - (other.height || 38) / 2;
              const eBottom = other.y + (other.height || 38) / 2;
              if (eRight < camera.x - 10 || eLeft > camera.x + camera.w + 10 ||
                  eBottom < camera.y - 10 || eTop > camera.y + camera.h + 10) return;
            }
            const d = Math.hypot(other.x - enemy.x, other.y - enemy.y);
            if (d < 120) {
              shrapnelCount++;
              other.takeDamage(45, false, enemy.x, enemy.y, 'confringo');
              other.applyBurn(3.0, 14);
              window.particleEngine.spawnBurst(other.x, other.y, 8, '#FF6F00', 2.0, 2);
            }
          });
        }
        break;

      case 'diffindo':
        enemy.applyKnockback(Math.cos(angle) * 14, Math.sin(angle) * 14);
        enemy.armor = Math.max(0, (enemy.armor || 0) - 0.4); // Permanently shreds 40% enemy armor!
        window.particleEngine.addText('ARMOR SHREDDED!', enemy.x, enemy.y - 22, '#2EC4B6', true);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 16, '#CBF3F0', 2.8, 3);
        break;

      case 'glacius':
        enemy.applyFreeze(3.5); // Deep freezes in crystalline ice block; subsequent hit shatters for 2.5x damage!
        window.particleEngine.addText('FROZEN!', enemy.x, enemy.y - 22, '#00F0FF', true);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 20, '#A0E7E5', 3.0, 3);
        break;

      case 'bombarda':
        enemy.applyKnockback(Math.cos(angle) * 36, Math.sin(angle) * 36);
        if (window.gameEngine && window.gameEngine.triggerScreenShake) window.gameEngine.triggerScreenShake(8);
        window.particleEngine.addShockwave(projectile.x, projectile.y, 95, '#FF4500', 6);
        window.particleEngine.spawnBurst(projectile.x, projectile.y, 32, '#FFD166', 4.8, 5);
        window.particleEngine.addText('BOMBARDA!', enemy.x, enemy.y - 30, '#F77F00', true);
        // Heavy 65px radius concussive AoE blast hitting surrounding on-screen enemies
        if (window.gameEngine && window.gameEngine.level && window.gameEngine.level.enemies) {
          window.gameEngine.level.enemies.forEach(other => {
            if (!other.alive || other === enemy) return;
            if (camera) {
              const eLeft = other.x - (other.width || 28) / 2;
              const eRight = other.x + (other.width || 28) / 2;
              const eTop = other.y - (other.height || 38) / 2;
              const eBottom = other.y + (other.height || 38) / 2;
              if (eRight < camera.x - 10 || eLeft > camera.x + camera.w + 10 ||
                  eBottom < camera.y - 10 || eTop > camera.y + camera.h + 10) return;
            }
            const d = Math.hypot(other.x - projectile.x, other.y - projectile.y);
            if (d < 65) {
              other.takeDamage(75, true, projectile.x, projectile.y, 'bombarda');
              other.applyKnockback(Math.sign(other.x - projectile.x) * 22, -8);
            }
          });
        }
        break;

      case 'petrificus':
        enemy.applyStun(4.5); // Full 4.5s body-bind stone paralysis
        window.particleEngine.addText('PETRIFIED!', enemy.x, enemy.y - 22, '#E0E0E0', true);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 18, '#9E9E9E', 2.5, 3);
        break;

      case 'patronum':
        if (enemy.id === 'dementor' || enemy.id === 'void_wraith' || enemy.id.includes('dark')) {
          enemy.takeDamage(220, true, projectile.x, projectile.y, 'patronum');
          window.particleEngine.addText('PURGED BY LIGHT!', enemy.x, enemy.y - 30, '#FFFFFF', true);
        } else {
          enemy.applyKnockback(Math.cos(angle) * 28, Math.sin(angle) * 28);
          window.particleEngine.addText('PATRONUS!', enemy.x, enemy.y - 22, '#E0FAFF', true);
        }
        window.particleEngine.addShockwave(enemy.x, enemy.y, 28, '#FFFFFF', 2);
        break;

      case 'avadakedavra':
      case 'avada':
        if (!enemy.isBoss) {
          enemy.takeDamage(9999, true, projectile.x, projectile.y, 'avadakedavra');
          window.particleEngine.addText('AVADA KEDAVRA!', enemy.x, enemy.y - 30, '#00FF87', true);
        } else {
          enemy.takeDamage(450, true, projectile.x, projectile.y, 'avadakedavra');
          window.particleEngine.addText('FATAL CURSE!', enemy.x, enemy.y - 30, '#00FF87', true);
        }
        window.particleEngine.addShockwave(enemy.x, enemy.y, 32, '#25D366', 3);
        break;

      case 'special_phoenix':
        enemy.applyBurn(5.0, 30);
        enemy.applyKnockback(Math.cos(angle) * 35, Math.sin(angle) * 35);
        window.particleEngine.addShockwave(enemy.x, enemy.y, 75, '#FF4500', 5);
        window.particleEngine.addText('PHOENIX IMMOLATION!', enemy.x, enemy.y - 25, '#FFD700', true);
        break;

      case 'special_sectumsempra': {
        enemy.applyKnockback(Math.cos(angle) * 18, Math.sin(angle) * 18);
        const healAmount = Math.max(5, Math.floor(projectile.damage * 0.4));
        player.heal(healAmount);
        window.particleEngine.addText(`+${healAmount} HP`, player.x, player.y - 25, '#10B981', true);
        window.particleEngine.addText('SECTUMSEMPRA!', enemy.x, enemy.y - 25, '#EF4444', true);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 18, '#DC2626', 3.0, 3);
        break;
      }

      case 'special_serpensortia':
        enemy.applyFreeze(2.5);
        enemy.applyBurn(5.0, 18);
        window.particleEngine.addShockwave(enemy.x, enemy.y, 45, '#10B981', 3);
        window.particleEngine.addText('VIPER VENOM!', enemy.x, enemy.y - 25, '#10B981', true);
        window.particleEngine.spawnBurst(enemy.x, enemy.y, 16, '#059669', 3.0, 3);
        break;
    }
  }

  draw(ctx, camera) {
    ctx.save();

    // 1. Draw Player Projectiles with Distinct Visuals for EVERY Spell
    this.playerProjectiles.forEach(p => {
      const px = Math.floor(p.x - camera.x);
      const py = Math.floor(p.y - camera.y);

      ctx.save();
      ctx.translate(px, py);

      // Outer Bloom Glow
      ctx.shadowColor = p.glowColor;
      ctx.shadowBlur = 4;

      if (p.spellId === 'incendio') {
        // Incendio: Roaring rolling fireball with trailing flame tongues
        ctx.rotate(p.angle);
        ctx.fillStyle = '#FFAA00';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.5, p.radius * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF6F00';
        ctx.beginPath();
        ctx.ellipse(2, 0, p.radius * 1.1, p.radius * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(4, 0, p.radius * 0.5, p.radius * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        const flameFlicker = Math.sin(p.animFrame * 3) * 3;
        ctx.fillStyle = '#FF3B00';
        ctx.beginPath();
        ctx.moveTo(-p.radius, -p.radius * 0.5);
        ctx.lineTo(-p.radius * 2.2, flameFlicker);
        ctx.lineTo(-p.radius, p.radius * 0.5);
        ctx.closePath();
        ctx.fill();

      } else if (p.spellId === 'expelliarmus') {
        // Expelliarmus: Twin corkscrewing spiral ribbons of crimson and gold
        ctx.rotate(p.angle);
        const spiral1 = Math.sin(p.animFrame * 4) * 6;
        const spiral2 = -spiral1;
        // Scarlet ribbon
        ctx.fillStyle = '#FF2244';
        ctx.beginPath();
        ctx.ellipse(0, spiral1, p.radius * 1.3, p.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        // Gold ribbon
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.ellipse(2, spiral2, p.radius * 1.1, p.radius * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Blazing white center
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(4, 0, p.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.spellId === 'stupefy') {
        // Stupefy: Concentrated solid scarlet energy comet with shock rings
        ctx.rotate(p.angle);
        ctx.fillStyle = '#FF758F';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.6, p.radius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E63946';
        ctx.beginPath();
        ctx.ellipse(2, 0, p.radius * 1.2, p.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(4, 0, p.radius * 0.6, p.radius * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        // Trailing ring
        ctx.strokeStyle = '#FF4D6D';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-p.radius * 1.2, -p.radius * 0.6, 3, p.radius * 1.2);

      } else if (p.spellId === 'levioso') {
        // Levioso: Floating violet anti-gravity orb enclosed by an orbiting planetary ring
        ctx.fillStyle = '#9D4EDD';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E0AAFF';
        ctx.beginPath();
        ctx.arc(1, -1, p.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(2, -2, p.radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
        // Orbiting Golden Anti-gravity Ring
        ctx.save();
        ctx.rotate(p.animFrame * 0.5);
        ctx.strokeStyle = '#FFE169';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.5, p.radius * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

      } else if (p.spellId === 'accio') {
        // Accio: Inward-swirling cyan suction whirlpool
        ctx.save();
        ctx.rotate(p.animFrame * 1.2);
        ctx.strokeStyle = '#00B4D8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.1, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.strokeStyle = '#90E0EF';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.6, Math.PI * 0.5, Math.PI * 2.2);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

      } else if (p.spellId === 'depulso') {
        // Depulso: Broad emerald kinetic shockwave wedge
        ctx.rotate(p.angle);
        ctx.fillStyle = '#52B788';
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.4, 0);
        ctx.lineTo(-p.radius * 0.6, -p.radius * 1.2);
        ctx.lineTo(-p.radius * 0.2, 0);
        ctx.lineTo(-p.radius * 0.6, p.radius * 1.2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#B7E4C7';
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.0, 0);
        ctx.lineTo(-p.radius * 0.2, -p.radius * 0.7);
        ctx.lineTo(0, 0);
        ctx.lineTo(-p.radius * 0.2, p.radius * 0.7);
        ctx.closePath();
        ctx.fill();

      } else if (p.spellId === 'confringo') {
        // Confringo: Searing fireball with 4 orbiting fiery shrapnel spikes
        ctx.rotate(p.angle);
        ctx.fillStyle = '#FFBA08';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E85D04';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(1, 0, p.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
        // Orbiting shrapnel
        for (let s = 0; s < 4; s++) {
          const sang = p.animFrame * 1.5 + (s * Math.PI) / 2;
          const sx = Math.cos(sang) * (p.radius * 1.2);
          const sy = Math.sin(sang) * (p.radius * 1.2);
          ctx.fillStyle = '#FF5400';
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }

      } else if (p.spellId === 'diffindo') {
        // Diffindo: Spinning emerald crescent razor blade (piercing)
        ctx.rotate(p.animFrame * 1.4);
        ctx.fillStyle = '#00F5D4';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.4, -Math.PI / 2, Math.PI / 2, false);
        ctx.quadraticCurveTo(p.radius * 0.2, 0, 0, -p.radius * 1.4);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(2, 0, p.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.spellId === 'glacius') {
        // Glacius: Spinning 6-pointed hexagonal frost crystal star
        ctx.rotate(p.animFrame * 0.5);
        ctx.fillStyle = '#00F0FF';
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          const r = a % 2 === 0 ? p.radius * 1.5 : p.radius * 0.7;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.spellId === 'bombarda') {
        // Bombarda: Heavy round dark iron mortar with burning fuse & sparks
        ctx.rotate(p.angle);
        ctx.fillStyle = '#261C14';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F77F00';
        ctx.beginPath();
        ctx.arc(2, -2, p.radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FCBF49';
        ctx.beginPath();
        ctx.arc(3, -2, p.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
        // Burning Fuse spark
        ctx.fillStyle = '#FF3B00';
        ctx.fillRect(-p.radius - 3, -4, 4, 4);
        ctx.fillStyle = '#FFE169';
        ctx.fillRect(-p.radius - 2, -3, 2, 2);

      } else if (p.spellId === 'petrificus') {
        // Petrificus: Stiff grey-silver paralyzing runic cylinder beam
        ctx.rotate(p.angle);
        ctx.fillStyle = '#9E9E9E';
        ctx.fillRect(-p.radius * 1.2, -p.radius * 0.6, p.radius * 2.4, p.radius * 1.2);
        ctx.fillStyle = '#E0E0E0';
        ctx.fillRect(-p.radius * 0.8, -p.radius * 0.3, p.radius * 1.6, p.radius * 0.6);
        ctx.fillStyle = '#FFE169';
        ctx.fillRect(-2, -p.radius * 0.8, 4, p.radius * 1.6); // Rune binding clamp

      } else if (p.spellId === 'patronum') {
        // Expecto Patronum: Galloping celestial silver Stag spirit
        ctx.rotate(p.angle);
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.arc(4, 0, p.radius * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(5, 0, p.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
        // Majestic Silver Stag Antlers
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(4, -p.radius * 0.6);
        ctx.lineTo(8, -p.radius * 1.5);
        ctx.lineTo(13, -p.radius * 1.8);
        ctx.moveTo(8, -p.radius * 1.5);
        ctx.lineTo(4, -p.radius * 1.9);
        ctx.moveTo(4, p.radius * 0.6);
        ctx.lineTo(8, p.radius * 1.5);
        ctx.lineTo(13, p.radius * 1.8);
        ctx.moveTo(8, p.radius * 1.5);
        ctx.lineTo(4, p.radius * 1.9);
        ctx.stroke();

      } else if (p.spellId === 'avadakedavra' || p.spellId === 'avada') {
        // Avada Kedavra: Unstoppable crackling toxic emerald killing lightning
        ctx.rotate(p.angle);
        ctx.fillStyle = '#00FF87';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.7, p.radius * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(4, 0, p.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        // Crackling electric arcs
        ctx.strokeStyle = '#25D366';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.radius, 0);
        ctx.lineTo(p.radius + 8, Math.sin(p.animFrame * 5) * 6);
        ctx.moveTo(-p.radius, 0);
        ctx.lineTo(-p.radius - 9, Math.cos(p.animFrame * 5) * 7);
        ctx.stroke();

      } else if (p.spellId === 'special_phoenix') {
        // Fawkes the Phoenix: Radiant fiery bird with golden crest & flapping wings
        ctx.rotate(p.angle);
        const wingFlap = Math.sin(p.animFrame * 8) * 8;
        // Burning Phoenix Body
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.5, p.radius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        // Golden Head & Beak
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(p.radius * 1.2, 0, p.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE169';
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.5, -3);
        ctx.lineTo(p.radius * 2.2, 0);
        ctx.lineTo(p.radius * 1.5, 3);
        ctx.closePath();
        ctx.fill();
        // Blazing Wings
        ctx.fillStyle = '#FF6B00';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-p.radius * 0.6, -p.radius * 1.6 + wingFlap);
        ctx.lineTo(p.radius * 0.5, -p.radius * 1.2 + wingFlap * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-p.radius * 0.6, p.radius * 1.6 - wingFlap);
        ctx.lineTo(p.radius * 0.5, p.radius * 1.2 - wingFlap * 0.5);
        ctx.closePath();
        ctx.fill();
        // Streaming Tail Fire
        ctx.fillStyle = '#FFE169';
        ctx.beginPath();
        ctx.arc(-p.radius * 1.3, 0, p.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.spellId === 'special_sectumsempra') {
        // Sectumsempra: Dark onyx-crimson curved razor scythe
        ctx.rotate(p.angle);
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.4, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.quadraticCurveTo(p.radius * 0.2, 0, 0, -p.radius * 1.4);
        ctx.fill();
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.arc(-2, 0, p.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.spellId === 'special_serpensortia') {
        // Serpensortia: Undulating emerald serpent with glowing yellow eyes
        ctx.rotate(p.angle);
        ctx.fillStyle = '#059669';
        for (let seg = 0; seg < 5; seg++) {
          const sx = (2 - seg) * (p.radius * 0.6);
          const sy = Math.sin(p.animFrame * 6 + seg * 0.9) * 4;
          const sr = Math.max(2.5, p.radius * (0.8 - seg * 0.1));
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.arc(p.radius * 1.3, Math.sin(p.animFrame * 6) * 4, p.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(p.radius * 1.5, Math.sin(p.animFrame * 6) * 4 - 1.5, 3, 3);

      } else {
        // Piercing aerodynamic energy bolt
        ctx.rotate(p.angle);
        ctx.fillStyle = p.glowColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.6, p.radius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(2, 0, p.radius * 1.2, p.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(4, 0, p.radius * 0.6, p.radius * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    // 2. Draw Enemy Projectiles with Distinct Visuals
    this.enemyProjectiles.forEach(ep => {
      const epx = Math.floor(ep.x - camera.x);
      const epy = Math.floor(ep.y - camera.y);

      ctx.save();
      ctx.translate(epx, epy);
      ctx.shadowColor = ep.glowColor;
      ctx.shadowBlur = 4;

      if (ep.type === 'boulder') {
        // Heavy Tumbling Mountain Troll Boulder
        ctx.rotate(ep.animFrame * 0.25);
        ctx.fillStyle = '#7F4F24';
        ctx.beginPath();
        ctx.arc(0, 0, ep.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#582F0E';
        ctx.beginPath();
        ctx.arc(-3, -3, ep.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#A68A68';
        ctx.fillRect(-2, -ep.radius + 4, 4, 3);

      } else if (ep.type === 'venom_spit') {
        // Acrid Green Acid Spit with Dripping Droplets
        ctx.fillStyle = '#2D6A4F';
        ctx.beginPath();
        ctx.arc(0, 0, ep.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#52B788';
        ctx.beginPath();
        ctx.arc(-2, -2, ep.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();

      } else {
        // Dark Caster Spell Orbs (Dark Stupefy, Avada Beam)
        ctx.rotate(ep.angle);
        ctx.fillStyle = ep.glowColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, ep.radius * 1.4, ep.radius * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ep.color;
        ctx.beginPath();
        ctx.ellipse(2, 0, ep.radius * 1.0, ep.radius * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(3, 0, ep.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    ctx.restore();
  }

  getLights() {
    const lights = [];
    this.playerProjectiles.forEach(p => {
      lights.push({
        x: p.x,
        y: p.y,
        radius: 80,
        color: p.glowColor,
        intensity: 0.95,
        flicker: false
      });
    });
    this.enemyProjectiles.forEach(ep => {
      lights.push({
        x: ep.x,
        y: ep.y,
        radius: 75,
        color: ep.glowColor,
        intensity: 0.9,
        flicker: false
      });
    });
    return lights;
  }
}

window.combatSystem = new CombatSystem();
