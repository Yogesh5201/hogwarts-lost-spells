/**
 * HOGWARTS: THE LOST SPELLS - Radiant Retro Pixel HUD
 * 100% In-Canvas rendering designed for the 480x270 retro virtual resolution.
 * Styled after Record of Lodoss War: Deedlit in Wonder Labyrinth and Castlevania: SOTN.
 * - Top-Left: Hero portrait, level tag, beveled HP crystal bar (88x9), MP crystal bar (88x9)
 * - Top-Right: Gilded Stage pill badge, spinning Galleon coin counter
 * - Top-Center: Grand Gilded Boss Bar with skulls, phase badge and percentage
 * - Bottom-Center: 4 Equipped Spell slots with key badges [1, 2, 3, 4], cooldown sweeps, mana costs
 * - Bottom-Sides: Special Ability [F], HP Potion [E], MP Potion [R]
 * All text uses razor-sharp micro bitmap font with high-contrast obsidian backplates.
 */

class HUD {
  constructor() {
    this.bossEnemy = null;
    this.coinAnimTimer = 0;
  }

  setBoss(boss) {
    this.bossEnemy = boss;
  }

  draw(ctx, width, height, player, level) {
    if (!player || !player.character) return;
    const pe = window.pixelEngine;
    if (pe) pe.isHomeScreen = false;
    const save = window.saveSystem.data;

    this.coinAnimTimer += 0.08;

    ctx.save();

    // 1. TOP-LEFT: HERO PORTRAIT & CRYSTAL VITALS (HP/MP)
    this.drawHeroVitals(ctx, pe, player, save);

    // 2. TOP-RIGHT: STAGE BADGE & GALLEON WALLET
    this.drawStageInfo(ctx, pe, level, save);

    // 3. TOP-CENTER: GRAND BOSS HEALTH BAR (If boss is alive)
    if (this.bossEnemy && this.bossEnemy.alive) {
      this.drawBossBar(ctx, pe, this.bossEnemy);
    }

    // 4. BOTTOM-CENTER: THE 4 EQUIPPED SPELL SLOTS [1, 2, 3, 4]
    this.drawSpellDeck(ctx, pe, player);

    // 5. BOTTOM-SIDES: SPECIAL ABILITY [F] & POTIONS [E, R]
    this.drawUtilityBadges(ctx, pe, player, save);

    ctx.restore();
  }

  drawHeroVitals(ctx, pe, player, save) {
    const char = player.character;

    // Overall Obsidian & Gold Backplate for Hero Vitals (Single clean HP bar)
    // Width: 144, Height: 26
    ctx.fillStyle = 'rgba(10, 8, 18, 0.92)';
    ctx.fillRect(6, 6, 144, 26);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.strokeRect(6.5, 6.5, 143, 25);

    // Subtle corner bevel highlights
    ctx.fillStyle = '#FFE169';
    ctx.fillRect(6, 6, 2, 2);
    ctx.fillRect(148, 6, 2, 2);
    ctx.fillRect(6, 30, 2, 2);
    ctx.fillRect(148, 30, 2, 2);

    // Hero Portrait Frame Box (20x20) inside backplate
    ctx.fillStyle = '#181528';
    ctx.fillRect(9, 9, 20, 20);
    ctx.strokeStyle = '#F59E0B';
    ctx.strokeRect(9.5, 9.5, 19, 19);

    // 24x24 Character Sprite clipped inside portrait
    const wandId = player.wand ? player.wand.id : 'phoenix';
    const sprite = window.spriteEngine.getCharacterSprite(char.id, 1, 'idle', 0, wandId);
    ctx.drawImage(sprite, 12, 12, 24, 24, 10, 10, 18, 18);

    // Character Name & Level Tag: e.g. "HARRY LV.1"
    const charName = char.name.split(' ')[0].toUpperCase();
    pe.drawText(ctx, `${charName} LV.${save.playerLevel || 1}`, 36, 8, {
      size: 6,
      color: '#FFE169',
      shadow: true
    });

    // --- HEALTH BAR (Width: 108, Height: 10) ---
    const hpX = 36;
    const hpY = 18;
    const barW = 108;
    const barH = 10;
    const hpPct = Math.max(0, Math.min(1, player.hp / player.maxHp));
    const fillW = Math.floor(barW * hpPct);

    // Bar background trough
    ctx.fillStyle = '#1A080A';
    ctx.fillRect(hpX, hpY, barW, barH);
    // Ruby Health Gradient Fill
    if (fillW > 0) {
      const hpGrad = ctx.createLinearGradient(hpX, hpY, hpX, hpY + barH);
      hpGrad.addColorStop(0, '#FF4D6D');
      hpGrad.addColorStop(0.5, '#D90429');
      hpGrad.addColorStop(1, '#7A0012');
      ctx.fillStyle = hpGrad;
      ctx.fillRect(hpX, hpY, fillW, barH);
      // Top glossy highlight line
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(hpX, hpY, fillW, 1);
    }
    // Gold/bronze frame
    ctx.strokeStyle = '#591820';
    ctx.strokeRect(hpX - 0.5, hpY - 0.5, barW + 1, barH + 1);

    // Razor-sharp High-Contrast Text: "HP 120/120"
    const hpText = `HP ${Math.ceil(player.hp)}/${player.maxHp}`;
    pe.drawText(ctx, hpText, hpX + Math.floor(barW / 2), hpY + 2, {
      align: 'center',
      size: 6,
      color: '#FFFFFF',
      shadow: true
    });

    // --- HEALTH POTION BUTTON (x: 154, y: 6, width: 30, height: 26) ---
    // Placed right next to Hero Vitals bar, always accessible & never covered by touch controls
    const px = 154;
    const py = 6;
    const pW = 30;
    const pH = 26;
    const hpCount = (save.potions && save.potions.health !== undefined) ? save.potions.health : 0;

    // Check click / tap interaction
    const isHovered = pe.mouse.x >= px && pe.mouse.x <= px + pW && pe.mouse.y >= py && pe.mouse.y <= py + pH;
    if (pe.mouse.pressed && isHovered) {
      player.useHealthPotion();
    }

    // Glowing pulse when health is low (< 35%)
    const isLowHp = (player.hp / player.maxHp) < 0.35;
    const pulse = isLowHp ? 0.6 + 0.4 * Math.sin(performance.now() * 0.008) : 1.0;

    ctx.fillStyle = isHovered ? 'rgba(30, 20, 40, 0.95)' : 'rgba(10, 8, 18, 0.92)';
    ctx.fillRect(px, py, pW, pH);

    ctx.strokeStyle = isLowHp ? `rgba(239, 68, 68, ${pulse})` : (isHovered ? '#F59E0B' : '#D90429');
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, pW - 1, pH - 1);

    // Pixel Art Health Potion Flask (Ruby red elixir in glass vial with cork)
    ctx.fillStyle = '#7A0012';
    ctx.beginPath();
    ctx.arc(px + 15, py + 10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF2A4D';
    ctx.beginPath();
    ctx.arc(px + 15, py + 11, 4, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px + 12, py + 8, 2, 2);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(px + 13, py + 4, 4, 2);
    ctx.fillStyle = '#9C6644';
    ctx.fillRect(px + 14, py + 2, 2, 2);

    // Potion count tag (e.g. "x3")
    pe.drawText(ctx, `x${hpCount}`, px + Math.floor(pW / 2), py + 17, {
      size: 5.5,
      color: hpCount > 0 ? '#FFFFFF' : '#94A3B8',
      align: 'center',
      shadow: true
    });
  }

  drawStageInfo(ctx, pe, level, save) {
    // 0. Clickable Pause Button [⏸ ESC]
    const pauseX = 340;
    const pauseY = 6;
    if (pe.drawButton(ctx, pauseX, pauseY, 44, 16, '⏸ ESC', { size: 6, style: 'dark' })) {
      if (window.gameEngine) window.gameEngine.pauseGame();
    }

    // 1. Stage Indicator Pill Box (Top-Right)
    const stageStr = `STAGE ${level.worldNum}-${level.levelNum}`;
    const pillW = 86;
    const pillH = 16;
    const pillX = 480 - pillW - 6;
    const pillY = 6;

    ctx.fillStyle = 'rgba(10, 8, 18, 0.9)';
    ctx.fillRect(pillX, pillY, pillW, pillH);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1);

    pe.drawText(ctx, stageStr, pillX + Math.floor(pillW / 2), pillY + 4, {
      size: 6,
      color: '#E2E8F0',
      align: 'center',
      shadow: true
    });

    // 2. Spinning Galleon Coin Box (Just below stage pill)
    const coinBoxW = 86;
    const coinBoxH = 16;
    const coinBoxX = pillX;
    const coinBoxY = pillY + pillH + 4;

    ctx.fillStyle = 'rgba(10, 8, 18, 0.9)';
    ctx.fillRect(coinBoxX, coinBoxY, coinBoxW, coinBoxH);
    ctx.strokeStyle = '#F59E0B';
    ctx.strokeRect(coinBoxX + 0.5, coinBoxY + 0.5, coinBoxW - 1, coinBoxH - 1);

    // Spinning Galleon Coin Icon
    const coinFrame = Math.floor(this.coinAnimTimer * 6);
    const coinSpr = window.spriteEngine.getCoinFrame(coinFrame);
    ctx.drawImage(coinSpr, coinBoxX + 4, coinBoxY + 2, 12, 12);

    // Galleons amount in sharp gold micro text
    const galleons = save.galleons !== undefined ? save.galleons : 0;
    pe.drawText(ctx, `${galleons} G`, coinBoxX + coinBoxW - 6, coinBoxY + 4, {
      size: 6,
      color: '#FFD700',
      align: 'right',
      shadow: true
    });
  }

  drawBossBar(ctx, pe, boss) {
    const barW = 190;
    const barH = 8;
    const barX = Math.floor((480 - barW) / 2);
    // Placed at y = 54 with title at y = 42 (completely below Hero Vitals y=6..38 and Coin Box y=6..40) with 100% ZERO overlap!
    const barY = 54;

    // Boss Name & Phase Title
    const bossTitle = boss.phases && boss.phases[boss.currentPhaseIndex]
      ? `${boss.name.toUpperCase()} - ${boss.phases[boss.currentPhaseIndex].name.toUpperCase()}`
      : boss.name.toUpperCase();

    // Dark banner backing for title (compact & centered at y=40..53)
    const titleW = Math.min(200, pe.measureText(ctx, `💀 ${bossTitle} 💀`, 6) + 14);
    ctx.fillStyle = 'rgba(10, 8, 18, 0.92)';
    ctx.fillRect(Math.floor(240 - titleW / 2), 40, titleW, 13);
    ctx.strokeStyle = '#DC2626';
    ctx.strokeRect(Math.floor(240 - titleW / 2) + 0.5, 40.5, titleW - 1, 12);

    const displayTitle = pe.truncateText(ctx, `💀 ${bossTitle} 💀`, titleW - 6, 6);
    pe.drawText(ctx, displayTitle, 240, 42, {
      size: 6,
      color: '#F87171',
      align: 'center',
      shadow: true
    });

    // Grand Boss Bar Backing
    ctx.fillStyle = '#1A080A';
    ctx.fillRect(barX, barY, barW, barH);

    // Fill
    const pct = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
    const fillW = Math.floor(barW * pct);
    if (fillW > 0) {
      const grad = ctx.createLinearGradient(barX, barY, barX, barY + barH);
      grad.addColorStop(0, '#FF4D6D');
      grad.addColorStop(0.5, '#C1121F');
      grad.addColorStop(1, '#780000');
      ctx.fillStyle = grad;
      ctx.fillRect(barX, barY, fillW, barH);
      // Highlight line
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillRect(barX, barY, fillW, 1);
    }

    // Gilded Frame
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX - 0.5, barY - 0.5, barW + 1, barH + 1);

    // HP Percentage Text
    const pctInt = Math.max(0, Math.ceil(pct * 100));
    pe.drawMicroText(ctx, `${pctInt}%`, 240, barY + 2, {
      color: '#FFFFFF',
      align: 'center',
      shadow: true
    });
  }

  drawSpellDeck(ctx, pe, player) {
    const equipped = player.equippedSpells || [];
    const slotW = 28;
    const slotH = 28;
    const gap = 6;
    const totalW = 4 * slotW + 3 * gap;
    const startX = Math.floor((480 - totalW) / 2);
    const startY = 236;

    // Backing Tray for Spell Deck
    ctx.fillStyle = 'rgba(10, 8, 18, 0.85)';
    ctx.fillRect(startX - 6, startY - 3, totalW + 12, slotH + 6);
    ctx.strokeStyle = '#78592A';
    ctx.lineWidth = 1;
    ctx.strokeRect(startX - 5.5, startY - 2.5, totalW + 11, slotH + 5);

    for (let i = 0; i < 4; i++) {
      const sx = startX + i * (slotW + gap);
      const sy = startY;
      const spellId = equipped[i];
      const spell = spellId ? window.GAME_SPELLS[spellId] : null;

      // 1. Slot Frame
      ctx.fillStyle = '#181528';
      ctx.fillRect(sx, sy, slotW, slotH);
      ctx.strokeStyle = '#D4AF37';
      ctx.strokeRect(sx + 0.5, sy + 0.5, slotW - 1, slotH - 1);

      // 2. Key Binding Badge [1, 2, 3, 4] in Top-Left
      ctx.fillStyle = '#0F0E17';
      ctx.fillRect(sx + 1, sy + 1, 8, 8);
      pe.drawMicroText(ctx, `${i + 1}`, sx + 3, sy + 2, {
        color: '#FFD700',
        shadow: true
      });

      if (spell) {
        // 3. Spell Orb Icon (18x18) centered
        const orbSpr = window.spriteEngine.getSpellOrb(spell.id, 18);
        ctx.drawImage(orbSpr, 0, 0, 44, 44, sx + 5, sy + 3, 18, 18);

        // 4. Cooldown Sweep & Numeric Timer
        const cd = player.spellCooldowns[spell.id] || 0;
        if (cd > 0) {
          const cdRatio = Math.min(1.0, cd / (spell.cooldown || 1));
          ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
          const sweepH = Math.floor((slotH - 4) * cdRatio);
          ctx.fillRect(sx + 2, sy + slotH - 2 - sweepH, slotW - 4, sweepH);

          // Numeric cooldown display
          pe.drawText(ctx, `${cd.toFixed(1)}s`, sx + Math.floor(slotW / 2), sy + 10, {
            size: 6,
            color: '#FFFFFF',
            align: 'center',
            shadow: true
          });
        }
      }
    }
  }

  drawUtilityBadges(ctx, pe, player, save) {
    // When mobile touch controls are active, virtual touch buttons handle ULT and actions.
    if (window.touchControls && window.touchControls.shouldShowControls()) {
      return;
    }

    // Desktop Special Ability Badge (Bottom-Left) — Clean without 'F' keyboard box
    const fx = 8;
    const fy = 236;
    const fW = 32;
    const fH = 26;

    ctx.fillStyle = 'rgba(10, 8, 18, 0.88)';
    ctx.fillRect(fx, fy, fW, fH);
    ctx.strokeStyle = player.specialCooldown <= 0 ? '#F59E0B' : '#554433';
    ctx.lineWidth = 1;
    ctx.strokeRect(fx + 0.5, fy + 0.5, fW - 1, fH - 1);

    // Clean ULT Title
    pe.drawText(ctx, '⚡ ULT', fx + Math.floor(fW / 2), fy + 10, {
      size: 6,
      color: player.specialCooldown <= 0 ? '#F59E0B' : '#78716C',
      align: 'center',
      shadow: true
    });

    if (player.specialCooldown > 0) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(fx + 1, fy + 1, fW - 2, fH - 2);
      pe.drawText(ctx, `${Math.ceil(player.specialCooldown)}s`, fx + Math.floor(fW / 2), fy + 9, {
        size: 6.5,
        color: '#FFFFFF',
        align: 'center',
        shadow: true
      });
    } else if (pe.mouse.pressed && pe.mouse.x >= fx && pe.mouse.x <= fx + fW && pe.mouse.y >= fy && pe.mouse.y <= fy + fH) {
      player.activateSpecial();
    }
  }
}

window.HUD = HUD;
