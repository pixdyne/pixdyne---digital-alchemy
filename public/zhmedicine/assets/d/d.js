/* Version D: the cabinet finder, chapter reveals and the slow drift on photographs. Needs site.js (window.ZH). */
(function () {
  "use strict";
  var Z = window.ZH; if (!Z) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* current page in the navigation */
  var page = document.body.getAttribute("data-page") || "";
  $$("[data-nav]").forEach(function (a) { if (page.indexOf(a.getAttribute("data-nav")) > -1) a.setAttribute("aria-current", "page"); });

  /* the granule names: every one of the 154, as two slow lines the visitor can pause */
  var names = $("[data-names]");
  if (names && Z.C.granules.length && !reduce) {
    var all = Z.C.granules.map(function (g) { return g.n; }), third = Math.ceil(all.length / 3);
    var row = function (list) {
      var r = document.createElement("div"); r.className = "row"; r.setAttribute("aria-hidden", "true");
      for (var k = 0; k < 2; k++) list.forEach(function (n) { var s = document.createElement("span"); s.textContent = n; if (k) s.setAttribute("aria-hidden", "true"); r.appendChild(s); });
      return r;
    };
    names.classList.add("live"); for (var t = 0; t < 3; t++) names.appendChild(row(all.slice(t * third, (t + 1) * third)));
    var pb = $("[data-names-pause]");
    if (pb) {
      pb.hidden = false;
      var label = function (on) { pb.innerHTML = on ? '<span lang="en">Play the list</span><span lang="zh-Hans">继续滚动</span>' : '<span lang="en">Pause the list</span><span lang="zh-Hans">暂停滚动</span>'; };
      pb.addEventListener("click", function () { var on = names.classList.toggle("paused"); pb.setAttribute("aria-pressed", String(on)); label(on); });
    }
  }

  /* 一脉: the lineage line draws itself across the heritage section */
  var vein = $("[data-vein]");
  if (vein && !reduce) {
    var vt = false;
    var drawVein = function () {
      vt = false;
      var r = vein.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.42)));
      vein.style.setProperty("--p", p.toFixed(3));
    };
    window.addEventListener("scroll", function () { if (!vt) { vt = true; requestAnimationFrame(drawVein); } }, { passive: true });
    window.addEventListener("resize", drawVein);
    drawVein();
  }

  /* the cabinet: 24 drawers of commonly dispensed herbs, and a search across all 173 */
  var box = $("[data-drawers]");
  if (box) {
    var DRAWERS = ["b4e70a69", "cd6047a3", "6057f189", "f8f23d43", "88dea074", "63603597", "da161da5", "c9886b69", "1e669db6", "edd19c72", "4d122092", "8f3d2cb9",
      "ef0967d0", "802de0ca", "b97a6f88", "8156b134", "d54e46a6", "427749b9", "3dca67bf", "9b3f3062", "8a636f13", "77ed2af4", "3d6e0de3", "35d571e2"];
    var img = $("[data-stage-img]"), nm = $("[data-stage-name]"), fact = $("[data-stage-fact]"), add = $("[data-stage-add]"), lnk = $("[data-stage-link]");
    var input = $("#find"), msg = $("[data-find-msg]"), current = "cd6047a3";

    var show = function (id) {
      var h = Z.byId[id]; if (!h) return;
      current = id;
      $$("button", box).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-id") === id)); });
      var next = new Image(); next.src = Z.itemImg(h, "lg");
      var apply = function () {
        img.src = next.src; img.alt = h.n + " " + h.p;
        nm.textContent = h.n; fact.textContent = Z.herbFact(h);
        add.setAttribute("data-add", id); lnk.href = "products.html?herb=" + id;
        img.classList.remove("swap");
      };
      if (reduce) { apply(); return; }
      img.classList.add("swap");
      var go = function () { setTimeout(apply, 200); };
      if (next.decode) next.decode().then(go, go); else next.onload = go;
    };

    var draw = function (ids) {
      box.innerHTML = "";
      ids.forEach(function (id) {
        var h = Z.byId[id]; if (!h) return;
        var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-id", id);
        b.setAttribute("aria-pressed", String(id === current));
        b.innerHTML = '<b lang="zh"></b><span></span>';
        b.firstChild.textContent = h.n;
        b.lastChild.textContent = h.p;
        b.addEventListener("click", function () { show(id); });
        box.appendChild(b);
      });
    };
    var say = function (list) {
      var q = input.value.trim();
      if (!q) { msg.textContent = Z.t("Commonly dispensed", "常用药材"); return; }
      if (!list.length) { msg.textContent = Z.t("Not among the raw herbs. It may be stocked as a granule: see the catalogue.", "饮片中暂无此药，可在产品目录的颗粒剂中查找。"); return; }
      msg.textContent = Z.t(list.length + (list.length === 1 ? " herb found" : " herbs found") + (list.length > 24 ? ", showing 24" : ""), "找到 " + list.length + " 味" + (list.length > 24 ? "，显示前 24 味" : ""));
    };
    var refresh = function () {
      var q = input.value.trim();
      if (!q) { draw(DRAWERS); say([]); return; }
      var list = Z.search(q, Z.C.raw);
      draw(list.slice(0, 24).map(function (h) { return h.id; })); say(list);
      if (list[0]) show(list[0].id);
    };
    input.addEventListener("input", refresh);
    document.addEventListener("langchange", function () { say(input.value.trim() ? Z.search(input.value, Z.C.raw) : []); var h = Z.byId[current]; if (h) fact.textContent = Z.herbFact(h); });
    draw(DRAWERS); say([]);
    fact.textContent = Z.herbFact(Z.byId[current]);
  }

  /* photographs drift a little against the scroll */
  var drifters = $$("[data-drift]");
  if (drifters.length && !reduce) {
    var ticking = false;
    var move = function () {
      ticking = false;
      var vh = window.innerHeight;
      drifters.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var d = (r.top + r.height / 2 - vh / 2) * parseFloat(el.getAttribute("data-drift"));
        el.style.translate = "0 " + d.toFixed(1) + "px";
      });
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }
})();
