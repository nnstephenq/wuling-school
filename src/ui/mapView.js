/*
 * 村子地图：用程序画几个地点和连线，回传选中的地点 id
 */
WL.mapView = {
  open(currentPlace) {
    const { el } = WL.util;
    const open = WL.state.data.places;
    return WL.overlay.panel("村子地图", (box, close) => {
      const map = el("div", "map");
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("preserveAspectRatio", "none");
      open.forEach(id => {
        (GAME_PLACES[id].links || []).forEach(l => {
          if (!open.includes(l)) return;
          const a = GAME_PLACES[id], b = GAME_PLACES[l];
          const line = document.createElementNS(NS, "line");
          line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
          line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
          line.setAttribute("stroke", "rgba(232,228,218,0.25)");
          line.setAttribute("stroke-width", "0.4");
          line.setAttribute("stroke-dasharray", "1.2 1");
          svg.appendChild(line);
        });
      });
      map.appendChild(svg);
      // 虚线框起来的区域（例如学校旧址，卫生院就在里面）
      (window.GAME_MAP_AREAS || []).forEach(a => {
        if (a.if && !WL.cond(a.if)) return;
        const box = WL.util.place(el("div", "map-area"), [a.x, a.y, a.w, a.h]);
        box.appendChild(el("div", "map-area-name", a.name));
        map.appendChild(box);
      });
      open.forEach(id => {
        const p = GAME_PLACES[id];
        // label: "above" 时，名字写在圆点上方；默认写在下方。圆点永远正好在 (x, y)
        const above = p.label === "above";
        const n = el("div", "map-node" + (id === currentPlace ? " here" : "") + (above ? " label-above" : ""));
        n.style.left = p.x + "%"; n.style.top = p.y + "%";
        const dot = el("div", "dot");
        const name = el("div", "map-name", p.name + (id === currentPlace ? "（现在）" : ""));
        const why = el("div", "why", p.why);
        if (above) n.append(why, name, dot);
        else n.append(dot, name, why);
        n.onclick = () => close(id);
        map.appendChild(n);
      });
      box.appendChild(map);
    });
  }
};
