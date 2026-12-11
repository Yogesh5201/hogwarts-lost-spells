/**
 * HOGWARTS: THE LOST SPELLS - Items and Interactive Props
 * Treasure chests, spell scroll pedestals, potion pickups, dropped galleons,
 * destructible urns, and exit portals.
 */

class InteractiveProp {
  constructor(type, x, y, options = {}) {
    this.type = type; // 'chest', 'scroll', 'portal', 'urn', 'potion_hp', 'potion_mana', 'galleon'
    this.x = x;
    this.y = y;
    this.radius = options.radius || 16;
    this.opened = false;
    this.collected = false;
    this.loot = options.loot || { gold: 50 };
    this.unlockSpellId = options.unlockSpellId || null;
    this.active = options.active !== undefined ? options.active : true;
    this.animTimer = 0;
  }

  update(dt, player) {
    this.animTimer += dt * 3;
    if (this.collected) return;

    const dist = Math.hypot(player.x - this.x, player.y - this.y);

    // Auto-pickup for loose coins and potions
    if (this.type === 'galleon' && dist < player.radius + this.radius) {
      this.collected = true;
      window.saveSystem.addGalleons(this.loot.gold || 20);
      window.soundEngine.playCoin();
      window.particleEngine.addText(`+${this.loot.gold || 20}G`, this.x, this.y - 15, '#FFD700', true);
      window.particleEngine.spawnBurst(this.x, this.y, 8, '#FFD700', 2, 2.5);
    } else if (this.type === 'potion_hp' && dist < player.radius + this.radius) {
      this.collected = true;
      window.saveSystem.data.potions.health += 1;
      window.saveSystem.save();
      window.soundEngine.playChestOpen();
      window.particleEngine.addText('+1 Health Potion', this.x, this.y - 15, '#2EC4B6', true);
    } else if (this.type === 'potion_mana' && dist < player.radius + this.radius) {
      this.collected = true;
      window.saveSystem.data.potions.health += 1;
      window.saveSystem.save();
      window.soundEngine.playChestOpen();
      window.particleEngine.addText('+1 Health Potion', this.x, this.y - 15, '#2EC4B6', true);
    }

    // Chest or Spell Scroll interaction
    else if ((this.type === 'chest' || this.type === 'scroll') && !this.opened && dist < player.radius + this.radius + 15) {
      this.interact(player);
    }

    // Exit portal: enter when active to finish level
    else if (this.type === 'portal') {
      if (this.active) {
        // Swirling cosmic particles around active portal gateway
        if (Math.random() < 0.45) {
          window.particleEngine.particles.push({
            x: this.x + (Math.random() - 0.5) * 32,
            y: this.y - 12 + (Math.random() - 0.5) * 46,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -2.2 - Math.random() * 2.2,
            color: Math.random() < 0.5 ? '#4CC9F0' : '#FFD700',
            glow: '#FFFFFF',
            size: 3.5,
            initialSize: 3.5,
            shrink: true,
            life: 0.45,
            maxLife: 0.45,
            alpha: 0.95,
            shape: 'circle'
          });
        }

        if (dist < player.radius + 24) {
          if (window.gameEngine) {
            window.gameEngine.completeCurrentLevel();
          }
        }
      } else {
        // Sealed portal ward sparks
        if (Math.random() < 0.25) {
          window.particleEngine.particles.push({
            x: this.x + (Math.random() - 0.5) * 28,
            y: this.y - 12 + (Math.random() - 0.5) * 44,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -0.8 - Math.random() * 1.2,
            color: '#FF0054',
            glow: '#7A0012',
            size: 2.5,
            initialSize: 2.5,
            shrink: true,
            life: 0.35,
            maxLife: 0.35,
            alpha: 0.85,
            shape: 'circle'
          });
        }
        // Impassable physical ward prevents phasing through sealed door
        if (dist < player.radius + 20) {
          player.x = this.x - player.radius - 22;
          player.vx = -2.0;
        }
      }
    }
  }

  interact(player) {
    if (this.opened) return;
    this.opened = true;

    if (this.type === 'chest') {
      const goldReward = this.loot.gold || 75;
      window.saveSystem.addGalleons(goldReward);
      window.soundEngine.playChestOpen();
      window.particleEngine.spawnBurst(this.x, this.y, 22, '#FFD700', 3, 3, '#FFF3B0');
      window.particleEngine.addText(`+${goldReward} Galleons!`, this.x, this.y - 25, '#FFD700', true);
    } else if (this.type === 'scroll') {
      window.soundEngine.playVictory();
      window.particleEngine.addShockwave(this.x, this.y, 70, '#FFD700', 4);
      if (this.unlockSpellId && !window.saveSystem.data.ownedSpells.includes(this.unlockSpellId)) {
        window.saveSystem.data.ownedSpells.push(this.unlockSpellId);
        window.saveSystem.save();
        const spell = window.GAME_SPELLS[this.unlockSpellId];
        window.particleEngine.addText(`DISCOVERED: ${spell ? spell.name : 'LOST SPELL'}!`, this.x, this.y - 35, '#FFD700', true);
      }
    }
  }

  draw(ctx, camera) {
    if (this.collected) return;

    const px = Math.floor(this.x - camera.x);
    const py = Math.floor(this.y - camera.y);
    const frame = Math.floor(this.animTimer);

    if (this.type === 'chest') {
      const sprite = window.spriteEngine.getProp(this.opened ? 'chest_open' : 'chest_closed', frame);
      ctx.drawImage(sprite, px - 16, py - 16);
    } else if (this.type === 'scroll') {
      const sprite = window.spriteEngine.getProp('scroll_pedestal', frame);
      ctx.drawImage(sprite, px - 16, py - 16);
    } else if (this.type === 'portal') {
      // Draw the imposing 64x96 Hogwarts Arcane Gateway (Active Vortex or Sealed Portcullis)
      const sprite = window.spriteEngine.getPortalGate(frame, this.active);
      ctx.drawImage(sprite, px - 32, py - 68);

      const bob = Math.sin(this.animTimer * 3.5) * 3;
      const badgeW = 144;
      const badgeH = 22;
      const bx = Math.floor(px - badgeW / 2);
      const by = Math.floor(py - 88 + bob);

      if (this.active) {
        // Active Unsealed Gateway Badge
        ctx.fillStyle = 'rgba(10, 8, 18, 0.92)';
        ctx.fillRect(bx, by, badgeW, badgeH);
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, badgeW - 1, badgeH - 1);

        // Corner gold rivets
        ctx.fillStyle = '#FFE169';
        ctx.fillRect(bx, by, 2, 2);
        ctx.fillRect(bx + badgeW - 2, by, 2, 2);
        ctx.fillRect(bx, by + badgeH - 2, 2, 2);
        ctx.fillRect(bx + badgeW - 2, by + badgeH - 2, 2, 2);

        if (window.pixelEngine) {
          window.pixelEngine.drawText(ctx, '✧ ENTER GATEWAY ✧', px, by + 2, {
            size: 6,
            color: '#FFD700',
            align: 'center',
            shadow: true
          });
          window.pixelEngine.drawText(ctx, 'STEP IN TO ADVANCE ▶', px, by + 11, {
            size: 6,
            color: '#E0F2FE',
            align: 'center',
            shadow: true
          });
        }
      } else {
        // Locked / Sealed Gateway Badge with Crimson Ward Frame
        ctx.fillStyle = 'rgba(18, 6, 10, 0.92)';
        ctx.fillRect(bx, by, badgeW, badgeH);
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, badgeW - 1, badgeH - 1);

        // Corner crimson rivets
        ctx.fillStyle = '#FF758F';
        ctx.fillRect(bx, by, 2, 2);
        ctx.fillRect(bx + badgeW - 2, by, 2, 2);
        ctx.fillRect(bx, by + badgeH - 2, 2, 2);
        ctx.fillRect(bx + badgeW - 2, by + badgeH - 2, 2, 2);

        if (window.pixelEngine) {
          const count = this.remainingEnemies !== undefined ? this.remainingEnemies : 'FOES';
          window.pixelEngine.drawText(ctx, '🔒 SEALED GATEWAY 🔒', px, by + 2, {
            size: 6,
            color: '#F87171',
            align: 'center',
            shadow: true
          });
          window.pixelEngine.drawText(ctx, `DEFEAT ${count} GUARDIANS`, px, by + 11, {
            size: 6,
            color: '#FECDD3',
            align: 'center',
            shadow: true
          });
        }
      }
    } else if (this.type === 'galleon') {
      const bob = Math.sin(this.animTimer * 4) * 3;
      const sprite = window.spriteEngine.getProp('galleon', frame);
      ctx.drawImage(sprite, px - 16, py - 16 + bob);
    } else if (this.type === 'potion_hp') {
      const bob = Math.sin(this.animTimer * 3) * 4;
      ctx.fillStyle = 'rgba(230, 57, 70, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px, py + 12, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      const sprite = window.spriteEngine.getProp('potion_health', frame);
      ctx.drawImage(sprite, px - 16, py - 16 + bob);
    } else if (this.type === 'potion_mana') {
      const bob = Math.sin(this.animTimer * 3 + 1) * 4;
      ctx.fillStyle = 'rgba(0, 180, 216, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px, py + 12, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      const sprite = window.spriteEngine.getProp('potion_mana', frame);
      ctx.drawImage(sprite, px - 16, py - 16 + bob);
    }
  }
}

window.InteractiveProp = InteractiveProp;
