/*
 * 声音：全部用程序合成，不需要音效文件
 *
 *   环境声（一直在背景播放）：在 scenes.js 的场景里写 ambience: "wind" 等
 *     wind    室外：很低的嗡嗡声（原本的风声太像雨声，已经拿掉）
 *     room    空房间的低沉嗡嗡声
 *     drip    滴水声（地下）
 *     hall    祠堂：低沉的嗡嗡声 + 日光灯的电流声
 *     night   夜里：很低的紧张长音
 *   偶尔一声：场景里写 noises: ["creak", "knock"]，安静时会随机冒出来
 *   剧情里播放：{ sound: "名字" }，名字见下面 play() 里的列表
 *
 * 浏览器规定：玩家点过画面以后才能出声，所以游戏开始时才打开声音。
 */
WL.audio = {
  ctx: null,
  master: null,
  muted: (() => { try { return localStorage.getItem("wuling-muted") === "1"; } catch (e) { return false; } })(),
  ambient: null,     // 现在的环境声
  ambientName: null,
  noiseTimer: null,

  // 玩家第一次点击时调用
  init() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      this.master.connect(this.ctx.destination);
    } catch (e) { this.ctx = null; }
  },

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem("wuling-muted", this.muted ? "1" : "0"); } catch (e) { /* 忽略 */ }
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.ctx.currentTime, 0.1);
    if (this.bgFile) this.bgFile.muted = this.muted;
    if (this.music) this.music.muted = this.muted;
  },

  // config.js 的 sound.effects 里有这个名字，才会播放
  allowed(name) {
    const s = GAME_CONFIG.sound;
    if (!s) return true;
    return (s.effects || []).includes(name);
  },

  // ---------- 小工具 ----------
  noiseBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  },
  noiseSource(seconds, loop) {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer(seconds);
    n.loop = !!loop;
    return n;
  },
  env(gainNode, t, attack, peak, decay) {
    gainNode.gain.setValueAtTime(0.0001, t);
    gainNode.gain.exponentialRampToValueAtTime(peak, t + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  },

  // ---------- 背景声文件（assets/sounds/ 里的真实录音） ----------
  // 场景里写 sound: "amb_hall_day.webm"。用 <audio> 播放，双击打开网页也能用
  bgFile: null,
  bgName: null,
  // volume：这个场景的音量倍数（场景里写 soundVolume，例如 0.5 就是一半）
  setBgFile(name, volume) {
    const cfg = GAME_CONFIG.sound || {};
    if (cfg.files === false) name = null;
    if (name === this.bgName) return;
    const base = cfg.fileVolume === undefined ? 0.3 : cfg.fileVolume;
    const target = Math.min(1, base * (volume === undefined ? 1 : volume));
    const fadeTo = (el, to, ms, done) => {
      const from = el.volume, t0 = Date.now();
      const timer = setInterval(() => {
        const k = Math.min(1, (Date.now() - t0) / ms);
        el.volume = from + (to - from) * k;
        if (k >= 1) { clearInterval(timer); if (done) done(); }
      }, 50);
    };
    if (this.bgFile) { const old = this.bgFile; fadeTo(old, 0, 1200, () => old.pause()); }
    this.bgFile = null;
    this.bgName = name;
    if (!name) return;
    const el = new Audio(GAME_CONFIG.soundRoot + name);
    el.loop = true;
    el.volume = 0;
    el.muted = this.muted;
    el.play().then(() => fadeTo(el, target, 1500)).catch(() => { /* 浏览器还不让出声，就算了 */ });
    this.bgFile = el;
  },

  // ---------- 配乐（叠在背景声上面，和背景声分开） ----------
  // 剧情里写 { music: "music_box.webm" } 播放一次；结局写 music 会循环播放
  music: null,
  musicName: null,
  playMusic(name, loop) {
    const cfg = GAME_CONFIG.sound || {};
    if (cfg.music === false || !name) return;
    if (name === this.musicName && this.music && !this.music.paused) return;
    this.stopMusic(400);
    const el = new Audio(GAME_CONFIG.soundRoot + name);
    el.loop = !!loop;
    el.volume = cfg.musicVolume === undefined ? 0.5 : cfg.musicVolume;
    el.muted = this.muted;
    el.play().catch(() => { /* 浏览器还不让出声，就算了 */ });
    el.onended = () => { if (this.music === el) { this.music = null; this.musicName = null; } };
    this.music = el;
    this.musicName = name;
  },
  stopMusic(ms) {
    const el = this.music;
    this.music = null;
    this.musicName = null;
    if (!el) return;
    const from = el.volume, t0 = Date.now(), dur = ms || 800;
    const timer = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / dur);
      el.volume = from * (1 - k);
      if (k >= 1) { clearInterval(timer); el.pause(); }
    }, 50);
  },

  // ---------- 环境声 ----------
  setAmbience(name, noises) {
    if (!this.ctx) return;
    const cfg = GAME_CONFIG.sound || {};
    if (cfg.ambience === false) name = null;
    if (cfg.noises === false) noises = [];
    if (name !== this.ambientName) {
      if (this.ambient) {
        const old = this.ambient;
        old.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.6);
        setTimeout(() => old.nodes.forEach(n => { try { n.stop(); } catch (e) { /* 已停 */ } }), 2500);
      }
      this.ambient = name ? this.makeAmbience(name) : null;
      this.ambientName = name;
    }
    clearTimeout(this.noiseTimer);
    if (noises && noises.length) this.scheduleNoise(noises);
  },

  makeAmbience(name) {
    const c = this.ctx, t = c.currentTime;
    const out = c.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(1, t + 2);
    out.connect(this.master);
    const nodes = [];

    const wind = (vol) => {
      const n = this.noiseSource(4, true);
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 400; f.Q.value = 0.7;
      const g = c.createGain(); g.gain.value = vol;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.08;
      const lg = c.createGain(); lg.gain.value = 250;
      lfo.connect(lg).connect(f.frequency);
      const lfo2 = c.createOscillator(); lfo2.frequency.value = 0.13;
      const lg2 = c.createGain(); lg2.gain.value = vol * 0.6;
      lfo2.connect(lg2).connect(g.gain);
      n.connect(f).connect(g).connect(out);
      [n, lfo, lfo2].forEach(x => { x.start(); nodes.push(x); });
    };
    const drone = (freq, vol) => {
      [freq, freq * 1.012].forEach(fq => {
        const o = c.createOscillator(); o.type = "sine"; o.frequency.value = fq;
        const g = c.createGain(); g.gain.value = vol;
        o.connect(g).connect(out); o.start(); nodes.push(o);
      });
    };
    const hum = (vol) => {   // 日光灯的电流声
      const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = 100;
      const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 300;
      const g = c.createGain(); g.gain.value = vol;
      o.connect(f).connect(g).connect(out); o.start(); nodes.push(o);
    };

    // 风声（wind）听起来像下雨、太吵，已经不用了；室外场景改成很低的嗡嗡声
    if (name === "wind") drone(48, 0.035);
    if (name === "room") drone(55, 0.05);
    if (name === "hall") { drone(60, 0.04); hum(0.025); }
    if (name === "night") drone(41, 0.07);
    if (name === "drip") { drone(36, 0.08); this.dripLoop(out, nodes); }
    return { gain: out, nodes };
  },

  dripLoop(out, nodes) {
    const tick = () => {
      if (!this.ambient || this.ambient.gain !== out) return;
      this.playDrip(out);
      setTimeout(tick, 1200 + Math.random() * 3000);
    };
    setTimeout(tick, 800);
  },
  playDrip(out) {
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(1400 + Math.random() * 600, t);
    o.frequency.exponentialRampToValueAtTime(500, t + 0.08);
    this.env(g, t, 0.003, 0.12, 0.15);
    o.connect(g).connect(out || this.master); o.start(t); o.stop(t + 0.2);
  },

  // 安静时随机冒出一声
  scheduleNoise(list) {
    this.noiseTimer = setTimeout(() => {
      if (!WL.game.busy) this.play(list[Math.floor(Math.random() * list.length)], 0.5);
      this.scheduleNoise(list);
    }, 14000 + Math.random() * 16000);
  },

  // ---------- 一次性的声音 ----------
  play(name, vol) {
    if (!this.allowed(name)) return;
    // config.js 的 sound.effectFiles 里有对应的声音文件，就播放文件（真实录音），否则用程序合成
    const cfg = GAME_CONFIG.sound || {};
    const file = (cfg.effectFiles || {})[name];
    if (file) {
      const el = new Audio(GAME_CONFIG.soundRoot + file);
      el.volume = Math.min(1, (cfg.effectVolume === undefined ? 0.5 : cfg.effectVolume) * (vol === undefined ? 1 : vol));
      el.muted = this.muted;
      el.play().catch(() => { /* 浏览器还不让出声，就算了 */ });
      return;
    }
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const out = c.createGain(); out.gain.value = vol === undefined ? 1 : vol; out.connect(this.master);

    if (name === "creak") {           // 木板吱呀
      const o = c.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(180, t); o.frequency.linearRampToValueAtTime(120 + Math.random() * 80, t + 0.9);
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 6;
      const g = c.createGain(); this.env(g, t, 0.15, 0.25, 0.9);
      o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 1.2);
    }
    if (name === "knock") {           // 咚、咚、咚
      [0, 0.45, 0.9].forEach(d => this.thump(out, t + d, 90, 0.6));
    }
    if (name === "footsteps") {       // 一串脚步声，越来越近
      for (let i = 0; i < 6; i++) this.step(out, t + i * 0.55, 0.15 + i * 0.12);
    }
    if (name === "footsteps_far") {   // 跟着你的脚步声
      for (let i = 0; i < 4; i++) this.step(out, t + i * 0.6, 0.18);
    }
    if (name === "heartbeat") {
      for (let i = 0; i < 6; i++) { this.thump(out, t + i * 0.85, 55, 0.9); this.thump(out, t + i * 0.85 + 0.22, 50, 0.6); }
    }
    if (name === "whoosh") {          // 一阵风（蜡烛熄灭）
      const n = this.noiseSource(1.5);
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.6);
      const g = c.createGain(); this.env(g, t, 0.2, 0.5, 1);
      n.connect(f).connect(g).connect(out); n.start(t);
    }
    if (name === "bell") {            // 铜钟“当”的一声
      [220, 552, 868, 1210].forEach((fq, i) => {
        const o = c.createOscillator(); o.frequency.value = fq;
        const g = c.createGain(); this.env(g, t, 0.005, 0.3 / (i + 1), 4 - i * 0.6);
        o.connect(g).connect(out); o.start(t); o.stop(t + 4.5);
      });
    }
    if (name === "static") {          // 电话听筒里的沙沙声
      const n = this.noiseSource(3);
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2000; f.Q.value = 0.5;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.3); g.gain.setValueAtTime(0.15, t + 2.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
      const lfo = c.createOscillator(); lfo.frequency.value = 0.4;   // 像呼吸一样起伏
      const lg = c.createGain(); lg.gain.value = 0.1;
      lfo.connect(lg).connect(g.gain);
      n.connect(f).connect(g).connect(out); n.start(t); lfo.start(t); lfo.stop(t + 3);
    }
    if (name === "slam") this.thump(out, t, 70, 1.4, 1.2);
    if (name === "click") {           // 手电筒开关
      const n = this.noiseSource(0.05);
      const g = c.createGain(); this.env(g, t, 0.001, 0.4, 0.04);
      n.connect(g).connect(out); n.start(t);
    }
    if (name === "drip") this.playDrip(out);
  },

  thump(out, t, freq, vol, len) {
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(freq * 1.6, t); o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.15);
    this.env(g, t, 0.005, vol, len || 0.25);
    o.connect(g).connect(out); o.start(t); o.stop(t + (len || 0.25) + 0.1);
  },
  step(out, t, vol) {
    const c = this.ctx;
    this.thump(out, t, 80, vol * 0.8, 0.12);
    const n = this.noiseSource(0.15);
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
    const g = c.createGain(); this.env(g, t, 0.005, vol * 0.5, 0.12);
    n.connect(f).connect(g).connect(out); n.start(t);
  }
};
