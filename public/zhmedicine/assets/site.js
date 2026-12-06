/* 仲华国药 site script: language, order slip, specimen stage, herb finder. No dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.remove("no-js");

  var C = window.ZH_CATALOG || { raw: [], granules: [], beads: [], tags: {} };
  var SALES = "sales@zhmedicine.com.au";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- language ---------- */
  var LKEY = "zh-lang";
  function lang() { return doc.lang === "zh-Hans" ? "zh" : "en"; }
  function setLang(l, save) {
    doc.lang = l === "zh" ? "zh-Hans" : "en";
    $$("[data-ph-en]").forEach(function (el) { el.placeholder = el.getAttribute("data-ph-" + l); });
    if (save) { try { localStorage.setItem(LKEY, l); } catch (e) {} }
    document.dispatchEvent(new CustomEvent("langchange"));
  }
  var saved = null;
  try { saved = localStorage.getItem(LKEY); } catch (e) {}
  var q = new URLSearchParams(location.search).get("lang");
  setLang(q === "zh" || q === "en" ? q : saved || "en", false);
  $$("[data-lang-toggle]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(lang() === "zh" ? "en" : "zh", true); });
  });
  function t(en, zh) { return lang() === "zh" ? zh : en; }

  /* ---------- header ---------- */
  var bar = $("#bar");
  if (bar) {
    var onScroll = function () { bar.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    var mb = $("[data-menu]", bar);
    if (mb) mb.addEventListener("click", function () {
      var open = bar.classList.toggle("open"); mb.setAttribute("aria-expanded", String(open));
    });
    $$("nav a", bar).forEach(function (a) { a.addEventListener("click", function () { bar.classList.remove("open"); }); });
  }

  /* ---------- entrances ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = ("IntersectionObserver" in window && !reduce) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function observe(el) { if (io) io.observe(el); else el.classList.add("in"); }
  $$(".rise").forEach(observe);

  /* ---------- catalogue helpers ---------- */
  var byId = {};
  C.raw.forEach(function (h) { h.kind = "raw"; byId[h.id] = h; });
  C.beads.forEach(function (b) { b.kind = "bead"; byId[b.id] = b; });
  var BEAD_ZH = { "Hair Strengthening & Regrowth": "固发生发", "Strengthening Immunity": "体虚易感", "Relaxing & Calming": "怡情安神", "Refreshing & Awakening": "提神醒脑", "Removing Dampness & Slimming": "祛湿瘦身" };
  function tagText(h) {
    return (h.t || []).map(function (k) { var m = C.tags[k]; return m ? t(m.en, m.zh) : k; }).join(" · ");
  }
  function herbFact(h) {
    var tg = tagText(h);
    return h.p + " · " + (tg || t("Raw herb", "中药饮片"));
  }
  function itemTitle(it) {
    if (it.kind === "raw") return it.n;
    if (it.kind === "bead") return t(it.n, BEAD_ZH[it.n] || it.n);
    return it.n; // granule
  }
  function itemSub(it) {
    if (it.kind === "raw") return herbFact(it);
    if (it.kind === "bead") return "Herb Sense · " + it.c;
    return t("Authen granules", "Authen 颗粒剂");
  }
  // asset URLs resolve from this script's own folder, so pages in sub-folders (version B in /b/) work too
  var ASSETS = (document.currentScript && document.currentScript.src.replace(/site\.js(\?.*)?$/, "")) || "assets/";
  function itemImg(it, size) {
    if (it.kind === "granule") return ASSETS + "brand/granules.webp";
    return ASSETS + "products/" + (size || "sm") + "/" + it.id + ".webp";
  }
  function gKey(name) { return "g-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  C.granules = C.granules.map(function (n) { var g = { kind: "granule", id: gKey(n), n: n }; byId[g.id] = g; return g; });
  function norm(s) { return (s || "").toLowerCase().replace(/[\s·()（）\-]/g, "").replace(/ü/g, "v"); }
  function search(qs, pool) {
    var n = norm(qs); if (!n) return [];
    return pool.filter(function (h) {
      var tg = (h.t || []).join("");
      return norm(h.n + tg).indexOf(n) > -1 || norm(tg + h.n).indexOf(n) > -1 || norm(h.p).indexOf(n) > -1 || norm(BEAD_ZH[h.n]).indexOf(n) > -1;
    });
  }
  window.ZH = { observe: observe, byId: byId, C: C, t: t, lang: lang, tagText: tagText, herbFact: herbFact, itemTitle: itemTitle, itemSub: itemSub, itemImg: itemImg, search: search, norm: norm };

  /* ---------- order slip (stored on this device only) ---------- */
  var SKEY = "zh-slip";
  var slip = {};
  try { slip = JSON.parse(localStorage.getItem(SKEY) || "{}") || {}; } catch (e) { slip = {}; }
  Object.keys(slip).forEach(function (k) { if (!byId[k]) delete slip[k]; });
  var panel = $("[data-slip]"), scrim = $("[data-slip-scrim]");
  function saveSlip() { try { localStorage.setItem(SKEY, JSON.stringify(slip)); } catch (e) {} renderSlip(); }
  function slipCount() { return Object.keys(slip).reduce(function (a, k) { return a + slip[k]; }, 0); }
  function addToSlip(id, n) {
    if (!byId[id]) return;
    slip[id] = (slip[id] || 0) + (n || 1);
    if (slip[id] <= 0) delete slip[id];
    saveSlip();
    $$("[data-slip-count]").forEach(function (c) {
      if (reduce || !c.animate) return;
      c.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.2,.7,.1,1)" });
    });
  }
  function renderSlip() {
    $$("[data-slip-count]").forEach(function (c) { c.textContent = slipCount(); });
    document.dispatchEvent(new CustomEvent("slipchange"));
    var list = $("[data-slip-list]"); if (!list) return;
    var ids = Object.keys(slip);
    $("[data-slip-empty]").hidden = ids.length > 0;
    list.innerHTML = "";
    ids.forEach(function (id) {
      var it = byId[id];
      var li = document.createElement("li");
      li.innerHTML =
        '<div class="tile thumb ' + (it.kind === "raw" ? "fill-1" : "fill-3") + '"><img src="' + itemImg(it) + '" alt="" width="56" height="56" loading="lazy"></div>' +
        '<div><div class="nm"></div><div class="sub"></div></div>' +
        '<div class="qty"><button type="button" data-d="-1" aria-label="' + t("Remove one", "减少一包") + '">−</button><output>' + slip[id] + '</output><button type="button" data-d="1" aria-label="' + t("Add one", "增加一包") + '">+</button></div>';
      $(".nm", li).textContent = itemTitle(it);
      $(".sub", li).textContent = itemSub(it);
      $$("button", li).forEach(function (b) { b.addEventListener("click", function () { addToSlip(id, +b.getAttribute("data-d")); }); });
      list.appendChild(li);
    });
  }
  function openSlip(open) {
    if (!panel) return;
    panel.classList.toggle("open", open); scrim.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", String(!open));
    if (open) { panel.removeAttribute("inert"); var c = $("[data-slip-close]", panel); c && c.focus(); }
    else { panel.setAttribute("inert", ""); var o = $("[data-slip-open]"); o && o.focus({ preventScroll: true }); }
  }
  $$("[data-slip-open]").forEach(function (b) { b.addEventListener("click", function () { openSlip(true); }); });
  $$("[data-slip-close], [data-slip-scrim]").forEach(function (b) { b.addEventListener("click", function () { openSlip(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel && panel.classList.contains("open")) openSlip(false); });
  var clr = $("[data-slip-clear]"); if (clr) clr.addEventListener("click", function () { slip = {}; saveSlip(); });
  function sendSlip(clinic) {
    var ids = Object.keys(slip); if (!ids.length) return false;
    var lines = ids.map(function (id, i) {
      var it = byId[id]; var extra = it.kind === "raw" ? " (" + it.p + (it.t && it.t.length ? ", " + tagText(it) : "") + ")" : it.kind === "bead" ? " (" + it.c + ")" : " (granules)";
      return (i + 1) + ". " + itemTitle(it) + extra + " x " + slip[id];
    });
    var body = t("Hello Zhonghua sales team,\n\nPlease quote the following:\n\n", "仲华国药销售部您好：\n\n请为以下药材报价：\n\n") + lines.join("\n") +
      t("\n\nClinic / business: ", "\n\n诊所 / 企业名称：") + (clinic || "") + t("\nContact name:\nPhone:\nDelivery suburb:\n", "\n联系人：\n电话：\n收货城区：\n");
    location.href = "mailto:" + SALES + "?subject=" + encodeURIComponent(t("Order slip from the website", "网站订药单")) + "&body=" + encodeURIComponent(body);
    return true;
  }
  var send = $("[data-slip-send]");
  if (send) send.addEventListener("click", function () { sendSlip(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b) return;
    addToSlip(b.getAttribute("data-add"), 1);
    var old = b.getAttribute("data-label");
    if (!old) { b.setAttribute("data-label", "1"); }
    b.classList.add("added");
    var span = document.createElement("span"); span.className = "vh"; span.setAttribute("role", "status");
    span.textContent = t("Added to order slip", "已加入订药单"); b.appendChild(span);
    setTimeout(function () { span.remove(); b.classList.remove("added"); }, 1600);
  });
  document.addEventListener("langchange", renderSlip);
  window.ZH.addToSlip = addToSlip; window.ZH.openSlip = openSlip; window.ZH.sendSlip = sendSlip;
  window.ZH.getSlip = function () { return Object.keys(slip).map(function (k) { return { id: k, n: slip[k] }; }); };
  renderSlip();

  /* ---------- enquiry slip on the home page ---------- */
  var enq = $("[data-enquiry]");
  if (enq) enq.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(enq);
    var body = t("Name: ", "姓名：") + f.get("name") + "\n" + t("Clinic / business: ", "诊所 / 企业：") + (f.get("business") || "-") + "\n" + t("Email: ", "邮箱：") + f.get("email") + "\n\n" + (f.get("message") || "");
    location.href = "mailto:" + SALES + "?subject=" + encodeURIComponent(t("Website enquiry", "网站咨询") + (f.get("business") ? " – " + f.get("business") : "")) + "&body=" + encodeURIComponent(body);
  });

  /* ---------- home: the specimen stage ---------- */
  var tile = $("[data-spec-tile]");
  if (tile) {
    var img = $("[data-spec-img]"), nm = $("[data-spec-name]"), fact = $("[data-spec-fact]"), lnk = $("[data-spec-link]");
    var fills = ["fill-1", "fill-2", "fill-3", "fill-4", "fill-5"], fi = 0, current = null;
    var show = function (id) {
      var h = byId[id]; if (!h || id === current) return; current = id;
      fi = (fi + 1) % fills.length;
      var next = new Image(); next.src = itemImg(h, "lg");
      var apply = function () {
        img.src = next.src; img.alt = h.n + " " + h.p;
        nm.textContent = h.n; fact.textContent = herbFact(h);
        if (lnk) lnk.href = "products.html?herb=" + id;
        fills.forEach(function (f) { tile.classList.remove(f); }); tile.classList.add(fills[fi]);
        img.classList.remove("swap");
      };
      if (reduce) { apply(); return; }
      if (window.ZHMotion && window.ZHMotion.swap) {
        var go2 = function () { window.ZHMotion.swap(img, apply, h); };
        if (next.decode) next.decode().then(go2, go2); else next.onload = go2;
        return;
      }
      img.classList.add("swap");
      var go = function () { setTimeout(apply, 180); };
      next.decode ? next.decode().then(go, go) : (next.onload = go);
    };
    window.ZH.showSpecimen = show;
    var drawers = $$("[data-herb]");
    if ("IntersectionObserver" in window) {
      var dio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) show(e.target.getAttribute("data-herb")); });
      }, { rootMargin: "-45% 0px -45% 0px" });
      drawers.forEach(function (d) { dio.observe(d); });
    }
    document.addEventListener("langchange", function () { var c = current; current = null; if (c) { var h = byId[c]; fact.textContent = herbFact(h); current = c; } });
    fact.textContent = herbFact(byId["b4e70a69"]); current = "b4e70a69";

    // the finder: type a name or pinyin, the tile shows it
    var input = $("#find"), hits = $("[data-hits]");
    var renderHits = function (list) {
      hits.innerHTML = "";
      list.slice(0, 8).forEach(function (h, i) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = h.n + " " + h.p;
        b.setAttribute("aria-pressed", String(i === 0));
        b.addEventListener("click", function () { show(h.id); $$("button", hits).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
        hits.appendChild(b);
      });
      if (list.length > 8) { var more = document.createElement("a"); more.className = "link"; more.style.alignSelf = "center"; more.href = "products.html?q=" + encodeURIComponent(input.value); more.textContent = t("+" + (list.length - 8) + " more", "还有 " + (list.length - 8) + " 味"); hits.appendChild(more); }
      if (!list.length && input.value.trim()) { var none = document.createElement("span"); none.textContent = t("Not in the raw-herb cabinet. Try the granules list in the catalogue.", "饮片中暂无此药，可在目录的颗粒剂中查找。"); none.style.color = "var(--on-green-soft)"; hits.appendChild(none); }
    };
    if (input) input.addEventListener("input", function () {
      var list = search(input.value, C.raw); renderHits(list); if (list[0]) show(list[0].id);
    });
    var sh = $("[data-shuffle]");
    if (sh) sh.addEventListener("click", function () {
      var h = C.raw[Math.floor(Math.random() * C.raw.length)]; show(h.id); if (input) input.value = ""; renderHits([]);
    });
  }
})();
