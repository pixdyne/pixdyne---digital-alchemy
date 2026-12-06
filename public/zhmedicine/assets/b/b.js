/* Version B: the prescription slip on the home page. It is a view of the same order slip site.js keeps
   (window.ZH), so a herb written here also appears in the drawer, the cabinet and the email. */
(function () {
  "use strict";
  var Z = window.ZH; if (!Z) return;
  var t = Z.t, C = Z.C;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* dates, written by hand and stamped */
  var d = new Date(), pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var today = d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate());
  $$("[data-today]").forEach(function (el) { el.textContent = today; });
  $$("[data-today-stamp]").forEach(function (el) { el.textContent = today; });

  var chop = $(".chop"); if (chop && !reduce) chop.classList.add("thump");

  var sheet = $("[data-sheet]"); if (!sheet) return;
  var linesEl = $("[data-lines]"), input = $("#w"), sugg = $("#sugg"), nextNo = $("[data-next-no]"), blanks = $("[data-blanks]");
  var clipImg = $("[data-clip-img]"), clipCap = $("[data-clip-cap]"), clip = $("[data-clip]"), msg = $("[data-sheet-msg]");
  var clinic = $("#clinic"), received = $("[data-received]");
  var CKEY = "zh-clinic";
  try { clinic.value = localStorage.getItem(CKEY) || ""; } catch (e) {}
  clinic.addEventListener("input", function () { try { localStorage.setItem(CKEY, clinic.value); } catch (e) {} });

  // a shorter hint where the line is narrow (it is cut off on a phone otherwise)
  var narrow = window.matchMedia("(max-width: 640px)");
  function hint() { if (narrow.matches) input.placeholder = t("黄芪 or huangqi", "黄芪 或 huangqi"); }
  hint(); document.addEventListener("langchange", function () { setTimeout(hint, 0); });
  if (narrow.addEventListener) narrow.addEventListener("change", function () { input.placeholder = input.getAttribute("data-ph-" + Z.lang()); hint(); });

  function kind() { var r = $('input[name="kind"]:checked'); return r ? r.value : "raw"; }
  function pool() { return kind() === "granules" ? C.granules : C.raw; }

  /* the stapled photo shows the herb most recently written */
  function staple(it) {
    if (!it) return;
    clipImg.src = Z.itemImg(it, "sm");
    clipImg.alt = it.kind === "raw" ? it.n + " " + it.p : Z.itemTitle(it);
    clipCap.textContent = it.kind === "raw" ? it.n + " " + it.p : Z.itemTitle(it);
    if (!reduce && clip.animate) clip.animate([{ transform: "rotate(9deg) translateY(-14px)", opacity: 0.4 }, { transform: "rotate(2.4deg)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.3,1.4,.5,1)" });
  }

  /* lines on the slip */
  var shown = {};
  function render() {
    var items = Z.getSlip ? Z.getSlip() : [];
    linesEl.innerHTML = "";
    var fresh = null;
    items.forEach(function (row, i) {
      var it = Z.byId[row.id]; if (!it) return;
      var li = document.createElement("li");
      var tg = it.kind === "raw" ? Z.tagText(it) : "";
      li.innerHTML = '<span class="no">' + (i + 1) + '</span><span class="entry"><span class="hand"></span><span class="py"></span>' + (tg ? '<span class="tag"></span>' : "") + "</span>" +
        '<span class="qty"><button type="button" data-d="-1"></button><span class="hand"></span><button type="button" data-d="1"></button></span>';
      $(".entry .hand", li).textContent = it.kind === "raw" ? it.n : Z.itemTitle(it);
      $(".py", li).textContent = it.kind === "raw" ? it.p : it.kind === "bead" ? "Herb Sense " + it.c : t("granules", "颗粒");
      if (tg) $(".tag", li).textContent = tg;
      $(".qty .hand", li).textContent = "×" + row.n + " " + t(row.n > 1 ? "packs" : "pack", "包");
      var minus = $('[data-d="-1"]', li), plus = $('[data-d="1"]', li);
      minus.textContent = "−"; plus.textContent = "+";
      minus.setAttribute("aria-label", t("One pack less of ", "减少一包 ") + (it.n));
      plus.setAttribute("aria-label", t("One pack more of ", "增加一包 ") + (it.n));
      minus.addEventListener("click", function () { Z.addToSlip(row.id, -1); });
      plus.addEventListener("click", function () { Z.addToSlip(row.id, 1); });
      if (!shown[row.id]) { li.classList.add("ink-in"); fresh = it; }
      linesEl.appendChild(li);
    });
    shown = {}; items.forEach(function (r) { shown[r.id] = 1; });
    nextNo.textContent = items.length + 1;
    var nBlank = Math.max(1, 6 - items.length - 1);
    blanks.innerHTML = new Array(nBlank + 1).join("<span></span>");
    if (fresh) staple(fresh);
  }
  document.addEventListener("slipchange", function () { render(); });
  document.addEventListener("langchange", render);
  // first paint: show what is already on the slip without replaying the ink
  (Z.getSlip ? Z.getSlip() : []).forEach(function (r) { shown[r.id] = 1; });
  render();

  /* writing: suggestions as you type, arrows to choose, Enter to write the line */
  var hits = [], active = -1;
  function closeSugg() { sugg.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); active = -1; }
  function paintActive() {
    $$("li", sugg).forEach(function (li, i) { li.setAttribute("aria-selected", String(i === active)); });
    if (active >= 0) input.setAttribute("aria-activedescendant", "sg-" + active);
  }
  function suggest() {
    var q = input.value.trim();
    if (!q) { closeSugg(); return; }
    hits = Z.search(q, pool()).slice(0, 8);
    sugg.innerHTML = "";
    if (!hits.length) {
      var other = Z.search(q, kind() === "raw" ? C.granules : C.raw).length;
      sugg.innerHTML = '<li class="none" role="option" aria-disabled="true"></li>';
      sugg.firstChild.textContent = other
        ? t("Not in this list. Switch the type to " + (kind() === "raw" ? "granules" : "raw herbs") + ".", "这一类里没有，请把类别切换为" + (kind() === "raw" ? "颗粒" : "饮片") + "。")
        : t("Not in our cabinet yet. Write to sales and we can source it.", "药柜暂无此药，可写信给销售部代为采购。");
      sugg.hidden = false; input.setAttribute("aria-expanded", "true"); active = -1; return;
    }
    hits.forEach(function (h, i) {
      var li = document.createElement("li");
      li.id = "sg-" + i; li.setAttribute("role", "option");
      var tg = h.kind === "raw" ? Z.tagText(h) : "";
      li.innerHTML = '<span class="hand"></span><span class="py"></span>' + (tg ? '<span class="tag"></span>' : "");
      $(".hand", li).textContent = h.kind === "raw" ? h.n : h.n;
      $(".py", li).textContent = h.kind === "raw" ? h.p : t("granules", "颗粒");
      if (tg) $(".tag", li).textContent = tg;
      li.addEventListener("mousedown", function (e) { e.preventDefault(); write(h); });
      sugg.appendChild(li);
    });
    active = 0; paintActive();
    sugg.hidden = false; input.setAttribute("aria-expanded", "true");
  }
  function write(h) {
    Z.addToSlip(h.id, 1);
    input.value = ""; closeSugg(); input.focus();
    msg.textContent = ""; msg.classList.remove("err");
    sheet.classList.remove("carbon"); received.classList.remove("on");
  }
  input.addEventListener("input", suggest);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" && hits.length) { e.preventDefault(); active = (active + 1) % hits.length; paintActive(); }
    else if (e.key === "ArrowUp" && hits.length) { e.preventDefault(); active = (active - 1 + hits.length) % hits.length; paintActive(); }
    else if (e.key === "Enter") { e.preventDefault(); if (!sugg.hidden && hits[active]) write(hits[active]); }
    else if (e.key === "Escape") closeSugg();
  });
  input.addEventListener("blur", function () { setTimeout(closeSugg, 120); });
  $$('input[name="kind"]').forEach(function (r) { r.addEventListener("change", function () { suggest(); input.focus(); }); });

  /* the margin: herbs most clinics restock */
  var COMMON = ["b4e70a69", "cd6047a3", "88dea074", "7d871c8f", "6057f189", "da161da5", "802de0ca", "8f3d2cb9"];
  var common = $("[data-common]");
  COMMON.forEach(function (id) {
    var h = Z.byId[id]; if (!h) return;
    var b = document.createElement("button"); b.type = "button"; b.textContent = h.n;
    b.setAttribute("aria-label", t("Write ", "写入 ") + h.n + " " + h.p);
    b.addEventListener("click", function () { Z.addToSlip(id, 1); });
    common.appendChild(b);
  });

  /* tear off and send */
  $("[data-tear]").addEventListener("click", function () {
    var items = Z.getSlip ? Z.getSlip() : [];
    if (!items.length) {
      msg.classList.add("err");
      msg.textContent = t("Write at least one herb on the slip first.", "请先在处方笺上写下至少一味药。");
      input.focus(); return;
    }
    msg.classList.remove("err");
    msg.textContent = t("Opening your email with the slip filled in. Send it and sales will reply with a quote.", "正在打开邮件，内容已填好。发送后销售部会回复报价。");
    // the top slip tears off along the binding and leaves; what stays on the pad is the carbon copy, stamped received
    sheet.classList.add("carbon");
    received.classList.remove("on");
    if (!reduce && sheet.animate) {
      var top = sheet.cloneNode(true);
      top.classList.add("fly"); top.classList.remove("carbon"); top.setAttribute("aria-hidden", "true"); top.setAttribute("inert", "");
      $$("[id]", top).forEach(function (el) { el.removeAttribute("id"); });
      $$("input", top).forEach(function (el, i) { el.value = $$("input", sheet)[i] ? $$("input", sheet)[i].value : el.value; });
      sheet.parentNode.appendChild(top);
      var fly = top.animate([
        { transform: "translate(0, 0) rotate(0deg)", clipPath: "inset(30px 0 0 0)" },
        { transform: "translate(6px, -14px) rotate(-1.2deg)", clipPath: "inset(30px 0 0 0)", offset: 0.25 },
        { transform: "translate(80px, -115vh) rotate(-9deg)", clipPath: "inset(30px 0 0 0)" }
      ], { duration: 950, easing: "cubic-bezier(.5, 0, .75, 0)", fill: "forwards" });
      var sent = false;
      var done = function () { if (sent) return; sent = true; top.remove(); received.classList.add("on"); Z.sendSlip(clinic.value.trim()); };
      fly.onfinish = done;
      setTimeout(done, 1400); // never let a stalled animation hold the email back
    } else {
      received.classList.add("on");
      Z.sendSlip(clinic.value.trim());
    }
  });
})();
