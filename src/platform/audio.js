const SFX = {
  ctx: null, muted: false,
  init() {
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  },
  tone(freq, dur = 0.12, type = "sine", vol = 0.14, delay = 0) {
    if (this.muted) return;
    this.init(); if (!this.ctx) return;
    const t = this.ctx.currentTime + delay, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(this.ctx.destination); osc.start(t); osc.stop(t + dur);
  },
  click() { this.tone(620, 0.06, "triangle", 0.1); },
  plant() { this.tone(420, 0.08, "sine", 0.12); this.tone(580, 0.1, "sine", 0.12, 0.06); },
  harvest() { this.tone(780, 0.09, "triangle", 0.14); this.tone(1040, 0.14, "sine", 0.14, 0.07); this.tone(1320, 0.18, "sine", 0.12, 0.14); },
  levelUp() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, "triangle", 0.15, i * 0.09)); },
  hit() { this.tone(180, 0.12, "sawtooth", 0.13); this.tone(110, 0.14, "square", 0.1, 0.05); },
  buy() { this.tone(880, 0.08, "sine", 0.13); this.tone(1174, 0.16, "triangle", 0.14, 0.08); }
};


const BGM = {
  audio: null,
  muted: false,
  started: false,
  init() {
    if (this.audio || !ASSET_DATA.bgm_kvtm) return;
    const a = new Audio(ASSET_DATA.bgm_kvtm);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0.45;
    this.audio = a;
    this.syncBtn();
    // Try immediate autoplay; if browser blocks before user gesture, unlock on first click/tap/key
    const tryPlay = () => {
      if (this.muted || !this.audio) return;
      const p = this.audio.play();
      if (p && typeof p.then === "function") {
        p.then(() => { this.started = true; }).catch(() => {});
      } else {
        this.started = true;
      }
    };
    tryPlay();
    const unlock = () => {
      if (!this.muted && this.audio && this.audio.paused) tryPlay();
      if (this.started || this.muted) {
        window.removeEventListener("pointerdown", unlock, true);
        window.removeEventListener("keydown", unlock, true);
      }
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
  },
  setMuted(m) {
    this.muted = !!m;
    if (!this.audio) this.init();
    if (this.audio) {
      if (this.muted) {
        this.audio.pause();
      } else {
        const p = this.audio.play();
        if (p && typeof p.then === "function") p.then(() => { this.started = true; }).catch(() => {});
      }
    }
    this.syncBtn();
  },
  syncBtn() {
    const btn = document.getElementById("btn-sound");
    if (!btn) return;
    btn.style.opacity = this.muted ? "0.48" : "1";
    btn.style.filter = this.muted ? "grayscale(0.95)" : "";
    btn.title = this.muted ? "Bật nhạc nền & âm thanh" : "Tắt nhạc nền & âm thanh";
  }
};

