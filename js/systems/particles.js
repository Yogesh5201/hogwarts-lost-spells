/**
 * HOGWARTS: THE LOST SPELLS - Particle & Visual Effects Engine
 * Renders magical sparks, embers, trails, explosion bursts, and floating combat text.
 */

class ParticleEngine {
  constructor() {
    this.particles = [];
    this.textPopups = [];
    this.shockwaves = [];
  }

  update(dt) {
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.shrink) {
        p.size = Math.max(0.5, (p.life / p.maxLife) * p.initialSize);
      }
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update floating combat texts
    for (let i = this.textPopups.length - 1; i >= 0; i--) {
      const t = this.textPopups[i];
      t.y -= t.vy * dt * 60;
      t.life -= dt;
      t.alpha = Math.max(0, t.life / t.maxLife);
      if (t.life <= 0) {
        this.textPopups.splice(i, 1);
      }
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.radius += s.speed * dt * 60;
      s.life -= dt;
      s.alpha = Math.max(0, s.life / s.maxLife);
      if (s.life <= 0) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  draw(ctx, camera) {
    ctx.save();

    // Draw shockwaves
    this.shockwaves.forEach(s => {
      const sx = s.x - camera.x;
      const sy = s.y - camera.y;
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = s.alpha * 0.7;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Draw particles
    this.particles.forEach(p => {
      const px = p.x - camera.x;
      const py = p.y - camera.y;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowColor = p.glow || p.color;
      ctx.shadowBlur = p.glow ? 8 : 0;

      if (p.shape === 'rect') {
        ctx.fillRect(px - p.size / 2, py - p.size / 2, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Draw text popups (Damage, Crits, Statuses)
    ctx.shadowBlur = 0;
    this.textPopups.forEach(t => {
      const tx = Math.floor(t.x - camera.x);
      const ty = Math.floor(t.y - camera.y);
      const alpha = Math.max(0, Math.min(1, t.alpha));
      ctx.globalAlpha = alpha;
      if (window.pixelEngine) {
        window.pixelEngine.drawText(ctx, t.text, tx, ty, {
          size: t.isCrit ? 7 : 5,
          color: t.color,
          align: 'center',
          shadow: true,
          shadowColor: '#000000',
          alpha: alpha
        });
      }
    });

    ctx.restore();
  }

  // Emitters
  spawnBurst(x, y, count = 12, color = '#FFD700', speed = 2.5, size = 3, glow = null) {
    let finalCount = count;
    const pDensity = window.saveSystem && window.saveSystem.data.settings && window.saveSystem.data.settings.gameplay && window.saveSystem.data.settings.gameplay.particleDensity;
    if (pDensity === 'low') finalCount = Math.max(1, Math.floor(count * 0.4));
    else if (pDensity === 'medium') finalCount = Math.max(1, Math.floor(count * 0.7));
    if (window.saveSystem && window.saveSystem.data.settings && window.saveSystem.data.settings.accessibility && window.saveSystem.data.settings.accessibility.reducedMotion) {
      finalCount = Math.max(1, Math.floor(finalCount * 0.3));
    }

    for (let i = 0; i < finalCount; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = (0.4 + Math.random() * 0.8) * speed;
      const life = 0.3 + Math.random() * 0.35;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color: color,
        glow: glow || color,
        size: size,
        initialSize: size,
        shrink: true,
        life: life,
        maxLife: life,
        alpha: 1,
        shape: Math.random() > 0.5 ? 'rect' : 'circle'
      });
    }
  }

  spawnSpellImpact(x, y, spellType) {
    switch (spellType) {
      case 'fire_ember':
      case 'incendio':
      case 'confringo':
        this.spawnBurst(x, y, 10, '#FF6F00', 2.5, 2.5, '#FFAA00');
        this.spawnBurst(x, y, 6, '#FFEE55', 1.5, 1.5, '#FFFFFF');
        this.addShockwave(x, y, 20, '#FF5400', 2);
        break;

      case 'shield_hex':
      case 'protego':
        this.spawnBurst(x, y, 8, '#4CC9F0', 1.8, 2, '#72EFDD');
        this.addShockwave(x, y, 22, '#48CAE4', 2);
        break;

      case 'patronus_stag':
      case 'patronum':
        this.spawnBurst(x, y, 12, '#E0FAFF', 2.8, 2.5, '#FFFFFF');
        this.spawnBurst(x, y, 8, '#90E0EF', 1.6, 1.5, '#48CAE4');
        this.addShockwave(x, y, 26, '#E0FAFF', 2);
        break;

      case 'avada_doom':
      case 'avadakedavra':
        this.spawnBurst(x, y, 14, '#25D366', 3.0, 2.8, '#128C7E');
        this.spawnBurst(x, y, 8, '#FFFFFF', 2.0, 1.8, '#25D366');
        this.addShockwave(x, y, 28, '#25D366', 2.5);
        break;

      case 'frost_crystal':
      case 'glacius':
        this.spawnBurst(x, y, 10, '#A0E7E5', 1.8, 2, '#E2F7F6');
        this.spawnBurst(x, y, 6, '#FFFFFF', 1.2, 1.5, '#A0E7E5');
        break;

      default:
        this.spawnBurst(x, y, 8, '#E63946', 2.0, 2, '#FF758F');
        this.addShockwave(x, y, 18, '#FF758F', 1.5);
        break;
    }
  }

  addText(text, x, y, color = '#FFFFFF', isCrit = false) {
    this.textPopups.push({
      text: text,
      x: x + (Math.random() - 0.5) * 14,
      y: y - 10,
      vy: 0.8,
      color: color,
      isCrit: isCrit,
      life: 0.9,
      maxLife: 0.9,
      alpha: 1
    });
  }

  addShockwave(x, y, maxRadius = 30, color = '#FFD700', width = 2) {
    this.shockwaves.push({
      x: x,
      y: y,
      radius: 4,
      maxRadius: maxRadius,
      speed: maxRadius / 12,
      color: color,
      width: width,
      life: 0.25,
      maxLife: 0.25,
      alpha: 1
    });
  }

  clear() {
    this.particles = [];
    this.textPopups = [];
    this.shockwaves = [];
  }
}

window.particleEngine = new ParticleEngine();
