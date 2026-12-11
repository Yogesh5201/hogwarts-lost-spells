/**
 * HOGWARTS: THE LOST SPELLS - Radiant Pixel-Art Sprite Engine
 * Handcrafted, high-contrast, bright fantasy pixel-art graphics:
 * - Bright, warm Hogwarts sandstone platform tiles with ivy, flowers, and carved stone bevels
 * - Sunlit cinematic parallax backgrounds (mountains, spires, Black Lake, gothic arches)
 * - Heroic 48x48 character duelist sprites with rich colors, robes, ties, scarves, and glowing wands
 * - High-contrast enemies and bosses easily distinguishable from platforms
 * - Glowing circular spell archive glyphs matching the reference Grimoire
 */

class SpriteEngine {
  constructor() {
    this.cache = {};
  }

  createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx: ctx };
  }

  drawRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  // -------------------------------------------------------------------------
  // 1. CHARACTER SPRITES: 48x48 Detailed Platformer Animations & Unique Wands
  // States: 'idle', 'run', 'jump_up', 'jump_down', 'cast', 'hurt', 'dodge'
  // -------------------------------------------------------------------------
  getCharacterSprite(charId, facing = 1, state = 'idle', frameIndex = 0, wandId = 'phoenix') {
    const dirKey = facing >= 0 ? 'right' : 'left';
    const key = `plat_char_${charId}_${dirKey}_${state}_${frameIndex % 6}_${wandId}`;
    if (this.cache[key]) return this.cache[key];

    const { canvas, ctx } = this.createCanvas(48, 48);

    const palettes = {
      harry: {
        hair: '#141416',
        hairHighlight: '#2A2A30',
        skin: '#FCD5B5',
        skinShade: '#E0AA85',
        robe: '#1C1D24',
        robeShade: '#101115',
        accent: '#A61C1C',
        gold: '#FFD700',
        pants: '#2B2D3A',
        shoes: '#111114',
        special: 'glasses_scar'
      },
      hermione: {
        hair: '#6A442A',
        hairHighlight: '#8C5E3D',
        skin: '#FDDEC4',
        skinShade: '#E3B296',
        robe: '#1C1D24',
        robeShade: '#101115',
        accent: '#A61C1C',
        gold: '#FFD700',
        pants: '#5A5D6B',
        shoes: '#1A181C',
        special: 'bushy_curls'
      },
      ron: {
        hair: '#E8590C',
        hairHighlight: '#FF922B',
        skin: '#FDE2CA',
        skinShade: '#E2B395',
        robe: '#1C1D24',
        robeShade: '#101115',
        accent: '#A61C1C',
        gold: '#FFD700',
        pants: '#2B2D3A',
        shoes: '#111114',
        special: 'freckles'
      },
      dumbledore: {
        hair: '#F8F9FA',
        hairHighlight: '#FFFFFF',
        skin: '#FBE0E3',
        skinShade: '#DCB5B9',
        robe: '#480CA8',
        robeShade: '#240046',
        accent: '#FFD700',
        gold: '#FFC300',
        pants: '#3A0CA3',
        shoes: '#1A0033',
        special: 'long_beard'
      },
      snape: {
        hair: '#0C0D11',
        hairHighlight: '#212529',
        skin: '#ECEBE4',
        skinShade: '#CFCDC4',
        robe: '#121318',
        robeShade: '#08090C',
        accent: '#1B4332',
        gold: '#B7E4C7',
        pants: '#181920',
        shoes: '#08080A',
        special: 'drapes'
      },
      malfoy: {
        hair: '#F8F9FA',
        hairHighlight: '#FFFFFF',
        skin: '#FCE7DF',
        skinShade: '#E5BFB0',
        robe: '#181920',
        robeShade: '#0D0E12',
        accent: '#2D6A4F',
        gold: '#D8F3DC',
        pants: '#252834',
        shoes: '#101014',
        special: 'slick_hair'
      }
    };

    // 5 Distinct Handcrafted Wand Profiles
    const wandStyles = {
      phoenix: {
        shaft: '#C85A17',
        highlight: '#E07A5F',
        grip: '#FFD700',
        glow: '#FF4500',
        tipSpark: '#FFF3B0',
        length: 11
      },
      dragon: {
        shaft: '#1C1917',
        highlight: '#44281D',
        grip: '#B91C1C',
        glow: '#EF4444',
        tipSpark: '#FCA5A5',
        length: 12
      },
      elder: {
        shaft: '#E8E2D0',
        highlight: '#FFFFFF',
        grip: '#71717A',
        glow: '#38BDF8',
        tipSpark: '#FFFFFF',
        knot: true, // 3 carved elderberry knots!
        length: 14 // longest legendary wand
      },
      unicorn: {
        shaft: '#CBD5E1',
        highlight: '#FFFFFF',
        grip: '#E2E8F0',
        glow: '#F0ABFC',
        tipSpark: '#FFFFFF',
        length: 11
      },
      basilisk: {
        shaft: '#0F172A',
        highlight: '#1E293B',
        grip: '#047857',
        glow: '#22C55E',
        tipSpark: '#86EFAC',
        serpent: true, // coiled emerald scales!
        length: 12
      }
    };

    const p = palettes[charId] || palettes.harry;
    const wData = wandStyles[wandId] || wandStyles.phoenix;
    const isRight = facing >= 0;
    const cx = 24;

    ctx.save();
    if (!isRight) {
      ctx.translate(48, 0);
      ctx.scale(-1, 1);
    }

    let headY = 12;
    let bodyY = 22;
    let legOffset1 = 0;
    let legOffset2 = 0;
    let wandAngle = 0;

    switch (state) {
      case 'idle':
        const breath = (frameIndex % 2 === 0) ? 0 : 1;
        headY += breath;
        bodyY += breath;
        // Lively duelist guard stance with breathing wrist tilt
        wandAngle = 0.22 + Math.sin((frameIndex % 4) * 1.57) * 0.24;
        break;

      case 'run':
        const rFrame = frameIndex % 6;
        const bob = (rFrame === 1 || rFrame === 4) ? 2 : 0;
        headY += bob;
        bodyY += bob;
        if (rFrame === 0 || rFrame === 1) { legOffset1 = -4; legOffset2 = 3; }
        else if (rFrame === 2) { legOffset1 = -1; legOffset2 = 1; }
        else if (rFrame === 3 || rFrame === 4) { legOffset1 = 3; legOffset2 = -4; }
        else { legOffset1 = 1; legOffset2 = -1; }
        // Dynamic duelist running stride with wand angled forward into the sprint
        wandAngle = 0.32 + Math.sin(rFrame * 1.2) * 0.38;
        break;

      case 'jump_up':
        headY -= 2;
        bodyY -= 2;
        legOffset1 = -3;
        legOffset2 = -1;
        // Wizard duelist leaps with wand held high for balance
        wandAngle = -0.72;
        break;

      case 'jump_down':
        legOffset1 = 2;
        legOffset2 = 4;
        wandAngle = 0.38;
        break;

      case 'cast':
        const cFrame = frameIndex % 4;
        if (cFrame === 0) {
          // Wind-up: gathered magic, wand pulled back high at steep angle
          wandAngle = -1.15;
          headY -= 1;
        } else if (cFrame === 1) {
          // Forward thrust / slash: wand snapped horizontally forward with massive magical slash arc!
          wandAngle = 0.20;
          bodyY += 1;
          headY += 1;
        } else if (cFrame === 2) {
          // Flourish flick: upward wrist snap scattering trailing sparks
          wandAngle = -0.42;
        } else {
          // Recovery back to dueling guard
          wandAngle = 0.12;
        }
        break;

      case 'dodge':
        headY += 8;
        bodyY += 8;
        wandAngle = 0.6;
        break;
    }

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, 44, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // LEGS / SHOES / SKIRT (Feminine silhouette for Hermione, tailored robes for wizards)
    if (charId === 'hermione') {
      // Pleated Hogwarts School Skirt
      this.drawRect(ctx, cx - 7, bodyY + 8, 14, 7, '#374151');
      this.drawRect(ctx, cx - 4, bodyY + 10, 1, 5, '#1F2937');
      this.drawRect(ctx, cx, bodyY + 10, 1, 5, '#1F2937');
      this.drawRect(ctx, cx + 3, bodyY + 10, 1, 5, '#1F2937');
      // Dark School Tights
      this.drawRect(ctx, cx - 5 + legOffset1, bodyY + 15, 3, 6, '#1F2937');
      this.drawRect(ctx, cx + 2 + legOffset2, bodyY + 15, 3, 6, '#1F2937');
      // Buckled School Shoes
      this.drawRect(ctx, cx - 6 + legOffset1, bodyY + 20, 5, 3, '#0F172A');
      this.drawRect(ctx, cx + 1 + legOffset2, bodyY + 20, 5, 3, '#0F172A');
    } else {
      this.drawRect(ctx, cx - 6 + legOffset1, bodyY + 14, 4, 8, p.pants);
      this.drawRect(ctx, cx + 2 + legOffset2, bodyY + 14, 4, 8, p.pants);
      this.drawRect(ctx, cx - 7 + legOffset1, bodyY + 20, 6, 3, p.shoes);
      this.drawRect(ctx, cx + 1 + legOffset2, bodyY + 20, 6, 3, p.shoes);
    }

    // FLOWING ROBE BODY
    if (charId === 'hermione') {
      // Slender Hogwarts Jumper & V-Neck Cardigan
      this.drawRect(ctx, cx - 7, bodyY, 14, 10, '#1E242B');
      this.drawRect(ctx, cx - 6, bodyY + 1, 12, 8, '#2B323C');
      // White Blouse Collar in V-Neck
      this.drawRect(ctx, cx - 3, bodyY, 6, 3, '#FFFFFF');
      // Gryffindor Silk Tie
      this.drawRect(ctx, cx - 1, bodyY + 1, 2, 5, '#A61C1C');
      this.drawRect(ctx, cx - 1, bodyY + 3, 2, 1, '#F59E0B');
    } else if (charId === 'harry') {
      // Tailored Gryffindor Duelist Robes with Crimson Silk Lining
      this.drawRect(ctx, cx - 8, bodyY, 16, 15, '#18181B');
      this.drawRect(ctx, cx - 7, bodyY + 1, 14, 13, '#101014');
      // Crimson inner lapel lining
      this.drawRect(ctx, cx - 5, bodyY + 1, 2, 12, '#991B1B');
      this.drawRect(ctx, cx + 3, bodyY + 1, 2, 12, '#991B1B');
      // Crisp White Shirt Collar
      this.drawRect(ctx, cx - 3, bodyY, 6, 2, '#FFFFFF');
      // Gryffindor Silk Tie (Scarlet & Gold)
      this.drawRect(ctx, cx - 1, bodyY + 1, 2, 6, '#DC2626');
      this.drawRect(ctx, cx - 1, bodyY + 3, 2, 1, '#F59E0B');
      this.drawRect(ctx, cx - 1, bodyY + 5, 2, 1, '#F59E0B');
      // Golden Gryffindor Crest on Left Breast
      this.drawRect(ctx, cx - 5, bodyY + 4, 2, 2, '#F59E0B');
    } else {
      this.drawRect(ctx, cx - 8, bodyY, 16, 15, p.robe);
      this.drawRect(ctx, cx - 7, bodyY + 1, 14, 13, p.robeShade);

      // House Scarf / Necktie & Gold Stripes
      this.drawRect(ctx, cx - 4, bodyY, 8, 4, p.accent);
      this.drawRect(ctx, cx - 3, bodyY + 1, 6, 2, p.gold);
      this.drawRect(ctx, cx - 2, bodyY + 4, 4, 6, p.accent);
    }

    // Dumbledore's Embroidered Trim
    if (charId === 'dumbledore') {
      this.drawRect(ctx, cx - 7, bodyY + 2, 2, 12, p.gold);
      this.drawRect(ctx, cx + 5, bodyY + 2, 2, 12, p.gold);
      this.drawRect(ctx, cx - 8, bodyY + 13, 16, 2, p.gold);
    }

    // HEAD & FACE
    this.drawRect(ctx, cx - 6, headY - 1, 12, 11, p.skin);
    this.drawRect(ctx, cx - 5, headY + 8, 10, 2, p.skinShade);

    if (charId === 'hermione') {
      // Soft Rosy Cheeks
      this.drawRect(ctx, cx - 5, headY + 5, 2, 1, '#FCA5A5');
      this.drawRect(ctx, cx + 3, headY + 5, 2, 1, '#FCA5A5');
      // Warm Hazel Eyes with Sparkle
      this.drawRect(ctx, cx + 1, headY + 3, 2, 2, '#451A03');
      this.drawRect(ctx, cx - 3, headY + 3, 2, 2, '#451A03');
      this.drawRect(ctx, cx + 1, headY + 3, 1, 1, '#FFFFFF');
      this.drawRect(ctx, cx - 3, headY + 3, 1, 1, '#FFFFFF');
    } else if (charId === 'harry') {
      // Canonical Emerald Green Eyes with bright glint & black pupils
      this.drawRect(ctx, cx + 1, headY + 3, 2, 2, '#059669');
      this.drawRect(ctx, cx - 3, headY + 3, 2, 2, '#059669');
      this.drawRect(ctx, cx + 1, headY + 3, 1, 1, '#10B981');
      this.drawRect(ctx, cx - 3, headY + 3, 1, 1, '#10B981');
      this.drawRect(ctx, cx + 2, headY + 4, 1, 1, '#FFFFFF');
      this.drawRect(ctx, cx - 2, headY + 4, 1, 1, '#FFFFFF');
    } else {
      // Expressive Retro Pixel Eyes (2x2 pupils with subtle highlight)
      this.drawRect(ctx, cx + 1, headY + 3, 2, 2, '#111116');
      this.drawRect(ctx, cx - 3, headY + 3, 2, 2, '#111116');
      this.drawRect(ctx, cx + 1, headY + 3, 1, 1, '#FFFFFF');
      this.drawRect(ctx, cx - 3, headY + 3, 1, 1, '#FFFFFF');
    }

    // HAIR & ACCESSORIES
    if (charId === 'hermione') {
      // Voluminous, Bushy Flowing Chestnut-Brown Waves
      this.drawRect(ctx, cx - 8, headY - 5, 16, 5, '#5C3317');
      this.drawRect(ctx, cx - 6, headY - 4, 12, 2, '#8C5E3D');
      // Left cascading mane
      this.drawRect(ctx, cx - 10, headY - 2, 4, 15, '#6D3B1A');
      this.drawRect(ctx, cx - 11, headY + 2, 3, 11, '#78350F');
      this.drawRect(ctx, cx - 9, headY + 3, 2, 8, '#B45309');
      // Right cascading mane
      this.drawRect(ctx, cx + 6, headY - 2, 4, 15, '#6D3B1A');
      this.drawRect(ctx, cx + 8, headY + 2, 3, 11, '#78350F');
      this.drawRect(ctx, cx + 7, headY + 3, 2, 8, '#B45309');
      // Front side bang curls
      this.drawRect(ctx, cx - 6, headY - 1, 3, 4, '#78350F');
      this.drawRect(ctx, cx + 3, headY - 1, 3, 3, '#78350F');
    } else if (charId === 'harry') {
      // Unruly, windswept jet-black hair with crown tufts & parted fringe
      this.drawRect(ctx, cx - 7, headY - 5, 14, 5, '#0B0B0E');
      this.drawRect(ctx, cx - 5, headY - 4, 10, 2, '#27272A');
      // Messy tufts sticking out at crown
      this.drawRect(ctx, cx - 6, headY - 7, 3, 2, '#0B0B0E');
      this.drawRect(ctx, cx - 1, headY - 7, 3, 2, '#0B0B0E');
      this.drawRect(ctx, cx + 3, headY - 6, 3, 2, '#0B0B0E');
      // Back and side locks
      this.drawRect(ctx, cx - 8, headY - 3, 2, 6, '#0B0B0E');
      this.drawRect(ctx, cx + 6, headY - 3, 2, 5, '#0B0B0E');
      // Parted fringe framing forehead (leaves scar exposed!)
      this.drawRect(ctx, cx - 6, headY - 1, 3, 3, '#0B0B0E');
      this.drawRect(ctx, cx - 2, headY - 1, 2, 2, '#0B0B0E');
      this.drawRect(ctx, cx + 3, headY - 1, 3, 2, '#0B0B0E');
    } else {
      this.drawRect(ctx, cx - 7, headY - 5, 14, 6, p.hair);
      this.drawRect(ctx, cx - 5, headY - 4, 10, 2, p.hairHighlight);
      this.drawRect(ctx, cx - 8, headY - 2, 3, 6, p.hair);
    }

    if (p.special === 'glasses_scar') {
      // Harry's Delicate Circular Wire-Rimmed Glasses (Thin dark graphite framing green eyes)
      ctx.strokeStyle = '#4B5563';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx + 0.5, headY + 2.5, 3, 3);
      ctx.strokeRect(cx - 3.5, headY + 2.5, 3, 3);
      this.drawRect(ctx, cx - 0.5, headY + 3, 1, 1, '#4B5563');
      this.drawRect(ctx, cx - 4, headY + 3, 1, 1, '#4B5563');
      this.drawRect(ctx, cx + 3, headY + 3, 1, 1, '#4B5563');

      // Iconic Scarlet Lightning Bolt Scar on right forehead
      this.drawRect(ctx, cx + 1, headY - 3, 2, 1, '#EF4444');
      this.drawRect(ctx, cx, headY - 2, 2, 1, '#EF4444');
      this.drawRect(ctx, cx + 1, headY - 1, 2, 1, '#EF4444');
      this.drawRect(ctx, cx, headY, 1, 1, '#FDE047');
    } else if (p.special === 'bushy_curls') {
      // Hermione's Voluminous Waves
      this.drawRect(ctx, cx - 9, headY - 3, 3, 11, p.hair);
      this.drawRect(ctx, cx + 6, headY - 3, 3, 11, p.hair);
      this.drawRect(ctx, cx - 8, headY + 6, 2, 4, p.hairHighlight);
    } else if (p.special === 'long_beard') {
      // Dumbledore's Flowing Silver Beard
      this.drawRect(ctx, cx - 5, headY + 7, 10, 11, '#F8F9FA');
      this.drawRect(ctx, cx - 3, headY + 15, 6, 5, '#E9ECEF');
      this.drawRect(ctx, cx - 1, headY + 18, 2, 3, '#CED4DA');
      // Half-Moon Glasses
      this.drawRect(ctx, cx - 3, headY + 3, 3, 2, '#FFD700');
      this.drawRect(ctx, cx + 1, headY + 3, 3, 2, '#FFD700');
    } else if (p.special === 'slick_hair') {
      // Malfoy's Sleek Platinum Part
      this.drawRect(ctx, cx - 6, headY - 5, 12, 4, '#FFFFFF');
      this.drawRect(ctx, cx - 7, headY - 2, 2, 5, '#E9ECEF');
    }

    // ARMS & DYNAMIC WAND WITH DISTINCT MODEL VISUALS
    ctx.save();
    ctx.translate(cx + 4, bodyY + 6);
    ctx.rotate(wandAngle);

    // Robe Sleeve & Cuff
    this.drawRect(ctx, -2, -2, 6, 4, p.robe);
    this.drawRect(ctx, 3, -2, 1, 4, p.gold);

    // Hand
    this.drawRect(ctx, 4, -1, 3, 3, p.skin);

    // Slender Handcrafted Wooden Wand Shaft (Tapers to 1px tip, NO torch flame!)
    const wLen = wData.length || 12;
    this.drawRect(ctx, 6, -1, wLen - 2, 2, wData.shaft);
    this.drawRect(ctx, 6, -1, wLen - 2, 1, wData.highlight);
    // Tapered slender tip
    this.drawRect(ctx, 4 + wLen, 0, 2, 1, wData.shaft);

    // Distinct Wand Grip / Carvings
    if (wData.grip) {
      this.drawRect(ctx, 4, -2, 4, 4, wData.grip);
    }
    if (wData.knot) {
      // The Elder Wand: 3 Carved Elderberry Knots
      this.drawRect(ctx, 7, -2, 2, 4, '#FAF7EE');
      this.drawRect(ctx, 10, -2, 2, 4, '#FAF7EE');
      this.drawRect(ctx, 13, -2, 2, 4, '#FAF7EE');
    }
    if (wData.serpent) {
      // Basilisk Horn Wand: Coiled emerald serpent scales
      this.drawRect(ctx, 7, -2, 2, 3, '#10B981');
      this.drawRect(ctx, 10, 0, 2, 3, '#10B981');
    }

    // Subtle 1px magical glint at tip (clean, elegant, NOT a torch!)
    const tipX = 6 + wLen;
    this.drawRect(ctx, tipX, 0, 1, 1, wData.tipSpark);

    // Dynamic Elemental Casting Arc & Flare (ONLY active during cast!)
    if (state === 'cast') {
      const cFrame = frameIndex % 4;
      if (cFrame === 0) {
        // Charging magical orb at tip
        ctx.fillStyle = wData.glow;
        ctx.beginPath();
        ctx.arc(tipX + 1, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(tipX, -1, 2, 2);
      } else if (cFrame === 1) {
        // Brilliant elemental crescent slash arc slicing forward
        ctx.fillStyle = wData.glow;
        ctx.beginPath();
        ctx.arc(tipX + 4, 0, 14, -Math.PI / 2.3, Math.PI / 2.3, false);
        ctx.lineTo(tipX + 9, 0);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(tipX + 3, 0, 8, -Math.PI / 3, Math.PI / 3, false);
        ctx.lineTo(tipX + 6, 0);
        ctx.fill();
      } else if (cFrame === 2) {
        // Trailing magical spark stars
        ctx.fillStyle = wData.tipSpark;
        ctx.fillRect(tipX + 4, -5, 2, 2);
        ctx.fillRect(tipX + 7, 3, 2, 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(tipX + 5, -1, 1, 1);
      }
    }

    ctx.restore();
    ctx.restore();

    this.cache[key] = canvas;
    return canvas;
  }

  // -------------------------------------------------------------------------
  // 2. MODULAR PLATFORM TILES: Bright Warm Sandstone, Ivy & Flowers
  // -------------------------------------------------------------------------
  getPlatformTile(type) {
    if (this.cache[type]) return this.cache[type];

    const { canvas, ctx } = this.createCanvas(32, 32);

    switch (type) {
      // Sunlit Sandstone Ground Surface (Warm Amber & Gold with Hanging Vines & Roses)
      case 'plat_stone_top': {
        // Base warm sandstone
        this.drawRect(ctx, 0, 0, 32, 32, '#D8C39F');

        // Carved sunlit top ledge
        this.drawRect(ctx, 0, 0, 32, 6, '#FFF0D4');
        this.drawRect(ctx, 0, 6, 32, 3, '#C7AF8A');

        // Decorative stone paving bevels
        this.drawRect(ctx, 0, 9, 15, 11, '#E6D3B3');
        this.drawRect(ctx, 16, 9, 16, 11, '#DFCCA9');
        this.drawRect(ctx, 0, 21, 32, 1, '#BAA079');
        this.drawRect(ctx, 15, 9, 1, 12, '#BAA079');

        this.drawRect(ctx, 0, 22, 10, 10, '#E1CEAA');
        this.drawRect(ctx, 11, 22, 14, 10, '#D8C39F');
        this.drawRect(ctx, 26, 22, 6, 10, '#E6D3B3');
        this.drawRect(ctx, 10, 22, 1, 10, '#BAA079');
        this.drawRect(ctx, 25, 22, 1, 10, '#BAA079');

        // Hanging vibrant green ivy vines
        this.drawRect(ctx, 3, 6, 4, 6, '#2D6A4F');
        this.drawRect(ctx, 4, 12, 2, 4, '#52B788');
        this.drawRect(ctx, 18, 6, 5, 8, '#2D6A4F');
        this.drawRect(ctx, 19, 14, 3, 3, '#74C69D');

        // Blooming red rose and yellow tulip buds
        this.drawRect(ctx, 4, 10, 3, 3, '#E63946');
        this.drawRect(ctx, 5, 11, 1, 1, '#FFF');
        this.drawRect(ctx, 20, 12, 3, 3, '#FFB703');
        this.drawRect(ctx, 21, 13, 1, 1, '#FFF');
        break;
      }

      // Warm Castle Sandstone Brick Fill (Rich, clear masonry)
      case 'plat_stone_fill': {
        this.drawRect(ctx, 0, 0, 32, 32, '#CBB48E');

        // Brick blocks
        this.drawRect(ctx, 1, 1, 14, 14, '#DFCCA8');
        this.drawRect(ctx, 17, 1, 14, 14, '#D6C09A');
        this.drawRect(ctx, 1, 17, 14, 14, '#D2BC95');
        this.drawRect(ctx, 17, 17, 14, 14, '#E2CFA9');

        // Warm mortar lines
        this.drawRect(ctx, 0, 15, 32, 2, '#B49B74');
        this.drawRect(ctx, 15, 0, 2, 16, '#B49B74');
        this.drawRect(ctx, 15, 16, 2, 16, '#B49B74');

        // Subtle masonry highlights
        this.drawRect(ctx, 2, 2, 12, 1, '#F3E5CC');
        this.drawRect(ctx, 18, 2, 12, 1, '#F3E5CC');
        this.drawRect(ctx, 2, 18, 12, 1, '#F3E5CC');
        this.drawRect(ctx, 18, 18, 12, 1, '#F3E5CC');
        break;
      }

      // Polished Honey Oak One-Way Platform with Gilded Trim
      case 'plat_wood_oneway': {
        this.drawRect(ctx, 0, 0, 32, 12, '#8C5A2B');
        // Bright gilded top runner
        this.drawRect(ctx, 0, 0, 32, 3, '#FFD700');
        this.drawRect(ctx, 0, 3, 32, 1, '#FFF3B0');
        // Honey wood surface
        this.drawRect(ctx, 2, 4, 28, 6, '#B87A3E');
        this.drawRect(ctx, 5, 5, 10, 1, '#DCA164');
        this.drawRect(ctx, 18, 6, 8, 1, '#DCA164');
        // Bottom bevel
        this.drawRect(ctx, 0, 10, 32, 2, '#5C3818');
        // Polished brass corner brackets
        this.drawRect(ctx, 0, 0, 3, 12, '#FFB703');
        this.drawRect(ctx, 29, 0, 3, 12, '#FFB703');
        break;
      }

      // Platform Left Corner
      case 'plat_corner_left': {
        this.drawRect(ctx, 0, 0, 32, 32, '#CBB48E');
        this.drawRect(ctx, 4, 0, 28, 6, '#FFF0D4');
        this.drawRect(ctx, 4, 6, 28, 26, '#D8C39F');
        this.drawRect(ctx, 0, 0, 4, 32, '#BAA079');
        break;
      }

      // Platform Right Corner
      case 'plat_corner_right': {
        this.drawRect(ctx, 0, 0, 32, 32, '#CBB48E');
        this.drawRect(ctx, 0, 0, 28, 6, '#FFF0D4');
        this.drawRect(ctx, 0, 6, 28, 26, '#D8C39F');
        this.drawRect(ctx, 28, 0, 4, 32, '#BAA079');
        break;
      }

      // Deadly Spikes Hazard (Polished Silver with Gilded Base)
      case 'hazard_spikes': {
        this.drawRect(ctx, 0, 26, 32, 6, '#6C584C');
        this.drawRect(ctx, 0, 26, 32, 2, '#D3A625');
        for (let i = 0; i < 4; i++) {
          const sx = i * 8;
          for (let y = 0; y < 16; y++) {
            const w = Math.floor((16 - y) / 3) + 1;
            this.drawRect(ctx, sx + 4 - Math.floor(w / 2), 10 + y, w, 1, '#E9ECEF');
          }
          this.drawRect(ctx, sx + 3, 8, 2, 3, '#FFFFFF'); // Sharp glistening tip
        }
        break;
      }

      default:
        this.drawRect(ctx, 0, 0, 32, 32, '#D8C39F');
        break;
    }

    this.cache[type] = canvas;
    return canvas;
  }

  // -------------------------------------------------------------------------
  // 3. SUNLIT PARALLAX BACKGROUNDS (Matching Reference Panel 1 Panorama)
  // - Layer 0: Radiant Blue Sky, Sun Glow & Soft Drifting Clouds
  // - Layer 1: Sun-drenched Hogwarts Towers, Bridges, Green Hills & Sparkling Lake
  // - Layer 2: Gothic Stone Courtyard Arches with Stained Glass & Banners
  // -------------------------------------------------------------------------
  // -------------------------------------------------------------------------
  // 3. THEME-AWARE MULTI-LAYER PARALLAX BACKGROUNDS
  // Distinct visual identities for all 4 Worlds:
  // - Castle (World 1): Radiant Sunlit Spires, Black Lake & Courtyard Terrace
  // - Forest (World 2): Starry Twilight, Towering Gnarled Oaks & Glowing Spores
  // - Dark (World 3): Stormy Tempest, Obsidian Spires & Lightning Fractures
  // - Chambers (World 4): Massive Vaulted Subterranean Halls & Serpent Pillars
  // -------------------------------------------------------------------------
  getParallaxLayer(layerIndex, width = 480, height = 270, theme = 'castle') {
    const key = `parallax_${theme}_layer_${layerIndex}`;
    if (this.cache[key]) return this.cache[key];

    const { canvas, ctx } = this.createCanvas(width, height);

    if (theme === 'forest') {
      this.drawForestParallax(ctx, layerIndex, width, height);
    } else if (theme === 'dark') {
      this.drawDarkParallax(ctx, layerIndex, width, height);
    } else if (theme === 'chambers') {
      this.drawChambersParallax(ctx, layerIndex, width, height);
    } else {
      // Default: 'castle' (World 1 - Hogwarts Castle)
      this.drawCastleParallax(ctx, layerIndex, width, height);
    }

    this.cache[key] = canvas;
    return canvas;
  }

  drawCastleParallax(ctx, layerIndex, width, height) {
    if (layerIndex === 0) {
      // LAYER 0: Scottish Highlands Twilight Sky, Distant Mist Ridges & Far Hogwarts Silhouette
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#0F172A');
      skyGrad.addColorStop(0.3, '#1E293B');
      skyGrad.addColorStop(0.6, '#334155');
      skyGrad.addColorStop(0.85, '#7C2D12');
      skyGrad.addColorStop(1, '#EA580C');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Distant Highlands Mountain Silhouette
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.72);
      ctx.lineTo(width * 0.15, height * 0.42);
      ctx.lineTo(width * 0.32, height * 0.58);
      ctx.lineTo(width * 0.52, height * 0.36);
      ctx.lineTo(width * 0.72, height * 0.54);
      ctx.lineTo(width * 0.88, height * 0.40);
      ctx.lineTo(width, height * 0.65);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fill();

      // Distant Hogwarts Castle Spires Silhouette on high crag (Right side)
      const cragX = width * 0.62;
      ctx.fillStyle = '#0F0E17';
      // Castle base crag
      ctx.beginPath();
      ctx.moveTo(cragX - 20, height * 0.68);
      ctx.lineTo(cragX + 40, height * 0.48);
      ctx.lineTo(cragX + 130, height * 0.50);
      ctx.lineTo(cragX + 160, height * 0.70);
      ctx.lineTo(cragX + 160, height);
      ctx.lineTo(cragX - 20, height);
      ctx.fill();

      // Astronomy Tower & Spires
      const towers = [
        { x: cragX + 30, w: 14, h: 55, roofH: 18 },
        { x: cragX + 48, w: 22, h: 75, roofH: 24 }, // Astronomy
        { x: cragX + 74, w: 32, h: 48, roofH: 16 }, // Great Hall
        { x: cragX + 110, w: 16, h: 60, roofH: 20 }
      ];
      towers.forEach(tw => {
        const ty = height * 0.52 - tw.h;
        this.drawRect(ctx, tw.x, ty, tw.w, tw.h, '#1A1829');
        // Lit stained glass windows
        this.drawRect(ctx, tw.x + Math.floor(tw.w / 2) - 1, ty + 12, 3, 5, '#FDE047');
        // Conical Roof
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(tw.x - 2, ty);
        ctx.lineTo(tw.x + tw.w / 2, ty - tw.roofH);
        ctx.lineTo(tw.x + tw.w + 2, ty);
        ctx.closePath();
        ctx.fill();
      });

      // Viaduct Bridge Arches
      ctx.fillStyle = '#1A1829';
      for (let vx = cragX - 35; vx < cragX + 25; vx += 12) {
        ctx.beginPath();
        ctx.arc(vx + 5, height * 0.56, 5, Math.PI, 0, false);
        ctx.fill();
        this.drawRect(ctx, vx, height * 0.56, 3, 20, '#0F0E17');
      }

    } else if (layerIndex === 1) {
      // LAYER 1: Midground Pine Foothills, Lake Water & Viaduct Pillars
      // Foothills in forest slate
      ctx.fillStyle = '#064E3B';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.76);
      for (let x = 0; x <= width; x += 30) {
        ctx.lineTo(x + 15, height * 0.62 - ((x * 7) % 24));
        ctx.lineTo(x + 30, height * 0.76);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fill();

      // Shimmering Black Lake Waters
      const waterY = height * 0.75;
      const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
      waterGrad.addColorStop(0, '#0F2A4A');
      waterGrad.addColorStop(0.5, '#0A1C30');
      waterGrad.addColorStop(1, '#050E1A');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterY, width, height - waterY);

      // Amber water reflection ripples
      ctx.fillStyle = 'rgba(254, 215, 0, 0.35)';
      for (let i = 0; i < 22; i++) {
        const rx = (i * 29) % width;
        const ry = waterY + 4 + ((i * 11) % Math.floor(height - waterY - 8));
        this.drawRect(ctx, rx, ry, 12 + (i % 4) * 6, 1.5, 'rgba(254, 215, 0, 0.35)');
      }

    } else if (layerIndex === 2) {
      // LAYER 2: Gothic Hall Architecture (Grounded Columns, Rib Vaults & House Tapestries)
      ctx.clearRect(0, 0, width, height);

      // Rib Vault Arches spanning along the ceiling
      ctx.fillStyle = '#3E342B';
      this.drawRect(ctx, 0, 0, width, 14, '#2B231D');
      this.drawRect(ctx, 0, 14, width, 4, '#4A3E34');

      // Arches between pillars
      const pillarSpacing = 160;
      for (let x = 20; x < width + pillarSpacing; x += pillarSpacing) {
        // Grand gothic stone arch spanning across
        ctx.strokeStyle = '#4A3E34';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x + pillarSpacing / 2, 18, pillarSpacing / 2 - 12, Math.PI, 0, true);
        ctx.stroke();

        // Carved Fluted Pillar grounded from ceiling to floor
        this.drawRect(ctx, x, 0, 24, height, '#3A3127');
        this.drawRect(ctx, x + 3, 0, 18, height, '#4E4336');
        this.drawRect(ctx, x + 6, 0, 12, height, '#615444');
        // Pillar Capital & Base
        this.drawRect(ctx, x - 3, 14, 30, 8, '#786855');
        this.drawRect(ctx, x - 2, height - 28, 28, 12, '#786855');

        // Hanging Hogwarts House Banner on pillar
        const bannerIdx = Math.floor(x / pillarSpacing) % 4;
        const bannerStyles = [
          { body: '#7F1D1D', trim: '#F59E0B' }, // Gryffindor
          { body: '#064E3B', trim: '#94A3B8' }, // Slytherin
          { body: '#1E3A8A', trim: '#D97706' }, // Ravenclaw
          { body: '#78350F', trim: '#FCD34D' }  // Hufflepuff
        ];
        const bs = bannerStyles[bannerIdx];
        this.drawRect(ctx, x + 5, 30, 14, 46, bs.body);
        this.drawRect(ctx, x + 7, 30, 10, 42, bs.trim);
        // Pointed tip
        ctx.fillStyle = bs.body;
        ctx.beginPath();
        ctx.moveTo(x + 5, 76);
        ctx.lineTo(x + 12, 86);
        ctx.lineTo(x + 19, 76);
        ctx.closePath();
        ctx.fill();

        // Mounted Wall Torch with Flame
        this.drawRect(ctx, x + 9, 94, 6, 12, '#B45309');
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(x + 12, 92, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(x + 12, 92, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawForestParallax(ctx, layerIndex, width, height) {
    if (layerIndex === 0) {
      // Midnight Starry Sky & Luminous Crescent Moon
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#0F172A');
      skyGrad.addColorStop(0.6, '#1E1B4B');
      skyGrad.addColorStop(1, '#064E3B');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Glowing Crescent Moon
      const mx = width * 0.78;
      const my = height * 0.22;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(mx, my, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(mx + 10, my - 4, 24, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling Stardust
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 40; i++) {
        const sx = (i * 47) % width;
        const sy = (i * 23) % (height * 0.5);
        this.drawRect(ctx, sx, sy, (i % 2) + 1, (i % 2) + 1, 'rgba(255, 255, 255, 0.75)');
      }
    } else if (layerIndex === 1) {
      // Layered Silhouettes of Pine Ridges & Teal Mist
      ctx.fillStyle = '#064E3B';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.75);
      for (let x = 0; x <= width; x += 40) {
        ctx.lineTo(x + 20, height * 0.52 - (x % 60));
        ctx.lineTo(x + 40, height * 0.75);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fill();

      // Distant enchanted teal ground mist
      const mistGrad = ctx.createLinearGradient(0, height * 0.65, 0, height);
      mistGrad.addColorStop(0, 'rgba(20, 184, 166, 0)');
      mistGrad.addColorStop(1, 'rgba(20, 184, 166, 0.35)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, height * 0.65, width, height * 0.35);
    } else if (layerIndex === 2) {
      // Gnarled Ancient Oaks & Glowing Blue Spores
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#022C22';
      for (let x = 60; x < width; x += 220) {
        // Ancient Gnarled Tree Trunk
        this.drawRect(ctx, x, 0, 32, height, '#042F2E');
        this.drawRect(ctx, x + 6, 0, 20, height, '#0F3E3C');
        // Hanging Vines
        this.drawRect(ctx, x - 12, 40, 4, 120, '#115E59');
        this.drawRect(ctx, x + 38, 60, 4, 140, '#115E59');
        // Bioluminescent Fungi on Tree Trunk
        this.drawRect(ctx, x - 6, 180, 8, 5, '#38BDF8');
        this.drawRect(ctx, x + 30, 240, 8, 5, '#38BDF8');
      }
    }
  }

  drawDarkParallax(ctx, layerIndex, width, height) {
    if (layerIndex === 0) {
      // Stormy Crimson & Obsidian Tempest
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#180B1E');
      skyGrad.addColorStop(0.65, '#450A0A');
      skyGrad.addColorStop(1, '#000000');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);
    } else if (layerIndex === 1) {
      // Jagged Obsidian Spires
      ctx.fillStyle = '#1C1917';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.75);
      ctx.lineTo(140, height * 0.35);
      ctx.lineTo(260, height * 0.6);
      ctx.lineTo(440, height * 0.28);
      ctx.lineTo(620, height * 0.58);
      ctx.lineTo(780, height * 0.32);
      ctx.lineTo(960, height * 0.7);
      ctx.lineTo(960, height);
      ctx.lineTo(0, height);
      ctx.fill();
    } else if (layerIndex === 2) {
      ctx.clearRect(0, 0, width, height);
      // Ruined Gothic Arches with Crimson Runes
      for (let x = 80; x < width; x += 260) {
        this.drawRect(ctx, x, height * 0.55, 26, height * 0.45, '#292524');
        this.drawRect(ctx, x + 9, height * 0.62, 8, 12, '#EF4444');
      }
    }
  }

  drawChambersParallax(ctx, layerIndex, width, height) {
    if (layerIndex === 0) {
      // Vast Underground Cavern Ceilings
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#022C22');
      skyGrad.addColorStop(0.5, '#041B18');
      skyGrad.addColorStop(1, '#050B0A');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);
    } else if (layerIndex === 1) {
      // Hall of Receding Colossal Pillars
      ctx.fillStyle = '#064E3B';
      for (let x = 40; x < width; x += 110) {
        this.drawRect(ctx, x, 0, 20, height, '#0F3E3C');
      }
    } else if (layerIndex === 2) {
      ctx.clearRect(0, 0, width, height);
      // Carved Serpent Pillars with Emerald Brazier Lights
      for (let x = 70; x < width; x += 240) {
        this.drawRect(ctx, x, 0, 30, height, '#134E4A');
        this.drawRect(ctx, x + 8, height * 0.5, 14, 18, '#10B981'); // Emerald flame
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. COLLECTIBLE COINS & PROPS
  // -------------------------------------------------------------------------
  getCoinFrame(frame = 0) {
    const key = `coin_frame_${frame % 4}`;
    if (this.cache[key]) return this.cache[key];

    const { canvas, ctx } = this.createCanvas(18, 18);
    const f = frame % 4;
    const widths = [14, 10, 4, 10];
    const w = widths[f];
    const x = Math.floor((18 - w) / 2);

    // Spinning Gold Galleon
    ctx.fillStyle = '#D3A625';
    ctx.fillRect(x, 2, w, 14);
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(x + 1, 3, Math.max(1, w - 2), 12);
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(x + 2, 4, Math.max(1, w - 4), 3);

    this.cache[key] = canvas;
    return canvas;
  }

  // -------------------------------------------------------------------------
  // 4b. MAJESTIC HOGWARTS ARCANE PORTAL GATE (64x96 High-Detail Gateway)
  // -------------------------------------------------------------------------
  getPortalGate(frame = 0, active = true) {
    const key = `portal_gate_${active ? 'act' : 'seal'}_${frame % 8}`;
    if (this.cache[key]) return this.cache[key];

    const { canvas, ctx } = this.createCanvas(64, 96);

    // 1. Foundation Granite Steps
    this.drawRect(ctx, 4, 88, 56, 8, '#2B231D');
    this.drawRect(ctx, 8, 84, 48, 4, '#5E4F41');
    this.drawRect(ctx, 12, 80, 40, 4, '#8C7764');

    // 2. Twin Rune Pillars (Sandstone & Carved Granite)
    // Left Pillar
    this.drawRect(ctx, 6, 24, 12, 58, '#7F6C57');
    this.drawRect(ctx, 8, 26, 8, 54, '#A69076');
    this.drawRect(ctx, 6, 20, 14, 5, '#C4AF93'); // Capital
    // Right Pillar
    this.drawRect(ctx, 46, 24, 12, 58, '#7F6C57');
    this.drawRect(ctx, 48, 26, 8, 54, '#A69076');
    this.drawRect(ctx, 44, 20, 14, 5, '#C4AF93'); // Capital

    // Ancient Runes on Pillars (Active = Celestial colors, Sealed = Crimson ward)
    const activeRuneColors = ['#4CC9F0', '#FFD700', '#F72585', '#7209B7'];
    const sealedRuneColors = ['#E63946', '#FF0054', '#7A0012', '#C1121F'];
    const runeColors = active ? activeRuneColors : sealedRuneColors;

    for (let i = 0; i < 4; i++) {
      const col = runeColors[(i + (frame % 4)) % 4];
      // Left runes
      this.drawRect(ctx, 11, 32 + i * 12, 3, 5, col);
      this.drawRect(ctx, 10, 34 + i * 12, 5, 2, col);
      // Right runes
      this.drawRect(ctx, 50, 32 + i * 12, 3, 5, col);
      this.drawRect(ctx, 49, 34 + i * 12, 5, 2, col);
    }

    // 3. Pointed Gothic Arch & Hogwarts Lion Keystone
    ctx.fillStyle = '#7F6C57';
    ctx.beginPath();
    ctx.moveTo(4, 22);
    ctx.lineTo(32, 2);
    ctx.lineTo(60, 22);
    ctx.lineTo(48, 22);
    ctx.lineTo(32, 10);
    ctx.lineTo(16, 22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#C4AF93';
    ctx.beginPath();
    ctx.moveTo(12, 20);
    ctx.lineTo(32, 6);
    ctx.lineTo(52, 20);
    ctx.lineTo(46, 20);
    ctx.lineTo(32, 12);
    ctx.lineTo(18, 20);
    ctx.closePath();
    ctx.fill();

    // Keystone: Hogwarts Golden Crest
    this.drawRect(ctx, 28, 6, 8, 10, active ? '#D3A625' : '#8B0000');
    this.drawRect(ctx, 29, 7, 6, 8, active ? '#FFD700' : '#D90429');
    this.drawRect(ctx, 31, 9, 2, 4, active ? '#FFF3B0' : '#FF758F');

    const cx = 32;
    const cy = 52;
    const rx = 15;
    const ry = 28;

    if (active) {
      // 4a. ACTIVE DIMENSIONAL ARCANE SWIRLING VORTEX
      const vortexGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, ry);
      vortexGrad.addColorStop(0, '#FFFFFF');
      vortexGrad.addColorStop(0.25, '#4CC9F0');
      vortexGrad.addColorStop(0.55, '#7209B7');
      vortexGrad.addColorStop(0.85, '#3A0CA3');
      vortexGrad.addColorStop(1, '#05020D');

      ctx.fillStyle = vortexGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3 Rotating Spiral Arms
      const rot = frame * 0.45;
      for (let arm = 0; arm < 3; arm++) {
        const armAngle = rot + (arm * (Math.PI * 2) / 3);
        ctx.strokeStyle = arm === 0 ? '#4CC9F0' : (arm === 1 ? '#FFD700' : '#F72585');
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let t = 0; t <= 1; t += 0.1) {
          const radX = (rx - 2) * t;
          const radY = (ry - 4) * t;
          const a = armAngle + t * 2.2;
          const x = cx + Math.cos(a) * radX;
          const y = cy + Math.sin(a) * radY;
          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Stellar Singularity Core (pulsing white light)
      const corePulse = (frame % 3) * 0.8;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5 + corePulse, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 4b. SEALED GATEWAY: HEAVY IRON PORTCULLIS & CRIMSON RUNIC WARD
      // Dark Abyss Backing
      ctx.fillStyle = '#0F0E17';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Heavy Forged Iron Portcullis Grate
      ctx.strokeStyle = '#2B2D42';
      ctx.lineWidth = 2;
      // Vertical Portcullis Bars
      for (let bx = cx - 12; bx <= cx + 12; bx += 6) {
        ctx.beginPath();
        ctx.moveTo(bx, cy - 24);
        ctx.lineTo(bx, cy + 26);
        ctx.stroke();
      }
      // Horizontal Crossbars
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 12);
      ctx.lineTo(cx + 13, cy - 12);
      ctx.moveTo(cx - 14, cy + 4);
      ctx.lineTo(cx + 14, cy + 4);
      ctx.moveTo(cx - 13, cy + 18);
      ctx.lineTo(cx + 13, cy + 18);
      ctx.stroke();

      // Glowing Crimson Runic Ward Shield (Pulsing Seal Barrier)
      const sealGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 14);
      sealGrad.addColorStop(0, 'rgba(255, 0, 84, 0.45)');
      sealGrad.addColorStop(0.7, 'rgba(122, 0, 18, 0.65)');
      sealGrad.addColorStop(1, 'rgba(15, 2, 5, 0.85)');

      ctx.fillStyle = sealGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fill();

      // Golden Padlock Emblem in Center of Ward
      this.drawRect(ctx, cx - 4, cy - 1, 8, 7, '#D4AF37');
      this.drawRect(ctx, cx - 3, cy, 6, 5, '#FFE169');
      // Shackle
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 3, Math.PI, 0);
      ctx.stroke();
      // Keyhole
      this.drawRect(ctx, cx - 1, cy + 2, 2, 2, '#1A080A');

      // Crackling Crimson Ward Energy Lines
      const pulseF = frame % 4;
      ctx.strokeStyle = '#FF4D6D';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 11 + pulseF * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    this.cache[key] = canvas;
    return canvas;
  }

  getAnimatedProp(type, frame = 0) {
    return this.getProp(type, frame);
  }

  getProp(type, frame = 0) {
    if (type === 'portal') {
      return this.getPortalGate(frame);
    }

    const key = `prop_${type}_${frame % 4}`;
    if (this.cache[key]) return this.cache[key];

    const { canvas, ctx } = this.createCanvas(32, 32);
    const pulse = frame % 4;

    switch (type) {
      case 'torch_sconce': {
        // Ornate Brass Wall Sconce
        this.drawRect(ctx, 13, 16, 6, 12, '#B8860B');
        this.drawRect(ctx, 11, 14, 10, 4, '#D3A625');
        // Flickering Golden-Amber Fire
        const f = frame % 3;
        this.drawRect(ctx, 12 + f, 6, 6, 10, '#E63946');
        this.drawRect(ctx, 13 + (f % 2), 5, 5, 8, '#F77F00');
        this.drawRect(ctx, 14, 7, 3, 6, '#FFD166');
        this.drawRect(ctx, 15, 4, 2, 4, '#FFF3B0');
        break;
      }

      case 'chest_closed': {
        // Heavy Banded Oak Chest with Golden Corners & Padlock
        this.drawRect(ctx, 4, 12, 24, 15, '#582F0E');
        this.drawRect(ctx, 3, 8, 26, 6, '#7F4F24');
        this.drawRect(ctx, 5, 8, 3, 19, '#D4AF37');
        this.drawRect(ctx, 24, 8, 3, 19, '#D4AF37');
        this.drawRect(ctx, 13, 12, 6, 8, '#FFD700');
        this.drawRect(ctx, 15, 15, 2, 3, '#1E1B18');
        break;
      }

      case 'chest_open': {
        // Open Chest Bursting with Golden Coins & Jewels
        this.drawRect(ctx, 4, 14, 24, 13, '#582F0E');
        this.drawRect(ctx, 3, 4, 26, 7, '#7F4F24');
        this.drawRect(ctx, 6, 11, 20, 7, '#FFD700'); // Gold pile
        this.drawRect(ctx, 9, 10, 4, 4, '#FF0055'); // Ruby
        this.drawRect(ctx, 17, 10, 4, 4, '#00F5D4'); // Sapphire
        this.drawRect(ctx, 11, 12, 10, 3, '#FFF3B0');
        break;
      }

      case 'scroll_pedestal': {
        // Fluted Marble Pedestal with Hovering Ancient Grimoire Scroll
        this.drawRect(ctx, 8, 18, 16, 12, '#D8C39F');
        this.drawRect(ctx, 6, 16, 20, 3, '#FFF0D4');
        this.drawRect(ctx, 10, 18, 12, 10, '#C4AF93');
        // Floating Gold-Tied Parchment Scroll
        const floatY = 8 - (pulse % 3);
        this.drawRect(ctx, 9, floatY, 14, 7, '#FFF8E7');
        this.drawRect(ctx, 10, floatY + 1, 12, 5, '#F5E6CA');
        this.drawRect(ctx, 15, floatY + 1, 2, 5, '#D90429'); // Red Ribbon
        this.drawRect(ctx, 14, floatY + 2, 4, 3, '#D3A625'); // Wax Seal
        break;
      }

      case 'potion_health': {
        // Bulbous Glass Vial with Glowing Crimson Elixir & Bubbles
        this.drawRect(ctx, 13, 6, 6, 3, '#C49A45'); // Cork
        this.drawRect(ctx, 14, 9, 4, 4, '#E2E8F0'); // Neck
        this.drawRect(ctx, 9, 13, 14, 13, '#B7094C'); // Flask Body
        this.drawRect(ctx, 10, 14, 12, 11, '#E63946'); // Liquid
        this.drawRect(ctx, 12, 16, 4, 4, '#FF758F'); // Bubble
        this.drawRect(ctx, 10, 14, 2, 9, 'rgba(255, 255, 255, 0.7)'); // Glass Glint
        break;
      }

      case 'potion_mana': {
        // Crystalline Flask with Luminous Sapphire Mana Draught
        this.drawRect(ctx, 13, 6, 6, 3, '#C49A45'); // Cork
        this.drawRect(ctx, 14, 9, 4, 4, '#E2E8F0'); // Neck
        this.drawRect(ctx, 9, 13, 14, 13, '#0077B6'); // Flask Body
        this.drawRect(ctx, 10, 14, 12, 11, '#00B4D8'); // Liquid
        this.drawRect(ctx, 12, 16, 4, 4, '#90E0EF'); // Bubble
        this.drawRect(ctx, 10, 14, 2, 9, 'rgba(255, 255, 255, 0.7)'); // Glass Glint
        break;
      }

      default:
        this.drawRect(ctx, 8, 8, 16, 16, '#D8C39F');
        break;
    }

    this.cache[key] = canvas;
    return canvas;
  }

  // -------------------------------------------------------------------------
  // 5. ENCHANTED SPELL ICONS (Matching Grimoire Reference Panel 2)
  // -------------------------------------------------------------------------
  getSpellIcon(spellId) {
    if (this.cache[`spell_icon_${spellId}`]) return this.cache[`spell_icon_${spellId}`];

    const { canvas, ctx } = this.createCanvas(44, 44);
    const cx = 22;
    const cy = 22;

    // Glowing Circular Gem Orb
    const orbGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 20);

    const spellPalettes = {
      stupefy: ['#E63946', '#D90429', '#740001'],
      expelliarmus: ['#FF9E00', '#E85D04', '#9D0208'],
      incendio: ['#FFBA08', '#F48C06', '#D00000'],
      protego: ['#48CAE4', '#0077B6', '#023E8A'],
      levioso: ['#9D4EDD', '#7209B7', '#3A0CA3'],
      accio: ['#00F5D4', '#00BBF9', '#0B525B'],
      depulso: ['#F72585', '#B5179E', '#7209B7'],
      confringo: ['#FF5400', '#D00000', '#6A040F'],
      diffindo: ['#4CC9F0', '#4895EF', '#3F37C9'],
      glacius: ['#CAF0F8', '#90E0EF', '#0077B6'],
      bombarda: ['#FFD166', '#EF476F', '#118AB2'],
      petrificus: ['#DDA15E', '#BC6C25', '#606C38'],
      patronum: ['#FFFFFF', '#E0AAFF', '#7B2CBF'],
      avadakedavra: ['#55A630', '#2B9348', '#004B23'],
      avada_kedavra: ['#55A630', '#2B9348', '#004B23']
    };

    const colors = spellPalettes[spellId] || ['#FFD700', '#FF9E00', '#740001'];
    orbGrad.addColorStop(0, '#FFFFFF');
    orbGrad.addColorStop(0.3, colors[0]);
    orbGrad.addColorStop(0.7, colors[1]);
    orbGrad.addColorStop(1, colors[2]);

    // Outer Gilded Bezel
    ctx.fillStyle = '#8C6836';
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(cx, cy, 19.5, 0, Math.PI * 2);
    ctx.fill();

    // Inner Radiant Orb
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();

    // Elemental Core Glyphs (Completely unique handcrafted art for every spell)
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#FFFFFF';

    if (spellId === 'stupefy') {
      // Concentrated 4-pointed stun shockwave star
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 4, cy + Math.sin(ang) * 4);
        ctx.lineTo(cx + Math.cos(ang) * 11, cy + Math.sin(ang) * 11);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (spellId === 'expelliarmus') {
      // Dual interlocking disarming spiral arcs
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx - 2, cy, 7, -Math.PI * 0.7, Math.PI * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 2, cy, 7, Math.PI * 0.3, Math.PI * 1.5);
      ctx.stroke();
      this.drawRect(ctx, cx - 1, cy - 1, 3, 3, '#FFE169');
    } else if (spellId === 'incendio') {
      // Roaring triple fire flame
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10);
      ctx.quadraticCurveTo(cx + 8, cy - 2, cx + 5, cy + 8);
      ctx.quadraticCurveTo(cx, cy + 11, cx - 5, cy + 8);
      ctx.quadraticCurveTo(cx - 8, cy - 2, cx, cy - 10);
      ctx.fill();
      // Inner yellow flame core
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4);
      ctx.quadraticCurveTo(cx + 4, cy + 1, cx + 2, cy + 7);
      ctx.quadraticCurveTo(cx, cy + 9, cx - 2, cy + 7);
      ctx.quadraticCurveTo(cx - 4, cy + 1, cx, cy - 4);
      ctx.fill();
    } else if (spellId === 'protego') {
      // Crystalline Heraldic Shield
      ctx.beginPath();
      ctx.moveTo(cx, cy - 9);
      ctx.lineTo(cx + 8, cy - 4);
      ctx.lineTo(cx + 6, cy + 7);
      ctx.lineTo(cx, cy + 11);
      ctx.lineTo(cx - 6, cy + 7);
      ctx.lineTo(cx - 8, cy - 4);
      ctx.closePath();
      ctx.fill();
      // Shield cross
      ctx.fillStyle = '#0284C7';
      this.drawRect(ctx, cx - 1, cy - 5, 2, 12, '#0284C7');
      this.drawRect(ctx, cx - 4, cy - 2, 8, 2, '#0284C7');
    } else if (spellId === 'levioso') {
      // Floating feather above anti-gravity ring
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 8, 3, 0, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + 4);
      ctx.quadraticCurveTo(cx - 2, cy - 8, cx + 5, cy - 9);
      ctx.quadraticCurveTo(cx + 2, cy - 1, cx - 5, cy + 4);
      ctx.fill();
    } else if (spellId === 'accio') {
      // Inward suction whirlpool spiral
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 4, Math.PI, Math.PI * 2.3);
      ctx.stroke();
      this.drawRect(ctx, cx - 1, cy - 1, 3, 3, '#FFFFFF');
    } else if (spellId === 'depulso') {
      // Kinetic expulsion chevrons blasting forward
      ctx.lineWidth = 2;
      for (let c = -4; c <= 4; c += 4) {
        ctx.beginPath();
        ctx.moveTo(cx + c - 3, cy - 6);
        ctx.lineTo(cx + c + 3, cy);
        ctx.lineTo(cx + c - 3, cy + 6);
        ctx.stroke();
      }
    } else if (spellId === 'confringo') {
      // Blasting curse: Exploding core with four shrapnel spikes
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      for (let s = 0; s < 4; s++) {
        const ang = (s * Math.PI) / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 4, cy + Math.sin(ang) * 4);
        ctx.lineTo(cx + Math.cos(ang) * 11, cy + Math.sin(ang) * 11);
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    } else if (spellId === 'diffindo') {
      // Crossed crescent razor scythe blades
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, -Math.PI * 0.4, Math.PI * 0.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 8, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      this.drawRect(ctx, cx - 4, cy - 1, 8, 2, '#FFFFFF');
    } else if (spellId === 'glacius') {
      // Intricate 6-pointed hexagonal crystal snowflake
      ctx.lineWidth = 1.5;
      for (let a = 0; a < 3; a++) {
        const ang = (a * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang) * 9, cy - Math.sin(ang) * 9);
        ctx.lineTo(cx + Math.cos(ang) * 9, cy + Math.sin(ang) * 9);
        ctx.stroke();
      }
      this.drawRect(ctx, cx - 2, cy - 2, 4, 4, '#FFFFFF');
    } else if (spellId === 'bombarda') {
      // Heavy round iron bomb with burning fuse
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 7, 0, Math.PI * 2);
      ctx.fill();
      // Fuse
      ctx.strokeStyle = '#FFE169';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 5);
      ctx.quadraticCurveTo(cx + 4, cy - 8, cx + 5, cy - 10);
      ctx.stroke();
      // Spark
      this.drawRect(ctx, cx + 4, cy - 11, 3, 3, '#FF3B00');
    } else if (spellId === 'petrificus') {
      // Heavy stone binding pillars
      this.drawRect(ctx, cx - 6, cy - 8, 4, 16, '#FFFFFF');
      this.drawRect(ctx, cx + 2, cy - 8, 4, 16, '#FFFFFF');
      this.drawRect(ctx, cx - 8, cy - 2, 16, 4, '#FFE169');
    } else if (spellId === 'patronum') {
      // Radiant Stag Antler Star
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 2);
        this.drawRect(ctx, -1.5, -11, 3, 22, '#FFFFFF');
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (spellId === 'avadakedavra' || spellId === 'avada_kedavra') {
      // Dark Mark skull & serpent
      ctx.beginPath();
      ctx.arc(cx, cy - 3, 7, 0, Math.PI * 2);
      ctx.fill();
      this.drawRect(ctx, cx - 4, cy + 2, 8, 6, '#FFFFFF');
      this.drawRect(ctx, cx - 3, cy - 4, 2, 3, '#004B23');
      this.drawRect(ctx, cx + 1, cy - 4, 2, 3, '#004B23');
    } else {
      // Piercing magical bolt
      ctx.beginPath();
      ctx.moveTo(cx + 2, cy - 10);
      ctx.lineTo(cx - 4, cy);
      ctx.lineTo(cx + 1, cy);
      ctx.lineTo(cx - 3, cy + 10);
      ctx.lineTo(cx + 5, cy - 1);
      ctx.lineTo(cx, cy - 1);
      ctx.closePath();
      ctx.fill();
    }

    this.cache[`spell_icon_${spellId}`] = canvas;
    return canvas;
  }

  getSpellOrb(spellId, size = 16) {
    return this.getSpellIcon(spellId);
  }

  // -------------------------------------------------------------------------
  // 6. ENEMY SPRITES: High-Contrast & Clearly Readable
  // -------------------------------------------------------------------------
  getEnemySprite(enemyId, frame = 0, facing = 1) {
    const key = `enemy_${enemyId}_${facing >= 0 ? 'r' : 'l'}_${frame % 4}`;
    if (this.cache[key]) return this.cache[key];

    const isBoss = enemyId.startsWith('boss_');
    const size = isBoss ? 64 : 40;
    const { canvas, ctx } = this.createCanvas(size, size);
    const cx = size / 2;
    const cy = size / 2;

    ctx.save();
    if (facing < 0) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }

    switch (enemyId) {
      case 'pixie': {
        // Cornish Pixie: Vibrant electric blue with fluttering translucent wings
        const bob = Math.sin(frame * 1.5) * 3;
        // Translucent cyan wings
        ctx.fillStyle = 'rgba(162, 210, 255, 0.75)';
        ctx.beginPath();
        ctx.ellipse(cx - 8, cy - 6 + bob, 10, 5, -0.4, 0, Math.PI * 2);
        ctx.ellipse(cx + 8, cy - 6 + bob, 10, 5, 0.4, 0, Math.PI * 2);
        ctx.fill();
        // Electric Blue Body
        this.drawRect(ctx, cx - 6, cy - 4 + bob, 12, 12, '#0077B6');
        this.drawRect(ctx, cx - 5, cy - 12 + bob, 10, 9, '#0096C7');
        // Pointed Ears
        this.drawRect(ctx, cx - 9, cy - 14 + bob, 4, 5, '#0077B6');
        this.drawRect(ctx, cx + 5, cy - 14 + bob, 4, 5, '#0077B6');
        // Glowing Yellow Eyes
        this.drawRect(ctx, cx - 3, cy - 9 + bob, 2, 2, '#FFD166');
        this.drawRect(ctx, cx + 2, cy - 9 + bob, 2, 2, '#FFD166');
        break;
      }

      case 'cursed_armor': {
        // Ancient Knight Plate Armor with Glowing Visor & Heavy Claymore
        this.drawRect(ctx, cx - 10, cy - 8, 20, 20, '#6C757D');
        this.drawRect(ctx, cx - 8, cy - 6, 16, 16, '#ADB5BD');
        // Heavy Shoulders
        this.drawRect(ctx, cx - 13, cy - 10, 5, 8, '#495057');
        this.drawRect(ctx, cx + 8, cy - 10, 5, 8, '#495057');
        // Helmet
        this.drawRect(ctx, cx - 7, cy - 16, 14, 10, '#495057');
        this.drawRect(ctx, cx - 6, cy - 12, 12, 3, '#FF0054'); // Glowing red visor
        // Claymore Broadsword
        this.drawRect(ctx, cx + 8, cy - 16, 4, 24, '#E9ECEF');
        this.drawRect(ctx, cx + 6, cy - 2, 8, 3, '#FFD700');
        break;
      }

      case 'dark_student':
      case 'dark_wizard': {
        // Rogue Duelist in Crimson and Obsidian Robes
        this.drawRect(ctx, cx - 8, cy - 4, 16, 18, '#740001');
        this.drawRect(ctx, cx - 6, cy - 14, 12, 11, '#E9D8A6');
        this.drawRect(ctx, cx - 7, cy - 16, 14, 6, '#212529'); // Hood
        this.drawRect(ctx, cx + 2, cy - 10, 2, 2, '#FF0000'); // Red eyes
        // Wand with Spell Flare
        this.drawRect(ctx, cx + 7, cy, 8, 2, '#5C3818');
        this.drawRect(ctx, cx + 15, cy - 2, 4, 6, '#E63946');
        break;
      }

      case 'dark_sorcerer': {
        // Dark Sorcerer in Royal Violet and Obsidian Robes with Glowing Occult Wand
        this.drawRect(ctx, cx - 9, cy - 4, 18, 20, '#2E0854');
        this.drawRect(ctx, cx - 7, cy - 2, 14, 16, '#4A154B');
        this.drawRect(ctx, cx - 8, cy - 17, 16, 14, '#1A0438'); // Occult Hood
        this.drawRect(ctx, cx - 4, cy - 11, 2, 2, '#C084FC'); // Glowing violet eye
        this.drawRect(ctx, cx + 2, cy - 11, 2, 2, '#C084FC');
        // Arcane Gold Collar
        this.drawRect(ctx, cx - 6, cy - 3, 12, 3, '#FFD700');
        // Rune Wand
        this.drawRect(ctx, cx + 8, cy - 2, 9, 2, '#181824');
        this.drawRect(ctx, cx + 16, cy - 4, 4, 6, '#A855F7');
        break;
      }

      case 'ashwinder': {
        // Ashwinder Serpent: Born from magical fire with serpentine body & blazing ember crest
        const slither = Math.sin(frame * 3) * 3;
        // Undulating serpentine body coils
        this.drawRect(ctx, cx - 12, cy + 2 + slither, 10, 8, '#B83A00');
        this.drawRect(ctx, cx - 6, cy - 2 - slither, 10, 8, '#E65100');
        this.drawRect(ctx, cx + 2, cy + 1 + slither, 10, 8, '#FF6D00');
        // Serpent Head
        this.drawRect(ctx, cx + 8, cy - 6 + slither, 9, 8, '#FF8A50');
        this.drawRect(ctx, cx + 13, cy - 5 + slither, 2, 2, '#FFEB3B'); // Blazing yellow eye
        // Forked Flame Tongue
        this.drawRect(ctx, cx + 17, cy - 4 + slither, 4, 2, '#FF1744');
        this.drawRect(ctx, cx + 19, cy - 6 + slither, 2, 2, '#FF1744');
        this.drawRect(ctx, cx + 19, cy - 2 + slither, 2, 2, '#FF1744');
        // Tail Tip Sparks
        this.drawRect(ctx, cx - 15, cy + 5 + slither, 3, 3, '#FF9100');
        break;
      }

      case 'spider': {
        // Giant Forest Spider (Arachnid with jointed animated legs & venom fangs)
        const walkBob = Math.sin(frame * 2.5) * 2;
        // Bulbous Abdomen with Chitin Stripes
        this.drawRect(ctx, cx - 10, cy - 4 + walkBob, 12, 12, '#1B1F24');
        this.drawRect(ctx, cx - 8, cy - 2 + walkBob, 8, 8, '#343A40');
        this.drawRect(ctx, cx - 7, cy + walkBob, 6, 2, '#9D0208'); // Crimson marking
        // Cephalothorax
        this.drawRect(ctx, cx + 1, cy - 2 + walkBob, 8, 8, '#111317');
        // 4 Glowing Ruby Eyes
        this.drawRect(ctx, cx + 6, cy - 2 + walkBob, 2, 2, '#FF0054');
        this.drawRect(ctx, cx + 7, cy + 1 + walkBob, 2, 2, '#FF5470');
        // Chelicerae & Dripping Green Venom
        this.drawRect(ctx, cx + 8, cy + 4 + walkBob, 2, 3, '#E9ECEF');
        this.drawRect(ctx, cx + 8, cy + 7 + walkBob, 2, 2, '#10B981');
        // 8 Jointed Legs (4 left, 4 right) with animated skitter offsets
        for (let l = 0; l < 4; l++) {
          const legOff = Math.sin(frame * 2.5 + l * 0.8) * 3;
          // Front legs
          ctx.strokeStyle = '#1F2421';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx + 2 + l * 2, cy + walkBob);
          ctx.lineTo(cx + 6 + l * 3, cy - 6 + legOff);
          ctx.lineTo(cx + 10 + l * 3, cy + 8 + legOff);
          ctx.stroke();
          // Back legs
          ctx.beginPath();
          ctx.moveTo(cx - 2 - l * 2, cy + walkBob);
          ctx.lineTo(cx - 6 - l * 3, cy - 6 - legOff);
          ctx.lineTo(cx - 10 - l * 3, cy + 8 - legOff);
          ctx.stroke();
        }
        break;
      }

      case 'werewolf': {
        // Cursed Werewolf: Hunched predatory beast with thick grey fur & razor claws
        const snarl = frame % 2 === 0 ? 0 : 1;
        // Muscular Torso & Ripped Cloth
        this.drawRect(ctx, cx - 9, cy - 6, 18, 18, '#4A4E69');
        this.drawRect(ctx, cx - 7, cy - 4, 14, 14, '#22223B');
        this.drawRect(ctx, cx - 8, cy + 6, 16, 6, '#264653'); // Shredded tunic
        // Snarling Lupine Head
        this.drawRect(ctx, cx - 7, cy - 17, 15, 12, '#4A4E69');
        this.drawRect(ctx, cx + 4, cy - 13 + snarl, 7, 6, '#22223B'); // Muzzle
        // Predatory Amber Slit Eyes
        this.drawRect(ctx, cx + 2, cy - 14, 2, 2, '#FFD166');
        // Pointed Wolf Ears
        this.drawRect(ctx, cx - 8, cy - 20, 4, 5, '#4A4E69');
        this.drawRect(ctx, cx - 2, cy - 20, 4, 5, '#4A4E69');
        // Bared Razor Fangs
        this.drawRect(ctx, cx + 7, cy - 9 + snarl, 2, 3, '#FFFFFF');
        // Slashing Clawed Arms
        this.drawRect(ctx, cx + 6, cy - 2, 9, 4, '#4A4E69');
        this.drawRect(ctx, cx + 13, cy - 3, 4, 6, '#111116'); // Claws
        break;
      }

      case 'centaur_renegade': {
        // Corrupted Centaur: Equine lower body, leather-armored torso, recurve bow
        // Horse Flanks
        this.drawRect(ctx, cx - 14, cy + 2, 22, 12, '#7F4F24');
        this.drawRect(ctx, cx - 12, cy + 12, 4, 8, '#582F0E'); // Back leg
        this.drawRect(ctx, cx + 2, cy + 12, 4, 8, '#582F0E');  // Front leg
        this.drawRect(ctx, cx - 16, cy + 4, 3, 8, '#3D2612');  // Tail
        // Human Torso & Studded Armor
        this.drawRect(ctx, cx - 4, cy - 10, 10, 14, '#B08968');
        this.drawRect(ctx, cx - 3, cy - 8, 8, 10, '#582F0E');
        this.drawRect(ctx, cx - 1, cy - 6, 4, 2, '#FFD700'); // Brass studs
        // Head & Dark Mane
        this.drawRect(ctx, cx - 3, cy - 18, 8, 9, '#B08968');
        this.drawRect(ctx, cx - 4, cy - 19, 7, 4, '#2B1B17');
        this.drawRect(ctx, cx + 2, cy - 15, 2, 2, '#FFD166');
        // Drawn Composite Longbow
        ctx.strokeStyle = '#582F0E';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + 10, cy - 6, 12, -Math.PI / 2.5, Math.PI / 2.5);
        ctx.stroke();
        // Notched Astral Arrow
        this.drawRect(ctx, cx + 4, cy - 6, 10, 2, '#4CC9F0');
        break;
      }

      case 'gargoyle': {
        // Dungeon Gargoyle: Chiseled stone sentinel with stony wings & horns
        this.drawRect(ctx, cx - 9, cy - 6, 18, 18, '#525252');
        this.drawRect(ctx, cx - 7, cy - 4, 14, 14, '#737373');
        // Horned Stone Head
        this.drawRect(ctx, cx - 7, cy - 16, 14, 11, '#525252');
        this.drawRect(ctx, cx - 9, cy - 19, 4, 5, '#3A3A3A'); // Left horn
        this.drawRect(ctx, cx + 5, cy - 19, 4, 5, '#3A3A3A'); // Right horn
        // Blazing Amber Eyes
        this.drawRect(ctx, cx - 3, cy - 12, 2, 2, '#FFB703');
        this.drawRect(ctx, cx + 3, cy - 12, 2, 2, '#FFB703');
        // Carved Stone Bat Wings on Back
        ctx.fillStyle = '#404040';
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy - 8);
        ctx.lineTo(cx - 18, cy - 18);
        ctx.lineTo(cx - 13, cy + 2);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'dementor': {
        // Rogue Dementor: Ragged ethereal midnight cowl, skeletal claws, freezing vapor
        const drift = Math.sin(frame * 1.5) * 4;
        // Ethereal Mist Underbody
        ctx.fillStyle = 'rgba(13, 27, 42, 0.75)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 12 + drift, 9, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Flowing Shredded Robes
        this.drawRect(ctx, cx - 9, cy - 8 + drift, 18, 20, '#0D1B2A');
        this.drawRect(ctx, cx - 7, cy - 6 + drift, 14, 18, '#1B263B');
        // Tattered Fringe
        this.drawRect(ctx, cx - 8, cy + 12 + drift, 4, 6, '#0D1B2A');
        this.drawRect(ctx, cx + 2, cy + 12 + drift, 4, 7, '#0D1B2A');
        // Sunken Dark Hood (Hollow Void)
        this.drawRect(ctx, cx - 8, cy - 18 + drift, 16, 12, '#0B090A');
        this.drawRect(ctx, cx - 4, cy - 14 + drift, 8, 6, '#000000'); // Abyss maw
        // Emaciated Skeletal Hands Reaching
        this.drawRect(ctx, cx + 6, cy - 4 + drift, 8, 3, '#E0E1DD');
        this.drawRect(ctx, cx + 12, cy - 5 + drift, 4, 5, '#778DA9');
        // Frost particles
        ctx.fillStyle = '#A2D2FF';
        ctx.fillRect(cx - 6, cy + 16 + drift, 2, 2);
        ctx.fillRect(cx + 8, cy + 14 + drift, 2, 2);
        break;
      }

      case 'death_eater':
      case 'death_eater_initiate': {
        // Death Eater: Polished silver skull mask, midnight cloaks, green dark hex wand
        this.drawRect(ctx, cx - 8, cy - 4, 16, 20, '#111116');
        this.drawRect(ctx, cx - 6, cy - 2, 12, 16, '#212529');
        // Silver Thread Lining
        this.drawRect(ctx, cx - 7, cy - 4, 2, 18, '#CED4DA');
        // Midnight Hood
        this.drawRect(ctx, cx - 8, cy - 16, 16, 13, '#111116');
        // Iconic Polished Silver Skull Mask
        this.drawRect(ctx, cx - 5, cy - 14, 10, 9, '#E9ECEF');
        this.drawRect(ctx, cx - 3, cy - 12, 2, 2, '#000000'); // Eye socket
        this.drawRect(ctx, cx + 2, cy - 12, 2, 2, '#000000'); // Eye socket
        this.drawRect(ctx, cx - 2, cy - 7, 5, 1, '#6C757D');  // Grimace
        // Wand crackling with dark green hex spark
        this.drawRect(ctx, cx + 7, cy, 9, 2, '#343A40');
        this.drawRect(ctx, cx + 15, cy - 3, 3, 5, '#00F5D4');
        break;
      }

      case 'inferius': {
        // Cursed Inferius: Sunken pallid zombie, hollow blue soul eyes, tattered shroud
        this.drawRect(ctx, cx - 8, cy - 4, 16, 18, '#6C757D');
        this.drawRect(ctx, cx - 6, cy - 2, 12, 14, '#495057');
        // Tattered Burial Wrap
        this.drawRect(ctx, cx - 7, cy - 3, 14, 3, '#CED4DA');
        this.drawRect(ctx, cx - 5, cy + 5, 10, 3, '#CED4DA');
        // Sunken Head
        this.drawRect(ctx, cx - 6, cy - 15, 12, 11, '#8D99AE');
        // Eerie Soul-Fire Blue Eyes
        this.drawRect(ctx, cx - 3, cy - 11, 2, 2, '#38BDF8');
        this.drawRect(ctx, cx + 2, cy - 11, 2, 2, '#38BDF8');
        // Reaching Bony Claws
        this.drawRect(ctx, cx + 5, cy - 5, 8, 3, '#8D99AE');
        this.drawRect(ctx, cx + 11, cy - 7, 3, 5, '#E2E8F0');
        break;
      }

      case 'void_wraith': {
        // Void Fiend: Hovering eldritch shadow with swirling violet core & shadow horns
        const vBob = Math.sin(frame * 1.8) * 3;
        // Swirling Dark Violet Body
        this.drawRect(ctx, cx - 9, cy - 8 + vBob, 18, 20, '#240046');
        this.drawRect(ctx, cx - 7, cy - 6 + vBob, 14, 16, '#3C096C');
        // Arcane Shadow Horns
        this.drawRect(ctx, cx - 11, cy - 18 + vBob, 5, 8, '#240046');
        this.drawRect(ctx, cx + 6, cy - 18 + vBob, 5, 8, '#240046');
        // Pulsing Void Core
        ctx.fillStyle = '#7209B7';
        ctx.beginPath();
        ctx.arc(cx, cy + vBob, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F72585';
        ctx.beginPath();
        ctx.arc(cx, cy + vBob, 2.5, 0, Math.PI * 2);
        ctx.fill();
        // Glowing Magenta Eyes
        this.drawRect(ctx, cx - 4, cy - 11 + vBob, 2, 2, '#F72585');
        this.drawRect(ctx, cx + 2, cy - 11 + vBob, 2, 2, '#F72585');
        break;
      }

      case 'boss_troll': {
        // Mountain Troll (Grand 64x64 Handcrafted Pixel Art Titan)
        const walkBob = Math.sin(frame * 1.5) * 2;
        const step = (frame % 2 === 0) ? 2 : -2;

        // Ground Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 28, 20, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Massive Slate Legs & Clawed Feet
        this.drawRect(ctx, cx - 14 - step, cy + 14 + walkBob, 8, 11, '#3E4C59');
        this.drawRect(ctx, cx - 15 - step, cy + 19 + walkBob, 10, 4, '#5C4033'); // Shin wrap
        this.drawRect(ctx, cx - 16 - step, cy + 24 + walkBob, 11, 4, '#2B3742'); // Clawed foot

        this.drawRect(ctx, cx + 4 + step, cy + 14 + walkBob, 8, 11, '#4A5D6E');
        this.drawRect(ctx, cx + 3 + step, cy + 19 + walkBob, 10, 4, '#6F4E37'); // Shin wrap
        this.drawRect(ctx, cx + 3 + step, cy + 24 + walkBob, 11, 4, '#3E4C59'); // Clawed foot

        // Heavy Leather War Kilt & Brass Buckle
        this.drawRect(ctx, cx - 14, cy + 8 + walkBob, 26, 9, '#4A2C11');
        this.drawRect(ctx, cx - 15, cy + 7 + walkBob, 28, 3, '#2A1808');
        this.drawRect(ctx, cx - 2, cy + 6 + walkBob, 5, 5, '#D4AF37'); // Brass buckle
        this.drawRect(ctx, cx - 14, cy + 15 + walkBob, 26, 3, '#7F5539'); // Jagged fur trim

        // Chiseled Muscular Torso & Abdomen
        this.drawRect(ctx, cx - 16, cy - 10 + walkBob, 30, 19, '#4A5D6E');
        this.drawRect(ctx, cx - 13, cy - 8 + walkBob, 24, 15, '#607282');
        // Slate Pectorals
        this.drawRect(ctx, cx - 12, cy - 6 + walkBob, 10, 6, '#718494');
        this.drawRect(ctx, cx + 1, cy - 6 + walkBob, 10, 6, '#718494');
        // Abdominal Segments
        this.drawRect(ctx, cx - 6, cy + 1 + walkBob, 5, 4, '#506373');
        this.drawRect(ctx, cx + 1, cy + 1 + walkBob, 5, 4, '#506373');
        // Moss Growth Accents
        this.drawRect(ctx, cx - 14, cy - 8 + walkBob, 5, 4, '#2D5A27');
        this.drawRect(ctx, cx + 8, cy - 2 + walkBob, 4, 3, '#3A7333');

        // Broad Hunched Trapezius & Spiked Bone Pauldron
        this.drawRect(ctx, cx - 18, cy - 16 + walkBob, 34, 9, '#3E4C59');
        this.drawRect(ctx, cx - 20, cy - 14 + walkBob, 8, 8, '#5C4033');
        this.drawRect(ctx, cx - 21, cy - 17 + walkBob, 10, 6, '#D6D3D1');
        this.drawRect(ctx, cx - 18, cy - 20 + walkBob, 3, 4, '#E7E5E4'); // Bone spike

        // Fierce Ogre Head & Furrowed Brow
        this.drawRect(ctx, cx - 8, cy - 20 + walkBob, 18, 12, '#4A5D6E');
        this.drawRect(ctx, cx - 7, cy - 22 + walkBob, 17, 5, '#3E4C59');
        // Glowing Amber Eyes with Slit Pupils
        this.drawRect(ctx, cx + 1, cy - 18 + walkBob, 4, 3, '#FFB703');
        this.drawRect(ctx, cx + 3, cy - 18 + walkBob, 2, 3, '#000000');
        this.drawRect(ctx, cx - 4, cy - 18 + walkBob, 3, 3, '#FFB703');
        // Wicked Protruding Ivory Tusks Jutting from Jaw
        this.drawRect(ctx, cx + 4, cy - 15 + walkBob, 3, 5, '#FDFBF7');
        this.drawRect(ctx, cx + 5, cy - 17 + walkBob, 2, 2, '#FAF7EE');
        this.drawRect(ctx, cx - 1, cy - 14 + walkBob, 2, 4, '#FDFBF7');
        this.drawRect(ctx, cx, cy - 13 + walkBob, 7, 2, '#1E293B'); // Snarl mouth

        // Muscular Arms with Studded Bracers
        this.drawRect(ctx, cx - 16, cy - 8 + walkBob, 6, 12, '#3E4C59');
        this.drawRect(ctx, cx - 17, cy - 2 + walkBob, 8, 5, '#5C4033');
        this.drawRect(ctx, cx + 12, cy - 8 + walkBob, 7, 12, '#4A5D6E');
        this.drawRect(ctx, cx + 12, cy - 2 + walkBob, 8, 5, '#5C4033');
        this.drawRect(ctx, cx + 14, cy + 2 + walkBob, 6, 5, '#607282'); // Hand grip

        // Colossal Spiked Wooden War Club
        this.drawRect(ctx, cx + 15, cy - 26 + walkBob, 7, 44, '#6B4226');
        this.drawRect(ctx, cx + 17, cy - 24 + walkBob, 3, 40, '#8C5A2B');
        // Knotted Club Head
        this.drawRect(ctx, cx + 12, cy - 30 + walkBob, 14, 16, '#543015');
        this.drawRect(ctx, cx + 14, cy - 28 + walkBob, 10, 12, '#6B4226');
        // Steel Reinforcement Bands
        this.drawRect(ctx, cx + 11, cy - 26 + walkBob, 16, 3, '#78716C');
        this.drawRect(ctx, cx + 11, cy - 18 + walkBob, 16, 3, '#78716C');
        // Rusted Iron Spikes
        this.drawRect(ctx, cx + 26, cy - 25 + walkBob, 4, 2, '#991B1B');
        this.drawRect(ctx, cx + 29, cy - 25 + walkBob, 2, 2, '#F87171');
        this.drawRect(ctx, cx + 8, cy - 20 + walkBob, 4, 2, '#991B1B');
        this.drawRect(ctx, cx + 17, cy - 33 + walkBob, 3, 4, '#F87171');
        break;
      }

      case 'boss_basilisk': {
        // The Basilisk: Colossal 64x64 serpent with emerald scales, horned crest & venom fangs
        const sBob = Math.sin(frame * 1.4) * 3;
        // Serpentine Coils
        ctx.fillStyle = '#1B4332';
        ctx.beginPath();
        ctx.ellipse(cx - 10, cy + 10 + sBob, 22, 12, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2D6A4F';
        ctx.beginPath();
        ctx.ellipse(cx - 10, cy + 8 + sBob, 18, 9, 0.2, 0, Math.PI * 2);
        ctx.fill();
        // Emerald & Pale Underside Plates
        this.drawRect(ctx, cx - 14, cy + 12 + sBob, 16, 4, '#74C69D');
        // Massive Serpentine Head
        this.drawRect(ctx, cx + 2, cy - 16 + sBob, 22, 18, '#1B4332');
        this.drawRect(ctx, cx + 4, cy - 14 + sBob, 18, 14, '#2D6A4F');
        // Horned Viper Crown
        this.drawRect(ctx, cx + 2, cy - 22 + sBob, 6, 8, '#081C15');
        this.drawRect(ctx, cx + 12, cy - 22 + sBob, 6, 8, '#081C15');
        // Blazing Golden Petrifying Eyes
        this.drawRect(ctx, cx + 14, cy - 12 + sBob, 4, 4, '#FFB703');
        this.drawRect(ctx, cx + 15, cy - 12 + sBob, 2, 4, '#000000'); // Slit pupil
        // Mammoth Ivory Fangs & Dripping Acid
        this.drawRect(ctx, cx + 18, cy + 2 + sBob, 3, 8, '#FFFFFF');
        this.drawRect(ctx, cx + 18, cy + 9 + sBob, 3, 3, '#38B000'); // Acid droplet
        break;
      }

      case 'boss_castle_guardian': {
        // Ancient Hogwarts Colossus: Chiseled granite titan with glowing core & fortress shoulders
        this.drawRect(ctx, cx - 22, cy - 14, 44, 34, '#495057');
        this.drawRect(ctx, cx - 18, cy - 10, 36, 26, '#6C757D');
        // Fortress Battlement Pauldrons
        this.drawRect(ctx, cx - 26, cy - 20, 10, 10, '#343A40');
        this.drawRect(ctx, cx + 16, cy - 20, 10, 10, '#343A40');
        // Glowing Azure Arcane Chest Core
        ctx.fillStyle = '#00B4D8';
        ctx.beginPath();
        ctx.arc(cx, cy + 2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#90E0EF';
        ctx.beginPath();
        ctx.arc(cx, cy + 2, 4, 0, Math.PI * 2);
        ctx.fill();
        // Chiseled Stone Head with Founders Lion Crest
        this.drawRect(ctx, cx - 12, cy - 26, 24, 14, '#495057');
        this.drawRect(ctx, cx - 4, cy - 28, 8, 4, '#FFD700');
        // Glowing Visor
        this.drawRect(ctx, cx - 8, cy - 20, 16, 3, '#00B4D8');
        break;
      }

      case 'boss_acromantula': {
        // Acromantula Broodmother: Colossal 64x64 spider with pulsing egg-sac & multi-eyes
        const aBob = Math.sin(frame * 2.0) * 2;
        // Gigantic Striped Egg-Sac Abdomen
        ctx.fillStyle = '#370617';
        ctx.beginPath();
        ctx.ellipse(cx - 12, cy + 4 + aBob, 18, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        this.drawRect(ctx, cx - 20, cy + aBob, 16, 3, '#6A040F');
        this.drawRect(ctx, cx - 18, cy + 6 + aBob, 12, 3, '#9D0208');
        // Heavy Armored Cephalothorax
        this.drawRect(ctx, cx + 2, cy - 6 + aBob, 16, 14, '#03071E');
        // 8 Blazing Scarlet Eyes in Two Tiers
        this.drawRect(ctx, cx + 10, cy - 4 + aBob, 2, 2, '#FF0054');
        this.drawRect(ctx, cx + 13, cy - 4 + aBob, 2, 2, '#FF0054');
        this.drawRect(ctx, cx + 9, cy - 1 + aBob, 2, 2, '#E63946');
        this.drawRect(ctx, cx + 14, cy - 1 + aBob, 2, 2, '#E63946');
        // Massive Acid Chelicerae
        this.drawRect(ctx, cx + 15, cy + 6 + aBob, 3, 6, '#E2E8F0');
        this.drawRect(ctx, cx + 15, cy + 11 + aBob, 3, 3, '#55A630');
        // 8 Long Banded Arachnid Legs spanning full width
        for (let i = 0; i < 4; i++) {
          const lOff = Math.sin(frame * 2.0 + i) * 4;
          ctx.strokeStyle = '#1F2421';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx + 4 + i * 3, cy + aBob);
          ctx.lineTo(cx + 14 + i * 4, cy - 12 + lOff);
          ctx.lineTo(cx + 26 + i * 3, cy + 18 + lOff);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx - 4 - i * 3, cy + aBob);
          ctx.lineTo(cx - 16 - i * 4, cy - 12 - lOff);
          ctx.lineTo(cx - 28 - i * 3, cy + 18 - lOff);
          ctx.stroke();
        }
        break;
      }

      case 'boss_forest_guardian':
      case 'boss_dark_chimera': {
        // Primeval Chimera / Forest Spirit: Lion torso, dragon wings, serpent tail
        this.drawRect(ctx, cx - 16, cy - 6, 32, 24, '#7F4F24');
        this.drawRect(ctx, cx - 12, cy - 2, 24, 16, '#936639');
        // Lion Mane & Feline Head
        this.drawRect(ctx, cx + 8, cy - 18, 16, 16, '#582F0E');
        this.drawRect(ctx, cx + 12, cy - 14, 12, 10, '#C68B59');
        this.drawRect(ctx, cx + 18, cy - 12, 2, 2, '#FFD166');
        // Bat / Dragon Wings
        ctx.fillStyle = '#780000';
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy - 8);
        ctx.lineTo(cx - 22, cy - 24);
        ctx.lineTo(cx - 10, cy + 4);
        ctx.closePath();
        ctx.fill();
        // Serpent Tail
        ctx.strokeStyle = '#2D6A4F';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy + 6);
        ctx.quadraticCurveTo(cx - 26, cy + 2, cx - 22, cy - 8);
        ctx.stroke();
        break;
      }

      case 'boss_de_commander':
      case 'boss_bellatrix':
      case 'boss_dark_sorcerer': {
        // High Dark Sorcerer: Billowing midnight robes, silver filigree wand, dark magic aura
        const dBob = Math.sin(frame * 1.6) * 3;
        this.drawRect(ctx, cx - 14, cy - 10 + dBob, 28, 30, '#100B16');
        this.drawRect(ctx, cx - 10, cy - 6 + dBob, 20, 24, '#241734');
        // High Imperial Collar & Silver Thread
        this.drawRect(ctx, cx - 12, cy - 16 + dBob, 24, 8, '#5A189A');
        this.drawRect(ctx, cx - 8, cy - 24 + dBob, 16, 12, '#E9ECEF'); // Mask / Face
        this.drawRect(ctx, cx - 4, cy - 20 + dBob, 3, 3, '#FF0054');  // Eyes
        this.drawRect(ctx, cx + 2, cy - 20 + dBob, 3, 3, '#FF0054');
        // Grand Wand & Orbiting Hex Rings
        this.drawRect(ctx, cx + 12, cy - 8 + dBob, 12, 3, '#D4AF37');
        ctx.strokeStyle = '#7209B7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + 24, cy - 7 + dBob, 8, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'boss_elite_coven': {
        // Elite Coven: Synchronized dark executioners with dual beam wands
        this.drawRect(ctx, cx - 18, cy - 8, 36, 28, '#1B1B1E');
        this.drawRect(ctx, cx - 14, cy - 4, 28, 22, '#2B2D42');
        // Central Commander Mask
        this.drawRect(ctx, cx - 8, cy - 20, 16, 14, '#CED4DA');
        this.drawRect(ctx, cx - 4, cy - 16, 3, 3, '#D90429');
        this.drawRect(ctx, cx + 2, cy - 16, 3, 3, '#D90429');
        // Wands Casting Intersecting Beam
        this.drawRect(ctx, cx + 12, cy - 6, 10, 3, '#343A40');
        ctx.strokeStyle = '#00F5D4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + 22, cy - 5);
        ctx.lineTo(cx + 30, cy - 12);
        ctx.stroke();
        break;
      }

      case 'boss_nagini': {
        // Nagini: Colossal living horcrux python with dark miasma
        const nBob = Math.sin(frame * 1.5) * 3;
        ctx.fillStyle = '#0A3A20';
        ctx.beginPath();
        ctx.ellipse(cx - 6, cy + 8 + nBob, 26, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        this.drawRect(ctx, cx - 16, cy + 4 + nBob, 20, 4, '#1B4332');
        // Serpent Head
        this.drawRect(ctx, cx + 8, cy - 14 + nBob, 18, 14, '#0A3A20');
        this.drawRect(ctx, cx + 16, cy - 11 + nBob, 4, 4, '#FFD166');
        this.drawRect(ctx, cx + 17, cy - 11 + nBob, 2, 4, '#000000');
        this.drawRect(ctx, cx + 20, cy - 4 + nBob, 2, 6, '#FFFFFF');
        break;
      }

      case 'boss_voldemort': {
        // Lord Voldemort: The Dark Lord wielding the Elder Wand with Avada Kedavra Lightning
        const vFloat = Math.sin(frame * 1.4) * 3;
        // Billowing Smoke Silk Robes
        this.drawRect(ctx, cx - 14, cy - 10 + vFloat, 28, 32, '#0A0908');
        this.drawRect(ctx, cx - 10, cy - 6 + vFloat, 20, 26, '#1A181B');
        // Tattered ethereal robe fringe
        this.drawRect(ctx, cx - 12, cy + 20 + vFloat, 6, 8, '#0A0908');
        this.drawRect(ctx, cx + 6, cy + 20 + vFloat, 6, 7, '#0A0908');
        // Serpentine Pale Head (Bone White Skin)
        this.drawRect(ctx, cx - 9, cy - 24 + vFloat, 18, 16, '#E9ECEF');
        this.drawRect(ctx, cx - 7, cy - 10 + vFloat, 14, 3, '#CED4DA');
        // Blood-Red Slit Eyes & Serpent Nostrils
        this.drawRect(ctx, cx - 4, cy - 18 + vFloat, 3, 2, '#D90429');
        this.drawRect(ctx, cx + 2, cy - 18 + vFloat, 3, 2, '#D90429');
        this.drawRect(ctx, cx - 1, cy - 14 + vFloat, 1, 2, '#111116');
        this.drawRect(ctx, cx + 1, cy - 14 + vFloat, 1, 2, '#111116');
        // Skeletal Hand gripping the 15-inch Elder Wand
        this.drawRect(ctx, cx + 9, cy - 4 + vFloat, 5, 4, '#E9ECEF');
        // Elder Wand Shaft with 3 Carved Elderberry Knots
        this.drawRect(ctx, cx + 14, cy - 5 + vFloat, 16, 2, '#7C5C3F');
        this.drawRect(ctx, cx + 17, cy - 6 + vFloat, 2, 4, '#FAF7EE');
        this.drawRect(ctx, cx + 21, cy - 6 + vFloat, 2, 4, '#FAF7EE');
        this.drawRect(ctx, cx + 25, cy - 6 + vFloat, 2, 4, '#FAF7EE');
        // Crackling Emerald Avada Kedavra Lightning Bolt branching from tip
        ctx.strokeStyle = '#25D366';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + 30, cy - 4 + vFloat);
        ctx.lineTo(cx + 36, cy - 9 + vFloat);
        ctx.lineTo(cx + 40, cy - 3 + vFloat);
        ctx.lineTo(cx + 46, cy - 8 + vFloat);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + 30, cy - 4 + vFloat);
        ctx.lineTo(cx + 36, cy - 9 + vFloat);
        ctx.stroke();
        break;
      }

      default: {
        // Refined Dark Specter (Handcrafted retro phantom silhouette, NEVER a flat box)
        const dBob = Math.sin(frame * 1.5) * 2;
        this.drawRect(ctx, cx - 10, cy - 8 + dBob, 20, 22, '#2B2D42');
        this.drawRect(ctx, cx - 8, cy - 6 + dBob, 16, 18, '#3D405B');
        // Hood & Gaze
        this.drawRect(ctx, cx - 8, cy - 18 + dBob, 16, 12, '#1D1E2C');
        this.drawRect(ctx, cx - 3, cy - 13 + dBob, 2, 2, '#E63946');
        this.drawRect(ctx, cx + 2, cy - 13 + dBob, 2, 2, '#E63946');
        break;
      }
    }

    ctx.restore();
    this.cache[key] = canvas;
    return canvas;
  }
}

window.spriteEngine = new SpriteEngine();
