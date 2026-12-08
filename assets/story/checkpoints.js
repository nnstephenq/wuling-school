/*
 * 测试用：跳转章节
 * 每个跳转点 = 前面的章节都已经玩完的状态。后面的跳转点会自动包含前面所有的东西，
 * 所以只要写“这一章新增了什么”。
 *
 *   name      菜单上显示的名字
 *   scene     跳过去以后在哪个场景
 *   flags     旗标      items  物品      facts  笔记本里已知的事
 *   ask       当前的疑问  solve  已解答的疑问
 *   places    地图上的地点  deductions  已经做过的推理
 *
 * 在 config.js 把 chapterJump 设成 false，就会隐藏这个功能。
 */
window.GAME_CHECKPOINTS = [
  {
    id: "ch1", name: "第一章　回村",
    scene: "village",
    flags: ["ch1", "seen_badge", "seen_photo", "seen_key", "seen_note", "entered:package"],
    items: ["badge", "photo", "key", "note"],
    facts: ["lost", "package"],
    ask: ["q_sender"],
    places: ["village", "home"]
  },
  {
    id: "ch2", name: "第二章　废校",
    scene: "playground",
    flags: ["ch2", "talked_chen", "read_death", "read_diary", "met_ma", "know_clinic",
            "entered:village", "entered:home", "entered:hall"],
    items: ["death_doc"],
    facts: ["zhou_sent", "demolish", "poster", "official", "zhou_janitor", "chest_burn", "clinic", "sender"],
    ask: ["q_why_key"],
    solve: ["q_sender"],
    places: ["hall", "school"],
    deductions: ["sender"]
  },
  {
    id: "ch3", name: "第三章　卫生院",
    scene: "ward",
    flags: ["ch3", "bell_memory", "stair_memory", "entered:playground"],
    items: ["roster", "journal", "bricks"],
    facts: ["ma_duty", "journal", "keybox", "bricks", "basement"],
    ask: ["q_release", "q_he"],
    solve: ["q_where", "q_why_key"],
    places: ["clinic"],
    deductions: ["where"]
  },
  {
    id: "ch4", name: "第四章　地底（夜晚开始）",
    scene: "village",
    flags: ["ch4", "met_he", "he_open", "entered:ward"],
    items: ["office_key", "report", "med_log", "he_cert", "ledger"],
    facts: ["he_confess", "he_phone", "report", "med_log", "ledger", "ma_lied", "bell_key"],
    ask: ["q_checked", "q_tonight"],
    solve: ["q_he", "q_release"],
    deductions: ["alibi"]
  },
  {
    id: "ch4_duty", name: "第四章　值班室（马国栋出现前）",
    scene: "duty_night",
    flags: ["entered:playground_night", "entered:hall_night", "farlight_seen"],
    items: ["chest_key", "zhou_1123", "zhou_1203", "hammer"],
    facts: ["zhou_diary"],
    ask: ["q_down"],
    solve: ["q_tonight"]
  },
  {
    id: "ch4_down", name: "第四章　小黑屋（刚下去）",
    scene: "basement",
    flags: ["ma_met", "entered:duty_night"]
  },
  {
    id: "final", name: "结案（第二天早上，祠堂）",
    scene: "hall_trial",
    flags: ["entered:basement", "trapped", "rescued", "signal", "knock_heard"],
    items: ["found_lang", "bird"],
    facts: ["trapped"],
    solve: ["q_down", "q_escape"]
  },
  {
    id: "final_ghosts", name: "结案（祠堂，已碰到全部怪事，可打出隐藏结局）",
    scene: "hall_trial",
    flags: ["ghost_window", "ghost_song", "ghost_bell", "ghost_steps"]
  }
];
