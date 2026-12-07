/*
 * 标题画面和菜单
 */
WL.screens = {
  title() {
    return WL.overlay.open(close => {
      const { el, imgEl } = WL.util;
      const fs = el("div", "fullscreen");
      fs.appendChild(imgEl("scenes/playground.jpg", "title-bg"));
      const c = el("div", "title-content");
      c.appendChild(el("div", "title-name", GAME_CONFIG.title));
      c.appendChild(el("div", "title-sub", GAME_CONFIG.subtitle));
      const menu = el("div", "title-menu");
      if (WL.state.hasSave()) {
        const cont = el("button", "btn primary", "继续游戏");
        cont.onclick = () => close("continue");
        menu.appendChild(cont);
      }
      const nw = el("button", "btn" + (WL.state.hasSave() ? "" : " primary"), "新游戏");
      nw.onclick = () => close("new");
      menu.appendChild(nw);
      if (WL.screens.canJump()) {
        const jp = el("button", "btn", "跳转章节（测试用）");
        jp.onclick = () => close("jump");
        menu.appendChild(jp);
      }
      c.appendChild(menu);
      fs.appendChild(c);
      return fs;
    });
  },

  canJump() {
    return GAME_CONFIG.chapterJump && Array.isArray(window.GAME_CHECKPOINTS);
  },

  // 选择要跳到哪一章。回传跳转点 id；“序章”回传 "prologue"；取消回传 null
  jumpMenu() {
    return WL.overlay.panel("跳转章节（测试用）", (box, close) => {
      const { el } = WL.util;
      box.appendChild(el("div", "viewer-caption", "会当作前面的章节都已经玩完，并覆盖现在的存档。"));
      const col = el("div", "title-menu");
      col.style.marginTop = "1em";
      const pro = el("button", "btn", "序章　包裹（新游戏）");
      pro.onclick = () => close("prologue");
      col.appendChild(pro);
      GAME_CHECKPOINTS.forEach(c => {
        const b = el("button", "btn", c.name);
        b.onclick = () => close(c.id);
        col.appendChild(b);
      });
      box.appendChild(col);
    });
  },

  menu() {
    return WL.overlay.panel("菜单", (box, close) => {
      const { el } = WL.util;
      const col = el("div", "title-menu");
      const back = el("button", "btn", "继续");
      back.onclick = () => close(null);
      const title = el("button", "btn", "回到标题（进度已自动保存）");
      title.onclick = () => close("title");
      const restart = el("button", "btn", "从头开始（会清除进度）");
      restart.onclick = () => close("restart");
      col.append(back, title, restart);
      if (WL.screens.canJump()) {
        const jp = el("button", "btn", "跳转章节（测试用，会覆盖进度）");
        jp.onclick = () => close("jump");
        col.appendChild(jp);
      }
      box.appendChild(col);
    });
  }
};
