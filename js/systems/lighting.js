/**
 * HOGWARTS: THE LOST SPELLS - Radiant Fantasy Lighting & Glow Engine
 * Completely redesigned:
 * - NO dark mask, NO darkness overlay, NO circular player visibility restriction.
 * - Entire castle environment, platforms, and enemies remain 100% brightly lit and visible at all times.
 * - Adds warm magical bloom, radiant spell auras, and golden torch glows using soft additive blending.
 */

class LightingEngine {
  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d');
    this.enabled = true;
  }

  resize(w, h) {
    this.lightCanvas.width = w;
    this.lightCanvas.height = h;
  }

  render(ctx, camera, worldTheme, lights = []) {
    if (!this.enabled || !lights || lights.length === 0) return;

    const w = this.lightCanvas.width;
    const h = this.lightCanvas.height;
    const lCtx = this.lightCtx;

    // Clear canvas - completely transparent (NO black ambient overlay)
    lCtx.clearRect(0, 0, w, h);

    // Use additive blending for rich, radiant spell blooms and warm torch glows
    lCtx.globalCompositeOperation = 'lighter';

    lights.forEach(light => {
      if (!light) return;
      const lx = light.x - camera.x;
      const ly = light.y - camera.y;

      const rad = light.radius || 80;
      if (lx < -rad || lx > w + rad || ly < -rad || ly > h + rad) return;

      const flicker = light.flicker ? 1.0 + (Math.sin(Date.now() * 0.008) * 0.08) : 1.0;
      const currentRad = rad * flicker;

      // Soft radiant bloom gradient
      const grad = lCtx.createRadialGradient(lx, ly, 2, lx, ly, currentRad);
      const baseColor = light.color || 'rgba(255, 215, 0, 0.4)';

      grad.addColorStop(0, baseColor);
      grad.addColorStop(0.4, baseColor.replace(/[\d\.]+\)$/, '0.25)'));
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      lCtx.fillStyle = grad;
      lCtx.beginPath();
      lCtx.arc(lx, ly, currentRad, 0, Math.PI * 2);
      lCtx.fill();
    });

    // Draw radiant glows onto main context with soft additive lighting
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.65;
    ctx.drawImage(this.lightCanvas, 0, 0);
    ctx.restore();
  }
}

window.lightingEngine = new LightingEngine();
