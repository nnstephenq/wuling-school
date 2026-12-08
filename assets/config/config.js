/*
 * 全局设定
 * 用记事本打开就能改，保存时编码选 UTF-8，改完按 F5 刷新。
 */
window.GAME_CONFIG = {
  title: "雾岭小学",
  subtitle: "二十年前的那场大火之后，弟弟再也没有回来",

  // 图片文件夹（相对于 index.html）
  imageRoot: "assets/images/",

  // 存档放在浏览器里的名字。改了这个名字，旧存档就读不到了
  saveKey: "wuling-school-save-v1",

  // 一开始就在地图上的地点
  startPlaces: ["village", "home"],

  // 调试用：设成 true，所有可点击的地方都会显示虚线框（对齐热区时用）
  showHotspots: false,

  // 打字效果的速度（每个字几毫秒）。设成 0 就一次显示整句
  typeSpeed: 28,

  // 声音开关
  //   ambience  程序合成的环境声（嗡嗡声、电流声）。已经换成真实录音，所以关掉
  //   noises    安静时偶尔冒出来的声音（场景里写 noises: [...]），只会播放 effects 列表里有的
  //   effects   音效，只播放写在这个列表里的。可以加的名字：
  //     "ma_stinger"   马国栋突然出现时的惊吓音效（真实录音）
  //     "kid_stinger"  相框倒影里出现小孩时的惊吓音效
  //     "footsteps"    手电筒熄灭后越来越近的脚步声
  //     "bell" 铜钟  "creak" 木头吱呀  "metal_bang" 铁皮被风吹动
  //     "dog_far" 远处的狗叫  "steps_above" 头顶的脚步声  "knock" 墙里的敲击（这六个用真实录音）
  //     "heartbeat" 心跳  "slam" 盖板关上  "whoosh" 风吹灭蜡烛
  //     "static" 电话里的沙沙声  "knock" 敲击  "click" 手电筒开关
  //     "footsteps_far" 跟着你的脚步声  "drip" 滴水
  sound: {
    ambience: false,
    noises: true,
    effects: ["ma_stinger", "bell", "creak", "metal_bang", "dog_far", "steps_above", "knock"],
    // 用真实录音播放的音效（assets/sounds/ 里的文件）；没写在这里的就用程序合成
    effectFiles: {
      ma_stinger: "sfx_ma_stinger.webm",
      bell: "sfx_bell_toll.webm",
      creak: "sfx_creak.webm",
      metal_bang: "sfx_metal_bang.webm",
      dog_far: "sfx_dog_far.webm",
      steps_above: "sfx_steps_above.webm",
      knock: "sfx_knock.webm"
    },
    effectVolume: 0.5,   // 音效音量，0 到 1
    // 真实录音的背景声（assets/sounds/ 里的文件，在 scenes.js 的场景里写 sound: "文件名"）
    files: true,
    fileVolume: 0.3,     // 背景声音量，0 到 1
    // 配乐（八音盒、结局的钢琴）
    music: true,
    musicVolume: 0.5     // 配乐音量，0 到 1
  },

  // 声音文件夹（相对于 index.html）
  soundRoot: "assets/sounds/",

  // 测试用：标题画面和菜单里显示“跳转章节”。正式发布前改成 false
  // 各章节的跳转点写在 assets/story/checkpoints.js
  chapterJump: true
};
