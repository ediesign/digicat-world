const SoundEngine = {
  ctx: null,
  enabled: true,
  bgmTimer: null,
  noteIdx: 0,

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  },

  tone(freq, dur = 0.14, type = "square", vol = 0.05, slideTo = null) {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + dur);
    }
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + dur);
  },

  playMeow() {
    // Sintetik suara kucing lembut ("Me-ow!")
    this.tone(520, 0.12, "triangle", 0.08, 780);
    setTimeout(() => this.tone(760, 0.22, "triangle", 0.07, 460), 110);
  },

  playStep() { this.tone(180, 0.04, "sine", 0.02, 120); },
  playClick() { this.tone(660, 0.06, "square", 0.03, 880); },
  playHit() { this.tone(140, 0.12, "sawtooth", 0.07, 55); },
  playHeal() {
    this.tone(523, 0.1, "triangle", 0.05);
    setTimeout(() => this.tone(659, 0.1, "triangle", 0.05), 90);
    setTimeout(() => this.tone(784, 0.18, "triangle", 0.05), 180);
  },

  startBGM() {
    if (this.bgmTimer || !this.enabled) return;
    // Melodi 16-bit tenang (pentatonic sky island vibe)
    const melody = [392, 440, 523, 659, 523, 440, 392, 330, 392, 523, 587, 523, 440, 392, 330, 294];
    this.bgmTimer = setInterval(() => {
      if (!this.enabled) return;
      const n = melody[this.noteIdx % melody.length];
      this.tone(n, 0.35, "triangle", 0.022);
      this.noteIdx++;
    }, 520);
  },

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
};