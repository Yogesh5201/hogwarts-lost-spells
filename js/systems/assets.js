/**
 * HOGWARTS: THE LOST SPELLS - Asset Preloader & Manager
 * Loads high-definition 16-bit retro pixel-art environment background plates
 * and delivers fast, safe fallback rendering for canvas screens.
 */

class AssetManager {
  constructor() {
    this.images = {};
    this.loaded = {};
    this.total = 0;
    this.loadedCount = 0;
    this.isAllLoaded = false;

    // Registry of background and environment plates
    this.manifest = {
      'bg_title': 'assets/bg_title_clean.jpg',
      'bg_grand_hall': 'assets/bg_grand_hall_clean.jpg',
      'bg_spellbook': 'assets/bg_spellbook_clean.jpg',
      'bg_wand_shop': 'assets/bg_wand_shop_clean.jpg',
      'bg_marauders_map': 'assets/bg_marauders_map_clean.jpg'
    };

    this.init();
  }

  init() {
    const keys = Object.keys(this.manifest);
    this.total = keys.length;

    keys.forEach(key => {
      const src = this.manifest[key];
      const img = new Image();
      img.onload = () => {
        this.loaded[key] = true;
        this.loadedCount++;
        if (this.loadedCount >= this.total) {
          this.isAllLoaded = true;
        }
      };
      img.onerror = () => {
        console.warn(`[AssetManager] Optional asset ${src} failed to load, using procedural fallback.`);
        this.loaded[key] = false;
        this.loadedCount++;
      };
      img.src = src;
      this.images[key] = img;
    });
  }

  get(key) {
    if (this.loaded[key] && this.images[key]) {
      return this.images[key];
    }
    return null;
  }

  isReady(key) {
    return !!this.loaded[key];
  }

  draw(ctx, key, x = 0, y = 0, w = 480, h = 270, alpha = 1.0) {
    const img = this.get(key);
    if (!img) return false;

    if (alpha < 1.0) {
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = prevAlpha * alpha;
      ctx.drawImage(img, x, y, w, h);
      ctx.globalAlpha = prevAlpha;
    } else {
      ctx.drawImage(img, x, y, w, h);
    }
    return true;
  }
}

window.assetManager = new AssetManager();
