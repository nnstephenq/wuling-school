/*
 * 人物：说话时显示的名字和立绘
 * portrait 填 assets/images/ 下面的路径；不填就只显示名字
 */
window.GAME_CHARACTERS = {
  me:         { name: "我" },
  chen_yi:    { name: "陈姨",   portrait: "characters/chen_yi.png" },
  ma_guodong: { name: "马国栋", portrait: "characters/ma_guodong.png" },
  // 夜里的马国栋：人已经出现在场景里了，所以说话时不再显示立绘
  ma_dark:    { name: "马国栋" },
  he_xiulan:  { name: "何医生", portrait: "characters/he_xiulan.png" },
  villagers:  { name: "守灵的村民" }
};
