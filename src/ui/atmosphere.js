/*
 * 场景气氛：雾、灰尘、镜头呼吸、灯光闪烁、手电筒熄灭、环境声
 * 在 scenes.js 的场景里写：
 *   fog: 0.5          雾的浓度（0 到 1）
 *   dust: true        空气里飘着灰尘
 *   lights: "flicker" 坏掉的灯，画面会不时暗一下
 *   ambience: "wind"  环境声（见 src/core/audio.js）
 *   noises: ["creak"] 安静时偶尔冒出的声音
 * 夜晚场景（night: true）的手电筒会偶尔熄灭一下。
 */
WL.atmosphere = {
  timers: [],
  dustAnim: null,

  clear() {
    this.timers.forEach(t => clearTimeout(t));
    this.timers = [];
    if (this.dustAnim) cancelAnimationFrame(this.dustAnim);
    this.dustAnim = null;
  },

  apply(root, s) {
    this.clear();
    const { el } = WL.util;

    // 镜头呼吸：整个画面极轻微地晃动
    root.classList.add("breathing");

    // 雾：两层，往不同方向慢慢飘
    if (s.fog) {
      ["fog-a", "fog-b"].forEach(c => {
        const f = el("div", "fog " + c);
        f.style.opacity = s.fog;
        root.appendChild(f);
      });
    }

    // 灰尘
    if (s.dust) this.dust(root, s.night);

    // 坏掉的灯：不时暗一下
    if (s.lights === "flicker") {
      const d = el("div", "light-flicker");
      root.appendChild(d);
      const loop = () => {
        d.classList.add("on");
        this.timers.push(setTimeout(() => d.classList.remove("on"), 80 + Math.random() * 220));
        this.timers.push(setTimeout(loop, 1500 + Math.random() * 5000));
      };
      this.timers.push(setTimeout(loop, 1000));
    }

    // 夜里：手电筒偶尔熄灭（马国栋出现以后更频繁）
    if (s.night) {
      const loop = () => {
        const fl = root.querySelector(".flashlight");
        if (fl && !WL.game.busy) {
          fl.classList.add("dead");
          WL.audio.play("click", 0.5);
          this.timers.push(setTimeout(() => { fl.classList.remove("dead"); WL.audio.play("click", 0.5); }, 300 + Math.random() * 1200));
        }
        const often = WL.state.has("ma_met");
        this.timers.push(setTimeout(loop, (often ? 9000 : 18000) + Math.random() * 12000));
      };
      this.timers.push(setTimeout(loop, 7000 + Math.random() * 6000));
    }

    WL.audio.setAmbience(s.ambience || null, s.noises || []);
    WL.audio.setBgFile(s.sound || null, s.soundVolume);
  },

  dust(root, night) {
    const cv = WL.util.el("canvas", "dust");
    root.appendChild(cv);
    const ctx = cv.getContext("2d");
    const parts = Array.from({ length: 45 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.00012, vy: -0.00004 - Math.random() * 0.0001, a: 0.15 + Math.random() * 0.35
    }));
    const draw = () => {
      if (!cv.isConnected) return;
      if (cv.width !== cv.clientWidth) cv.width = cv.clientWidth;
      if (cv.height !== cv.clientHeight) cv.height = cv.clientHeight;
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        ctx.fillStyle = `rgba(230,225,210,${night ? p.a * 0.6 : p.a})`;
        ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * w / 900, 0, Math.PI * 2); ctx.fill();
      });
      this.dustAnim = requestAnimationFrame(draw);
    };
    draw();
  }
};
