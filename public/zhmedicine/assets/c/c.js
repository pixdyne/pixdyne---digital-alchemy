/* Version C: the letterpress handbill. Bands are set to fill the measure, the search prints its results
   as bands on the bill, and an added herb takes a solid red overprint. Uses site.js (window.ZH) for the
   catalogue, the language and the order slip. */
(function () {
  "use strict";
  var Z = window.ZH; if (!Z) return;
  var t = Z.t, C = Z.C;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* every band fills its full measure, as wood type is locked up edge to edge */
  function visibleChild(el) {
    var want = Z.lang() === "zh" ? "zh-Hans" : "en";
    return el.querySelector('[lang="' + want + '"]') || el;
  }
  function fit() {
    $$("[data-fit]").forEach(function (el) {
      var inner = visibleChild(el);
      var measure = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) - parseFloat(getComputedStyle(el).paddingRight);
      if (!measure) return;
      el.style.fontSize = "100px";
      var range = document.createRange(); range.selectNodeContents(inner);
      var w = range.getBoundingClientRect().width;
      if (!w) return;
      var max = el.classList.contains("foot-name") ? 320 : 220;
      el.style.fontSize = Math.min(max, Math.floor(100 * measure / w * 0.995)) + "px";
    });
  }
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(fit, 80); });
  document.addEventListener("langchange", function () { fit(); paintAdds(); });

  /* ink states on every add button: outline = available, solid overprint = on the slip */
  function paintAdds() {
    var on = {}; (Z.getSlip ? Z.getSlip() : []).forEach(function (r) { on[r.id] = r.n; });
    $$("[data-add]").forEach(function (b) {
      var id = b.getAttribute("data-add"), n = on[id];
      var was = b.classList.contains("in-slip");
      b.classList.toggle("in-slip", !!n);
      var label = n ? t("On slip ×" + n, "已加入 ×" + n) : t("Add", "加入");
      b.textContent = label;
      b.setAttribute("aria-label", (n ? t("Add another pack of ", "再加一包 ") : t("Add to order slip: ", "加入订药单：")) + (b.getAttribute("data-name") || ""));
      if (n && !was && !reduce && b.animate) {
        // one press: the overprint lands
        b.animate([{ transform: "scale(1.18)", opacity: 0.6 }, { transform: "scale(1)", opacity: 1 }], { duration: 220, easing: "cubic-bezier(.3,1.5,.5,1)" });
      }
    });
  }
  // give the static line-up buttons their herb name for screen readers
  $$(".act").forEach(function (li) { var b = $(".add", li), zh = $(".act-zh", li), en = $(".act-en", li); if (b) b.setAttribute("data-name", (zh ? zh.textContent : "") + " " + (en ? en.textContent : "")); });
  document.addEventListener("slipchange", paintAdds);
  paintAdds();

  /* the search on the bill: results print as bands */
  var input = $("#find"), hits = $("#hits");
  if (input && hits) {
    var run = function () {
      var q = input.value.trim(); hits.innerHTML = "";
      // with nothing typed, the bill shows three herbs most clinics restock, so the mechanism is visible at once
      var list = q ? Z.search(q, C.raw).concat(Z.search(q, C.granules)).slice(0, 5) : ["b4e70a69", "cd6047a3", "88dea074"].map(function (id) { return Z.byId[id]; });
      hits.classList.toggle("suggested", !q);
      if (!list.length) {
        var li = document.createElement("li"); li.className = "none";
        li.textContent = t("Not on our bill yet. Write to sales and we can source it.", "药单上暂无此药，可写信给销售部代为采购。");
        hits.appendChild(li); return;
      }
      list.forEach(function (h) {
        var li = document.createElement("li");
        var img = document.createElement("img"); img.alt = ""; img.width = 48; img.height = 48; img.loading = "lazy"; img.src = Z.itemImg(h, "sm");
        var nm = document.createElement("span"); nm.className = "nm";
        nm.textContent = h.n;
        var small = document.createElement("small");
        small.textContent = h.kind === "raw" ? h.p + (h.t && h.t.length ? " · " + Z.tagText(h) : "") : t("granules", "颗粒");
        nm.appendChild(small);
        var b = document.createElement("button"); b.type = "button"; b.className = "add";
        b.setAttribute("data-add", h.id); b.setAttribute("data-name", h.n + " " + (h.p || ""));
        li.appendChild(img); li.appendChild(nm); li.appendChild(b);
        hits.appendChild(li);
      });
      paintAdds();
    };
    input.addEventListener("input", run);
    run();
    document.addEventListener("langchange", run);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); var first = $(".add", hits); if (first) first.click(); }
    });
  }
})();
