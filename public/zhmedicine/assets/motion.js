/* 仲华国药 motion layer (GSAP 3 + ScrollTrigger + SplitText).
   The idea: the apothecary's own gestures. A seal is stamped, ink is brushed on,
   a handscroll unrolls the years, drawers open and herbs tumble onto the tile.
   Runs only when GSAP loaded and the visitor has not asked for reduced motion;
   otherwise the static page (and its CSS entrances) stands on its own. */
(function () {
  "use strict";
  var html = document.documentElement;
  var veil = document.querySelector(".veil");
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !html.classList.contains("motion")) {
    if (veil) veil.style.display = "none";
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  html.classList.add("gsap-on");
  veil.classList.add("live");

  var page = document.body.getAttribute("data-page");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fine = window.matchMedia("(pointer: fine)").matches;
  var R = gsap.utils.random;
  var ZH = window.ZH || {};

  /* ---------- helpers ---------- */
  function split(el) {
    el.setAttribute("data-m", "");
    var s = new SplitText(el, { type: "words,chars", wordsClass: "sw", charsClass: "sc", aria: "none" });
    // Chinese punctuation never starts a line: fold it into the character before it
    s.chars = s.chars.filter(function (c) {
      var prev = c.previousElementSibling;
      if (/^[，。、：；！？”』」）》]$/.test(c.textContent) && prev && prev.classList.contains("sc")) {
        prev.textContent += c.textContent; c.remove(); return false;
      }
      return true;
    });
    return s;
  }
  // ink brushed on: each character uncovered from the top, the way a stroke runs down the paper
  function brush(chars, opts) {
    opts = opts || {};
    return gsap.fromTo(chars, { clipPath: "inset(0% 0% 100% 0%)", y: -6 },
      Object.assign({ clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.55, ease: "power2.inOut", stagger: 0.14 }, opts));
  }
  // characters rise out of their word, with a little tilt, like a brush lifting off
  function rise(chars, opts) {
    return gsap.from(chars, Object.assign({ yPercent: 115, rotation: 8, duration: 1, ease: "expo.out", stagger: 0.022 }, opts || {}));
  }
  function mark(els) { (els.length === undefined ? [els] : els).forEach(function (e) { e && e.setAttribute("data-m", ""); }); }

  /* ---------- the veil: intro seal, or an ink wipe ---------- */
  var paper = $(".veil-paper", veil), seal = $(".veil-seal", veil), ring = $(".veil-ring", veil), word = $(".veil-word", veil);
  var firstVisit = false;
  try { firstVisit = page === "home" && !sessionStorage.getItem("zh-intro"); sessionStorage.setItem("zh-intro", "1"); } catch (e) {}
  var intro = gsap.timeline({ paused: true });
  gsap.set(paper, { clipPath: "inset(0% 0% 0% 0%)", yPercent: 0 });
  if (firstVisit) {
    veil.setAttribute("data-kind", "intro");
    gsap.set(seal, { scale: 2.8, rotation: -16, autoAlpha: 0 });
    intro
      .to(seal, { autoAlpha: 1, duration: 0.2, ease: "none" }, 0.1)
      .to(seal, { scale: 1, rotation: -4, duration: 0.5, ease: "power4.in" }, 0.1)
      .addLabel("hit")
      .fromTo(ring, { scale: 0.5, opacity: 0.3 }, { scale: 3.4, opacity: 0, duration: 1, ease: "power2.out" }, "hit")
      .to(seal, { scaleX: 1.06, scaleY: 0.9, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.inOut" }, "hit")
      .fromTo(word, { autoAlpha: 0, y: 14, letterSpacing: "1em" }, { autoAlpha: 1, y: 0, letterSpacing: "0.4em", duration: 0.7, ease: "power3.out" }, "hit+=0.1")
      .to([seal, word], { y: -36, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, "hit+=1")
      .to(paper, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "power3.inOut" }, "hit+=1.05")
      .set(veil, { autoAlpha: 0 });
  } else {
    veil.setAttribute("data-kind", "wipe");
    gsap.set(seal, { autoAlpha: 0.9, scale: 1, rotation: 0 });
    intro
      .to(seal, { autoAlpha: 0, scale: 0.8, duration: 0.25 })
      .to(paper, { yPercent: -100, duration: 0.6, ease: "power3.inOut" }, 0.02)
      .set(veil, { autoAlpha: 0 });
  }

  // leaving: the green panel rises over the page, then we navigate
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
    var url = new URL(a.getAttribute("href"), location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    if (!/(\.html|\/)$/.test(url.pathname)) return;
    e.preventDefault();
    veil.setAttribute("data-kind", "wipe");
    gsap.killTweensOf([paper, seal]);
    gsap.set(veil, { autoAlpha: 1 });
    gsap.set(seal, { autoAlpha: 0, scale: 0.8, rotation: 0, y: 0 });
    gsap.timeline({ onComplete: function () { location.href = url.href; } })
      .fromTo(paper, { yPercent: 100, clipPath: "inset(0% 0% 0% 0%)" }, { yPercent: 0, duration: 0.55, ease: "power3.in" })
      .to(seal, { autoAlpha: 0.9, scale: 1, duration: 0.2 }, "-=0.12");
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) gsap.set(veil, { autoAlpha: 0 }); });

  /* ---------- shared: headings, entrances, pictures, buttons, the footer seal ---------- */
  function headings() {
    $$(".h-sec, .her-head h2, .mz-head h2, .coupon h2, .stage-intro h2, .sheet-head h2, .bc-cap h2").forEach(function (h) {
      if (h.hasAttribute("data-m") && h.querySelector(".sc")) return;
      var s = split(h);
      rise(s.chars, { scrollTrigger: { trigger: h, start: "top 86%" } });
    });
  }
  function entrances() {
    var items = $$(".rise").filter(function (el) { return !el.hasAttribute("data-m") && !el.closest("[data-m]"); });
    gsap.set(items, { autoAlpha: 0, y: 44 });
    ScrollTrigger.batch(items, {
      start: "top 90%", once: true,
      onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true }); }
    });
  }
  // pictures open like a drawer pulled up, then drift as you scroll
  function pictures(sel, opts) {
    $$(sel).forEach(function (img, i) {
      var box = img.parentElement;
      gsap.fromTo(box, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut", delay: (i % 3) * 0.1, scrollTrigger: { trigger: box, start: "top 88%" } });
      gsap.fromTo(img, { scale: 1.25, yPercent: -6 }, { scale: 1.06, yPercent: 6, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
      mark(box);
    });
  }
  function buttons() {
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointerdown", function (e) {
        var r = b.getBoundingClientRect(), d = document.createElement("span");
        d.className = "ink-dot"; d.style.left = (e.clientX - r.left) + "px"; d.style.top = (e.clientY - r.top) + "px";
        b.appendChild(d);
        gsap.fromTo(d, { scale: 0, opacity: 0.55 }, { scale: Math.max(r.width, r.height) / 5, opacity: 0, duration: 0.7, ease: "power2.out", onComplete: function () { d.remove(); } });
      });
      if (!fine) return;
      var xTo = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" }), yTo = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.3); });
      b.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
    });
  }
  // the four seal blocks are stamped down one after another
  function footerSeal() {
    var row = $(".seal-row"); if (!row) return;
    var blocks = $$("span", row);
    gsap.timeline({ scrollTrigger: { trigger: row, start: "top 82%" } })
      .from(blocks, { yPercent: -70, scale: 1.3, rotation: function () { return R(-10, 10); }, autoAlpha: 0, duration: 0.42, ease: "power4.in", stagger: 0.14, transformOrigin: "50% 100%" })
      .to(row, { y: 5, duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" });
    $$(".foot-cols > div, .foot-end").forEach(function (c) { mark(c); });
    gsap.from($$(".foot-cols > div, .foot-end"), { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".foot-cols", start: "top 92%" } });
  }
  function count(el) {
    var txt = el.textContent, m = txt.match(/^(\D*)([\d,]+)(.*)$/); if (!m) return;
    var n = parseInt(m[2].replace(/,/g, ""), 10), o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%" },
      onUpdate: function () { el.textContent = m[1] + Math.round(o.v).toLocaleString("en-AU") + m[3]; } });
  }

  /* ---------- home ---------- */
  function home() {
    var tl = gsap.timeline();
    // hero headline, sentence, actions
    var h1 = $(".hero-copy h1"); var s1 = split(h1);
    tl.add(rise(s1.chars, { duration: 1.2, stagger: 0.028 }), 0.15);
    mark($$(".hero-copy .rise"));
    tl.from(".hero-copy .lead", { y: 30, autoAlpha: 0, duration: 0.9, ease: "power3.out" }, 0.45)
      .from(".hero-actions", { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, 0.6);
    // 道地药材, brushed down the paper
    var ink = $(".hero-ink");
    if (ink) { var si = split(ink); tl.add(brush(si.chars, { duration: 0.7, stagger: 0.22 }), 0.2); }
    // the green field slides in, the tile lands, the herb spins onto it
    var field = $(".stage-field");
    if (window.matchMedia("(min-width: 900px)").matches) tl.from(field, { clipPath: "inset(0% 0% 0% 100%)", duration: 1.1, ease: "power4.inOut" }, 0);
    else tl.from(field, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "power4.inOut" }, 0);
    tl.from(".specimen .tile", { scale: 0.6, rotation: -10, autoAlpha: 0, duration: 1, ease: "back.out(1.4)" }, 0.5)
      .from("[data-spec-img]", { rotation: 140, scale: 0.4, duration: 1.3, ease: "expo.out" }, 0.6)
      .from(".specimen .cap, .finder, .open-cat", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }, 0.9);

    // floating herbs: tumble in, breathe, sink at their own depth, lean towards the pointer
    $$(".floaters").forEach(function (layer) {
      var imgs = $$("img", layer);
      tl.from(imgs, { scale: 0, rotation: function () { return R(-120, 120); }, autoAlpha: 0, duration: 1.1, ease: "back.out(1.7)", stagger: 0.07 }, 0.7);
      imgs.forEach(function (img) {
        var sp = parseFloat(img.getAttribute("data-speed")) || 0.3;
        gsap.to(img, { y: "random(-16, 16)", rotation: "random(-9, 9)", duration: "random(3, 6)", repeat: -1, yoyo: true, ease: "sine.inOut", delay: R(0, 2) });
        gsap.to(img, { yPercent: -sp * 260, ease: "none", scrollTrigger: { trigger: layer.parentElement, start: "top top", end: "bottom top", scrub: 0.6 } });
      });
      if (fine) {
        var tos = imgs.map(function (img) { return { to: gsap.quickTo(img, "x", { duration: 1.2, ease: "power3" }), k: (parseFloat(img.getAttribute("data-speed")) || 0.3) * 60 }; });
        window.addEventListener("pointermove", function (e) { var dx = e.clientX / window.innerWidth - 0.5; tos.forEach(function (t) { t.to(dx * t.k); }); }, { passive: true });
      }
    });

    // drawers: each name is brushed on as it arrives, then its details follow
    $$(".drawer").forEach(function (d) {
      var name = $(".zh-name", d); if (!name) return;
      var s = split(name);
      mark(d);
      var t = gsap.timeline({ scrollTrigger: { trigger: d, start: "top 72%" } });
      t.add(brush(s.chars, { stagger: 0.16 }))
        .from($$(".py, p, .add, .d-img", d), { y: 26, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }, 0.2);
    });
    // the specimen swap that site.js calls: the old herb is swept off, the new one spins on
    window.ZHMotion = {
      swap: function (img, apply) {
        var tile = img.closest(".tile"), cap = $("[data-spec-name]");
        gsap.timeline()
          .to(img, { scale: 0.5, rotation: -40, autoAlpha: 0, duration: 0.28, ease: "power2.in", overwrite: true })
          .call(apply)
          .fromTo(img, { scale: 1.3, rotation: 50, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.9, ease: "back.out(1.5)" })
          .fromTo(tile, { scale: 0.95 }, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.45)" }, "<")
          .fromTo(cap, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" }, "<0.1");
      }
    };

    // three forms: the drawers slide open in turn, their pictures drift
    var tiles = $$(".form-tile .tile");
    mark(tiles);
    gsap.fromTo(tiles, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut", stagger: 0.18, scrollTrigger: { trigger: ".forms", start: "top 65%" } });
    tiles.forEach(function (t) {
      gsap.fromTo($("img", t), { scale: 1.18, yPercent: -5 }, { scale: 1.05, yPercent: 5, ease: "none", scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true } });
    });

    marquee();
    heritage();

    // Herb Sense: the lifted frame settles, the others rise at their own pace
    var run = $(".run");
    if (run) {
      mark($$("figure", run));
      $$("figure", run).forEach(function (f, i) {
        var ph = $(".ph", f), im = $("img", f);
        gsap.fromTo(ph, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut", delay: i * 0.08, scrollTrigger: { trigger: run, start: "top 75%" } });
        gsap.fromTo(im, { scale: i === 0 ? 1.4 : 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom 40%", scrub: true } });
        if (i) gsap.fromTo(f, { y: 40 * (i % 2 ? 1 : 2) }, { y: 0, ease: "none", scrollTrigger: { trigger: run, start: "top bottom", end: "bottom 60%", scrub: true } });
      });
      gsap.from($$(".figcap, figcaption", run), { autoAlpha: 0, y: 10, stagger: 0.06, scrollTrigger: { trigger: run, start: "top 60%" } });
    }

    // who we supply: unlike tiles arrive out of order, the figures count up
    var tilesM = $$(".mosaic > *"); mark(tilesM);
    gsap.from(tilesM, { y: 70, scale: 0.94, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: { each: 0.09, from: "random" }, scrollTrigger: { trigger: ".mosaic", start: "top 72%" } });
    $$(".mz-fig b").forEach(count);
    var mp = $(".mz-photo img");
    if (mp) gsap.fromTo(mp, { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".mz-photo", start: "top bottom", end: "bottom top", scrub: true } });

    // the enquiry slip drops onto the desk
    var cp = $(".coupon");
    if (cp) {
      mark(cp);
      gsap.from(cp, { y: 120, rotation: -5, autoAlpha: 0, transformOrigin: "0% 100%", duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: cp, start: "top 85%" } });
      gsap.from($$("form > *", cp), { x: 30, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: cp, start: "top 70%" } });
    }
    return tl;
  }

  // 百草: two bands of names; the scroll speeds them up, reverses them, leans them
  function marquee() {
    var rows = $$("[data-marquee]"); if (!rows.length || !ZH.C) return;
    var herbs = ZH.C.raw.slice(), cuts = ["gouqi", "dazao", "lingzhi", "huangqi", "honghua", "meiguihua", "shanzha", "guizhi", "renshen"];
    herbs.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
    var top = "", bottom = "";
    herbs.slice(0, 40).forEach(function (h, i) {
      top += '<span' + (i % 7 === 3 ? ' class="red"' : "") + ">" + h.n + "</span>";
      if (i % 5 === 4) top += '<img src="assets/cut/' + cuts[(i / 5 | 0) % cuts.length] + '.webp" alt="">';
    });
    herbs.slice(40, 100).forEach(function (h) { bottom += "<span>" + h.p + "</span>"; });
    rows[0].innerHTML = top + top; rows[1].innerHTML = bottom + bottom;
    var loops = [
      gsap.fromTo(rows[0], { xPercent: 0 }, { xPercent: -50, duration: 70, ease: "none", repeat: -1 }),
      gsap.fromTo(rows[1], { xPercent: -50 }, { xPercent: 0, duration: 60, ease: "none", repeat: -1 })
    ];
    var skew = gsap.quickTo(rows, "skewX", { duration: 0.5, ease: "power3" });
    var calm;
    ScrollTrigger.create({
      trigger: ".baicao", start: "top bottom", end: "bottom top",
      onToggle: function (self) { loops.forEach(function (l) { l.paused(!self.isActive); }); },
      onUpdate: function (self) {
        var v = self.getVelocity(), boost = gsap.utils.clamp(-8, 8, v / 220);
        loops.forEach(function (l) { gsap.to(l, { timeScale: boost >= 0 ? 1 + boost : boost - 1, duration: 0.3, overwrite: true }); });
        skew(gsap.utils.clamp(-14, 14, v / -260));
        clearTimeout(calm);
        calm = setTimeout(function () { loops.forEach(function (l) { gsap.to(l, { timeScale: Math.sign(l.timeScale()) || 1, duration: 1.2, overwrite: true }); }); skew(0); }, 140);
      }
    });
    gsap.from(rows, { xPercent: function (i) { return i ? -40 : 10; }, autoAlpha: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".baicao", start: "top 85%" } });
  }

  // heritage: green ink spreads from the top, then the handscroll unrolls the years
  function heritage() {
    var sec = $(".heritage"); if (!sec) return;
    gsap.fromTo(sec, { clipPath: "circle(8% at 50% 0%)" }, { clipPath: "circle(160% at 50% 0%)", ease: "power1.in", scrollTrigger: { trigger: sec, start: "top bottom", end: "top 10%", scrub: true } });
    var roll = $("[data-roll]"); if (!roll) return;
    var paperEl = $(".roll-paper", roll), track = $(".roll-track", roll), panels = $$(".roll-panel", roll), stamp = $(".stamp", roll);
    mark(panels);
    var mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", function () {
      roll.classList.add("is-h");
      var dist = function () { return Math.max(0, track.scrollWidth - paperEl.clientWidth); };
      var tl = gsap.timeline({ scrollTrigger: { trigger: roll, start: "top top", end: function () { return "+=" + (dist() + window.innerHeight * 0.8); }, pin: true, scrub: 0.8, invalidateOnRefresh: true } });
      tl.fromTo(paperEl, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.25, ease: "power2.out" }, 0)
        .fromTo(".rod.l", { x: function () { return paperEl.clientWidth / 2; } }, { x: 0, duration: 0.25, ease: "power2.out" }, 0)
        .fromTo(".rod.r", { x: function () { return -paperEl.clientWidth / 2; } }, { x: 0, duration: 0.25, ease: "power2.out" }, 0)
        .to(track, { x: function () { return -dist(); }, ease: "none", duration: 1 }, 0.25);
      var d = dist() || 1, w = paperEl.clientWidth;
      panels.forEach(function (p) {
        var at = 0.25 + gsap.utils.clamp(-0.2, 1, (p.offsetLeft - w * 0.7) / d);
        var g = $(".glyph", p);
        tl.fromTo(g, { scale: 0.55, autoAlpha: 0, filter: "blur(10px)", rotation: -8 }, { scale: 1, autoAlpha: 1, filter: "blur(0px)", rotation: 0, duration: 0.14, ease: "power2.out" }, Math.max(0.1, at))
          .fromTo($$(".when, b, .note", p), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.1, stagger: 0.02 }, Math.max(0.14, at + 0.04));
      });
      if (stamp) tl.fromTo(stamp, { scale: 3, rotation: -30, autoAlpha: 0 }, { scale: 1, rotation: -6, autoAlpha: 1, duration: 0.06, ease: "power4.in" }, 1.18)
        .to(paperEl, { x: 4, duration: 0.02, yoyo: true, repeat: 1 }, 1.24);
      return function () { roll.classList.remove("is-h"); };
    });
    mm.add("(max-width: 899px)", function () {
      panels.forEach(function (p) {
        gsap.timeline({ scrollTrigger: { trigger: p, start: "top 75%" } })
          .from($(".glyph", p), { scale: 0.6, autoAlpha: 0, filter: "blur(8px)", duration: 0.8, ease: "power3.out" })
          .from($$(".when, b, .note", p), { y: 20, autoAlpha: 0, stagger: 0.06, duration: 0.6 }, 0.15);
      });
      if (stamp) gsap.from(stamp, { scale: 3, rotation: -30, autoAlpha: 0, duration: 0.45, ease: "power4.in", scrollTrigger: { trigger: stamp, start: "top 80%" } });
    });
    // the story under the scroll
    var fig = $(".her-story figure");
    if (fig) {
      mark(fig);
      gsap.fromTo(fig, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut", scrollTrigger: { trigger: fig, start: "top 80%" } });
      gsap.fromTo($("img", fig), { yPercent: 8, scale: 1.15 }, { yPercent: -4, scale: 1, ease: "none", scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true } });
    }
  }

  /* ---------- catalogue ---------- */
  function products() {
    var tl = gsap.timeline();
    var s = split($(".cab-head h1"));
    tl.add(rise(s.chars, { duration: 1.1, stagger: 0.035 }), 0.1);
    mark($$(".cab-head .rise"));
    tl.from(".cab-head .title p, .cab-head .help", { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" }, 0.4)
      .from(".cat", { y: 40, autoAlpha: 0, rotation: function () { return R(-3, 3); }, stagger: 0.08, duration: 0.8, ease: "back.out(1.4)" }, 0.5)
      .from(".tools-row > *", { y: 20, autoAlpha: 0, stagger: 0.05, duration: 0.6, ease: "power3.out" }, 0.7);
    var batches = [];
    function animateCabinet() {
      batches.forEach(function (b) { b.kill(); }); batches = [];
      var items = $$("[data-panel]:not([hidden]) .spec, [data-panel]:not([hidden]) [data-gran] li");
      mark(items);
      gsap.set(items, { autoAlpha: 0, y: 50, rotation: function () { return R(-3, 3); } });
      batches = ScrollTrigger.batch(items, {
        start: "top 94%", once: true,
        onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: "power3.out", stagger: 0.05, overwrite: true }); }
      });
      ScrollTrigger.refresh();
    }
    document.addEventListener("cabinet:render", animateCabinet);
    animateCabinet();
    document.addEventListener("herb:open", function (e) {
      var d = e.detail.dialog;
      gsap.timeline()
        .fromTo($(".tile img", d), { scale: 0.55, rotation: -35, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.9, ease: "back.out(1.5)", overwrite: true })
        .fromTo($("h2", d), { autoAlpha: 0, y: 30, letterSpacing: "0.4em" }, { autoAlpha: 1, y: 0, letterSpacing: "0.04em", duration: 0.7, ease: "power3.out" }, 0.1)
        .fromTo($$(".py, dl > *, .acts, .nav", d), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.03, duration: 0.45 }, 0.25);
    });
    return tl;
  }

  /* ---------- partner ---------- */
  function partner() {
    var tl = gsap.timeline();
    var s = split($(".p-hero h1"));
    tl.add(rise(s.chars, { duration: 1.1, stagger: 0.03 }), 0.1);
    mark($$(".p-hero .rise"));
    tl.from(".p-hero .lead", { y: 26, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, 0.45)
      .from(".steps li", { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: "back.out(1.6)" }, 0.6)
      .fromTo(".p-hero .pic", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" }, 0.2)
      .from(".p-hero .pic img", { scale: 1.35, duration: 1.8, ease: "expo.out" }, 0.2);
    mark($$(".p-hero .pic"));
    var labels = $$(".ptypes label"); mark(labels);
    gsap.from(labels, { x: -60, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".ptypes", start: "top 80%" } });
    gsap.from($$(".pt-img img"), { scale: 0, rotation: function () { return R(-60, 60); }, stagger: 0.08, duration: 0.8, ease: "back.out(1.8)", scrollTrigger: { trigger: ".ptypes", start: "top 75%" } });
    $$(".ptypes input").forEach(function (r) {
      r.addEventListener("change", function () {
        var l = $('label[for="' + r.id + '"]'); gsap.fromTo(l, { scale: 0.97 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
      });
    });
    pictures(".stock .ph img");
    return tl;
  }

  /* ---------- start at once: the split is by words and characters, so it needs no font metrics.
     When the web fonts arrive, positions are measured again. ---------- */
  var heroTl = page === "home" ? home() : page === "products" ? products() : page === "partner" ? partner() : null;
  headings();
  entrances();
  buttons();
  footerSeal();
  if (heroTl) { heroTl.pause(0); intro.add(function () { heroTl.play(0); }, firstVisit ? "-=0.75" : "-=0.45"); }
  intro.play();
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  document.addEventListener("langchange", function () { ScrollTrigger.refresh(); });
})();
