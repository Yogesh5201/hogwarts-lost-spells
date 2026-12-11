/**
 * HOGWARTS: THE LOST SPELLS - Core Retro Pixel Engine
 * Manages native 480x270 retro virtual resolution, integer scaling,
 * in-canvas pixel bitmap typography, 9-slice UI elements, and virtual coordinate mapping.
 */

class PixelEngine {
  constructor() {
    this.virtualWidth = 480;
    this.virtualHeight = 270;

    // Offscreen 480x270 Pixel Render Buffer
    this.bufferCanvas = document.createElement('canvas');
    this.bufferCanvas.width = this.virtualWidth;
    this.bufferCanvas.height = this.virtualHeight;
    this.bufferCtx = this.bufferCanvas.getContext('2d', { alpha: false });
    this.bufferCtx.imageSmoothingEnabled = false;

    // Display Canvas Reference
    this.displayCanvas = null;
    this.displayCtx = null;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    // Virtual Input State
    this.mouse = {
      x: 0,
      y: 0,
      down: false,
      pressed: false,
      released: false,
      rightDown: false,
      rightPressed: false
    };

    this.keysDown = {};
    this.keysPressed = {};

    // Track whether currently on Home Screen / Main Menu (which retains pixel font)
    this.isHomeScreen = false;

    // High-DPI Native Typography Render Queue (for razor-sharp subpixel vector text overlay)
    this.textQueue = [];

    this.setupDisplay();
    this.setupInput();
  }

  setupDisplay() {
    this.displayCanvas = document.getElementById('game-canvas');
    if (!this.displayCanvas) return;
    this.displayCtx = this.displayCanvas.getContext('2d');
    this.displayCtx.imageSmoothingEnabled = false;

    this.resize = () => {
      let windowW = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 480;
      let windowH = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 270;
      if (windowW <= 0) windowW = 480;
      if (windowH <= 0) windowH = 270;

      const dSettings = (window.saveSystem && window.saveSystem.data && window.saveSystem.data.settings && window.saveSystem.data.settings.display) || {};
      const isFill = dSettings.aspectRatio === 'fill';

      if (isFill) {
        this.scaleX = windowW / this.virtualWidth;
        this.scaleY = windowH / this.virtualHeight;
        this.scale = Math.min(this.scaleX, this.scaleY);
        this.offsetX = 0;
        this.offsetY = 0;
      } else {
        // 16:9 Aspect Ratio Preservation with Integer or Crisp Scaling
        const targetAspect = this.virtualWidth / this.virtualHeight;
        const currentAspect = windowW / windowH;

        if (currentAspect > targetAspect) {
          // Pillarboxed (black bars left and right)
          this.scale = windowH / this.virtualHeight;
          this.scaleX = this.scale;
          this.scaleY = this.scale;
          this.offsetX = Math.floor((windowW - this.virtualWidth * this.scale) / 2);
          this.offsetY = 0;
        } else {
          // Letterboxed (black bars top and bottom)
          this.scale = windowW / this.virtualWidth;
          this.scaleX = this.scale;
          this.scaleY = this.scale;
          this.offsetX = 0;
          this.offsetY = Math.floor((windowH - this.virtualHeight * this.scale) / 2);
        }
      }

      this.displayCanvas.width = windowW;
      this.displayCanvas.height = windowH;
      if (this.displayCtx) {
        this.displayCtx.imageSmoothingEnabled = false;
      }
      this.applyDisplaySettings();
    };

    window.addEventListener('resize', this.resize);
    this.resize();
  }

  applyDisplaySettings() {
    if (!this.displayCanvas) return;
    const dSettings = (window.saveSystem && window.saveSystem.data && window.saveSystem.data.settings && window.saveSystem.data.settings.display) || {};
    const brightness = dSettings.brightness !== undefined ? dSettings.brightness : 100;
    this.displayCanvas.style.filter = `brightness(${brightness}%)`;

    const pixelScaling = dSettings.pixelScaling || 'sharp';
    this.displayCanvas.style.imageRendering = pixelScaling === 'sharp' ? 'pixelated' : 'auto';
  }

  toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
    } catch (e) {
      console.warn('Fullscreen request failed:', e);
    }
  }

  drawOrientationBanner(ctx) {
    if (typeof window === 'undefined') return;
    const isPortrait = window.innerHeight > window.innerWidth;
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (!isPortrait || !isTouch) return;

    // Draw translucent pixel banner requesting landscape mode
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 20, 0.94)';
    ctx.fillRect(15, 12, 450, 48);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(15.5, 12.5, 449, 47);

    // Rotating Phone Pixel Icon
    const px = 38;
    const py = 36;
    const rot = Math.sin(performance.now() * 0.003) * 0.7;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(-8, -14, 16, 28);
    ctx.fillStyle = '#0F0D1B';
    ctx.fillRect(-6, -11, 12, 22);
    ctx.fillStyle = '#FFE169';
    ctx.fillRect(-2, 8, 4, 2);
    ctx.restore();

    this.drawText(ctx, 'PLEASE ROTATE DEVICE TO LANDSCAPE', 62, 23, { size: 7.5, color: '#FFE169' });
    this.drawText(ctx, 'Landscape orientation provides the full magical view & ergonomic touch controls.', 62, 39, { size: 6, color: '#CBD5E1' });
    ctx.restore();
  }

  setupInput() {
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.keysDown[e.code]) {
        this.keysPressed[e.code] = true;
      }
      this.keysDown[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown[e.code] = false;
    });

    const updateMousePos = (e) => {
      const rect = this.displayCanvas.getBoundingClientRect();
      const screenX = e.clientX - rect.left;
      const screenY = e.clientY - rect.top;

      const vx = Math.floor((screenX - this.offsetX) / this.scale);
      const vy = Math.floor((screenY - this.offsetY) / this.scale);

      this.mouse.x = Math.max(0, Math.min(this.virtualWidth - 1, vx));
      this.mouse.y = Math.max(0, Math.min(this.virtualHeight - 1, vy));
    };

    window.addEventListener('mousemove', updateMousePos);

    window.addEventListener('mousedown', (e) => {
      updateMousePos(e);
      if (e.button === 0) {
        this.mouse.down = true;
        this.mouse.pressed = true;
      } else if (e.button === 2) {
        this.mouse.rightDown = true;
        this.mouse.rightPressed = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      updateMousePos(e);
      if (e.button === 0) {
        this.mouse.down = false;
        this.mouse.released = true;
      } else if (e.button === 2) {
        this.mouse.rightDown = false;
      }
    });

    // Touch Event Handling for Menus, Character Select, Grimoire & Settings
    const handleTouchInput = (e, type) => {
      if (window.soundEngine) {
        window.soundEngine.ensureContext();
      }
      const t = (e.touches && e.touches.length > 0) ? e.touches[0] : (e.changedTouches && e.changedTouches.length > 0 ? e.changedTouches[0] : null);
      if (!t || !this.displayCanvas) return;

      const rect = this.displayCanvas.getBoundingClientRect();
      const screenX = t.clientX - rect.left;
      const screenY = t.clientY - rect.top;

      const vx = Math.floor((screenX - this.offsetX) / (this.scale || 1));
      const vy = Math.floor((screenY - this.offsetY) / (this.scale || 1));

      this.mouse.x = Math.max(0, Math.min(this.virtualWidth - 1, vx));
      this.mouse.y = Math.max(0, Math.min(this.virtualHeight - 1, vy));

      if (type === 'start') {
        this.mouse.down = true;
        this.mouse.pressed = true;
      } else if (type === 'end') {
        this.mouse.down = false;
        this.mouse.released = true;
      }
    };

    window.addEventListener('touchstart', (e) => {
      if (!window.gameEngine || window.gameEngine.state !== 'playing') {
        handleTouchInput(e, 'start');
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!window.gameEngine || window.gameEngine.state !== 'playing') {
        handleTouchInput(e, 'move');
      }
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (!window.gameEngine || window.gameEngine.state !== 'playing') {
        handleTouchInput(e, 'end');
      }
    }, { passive: true });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  endFrame() {
    this.mouse.pressed = false;
    this.mouse.released = false;
    this.mouse.rightPressed = false;
    this.keysPressed = {};
    this.textQueue = [];
  }

  renderToScreen() {
    if (!this.displayCtx || !this.displayCanvas) return;

    // Clear display canvas with deep black
    this.displayCtx.fillStyle = '#05040A';
    this.displayCtx.fillRect(0, 0, this.displayCanvas.width, this.displayCanvas.height);

    // 1. Blit the crisp 480x270 virtual pixel-art buffer onto display canvas (NEAREST-NEIGHBOR)
    const sX = this.scaleX || this.scale || 1;
    const sY = this.scaleY || this.scale || 1;
    const destW = Math.max(1, Math.floor(this.virtualWidth * sX));
    const destH = Math.max(1, Math.floor(this.virtualHeight * sY));

    if (destW > 0 && destH > 0 && this.bufferCanvas) {
      try {
        this.displayCtx.imageSmoothingEnabled = false;
        this.displayCtx.drawImage(
          this.bufferCanvas,
          0, 0, this.virtualWidth, this.virtualHeight,
          this.offsetX || 0, this.offsetY || 0, destW, destH
        );
      } catch (err) {
        console.warn('Buffer drawImage failed:', err);
      }
    }

    // 2. High-DPI Smooth Vector Typography Pass (Directly on Full-Res Screen Canvas!)
    // Ensures text is razor-sharp, subpixel anti-aliased, and 100% legible without muddy pixels.
    if (this.textQueue && this.textQueue.length > 0) {
      this.displayCtx.save();
      this.displayCtx.imageSmoothingEnabled = true;

      for (let i = 0; i < this.textQueue.length; i++) {
        const item = this.textQueue[i];
        this.renderNativeHDText(this.displayCtx, item.text, item.x, item.y, item.options);
      }

      this.displayCtx.restore();
      this.textQueue = [];
    }
  }

  // -------------------------------------------------------------------------
  // TYPOGRAPHY SYSTEM
  // Home Screen (Main Menu) uses stylized retro pixel art fonts ("Press Start 2P" / "Silkscreen").
  // Everywhere else (HUD, Spellbook, Wand Forge, World Select, Maps, Pause, Dialogues, Popups)
  // uses clean, sharp, highly legible NORMAL text ("Inter", "Segoe UI", sans-serif)
  // rendered at native display resolution with vector anti-aliasing!
  // -------------------------------------------------------------------------
  getEffectiveFontSize(size) {
    if (size <= 5) return 7.5;
    if (size === 6) return 8.5;
    if (size === 7) return 9.5;
    if (size === 8) return 10.5;
    if (size === 9) return 12.0;
    return size + 3.0;
  }

  getFontString(size, options = {}) {
    const isPixel = options.pixel === true;
    if (isPixel) {
      return size >= 9 ? `${size}px "Press Start 2P", monospace` : `${size}px "Silkscreen", monospace`;
    }
    const weight = options.weight || (options.bold || size >= 9 ? '700' : (options.semiBold !== false ? '600' : '500'));
    const effectiveSize = this.getEffectiveFontSize(size);
    return `${weight} ${effectiveSize}px "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif`;
  }

  drawText(ctx, text, x, y, options = {}) {
    if (text === undefined || text === null) return;
    text = String(text);

    const isPixel = options.pixel === true;
    if (isPixel || !this.displayCtx) {
      this.drawDirectPixelText(ctx, text, x, y, options);
      return;
    }

    // High-DPI Queue: Transform virtual coordinates to screen coordinates
    let vx = x;
    let vy = y;
    let alpha = options.alpha !== undefined ? options.alpha : (ctx && ctx.globalAlpha !== undefined ? ctx.globalAlpha : 1.0);

    if (ctx && typeof ctx.getTransform === 'function') {
      const m = ctx.getTransform();
      vx = m.a * x + m.c * y + m.e;
      vy = m.b * x + m.d * y + m.f;
    }

    // Frustum culling check
    if (vx < -120 || vx > this.virtualWidth + 120 || vy < -60 || vy > this.virtualHeight + 60) {
      return;
    }

    this.textQueue.push({
      text: text,
      x: vx,
      y: vy,
      options: Object.assign({}, options, { alpha: alpha })
    });
  }

  drawDirectPixelText(ctx, text, x, y, options = {}) {
    const size = options.size !== undefined ? options.size : 8;
    const color = options.color || '#FFF';
    const align = options.align || 'left';
    const shadow = options.shadow === true;
    const outline = options.outline === true;
    const shadowColor = options.shadowColor || '#000000';

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.font = size >= 9 ? `${size}px "Press Start 2P", monospace` : `${size}px "Silkscreen", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = options.baseline || 'top';

    const ix = Math.floor(x);
    const iy = Math.floor(y);

    if (outline) {
      ctx.fillStyle = shadowColor;
      ctx.fillText(text, ix - 1, iy);
      ctx.fillText(text, ix + 1, iy);
      ctx.fillText(text, ix, iy - 1);
      ctx.fillText(text, ix, iy + 1);
    } else if (shadow) {
      ctx.fillStyle = shadowColor;
      ctx.fillText(text, ix + 1, iy + 1);
    }

    ctx.fillStyle = color;
    ctx.fillText(text, ix, iy);
    ctx.restore();
  }

  renderNativeHDText(ctx, text, vx, vy, options = {}) {
    const size = options.size !== undefined ? options.size : 8;
    const color = options.color || '#FFFFFF';
    const align = options.align || 'left';
    const shadow = options.shadow !== false;
    const outline = options.outline === true;
    const shadowColor = options.shadowColor || 'rgba(0, 0, 0, 0.95)';
    const alpha = options.alpha !== undefined ? options.alpha : 1.0;

    // Physical display canvas coordinates
    const scX = this.scaleX || this.scale;
    const scY = this.scaleY || this.scale;
    const sx = this.offsetX + vx * scX;
    const sy = this.offsetY + vy * scY;

    // Physical font size scaled to native display DPI (30px-54px on 1080p)
    const effSize = this.getEffectiveFontSize(size);
    const physicalFontSize = Math.max(9, Math.round(effSize * scY));
    const weight = options.weight || (options.bold || size >= 9 ? '700' : '600');

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `${weight} ${physicalFontSize}px "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = options.baseline || 'top';

    const shadowOffset = Math.max(1, Math.round(scY * 0.42));

    if (outline) {
      ctx.fillStyle = shadowColor;
      ctx.fillText(text, sx - shadowOffset, sy);
      ctx.fillText(text, sx + shadowOffset, sy);
      ctx.fillText(text, sx, sy - shadowOffset);
      ctx.fillText(text, sx, sy + shadowOffset);
    } else if (shadow) {
      ctx.fillStyle = shadowColor;
      ctx.fillText(text, sx + shadowOffset, sy + shadowOffset);
    }

    ctx.fillStyle = color;
    ctx.fillText(text, sx, sy);
    ctx.restore();
  }

  // Multi-line word-wrapped text renderer that GUARANTEES text never bleeds outside containers
  drawWrappedText(ctx, text, x, y, maxWidth, lineHeight = 11, options = {}) {
    if (text === undefined || text === null) return 0;
    text = String(text);

    const size = Math.max(6, options.size !== undefined ? options.size : 7);
    const safeMaxWidth = Math.max(10, maxWidth - 4);
    const drawOpts = Object.assign({}, options, { size: size });

    const words = text.split(' ');
    let currentLine = '';
    let currentY = y;
    let linesCount = 0;
    const maxLines = options.maxLines || 8;

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine.length === 0 ? word : currentLine + ' ' + word;
      const testWidth = this.measureText(ctx, testLine, size, options);

      if (testWidth > safeMaxWidth && currentLine.length > 0) {
        if (this.measureText(ctx, currentLine, size, options) > safeMaxWidth) {
          currentLine = this.truncateText(ctx, currentLine, safeMaxWidth, size, options);
        }
        this.drawText(ctx, currentLine, x, currentY, drawOpts);
        currentLine = word;
        currentY += lineHeight;
        linesCount++;
        if (linesCount >= maxLines - 1 && i < words.length - 1) {
          const remaining = words.slice(i).join(' ');
          currentLine = this.truncateText(ctx, remaining, safeMaxWidth, size, options);
          break;
        }
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine.length > 0) {
      if (this.measureText(ctx, currentLine, size, options) > safeMaxWidth) {
        currentLine = this.truncateText(ctx, currentLine, safeMaxWidth, size, options);
      }
      this.drawText(ctx, currentLine, x, currentY, drawOpts);
      linesCount++;
    }

    return linesCount * lineHeight;
  }

  truncateText(ctx, text, maxWidth, size = 6, options = {}) {
    if (!text && text !== 0) return '';
    text = String(text);
    const safeMax = Math.max(10, maxWidth);
    if (this.measureText(ctx, text, size, options) <= safeMax) {
      return text;
    }
    let truncated = text;
    while (truncated.length > 0 && this.measureText(ctx, truncated + '...', size, options) > safeMax) {
      truncated = truncated.slice(0, -1);
    }
    return truncated.length > 0 ? truncated + '...' : '';
  }

  // Ultra-crisp integer 3x5 micro bitmap font for tiny HUD numbers and badges
  drawMicroText(ctx, text, x, y, options = {}) {
    if (!text && text !== 0) return;
    text = String(text).toUpperCase();

    const color = options.color || '#FFFFFF';
    const shadow = options.shadow !== false;
    const align = options.align || 'left';
    const scale = options.scale || 1;

    // 3x5 Bitmap font definitions (each row is 3 bits)
    const GLYPHS = {
      '0': [0b111, 0b101, 0b101, 0b101, 0b111],
      '1': [0b010, 0b110, 0b010, 0b010, 0b111],
      '2': [0b111, 0b001, 0b111, 0b100, 0b111],
      '3': [0b111, 0b001, 0b111, 0b001, 0b111],
      '4': [0b101, 0b101, 0b111, 0b001, 0b001],
      '5': [0b111, 0b100, 0b111, 0b001, 0b111],
      '6': [0b111, 0b100, 0b111, 0b101, 0b111],
      '7': [0b111, 0b001, 0b010, 0b010, 0b010],
      '8': [0b111, 0b101, 0b111, 0b101, 0b111],
      '9': [0b111, 0b101, 0b111, 0b001, 0b111],
      '/': [0b001, 0b001, 0b010, 0b100, 0b100],
      ':': [0b000, 0b010, 0b000, 0b010, 0b000],
      '-': [0b000, 0b000, 0b111, 0b000, 0b000],
      '+': [0b000, 0b010, 0b111, 0b010, 0b000],
      'X': [0b101, 0b101, 0b010, 0b101, 0b101],
      'H': [0b101, 0b101, 0b111, 0b101, 0b101],
      'P': [0b111, 0b101, 0b111, 0b100, 0b100],
      'M': [0b101, 0b111, 0b101, 0b101, 0b101],
      'G': [0b111, 0b100, 0b101, 0b101, 0b111],
      'L': [0b100, 0b100, 0b100, 0b100, 0b111],
      'V': [0b101, 0b101, 0b101, 0b101, 0b010],
      'W': [0b101, 0b101, 0b101, 0b111, 0b101],
      'S': [0b111, 0b100, 0b111, 0b001, 0b111],
      'T': [0b111, 0b010, 0b010, 0b010, 0b010],
      'E': [0b111, 0b100, 0b110, 0b100, 0b111],
      'R': [0b111, 0b101, 0b110, 0b101, 0b101],
      'U': [0b101, 0b101, 0b101, 0b101, 0b111],
      ' ': [0b000, 0b000, 0b000, 0b000, 0b000]
    };

    const charWidth = 4 * scale;
    const totalWidth = text.length * charWidth;
    let startX = Math.floor(x);
    if (align === 'center') startX = Math.floor(x - totalWidth / 2);
    else if (align === 'right') startX = Math.floor(x - totalWidth);
    const startY = Math.floor(y);

    ctx.save();
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const glyph = GLYPHS[ch] || GLYPHS[' '];
      const cx = startX + i * charWidth;

      for (let r = 0; r < 5; r++) {
        const row = glyph[r];
        for (let c = 0; c < 3; c++) {
          if ((row >> (2 - c)) & 1) {
            const px = cx + c * scale;
            const py = startY + r * scale;

            if (shadow) {
              ctx.fillStyle = '#000000';
              ctx.fillRect(px, py + scale, scale, scale);
              ctx.fillRect(px + scale, py, scale, scale);
            }
            ctx.fillStyle = color;
            ctx.fillRect(px, py, scale, scale);
          }
        }
      }
    }
    ctx.restore();
  }

  measureText(ctx, text, size = 8, options = {}) {
    ctx.save();
    ctx.font = this.getFontString(size, options);
    const w = ctx.measureText(text).width;
    ctx.restore();
    return w;
  }

  // -------------------------------------------------------------------------
  // 9-SLICE PIXEL-ART UI BOXES & FRAMES
  // -------------------------------------------------------------------------
  drawPixelBox(ctx, x, y, w, h, style = 'gold') {
    x = Math.floor(x);
    y = Math.floor(y);
    w = Math.floor(w);
    h = Math.floor(h);

    ctx.save();

    let bg, borderLight, borderDark, innerBorder;

    if (style === 'gold') {
      bg = '#14121F';
      borderLight = '#F4B41A';
      borderDark = '#8C6207';
      innerBorder = '#252033';
    } else if (style === 'wood') {
      bg = '#2B1B17';
      borderLight = '#8C5A2B';
      borderDark = '#3E2723';
      innerBorder = '#1E1310';
    } else if (style === 'parchment') {
      bg = '#F2E8CF';
      borderLight = '#BC6C25';
      borderDark = '#6B4226';
      innerBorder = '#E5D6B8';
    } else if (style === 'dark') {
      bg = '#0C0A14';
      borderLight = '#4CC9F0';
      borderDark = '#1B3A4B';
      innerBorder = '#141E28';
    } else {
      bg = '#100E19';
      borderLight = '#D4AF37';
      borderDark = '#5C4010';
      innerBorder = '#1A1829';
    }

    // Body Fill
    ctx.fillStyle = bg;
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Outer Dark Bevel
    ctx.fillStyle = borderDark;
    ctx.fillRect(x + 1, y + h - 2, w - 2, 2);
    ctx.fillRect(x + w - 2, y + 1, 2, h - 2);

    // Outer Light Bevel
    ctx.fillStyle = borderLight;
    ctx.fillRect(x + 1, y, w - 2, 2);
    ctx.fillRect(x, y + 1, 2, h - 2);

    // Inner Shadow Frame
    ctx.strokeStyle = innerBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);

    // Corner Gilded Rivets
    ctx.fillStyle = '#FFE169';
    ctx.fillRect(x + 1, y + 1, 2, 2);
    ctx.fillRect(x + w - 3, y + 1, 2, 2);
    ctx.fillRect(x + 1, y + h - 3, 2, 2);
    ctx.fillRect(x + w - 3, y + h - 3, 2, 2);

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // INTERACTIVE PIXEL BUTTON
  // Returns true if clicked in the current frame!
  // -------------------------------------------------------------------------
  drawButton(ctx, x, y, w, h, text, options = {}) {
    x = Math.floor(x);
    y = Math.floor(y);
    w = Math.floor(w);
    h = Math.floor(h);

    const isHovered = this.mouse.x >= x && this.mouse.x < x + w &&
                      this.mouse.y >= y && this.mouse.y < y + h;
    const isPressed = isHovered && this.mouse.down;
    const isClicked = isHovered && this.mouse.released;

    const style = options.style || 'gold';
    const size = options.size || 8;
    const icon = options.icon || null;

    ctx.save();

    let bg, topBorder, bottomBorder, textColor;

    if (style === 'primary') {
      bg = isPressed ? '#5A0914' : (isHovered ? '#9E1220' : '#7D0E19');
      topBorder = '#FF6B6B';
      bottomBorder = '#36050B';
      textColor = '#FFF3B0';
    } else if (style === 'secondary') {
      bg = isPressed ? '#0A2540' : (isHovered ? '#1E4976' : '#14365D');
      topBorder = '#4CC9F0';
      bottomBorder = '#061320';
      textColor = '#E0F2FE';
    } else {
      bg = isPressed ? '#1B1824' : (isHovered ? '#2D283E' : '#221E30');
      topBorder = isHovered ? '#FFE169' : '#D4AF37';
      bottomBorder = '#0B0A10';
      textColor = isHovered ? '#FFE169' : '#E2E8F0';
    }

    const pressOffset = isPressed ? 1 : 0;

    // Button body
    ctx.fillStyle = bg;
    ctx.fillRect(x + 2, y + 2 + pressOffset, w - 4, h - 4);

    // Bevel edges
    ctx.fillStyle = topBorder;
    ctx.fillRect(x + 1, y + pressOffset, w - 2, 2);
    ctx.fillRect(x, y + 1 + pressOffset, 2, h - 2);

    ctx.fillStyle = bottomBorder;
    ctx.fillRect(x + 1, y + h - 2 + pressOffset, w - 2, 2);
    ctx.fillRect(x + w - 2, y + 1 + pressOffset, 2, h - 2);

    // Hover Indicator
    if (isHovered) {
      // Golden Cursor Arrow to left
      ctx.fillStyle = '#FFE169';
      ctx.beginPath();
      ctx.moveTo(x - 6, y + h / 2 - 4);
      ctx.lineTo(x - 2, y + h / 2);
      ctx.lineTo(x - 6, y + h / 2 + 4);
      ctx.closePath();
      ctx.fill();
    }

    // Text Label auto-fitting (Guarantees text never overflows button bounds)
    let label = text;
    if (icon) label = `${icon} ${text}`;
    let drawSize = Math.max(5, size);
    const maxButtonTextW = w - 4;
    while (drawSize > 5 && this.measureText(ctx, label, drawSize, options) > maxButtonTextW) {
      drawSize--;
    }
    if (this.measureText(ctx, label, drawSize, options) > maxButtonTextW) {
      label = this.truncateText(ctx, label, maxButtonTextW, drawSize, options);
    }

    this.drawText(ctx, label, x + Math.floor(w / 2), y + Math.floor(h / 2) + pressOffset, Object.assign({}, options, {
      align: 'center',
      baseline: 'middle',
      size: drawSize,
      color: textColor,
      shadow: true
    }));

    ctx.restore();

    if (isClicked && window.soundEngine && typeof window.soundEngine.playMenuSelect === 'function') {
      try {
        window.soundEngine.playMenuSelect();
      } catch (err) {
        // Audio playback fail-safe
      }
    }

    return isClicked;
  }

  // -------------------------------------------------------------------------
  // BEVELED HEALTH / MANA / XP CRYSTAL BARS
  // -------------------------------------------------------------------------
  drawProgressBar(ctx, x, y, w, h, current, max, color1, color2, bgColor = '#0B0A12') {
    x = Math.floor(x);
    y = Math.floor(y);
    w = Math.floor(w);
    h = Math.floor(h);

    const ratio = Math.max(0, Math.min(1, current / max));
    const fillW = Math.floor((w - 4) * ratio);

    ctx.save();

    // Dark Frame
    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, w, h);

    // Beveled Border
    ctx.fillStyle = '#443A2B';
    ctx.fillRect(x, y, w, 1);
    ctx.fillRect(x, y, 1, h);
    ctx.fillStyle = '#110E0B';
    ctx.fillRect(x, y + h - 1, w, 1);
    ctx.fillRect(x + w - 1, y, 1, h);

    if (fillW > 0) {
      // Top Half Highlight
      ctx.fillStyle = color1;
      ctx.fillRect(x + 2, y + 2, fillW, Math.floor((h - 4) / 2));
      // Bottom Half Shadow
      ctx.fillStyle = color2;
      ctx.fillRect(x + 2, y + 2 + Math.floor((h - 4) / 2), fillW, Math.ceil((h - 4) / 2));
    }

    ctx.restore();
  }
}

window.pixelEngine = new PixelEngine();
