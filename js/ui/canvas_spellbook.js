/**
 * HOGWARTS: THE LOST SPELLS - In-Canvas Retro Pixel Spellbook & Wand Shop
 * 100% In-Canvas Open Grimoire and Ollivander's Boutique.
 * Zero DOM overlays, zero web forms.
 */

class CanvasSpellbook {
  constructor() {
    this.isOpen = false;
    this.activeTab = 'spells'; // 'spells' or 'wands'
    this.selectedSpellId = 'incendio';
    this.selectedWandId = 'phoenix';
    this.previousGameState = 'menu';
  }

  open(tab = 'spells') {
    this.isOpen = true;
    this.activeTab = tab;
    if (window.gameEngine) {
      this.previousGameState = window.gameEngine.state;
      window.gameEngine.state = 'spellbook';
    }
  }

  close() {
    this.isOpen = false;
    if (window.gameEngine) {
      window.gameEngine.state = this.previousGameState || 'menu';
    }
  }

  update(dt) {
    this.time = (this.time || 0) + dt;
  }

  draw(ctx) {
    if (!this.isOpen) return;
    if (window.pixelEngine) {
      window.pixelEngine.isHomeScreen = false;
    }

    // Dark backdrop overlay
    ctx.fillStyle = 'rgba(5, 4, 10, 0.85)';
    ctx.fillRect(0, 0, 480, 270);

    if (this.activeTab === 'spells') {
      this.drawGrimoire(ctx);
    } else {
      this.drawWandShop(ctx);
    }
  }

  // -------------------------------------------------------------------------
  // 1. DUAL-PAGE RETRO PIXEL GRIMOIRE
  // -------------------------------------------------------------------------
  drawGrimoire(ctx) {
    const pe = window.pixelEngine;
    const save = window.saveSystem.data;
    const allSpells = Object.values(window.GAME_SPELLS);
    const selectedSpell = window.GAME_SPELLS[this.selectedSpellId] || allSpells[0];

    const bx = 12;
    const by = 10;
    const bw = 456;
    const bh = 250;

    // High-Definition Ancient Leather Grimoire Base or Procedural Book Cover
    if (window.assetManager && window.assetManager.isReady('bg_spellbook')) {
      window.assetManager.draw(ctx, 'bg_spellbook', 0, 0, 480, 270);
    } else {
      pe.drawPixelBox(ctx, bx, by, bw, bh, 'wood');
    }

    // Dual Parchment Pages (Left & Right)
    const pageW = 216;
    const pageH = 212;
    const leftX = bx + 8;
    const rightX = bx + 232;
    const pageY = by + 22;

    pe.drawPixelBox(ctx, leftX, pageY, pageW, pageH, 'parchment');
    pe.drawPixelBox(ctx, rightX, pageY, pageW, pageH, 'parchment');

    // Center Crease Shadow
    ctx.fillStyle = 'rgba(107, 66, 38, 0.25)';
    ctx.fillRect(leftX + pageW - 6, pageY, 12, pageH);

    // Top Navigation Tabs
    if (pe.drawButton(ctx, leftX + 4, by + 4, 100, 16, 'SPELLS GRIMOIRE', { style: 'primary', size: 6 })) {
      this.activeTab = 'spells';
    }
    if (pe.drawButton(ctx, leftX + 108, by + 4, 100, 16, "WAND FORGE", { size: 6 })) {
      this.activeTab = 'wands';
    }

    // Close [X] Button
    if (pe.drawButton(ctx, bx + bw - 26, by + 4, 20, 16, 'X', { style: 'primary', size: 7 })) {
      this.close();
      return;
    }

    // --- LEFT PAGE: 4x3 Spell Collection Grid ---
    pe.drawText(ctx, 'ARCHIVE OF SPELLS', leftX + pageW / 2, pageY + 6, { align: 'center', size: 8, color: '#780000' });

    const gridStartX = leftX + 12;
    const gridStartY = pageY + 18;
    const slotW = 42;
    const slotH = 42;
    const gapX = 6;
    const gapY = 5;

    allSpells.forEach((sp, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      if (row >= 3) return; // Display 12 in primary grid

      const sx = gridStartX + col * (slotW + gapX);
      const sy = gridStartY + row * (slotH + gapY);

      const isOwned = save.ownedSpells.includes(sp.id);
      const isSelected = sp.id === this.selectedSpellId;
      const equipSlot = save.equippedSpells.indexOf(sp.id);

      // Slot Box
      const boxStyle = isSelected ? 'gold' : (isOwned ? 'dark' : 'wood');
      pe.drawPixelBox(ctx, sx, sy, slotW, slotH, boxStyle);

      if (isOwned) {
        // Draw Spell Gem Icon
        const icon = window.spriteEngine.getSpellIcon(sp.id);
        ctx.drawImage(icon, 0, 0, 44, 44, sx + 5, sy + 4, 32, 32);

        // Equipped Badge
        if (equipSlot !== -1) {
          ctx.fillStyle = '#FFD700';
          ctx.fillRect(sx + 2, sy + 2, 10, 10);
          pe.drawText(ctx, `${equipSlot + 1}`, sx + 4, sy + 3, { size: 7, color: '#000', shadow: false });
        }
      } else {
        // Handcrafted crisp pixel padlock
        ctx.fillStyle = '#475569';
        ctx.fillRect(sx + Math.floor(slotW / 2) - 5, sy + 16, 10, 9);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + Math.floor(slotW / 2) - 4, sy + 12, 8, 5);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(sx + Math.floor(slotW / 2) - 1, sy + 19, 2, 3);
      }

      // Slot click selection
      const isHovered = pe.mouse.x >= sx && pe.mouse.x < sx + slotW &&
                        pe.mouse.y >= sy && pe.mouse.y < sy + slotH;
      if (isHovered && pe.mouse.released) {
        this.selectedSpellId = sp.id;
        try { if (window.soundEngine && window.soundEngine.playMenuSelect) window.soundEngine.playMenuSelect(); } catch(e){}
      }
    });

    // Equipped Deck Preview at Bottom of Left Page
    pe.drawText(ctx, 'EQUIPPED SLOTS [1 - 4]:', leftX + 12, pageY + 164, { size: 6.5, color: '#4A2810' });
    for (let slot = 0; slot < 4; slot++) {
      const esx = leftX + 12 + slot * 48;
      const esy = pageY + 176;
      pe.drawPixelBox(ctx, esx, esy, 44, 26, 'gold');

      const eqId = save.equippedSpells[slot];
      const eqSpell = window.GAME_SPELLS[eqId];
      if (eqSpell) {
        const icon = window.spriteEngine.getSpellIcon(eqSpell.id);
        ctx.drawImage(icon, 0, 0, 44, 44, esx + 3, esy + 5, 16, 16);
        pe.drawText(ctx, `[${slot + 1}]`, esx + 22, esy + 4, { size: 6, color: '#FFE169' });
        pe.drawText(ctx, eqSpell.name.slice(0, 5).toUpperCase(), esx + 22, esy + 14, { size: 6, color: '#FFF' });
      } else {
        pe.drawText(ctx, `[${slot + 1}] ---`, esx + 8, esy + 9, { size: 6, color: '#666' });
      }
    }

    // --- RIGHT PAGE: Selected Spell Codex Entry ---
    pe.drawText(ctx, selectedSpell.name.toUpperCase(), rightX + pageW / 2, pageY + 6, { align: 'center', size: 8.5, color: '#780000' });
    pe.drawText(ctx, `ELEMENT: ${selectedSpell.type.toUpperCase()}`, rightX + pageW / 2, pageY + 18, { align: 'center', size: 6.5, color: selectedSpell.color || '#38BDF8' });

    // Big Spell Gem Showcase
    pe.drawPixelBox(ctx, rightX + pageW / 2 - 17, pageY + 28, 34, 34, 'gold');
    const bIcon = window.spriteEngine.getSpellIcon(selectedSpell.id);
    ctx.drawImage(bIcon, 0, 0, 44, 44, rightX + pageW / 2 - 15, pageY + 30, 30, 30);

    // Lore Description in Ink Text (Word-wrapped across 3 full lines with generous width)
    pe.drawWrappedText(ctx, `"${selectedSpell.description}"`, rightX + 12, pageY + 66, pageW - 24, 9.5, { size: 6.5, color: '#2B1B17', maxLines: 3 });

    // Spell Statistics Box (Dual column-aligned, NO MANA CLUTTER)
    const statY = pageY + 98;
    pe.drawPixelBox(ctx, rightX + 12, statY, pageW - 24, 36, 'wood');
    const spellStatRightX = rightX + pageW - 18;

    pe.drawText(ctx, 'ATTACK DAMAGE:', rightX + 18, statY + 4, { size: 6.5, color: '#EF4444' });
    pe.drawText(ctx, `${selectedSpell.damage}`, spellStatRightX, statY + 4, { size: 6.5, color: '#EF4444', align: 'right' });

    pe.drawText(ctx, 'COOLDOWN:', rightX + 18, statY + 14, { size: 6.5, color: '#FCD34D' });
    pe.drawText(ctx, `${selectedSpell.cooldown.toFixed(1)}S`, spellStatRightX, statY + 14, { size: 6.5, color: '#FCD34D', align: 'right' });

    pe.drawText(ctx, 'EFFECT:', rightX + 18, statY + 24, { size: 6.5, color: '#4ADE80' });
    const badgeText = (selectedSpell.badge || selectedSpell.type || 'Standard').toUpperCase();
    pe.drawText(ctx, badgeText, spellStatRightX, statY + 24, { size: 6.5, color: '#4ADE80', align: 'right' });

    // Equip / Unlock Interaction
    const isOwned = save.ownedSpells.includes(selectedSpell.id);
    const actionY = pageY + 140;

    if (isOwned) {
      pe.drawText(ctx, 'ASSIGN TO COMBAT SLOT:', rightX + 12, actionY + 2, { size: 6.5, color: '#780000' });
      for (let s = 0; s < 4; s++) {
        const btnX = rightX + 12 + s * 48;
        const isCurrentSlot = save.equippedSpells[s] === selectedSpell.id;
        const btnLabel = `[ ${s + 1} ]`;
        const btnStyle = isCurrentSlot ? 'primary' : 'gold';

        if (pe.drawButton(ctx, btnX, actionY + 14, 44, 22, btnLabel, { style: btnStyle, size: 6 })) {
          save.equippedSpells[s] = selectedSpell.id;
          window.saveSystem.save();
          if (window.soundEngine) window.soundEngine.playVictory();
        }
      }
    } else {
      const spellPrice = selectedSpell.price || selectedSpell.goldCost || 550;
      pe.drawText(ctx, `COST TO UNLOCK: ★ ${spellPrice}G`, rightX + 12, actionY + 4, { size: 6.5, color: '#D4AF37' });
      const canAfford = save.galleons >= spellPrice;
      const buyLabel = canAfford ? `PURCHASE (★ ${spellPrice}G)` : `NEED ★ ${spellPrice}G`;

      if (pe.drawButton(ctx, rightX + 12, actionY + 16, pageW - 24, 24, buyLabel, { style: canAfford ? 'primary' : 'dark', size: 7 })) {
        if (canAfford) {
          save.galleons -= spellPrice;
          save.ownedSpells.push(selectedSpell.id);
          window.saveSystem.save();
          if (window.soundEngine) window.soundEngine.playChestOpen();
        }
      }
    }
  }

  // Helper: Mini illustrated wand preview icon for list items
  drawMiniWandIcon(ctx, wandId, x, y) {
    const wandPalettes = {
      phoenix: { shaft: '#9C4110', grip: '#FFD700', tip: '#FF4500' },
      dragon: { shaft: '#14110E', grip: '#991B1B', tip: '#DC2626' },
      unicorn: { shaft: '#CBD5E1', grip: '#F8FAFC', tip: '#C084FC' },
      dark: { shaft: '#1E1E2E', grip: '#581C87', tip: '#A855F7' },
      ancient: { shaft: '#44403C', grip: '#D97706', tip: '#00F0FF' },
      elder: { shaft: '#E7E5E4', grip: '#71717A', tip: '#FFD700' }
    };
    const c = wandPalettes[wandId] || wandPalettes.phoenix;
    // Shaft
    ctx.fillStyle = c.shaft;
    ctx.fillRect(x + 5, y + 4, 14, 2);
    // Grip / Handle
    ctx.fillStyle = c.grip;
    ctx.fillRect(x, y + 3, 5, 4);
    // Tip glint
    ctx.fillStyle = c.tip;
    ctx.fillRect(x + 19, y + 3, 3, 3);
  }

  // -------------------------------------------------------------------------
  // 2. OLLIVANDER'S WAND FORGE BOUTIQUE
  // -------------------------------------------------------------------------
  drawWandShop(ctx) {
    const pe = window.pixelEngine;
    const save = window.saveSystem.data;
    const allWands = Object.values(window.GAME_WANDS);
    const selectedWand = window.GAME_WANDS[this.selectedWandId] || allWands[0];

    const bx = 12;
    const by = 10;
    const bw = 456;
    const bh = 250;

    // High-Definition Ollivanders Shop Interior Base or Procedural Wood Box
    if (window.assetManager && window.assetManager.isReady('bg_wand_shop')) {
      window.assetManager.draw(ctx, 'bg_wand_shop', 0, 0, 480, 270);
      ctx.fillStyle = 'rgba(7, 5, 14, 0.40)';
      ctx.fillRect(0, 0, 480, 270);
    } else {
      pe.drawPixelBox(ctx, bx, by, bw, bh, 'wood');
    }

    // Tabs
    if (pe.drawButton(ctx, bx + 12, by + 4, 100, 16, 'SPELLS GRIMOIRE', { size: 6 })) {
      this.activeTab = 'spells';
    }
    if (pe.drawButton(ctx, bx + 116, by + 4, 100, 16, "WAND FORGE", { style: 'primary', size: 6 })) {
      this.activeTab = 'wands';
    }
    if (pe.drawButton(ctx, bx + bw - 26, by + 4, 20, 16, 'X', { style: 'primary', size: 7 })) {
      this.close();
      return;
    }

    pe.drawText(ctx, "OLLIVANDER'S WAND SHOP", 240, by + 21, { align: 'center', size: 8.5, color: '#FFE169' });
    pe.drawText(ctx, `"The wand chooses the wizard, Mr. Potter."`, 240, by + 32, { align: 'center', size: 6.5, color: '#94A3B8' });

    // Left: Wand List with Previews & Visible Prices
    const listX = bx + 8;
    let listY = by + 42;
    const itemW = 194;
    const itemH = 31;

    allWands.forEach(w => {
      const isOwned = save.ownedWands.includes(w.id);
      const isSelected = w.id === this.selectedWandId;
      const isEquipped = save.selectedWand === w.id;

      const style = isSelected ? 'primary' : (isEquipped ? 'gold' : 'dark');
      pe.drawPixelBox(ctx, listX, listY, itemW, itemH, style);

      // Mini Wand Icon
      this.drawMiniWandIcon(ctx, w.id, listX + 6, listY + 8);

      // Title & Equip Star (Generous room, clean fit)
      const titleStr = `${isEquipped ? '★ ' : ''}${w.name.toUpperCase()}`;
      pe.drawText(ctx, pe.truncateText(ctx, titleStr, itemW - 32, 6.5), listX + 28, listY + 4, { size: 6.5, color: '#FFE169' });

      // Core Wood Subtitle (First wood component + length, clean fit)
      const woodClean = (w.wood.split('&')[0].trim()).toUpperCase();
      const lenClean = w.length.split(',')[0].trim().toUpperCase();
      pe.drawText(ctx, `${woodClean} • ${lenClean}`, listX + 28, listY + 16, { size: 5.5, color: '#94A3B8' });

      // Clear Price / Status Badge (Always 100% visible on the right)
      if (isEquipped) {
        pe.drawText(ctx, 'EQUIPPED', listX + itemW - 8, listY + 16, { size: 6, color: '#4ADE80', align: 'right' });
      } else if (isOwned) {
        pe.drawText(ctx, 'OWNED', listX + itemW - 8, listY + 16, { size: 6, color: '#38BDF8', align: 'right' });
      } else {
        pe.drawText(ctx, `★ ${w.price}G`, listX + itemW - 8, listY + 16, { size: 6, color: '#FCD34D', align: 'right' });
      }

      // Click select
      const isHovered = pe.mouse.x >= listX && pe.mouse.x < listX + itemW &&
                        pe.mouse.y >= listY && pe.mouse.y < listY + itemH;
      if (isHovered && pe.mouse.released) {
        this.selectedWandId = w.id;
        try { if (window.soundEngine && window.soundEngine.playMenuSelect) window.soundEngine.playMenuSelect(); } catch(e){}
      }

      listY += itemH + 2;
    });

    // Right: Wand Showcase & Velvet Display
    const showX = bx + 210;
    const showY = by + 42;
    const showW = 236;
    const showH = 200;

    pe.drawPixelBox(ctx, showX, showY, showW, showH, 'dark');

    // Velvet Cushion (Sleek jewel-case display, height 28)
    const cx = showX + 10;
    const cy = showY + 8;
    const cw = showW - 20;
    const ch = 28;

    ctx.fillStyle = '#2A0818';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);

    // Cushion corner tufts
    ctx.fillStyle = '#FFE169';
    ctx.fillRect(cx + 2, cy + 2, 2, 2);
    ctx.fillRect(cx + cw - 4, cy + 2, 2, 2);
    ctx.fillRect(cx + 2, cy + ch - 4, 2, 2);
    ctx.fillRect(cx + cw - 4, cy + ch - 4, 2, 2);

    // Handcrafted Distinct Wand Artwork on Cushion for ALL 6 WANDS
    const wx = showX + 22;
    const wy = cy + 14;
    const wId = selectedWand.id;

    if (wId === 'phoenix') {
      // Warm mahogany shaft with gold accents
      ctx.fillStyle = '#9C4110';
      ctx.fillRect(wx + 34, wy, 130, 4);
      ctx.fillStyle = '#C85A17';
      ctx.fillRect(wx + 34, wy - 1, 130, 2);
      // Golden Phoenix Wing Handle
      ctx.fillStyle = '#B8860B';
      ctx.fillRect(wx, wy - 3, 34, 8);
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(wx + 2, wy - 4, 30, 2);
      ctx.fillRect(wx + 4, wy - 2, 26, 4);
      // Phoenix feather engravings
      ctx.fillStyle = '#E07A5F';
      ctx.fillRect(wx + 10, wy, 6, 2);
      ctx.fillRect(wx + 20, wy, 6, 2);
      // Blazing ember tip
      ctx.fillStyle = '#FF4500';
      ctx.fillRect(wx + 164, wy - 2, 6, 6);
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(wx + 166, wy - 1, 4, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(wx + 167, wy, 2, 2);
    } else if (wId === 'dragon') {
      // Charred black walnut shaft
      ctx.fillStyle = '#14110E';
      ctx.fillRect(wx + 34, wy - 1, 130, 5);
      ctx.fillStyle = '#2C221C';
      ctx.fillRect(wx + 34, wy - 1, 130, 2);
      // Dragon scale handle with ruby rings
      ctx.fillStyle = '#5C1D1D';
      ctx.fillRect(wx, wy - 3, 34, 9);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(wx + 4, wy - 2, 8, 7);
      ctx.fillRect(wx + 16, wy - 2, 8, 7);
      // Ruby gemstone pommel
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(wx - 2, wy - 1, 4, 5);
      ctx.fillStyle = '#FCA5A5';
      ctx.fillRect(wx - 1, wy, 2, 2);
      // Fiery dragon core tip
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(wx + 164, wy - 2, 6, 6);
      ctx.fillStyle = '#F87171';
      ctx.fillRect(wx + 166, wy - 1, 3, 4);
    } else if (wId === 'unicorn') {
      // Spiral-fluted moonlight ash wood
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(wx + 32, wy, 132, 4);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(wx + 32, wy - 1, 132, 2);
      // Spiral silver grooves along the length
      ctx.fillStyle = '#FFFFFF';
      for (let sx = wx + 36; sx < wx + 158; sx += 12) {
        ctx.fillRect(sx, wy - 1, 3, 4);
      }
      // Pearl and moonstone pommel
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(wx, wy - 2, 32, 6);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(wx + 2, wy - 3, 28, 2);
      // Violet starlight sparkle tip
      ctx.fillStyle = '#C084FC';
      ctx.fillRect(wx + 164, wy - 2, 6, 6);
      ctx.fillStyle = '#F0ABFC';
      ctx.fillRect(wx + 166, wy - 1, 3, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(wx + 167, wy, 2, 2);
    } else if (wId === 'dark') {
      // Cursed Dark Yew Wood with thorn engravings
      ctx.fillStyle = '#181824';
      ctx.fillRect(wx + 32, wy - 1, 132, 5);
      ctx.fillStyle = '#2B2B3E';
      ctx.fillRect(wx + 32, wy - 1, 132, 2);
      // Jagged dark thorn grips
      ctx.fillStyle = '#3B0764';
      ctx.fillRect(wx, wy - 3, 32, 8);
      ctx.fillStyle = '#581C87';
      ctx.fillRect(wx + 4, wy - 2, 8, 6);
      ctx.fillRect(wx + 16, wy - 2, 8, 6);
      // Silver runes on shaft
      ctx.fillStyle = '#94A3B8';
      for (let rx = wx + 40; rx < wx + 150; rx += 18) {
        ctx.fillRect(rx, wy, 4, 2);
      }
      // Sinister Amethyst dark hex tip
      ctx.fillStyle = '#9333EA';
      ctx.fillRect(wx + 164, wy - 2, 6, 6);
      ctx.fillStyle = '#C084FC';
      ctx.fillRect(wx + 166, wy - 1, 3, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(wx + 167, wy, 2, 2);
    } else if (wId === 'ancient') {
      // Petrified Primordial Oak with glowing cyan runes
      ctx.fillStyle = '#292524';
      ctx.fillRect(wx + 32, wy, 132, 4);
      ctx.fillStyle = '#44403C';
      ctx.fillRect(wx + 32, wy - 1, 132, 2);
      // Spiral brass rings
      ctx.fillStyle = '#D97706';
      ctx.fillRect(wx, wy - 2, 32, 6);
      ctx.fillRect(wx + 2, wy - 3, 28, 2);
      // Glowing Primordial Runes
      ctx.fillStyle = '#00F0FF';
      for (let ax = wx + 38; ax < wx + 155; ax += 15) {
        ctx.fillRect(ax, wy, 4, 2);
      }
      // Azure lightning tip
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(wx + 164, wy - 2, 6, 6);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(wx + 166, wy - 1, 3, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(wx + 167, wy, 2, 2);
    } else if (wId === 'elder') {
      // Pale elderberry wood (Ivory/Bone)
      ctx.fillStyle = '#C8C0B0';
      ctx.fillRect(wx + 30, wy, 134, 4);
      ctx.fillStyle = '#FAF7EE';
      ctx.fillRect(wx + 30, wy - 1, 134, 2);
      // 3 Iconic Carved Elderberry Knots
      const knotPositions = [wx + 55, wx + 95, wx + 135];
      knotPositions.forEach(kx => {
        ctx.fillStyle = '#E6E0D0';
        ctx.fillRect(kx - 3, wy - 3, 7, 8);
        ctx.fillStyle = '#FFFDF7';
        ctx.fillRect(kx - 2, wy - 4, 5, 2);
        ctx.fillStyle = '#71717A';
        ctx.fillRect(kx - 1, wy + 2, 3, 2);
      });
      // Deathly Hallows silver hilt
      ctx.fillStyle = '#71717A';
      ctx.fillRect(wx, wy - 2, 30, 6);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(wx + 2, wy - 3, 26, 2);
      // Crackling golden & cyan lightning tip
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(wx + 164, wy - 3, 6, 8);
      ctx.fillStyle = '#FFFBEB';
      ctx.fillRect(wx + 165, wy - 2, 4, 6);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(wx + 166, wy - 1, 2, 4);
    }

    // Wand Specifications (Title, Wood, Length)
    const wandTitle = pe.truncateText(ctx, selectedWand.name.toUpperCase(), showW - 24, 7.5);
    pe.drawText(ctx, wandTitle, showX + 12, showY + 38, { size: 7.5, color: '#FFE169' });

    // 2 Clean Specs Lines: Wood & Core on line 1, Length & Flexibility on line 2 (NO ELLIPSIS TRUNCATION!)
    const woodLine = pe.truncateText(ctx, `WOOD & CORE: ${selectedWand.wood.toUpperCase()}`, showW - 24, 6);
    pe.drawText(ctx, woodLine, showX + 12, showY + 50, { size: 6, color: '#38BDF8' });

    const lenLine = pe.truncateText(ctx, `SPECS: ${selectedWand.length.toUpperCase()}`, showW - 24, 5.5);
    pe.drawText(ctx, lenLine, showX + 12, showY + 60, { size: 5.5, color: '#94A3B8' });

    // Modifiers Box (Dual column-aligned, Height: 34)
    const modBoxY = showY + 72;
    const modBoxH = 34;
    pe.drawPixelBox(ctx, showX + 10, modBoxY, showW - 20, modBoxH, 'wood');
    const statRightX = showX + showW - 18;

    pe.drawText(ctx, 'SPELL POWER:', showX + 16, modBoxY + 3, { size: 6.5, color: '#EF4444' });
    pe.drawText(ctx, `+${Math.round((selectedWand.stats.powerMod - 1) * 100)}%`, statRightX, modBoxY + 3, { size: 6.5, color: '#EF4444', align: 'right' });

    pe.drawText(ctx, 'COOLDOWN HASTE:', showX + 16, modBoxY + 13, { size: 6.5, color: '#FCD34D' });
    pe.drawText(ctx, `+${Math.round((1 - selectedWand.stats.cooldownMod) * 100)}%`, statRightX, modBoxY + 13, { size: 6.5, color: '#FCD34D', align: 'right' });

    pe.drawText(ctx, 'SHIELD GUARD:', showX + 16, modBoxY + 23, { size: 6.5, color: '#38BDF8' });
    pe.drawText(ctx, `+${Math.round((selectedWand.stats.powerMod) * 10)}%`, statRightX, modBoxY + 23, { size: 6.5, color: '#38BDF8', align: 'right' });

    // Passive Trait Box (Separate box with safe wrapping and height 42)
    const pasBoxY = showY + 110;
    const pasBoxH = 42;
    pe.drawPixelBox(ctx, showX + 10, pasBoxY, showW - 20, pasBoxH, 'dark');

    if (selectedWand.passive) {
      pe.drawText(ctx, `✦ PASSIVE: ${selectedWand.passive.name.toUpperCase()}`, showX + 16, pasBoxY + 4, { size: 6.5, color: '#FCD34D' });
      pe.drawWrappedText(ctx, selectedWand.passive.desc, showX + 16, pasBoxY + 15, showW - 32, 9, { size: 6, color: '#CBD5E1', maxLines: 2 });
    }

    // Action Area: Price / Status & Button (Cleanly positioned at bottom)
    const isOwned = save.ownedWands.includes(selectedWand.id);
    const isEquipped = save.selectedWand === selectedWand.id;

    if (isOwned) {
      pe.drawText(ctx, 'STATUS: IN YOUR VAULT', showX + showW / 2, showY + 156, { align: 'center', size: 6.5, color: '#4ADE80' });
      const btnLabel = isEquipped ? '✓ CURRENTLY WIELDED' : 'WIELD THIS WAND';
      if (pe.drawButton(ctx, showX + 10, showY + 168, showW - 20, 22, btnLabel, { style: isEquipped ? 'secondary' : 'primary', size: 6.5 })) {
        window.saveSystem.setSelectedWand(selectedWand.id);
        if (window.soundEngine) window.soundEngine.playVictory();
      }
    } else {
      pe.drawText(ctx, `PRICE: ★ ${selectedWand.price} GALLEONS`, showX + showW / 2, showY + 156, { align: 'center', size: 6.5, color: '#D4AF37' });
      const canAfford = save.galleons >= selectedWand.price;
      const buyLabel = canAfford ? `BUY FOR ★ ${selectedWand.price}G` : `NEED ★ ${selectedWand.price}G`;

      if (pe.drawButton(ctx, showX + 10, showY + 168, showW - 20, 22, buyLabel, { style: canAfford ? 'primary' : 'dark', size: 6.5 })) {
        if (canAfford) {
          save.galleons -= selectedWand.price;
          save.ownedWands.push(selectedWand.id);
          save.selectedWand = selectedWand.id;
          window.saveSystem.save();
          if (window.soundEngine) window.soundEngine.playChestOpen();
        }
      }
    }
  }
}

window.canvasSpellbook = new CanvasSpellbook();
