/**
 * HOGWARTS: THE LOST SPELLS - Dedicated 5-Second Pixel-Art Loading Screen
 * Displays a living pixel Hogwarts castle, animated walking wizard with lantern,
 * twinkling starlight, ornate progress bar, and rotating wizarding messages.
 */

class LoadingScreen {
  constructor() {
    this.duration = 5.0; // Guaranteed minimum 5.0 seconds
    this.timer = 0;
    this.isFinished = false;

    this.messages = [
      'Preparing your Hogwarts letter...',
      'Waking up the ancient magic...',
      'Arranging your spellbook...',
      'Preparing the enchanted world...',
      'Almost ready, young wizard...'
    ];

    // Pre-generate Twinkling Pixel Stars
    this.stars = [];
    for (let i = 0; i < 45; i++) {
      this.stars.push({
        x: Math.floor(Math.random() * 480),
        y: Math.floor(Math.random() * 160),
        size: Math.random() < 0.7 ? 1 : 2,
        speed: 2 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Floating Stardust Particles
    this.particles = [];
    for (let i = 0; i < 25; i++) {
      this.particles.push({
        x: Math.floor(Math.random() * 480),
        y: 120 + Math.floor(Math.random() * 120),
        vx: 0.2 + Math.random() * 0.5,
        vy: -0.3 - Math.random() * 0.4,
        color: Math.random() < 0.5 ? '#FFD700' : '#4CC9F0',
        alpha: Math.random()
      });
    }
  }

  reset() {
    this.timer = 0;
    this.isFinished = false;
  }

  update(dt) {
    this.timer += dt;
    if (this.timer >= this.duration) {
      this.timer = this.duration;
      this.isFinished = true;
    }

    // Update Particles
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x > 480) p.x = 0;
      if (p.y < 80) p.y = 240;
    });
  }

  draw(ctx) {
    const t = this.timer;
    const progress = Math.min(1.0, t / this.duration);

    // 1. Midnight Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 270);
    sky.addColorStop(0, '#090814');
    sky.addColorStop(0.65, '#161329');
    sky.addColorStop(1, '#2B1C38');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 480, 270);

    // 2. Twinkling Pixel Stars
    this.stars.forEach(st => {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * st.speed + st.phase));
      ctx.fillStyle = `rgba(255, 248, 220, ${alpha})`;
      ctx.fillRect(st.x, st.y, st.size, st.size);
      if (st.size > 1 && alpha > 0.8) {
        // Cross glint for larger stars
        ctx.fillRect(st.x - 1, st.y, 3, 1);
        ctx.fillRect(st.x, st.y - 1, 1, 3);
      }
    });

    // 3. Floating Magical Stardust Wisps
    this.particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 1.5, 1.5);
    });

    // 4. Hogwarts Castle Silhouette on High Cliff (Center-Right)
    this.drawCastleSilhouette(ctx);

    // 5. Walking Pixel Wizard with Swinging Lantern
    this.drawWalkingWizard(ctx, t);

    // 6. Game Branding Title
    window.pixelEngine.drawText(ctx, 'HOGWARTS', 240, 28, {
      align: 'center',
      size: 14,
      color: '#FFE169',
      shadowColor: '#000000'
    });
    window.pixelEngine.drawText(ctx, 'THE LOST SPELLS', 240, 48, {
      align: 'center',
      size: 7,
      color: '#D4AF37',
      shadowColor: '#000000'
    });

    // 7. Ornate Pixel Progress Bar
    const barX = 70;
    const barY = 210;
    const barW = 340;
    const barH = 14;

    window.pixelEngine.drawPixelBox(ctx, barX - 4, barY - 4, barW + 8, barH + 8, 'gold');
    window.pixelEngine.drawProgressBar(ctx, barX, barY, barW, barH, progress, 1.0, '#4CC9F0', '#0077B6', '#0E0C18');

    // Percentage Counter inside bar
    const percentStr = `${Math.floor(progress * 100)}%`;
    window.pixelEngine.drawText(ctx, percentStr, barX + barW / 2, barY + 3, {
      align: 'center',
      size: 8,
      color: '#FFFFFF',
      shadowColor: '#000000'
    });

    // 8. Rotating Magical Loading Messages (Changes Every 1.0s)
    const msgIndex = Math.min(this.messages.length - 1, Math.floor(t / 1.0));
    const currentMsg = this.messages[msgIndex];

    window.pixelEngine.drawText(ctx, currentMsg, 240, 236, {
      align: 'center',
      size: 7,
      color: '#E2E8F0',
      shadowColor: '#000000'
    });
  }

  drawCastleSilhouette(ctx) {
    ctx.save();

    // Mountain Cliff Edge
    ctx.fillStyle = '#0E0C1A';
    ctx.beginPath();
    ctx.moveTo(120, 200);
    ctx.lineTo(200, 165);
    ctx.lineTo(340, 155);
    ctx.lineTo(480, 175);
    ctx.lineTo(480, 205);
    ctx.lineTo(120, 205);
    ctx.closePath();
    ctx.fill();

    // Castle Towers Silhouette
    const towers = [
      { x: 220, w: 26, h: 75, roofH: 26, roof: '#0E0C1A' },
      { x: 250, w: 22, h: 90, roofH: 32, roof: '#0E0C1A' }, // Astronomy Tower
      { x: 275, w: 42, h: 65, roofH: 22, roof: '#0E0C1A' }, // Great Hall
      { x: 320, w: 20, h: 80, roofH: 28, roof: '#0E0C1A' },
      { x: 345, w: 18, h: 70, roofH: 24, roof: '#0E0C1A' }
    ];

    towers.forEach(tow => {
      const baseY = 175;
      const topY = baseY - tow.h;

      // Tower body
      ctx.fillStyle = '#0E0C1A';
      ctx.fillRect(tow.x, topY, tow.w, tow.h);

      // Conical roof
      ctx.beginPath();
      ctx.moveTo(tow.x - 2, topY);
      ctx.lineTo(tow.x + tow.w / 2, topY - tow.roofH);
      ctx.lineTo(tow.x + tow.w + 2, topY);
      ctx.closePath();
      ctx.fill();

      // Glowing Amber Windows
      ctx.fillStyle = '#FFD700';
      for (let wy = topY + 16; wy < baseY - 15; wy += 18) {
        ctx.fillRect(tow.x + Math.floor(tow.w / 2) - 2, wy, 4, 7);
      }
    });

    // Ground Terrace Floor
    ctx.fillStyle = '#141122';
    ctx.fillRect(0, 195, 480, 75);
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(0, 195, 480, 2); // Gold trim line

    ctx.restore();
  }

  drawWalkingWizard(ctx, t) {
    ctx.save();

    // Wizard walks across the screen from x = 60 to 420 over 5 seconds
    const walkProgress = (t / this.duration);
    const wx = 60 + Math.floor(walkProgress * 340);
    const wy = 170;

    // Bobbing Walk Cycle (4 frames)
    const walkCycle = Math.floor(t * 8) % 4;
    const legOffset = (walkCycle === 1 || walkCycle === 3) ? 1 : 0;
    const lanternBob = Math.sin(t * 8) * 2;

    // Wizard Body (16x22 pixel sprite)
    // Robe
    ctx.fillStyle = '#1A1829';
    ctx.fillRect(wx + 3, wy + 8, 10, 14);
    // Scarlet lining
    ctx.fillStyle = '#B7094C';
    ctx.fillRect(wx + 4, wy + 9, 3, 12);

    // Head & Hair
    ctx.fillStyle = '#1E1B24';
    ctx.fillRect(wx + 4, wy + 2, 8, 7);
    ctx.fillStyle = '#F5D0A9'; // Face
    ctx.fillRect(wx + 6, wy + 4, 5, 4);
    // Glasses
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(wx + 8, wy + 5, 3, 2);

    // Legs
    ctx.fillStyle = '#0F0E17';
    ctx.fillRect(wx + 4 + legOffset, wy + 22, 3, 4);
    ctx.fillRect(wx + 9 - legOffset, wy + 22, 3, 4);

    // Outstretched Hand with Lantern
    ctx.fillStyle = '#F5D0A9';
    ctx.fillRect(wx + 13, wy + 11, 2, 2);

    // Brass Lantern
    const lx = wx + 15;
    const ly = wy + 13 + lanternBob;
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(lx, ly, 4, 6);
    ctx.fillStyle = '#FFF3B0'; // Flame
    ctx.fillRect(lx + 1, ly + 2, 2, 3);

    // Warm Lantern Glow Aura
    const glowGrad = ctx.createRadialGradient(lx + 2, ly + 3, 1, lx + 2, ly + 3, 24);
    glowGrad.addColorStop(0, 'rgba(255, 235, 120, 0.45)');
    glowGrad.addColorStop(1, 'rgba(255, 235, 120, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(lx + 2, ly + 3, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

window.loadingScreen = new LoadingScreen();
