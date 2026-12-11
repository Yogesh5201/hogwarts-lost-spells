/**
 * HOGWARTS: THE LOST SPELLS - Premium Polyphonic Web Audio Engine
 * Features a multi-voice magical wizarding soundtrack:
 * - Castle Theme: Polyphonic celesta arpeggios + warm medieval string pad chords
 * - Boss Theme: Driving dramatic timpani percussion + sinister brass stabs
 * - Master sound effects: spell swooshes, crystal shields, fireballs, and impacts
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.ambientGain = null;
    this.masterVolume = 0.8;
    this.sfxVolume = 0.8;
    this.musicVolume = 0.45;
    this.ambientVolume = 0.5;
    this.muted = false;
    this.musicPlaying = false;
    this.musicTimer = null;
    this.currentTrack = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.sfxGain.gain.value = this.sfxVolume;
      this.musicGain.gain.value = this.musicVolume;
      this.ambientGain.gain.value = this.ambientVolume;

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('AudioContext failed to initialize:', e);
    }
  }

  ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  applySettings(settingsAudio) {
    if (!settingsAudio) return;
    this.masterVolume = Math.max(0, Math.min(1, settingsAudio.masterVolume !== undefined ? settingsAudio.masterVolume : 0.8));
    this.sfxVolume = Math.max(0, Math.min(1, settingsAudio.sfxVolume !== undefined ? settingsAudio.sfxVolume : 0.8));
    this.musicVolume = Math.max(0, Math.min(1, settingsAudio.musicVolume !== undefined ? settingsAudio.musicVolume : 0.45));
    this.ambientVolume = Math.max(0, Math.min(1, settingsAudio.ambientVolume !== undefined ? settingsAudio.ambientVolume : 0.5));
    this.muted = !!settingsAudio.muted;

    if (this.masterGain) this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
    if (this.musicGain) this.musicGain.gain.value = this.musicVolume;
    if (this.ambientGain) this.ambientGain.gain.value = this.ambientVolume;
  }

  setMasterVolume(val) {
    this.masterVolume = Math.max(0, Math.min(1, val));
    if (this.masterGain) this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicGain) this.musicGain.gain.value = this.musicVolume;
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
  }

  setAmbientVolume(val) {
    this.ambientVolume = Math.max(0, Math.min(1, val));
    if (this.ambientGain) this.ambientGain.gain.value = this.ambientVolume;
  }

  setVolume(sfx, music) {
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    this.musicVolume = Math.max(0, Math.min(1, music));
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
    if (this.musicGain) this.musicGain.gain.value = this.musicVolume;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.masterVolume, this.ctx ? this.ctx.currentTime : 0);
    }
    return this.muted;
  }

  playSampleSound() {
    this.ensureContext();
    this.playSpellCast('expelliarmus');
  }

  // --- SOUND EFFECTS ---
  playSpellCast(spellId) {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    switch (spellId) {
      case 'incendio':
      case 'confringo':
      case 'bombarda': {
        // Deep fiery roar and flame crackle
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.4);
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }

      case 'expelliarmus': {
        // Scarlet disarming whoosh & electric snap
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.28);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }

      case 'protego': {
        // Crystalline shield resonance
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(990, now + 0.35);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.55);
        break;
      }

      case 'patronum': {
        // Radiant multi-tone ethereal choir chord
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.05);
          gain.gain.setValueAtTime(0.2, now + idx * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.9);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now + idx * 0.05);
          osc.stop(now + idx * 0.05 + 0.9);
        });
        break;
      }

      case 'avadakedavra': {
        // Lethal emerald thunder crack
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(850, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.65);
        gain.gain.setValueAtTime(0.55, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.65);
        break;
      }

      default: {
        // Wand zap
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.22);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      }
    }
  }

  playImpact(isCritical = false) {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isCritical ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(isCritical ? 360 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.18);
    gain.gain.setValueAtTime(isCritical ? 0.45 : 0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playShieldReflect() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1300, now);
    osc.frequency.exponentialRampToValueAtTime(750, now + 0.25);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playPlayerHurt() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.25);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playCoin() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [1046.5, 1318.51].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.25, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.18);
    });
  }

  playMenuSelect() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08); // A5
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playMenuHover() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  playChestOpen() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.28, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.4);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.4);
    });
  }

  playDash() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.2);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playVictory() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const fanfare = [
      { f: 523.25, t: 0, d: 0.18 },
      { f: 659.25, t: 0.2, d: 0.18 },
      { f: 783.99, t: 0.4, d: 0.25 },
      { f: 1046.5, t: 0.7, d: 0.6 }
    ];
    fanfare.forEach(note => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, now + note.t);
      gain.gain.setValueAtTime(0.35, now + note.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.t + note.d);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + note.t);
      osc.stop(now + note.t + note.d);
    });
  }

  playDefeat() {
    this.ensureContext();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [320, 270, 230, 160].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.25);
      gain.gain.setValueAtTime(0.3, now + idx * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.25 + 0.4);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.25);
      osc.stop(now + idx * 0.25 + 0.4);
    });
  }

  // --- POLYPHONIC WIZARDING SOUNDTRACK ---
  startMusic(track = 'castle') {
    this.ensureContext();
    if (this.currentTrack === track && this.musicPlaying) return;
    this.stopMusic();
    this.currentTrack = track;
    this.musicPlaying = true;
    this._playMusicLoop();
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playMusicLoop() {
    if (!this.musicPlaying || !this.ctx || this.muted) {
      if (this.musicPlaying) {
        this.musicTimer = setTimeout(() => this._playMusicLoop(), 1000);
      }
      return;
    }

    const now = this.ctx.currentTime;
    let loopDuration = 8.0;

    if (this.currentTrack === 'boss') {
      // Thunderous Boss Battle: Timpani drums + brass minor stabs
      const bassRhythm = [98, 98, 110, 98, 123, 110, 98, 87];
      bassRhythm.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.35);
        gain.gain.setValueAtTime(0.22, now + i * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.35 + 0.3);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now + i * 0.35);
        osc.stop(now + i * 0.35 + 0.3);
      });

      // Piercing high brass arpeggio
      const brassStabs = [392, 440, 523.25, 493.88];
      brassStabs.forEach((bf, bi) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bf, now + bi * 0.7);
        gain.gain.setValueAtTime(0.18, now + bi * 0.7);
        gain.gain.exponentialRampToValueAtTime(0.001, now + bi * 0.7 + 0.5);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now + bi * 0.7);
        osc.stop(now + bi * 0.7 + 0.5);
      });

      loopDuration = 2.8;
    } else {
      // Hogwarts Castle Exploration Theme:
      // Voice 1: Enchanting Celesta (Hedwig's mystery feel)
      const celestaNotes = [
        { f: 493.88, t: 0.0, d: 0.8 },  // B4
        { f: 659.25, t: 0.8, d: 0.7 },  // E5
        { f: 783.99, t: 1.5, d: 0.6 },  // G5
        { f: 739.99, t: 2.1, d: 0.8 },  // F#5
        { f: 659.25, t: 2.9, d: 0.9 },  // E5
        { f: 987.77, t: 3.8, d: 0.8 },  // B5
        { f: 880.00, t: 4.8, d: 0.9 },  // A5
        { f: 739.99, t: 5.7, d: 0.8 },  // F#5
        { f: 659.25, t: 6.5, d: 1.2 }   // E5 resolve
      ];

      celestaNotes.forEach(note => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note.f, now + note.t);
        gain.gain.setValueAtTime(0.18, now + note.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + note.t + note.d);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now + note.t);
        osc.stop(now + note.t + note.d);
      });

      // Voice 2: Warm Medieval String Pad (E minor / B minor sustained harmonies)
      const chords = [
        { freqs: [164.81, 196.00, 246.94], start: 0.0, dur: 3.8 }, // E minor pad
        { freqs: [123.47, 185.00, 220.00], start: 3.8, dur: 4.0 }  // B minor / D pad
      ];

      chords.forEach(ch => {
        ch.freqs.forEach(freq => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + ch.start);
          gain.gain.setValueAtTime(0.05, now + ch.start);
          gain.gain.linearRampToValueAtTime(0.09, now + ch.start + 1.0);
          gain.gain.exponentialRampToValueAtTime(0.001, now + ch.start + ch.dur);
          osc.connect(gain);
          gain.connect(this.musicGain);
          osc.start(now + ch.start);
          osc.stop(now + ch.start + ch.dur);
        });
      });

      loopDuration = 8.0;
    }

    this.musicTimer = setTimeout(() => {
      this._playMusicLoop();
    }, loopDuration * 1000);
  }
}

window.soundEngine = new SoundEngine();
