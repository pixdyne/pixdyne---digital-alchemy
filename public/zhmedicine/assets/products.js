/* Catalogue page: render the cabinet from window.ZH_CATALOG */
(function () {
  "use strict";
  var Z = window.ZH; if (!Z) return;
  var C = Z.C, t = Z.t;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var FILLS = ["fill-1", "fill-2", "fill-3", "fill-4", "fill-5"];
  var state = { cat: "raw", q: "", tag: "all", sort: "py" };

  var params = new URLSearchParams(location.search);
  if (params.get("q")) state.q = params.get("q");
  var h = location.hash.replace("#", "");
  if (h === "granules" || h === "beads" || h === "raw") state.cat = h;

  var input = $("#q"), line = $("[data-result]");
  if (input) input.value = state.q;

  /* processing filter chips, from the tags that really occur */
  var tagCounts = {};
  C.raw.forEach(function (x) { (x.t || []).forEach(function (k) { tagCounts[k] = (tagCounts[k] || 0) + 1; }); });
  var chipBox = $("[data-chips]");
  function renderChips() {
    if (!chipBox) return;
    chipBox.innerHTML = "";
    var mk = function (key, label) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = label;
      b.setAttribute("aria-pressed", String(state.tag === key));
      b.addEventListener("click", function () { state.tag = key; renderChips(); render(); });
      chipBox.appendChild(b);
    };
    mk("all", t("All", "全部"));
    mk("plain", t("Unprocessed", "生用"));
    ["炒", "醋", "制", "盐", "姜", "炮"].forEach(function (k) { if (tagCounts[k]) mk(k, t(C.tags[k].en, C.tags[k].zh)); });
  }

  function rawList() {
    var list = state.q ? Z.search(state.q, C.raw) : C.raw.slice();
    if (state.tag === "plain") list = list.filter(function (x) { return !x.t.length; });
    else if (state.tag !== "all") list = list.filter(function (x) { return x.t.indexOf(state.tag) > -1; });
    if (state.sort === "py") list.sort(function (a, b) { return a.p.localeCompare(b.p) || a.t.length - b.t.length; });
    return list;
  }

  function specCard(x, i, big) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "spec rise" + (big ? " big" : "");
    b.style.setProperty("--i", i % 6);
    b.setAttribute("data-open", x.id);
    var tg = Z.tagText(x);
    b.innerHTML = '<div class="tile ' + FILLS[i % FILLS.length] + '"><img alt="" loading="lazy" width="520" height="520"></div>' +
      '<div class="nm"><b></b>' + (tg ? "<em></em>" : "") + '</div><div class="py"></div>';
    var img = $("img", b);
    img.src = big ? Z.itemImg(x, "lg") : Z.itemImg(x, "sm");
    if (big) { img.width = 1280; img.height = 1280; }
    $("b", b).textContent = x.kind === "bead" ? Z.itemTitle(x) : x.n;
    if (tg) $("em", b).textContent = tg;
    $(".py", b).textContent = x.kind === "bead" ? "Herb Sense · " + x.c : x.p;
    b.setAttribute("aria-label", (x.kind === "bead" ? Z.itemTitle(x) : x.n + " " + x.p) + (tg ? ", " + tg : ""));
    return b;
  }

  function render() {
    $$("[data-cat]").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-cat") === state.cat)); b.tabIndex = b.getAttribute("data-cat") === state.cat ? 0 : -1; });
    $$("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== state.cat; });
    if (chipBox) chipBox.hidden = state.cat !== "raw";
    var sortSel = $("#sort"); if (sortSel) sortSel.hidden = state.cat !== "raw";

    if (state.cat === "raw") {
      var grid = $("[data-raw]"), list = rawList();
      grid.innerHTML = "";
      var frag = document.createDocumentFragment();
      list.forEach(function (x, i) { frag.appendChild(specCard(x, i, !state.q && state.tag === "all" && i % 13 === 0)); });
      grid.appendChild(frag);
      $$(".spec", grid).forEach(Z.observe);
      document.dispatchEvent(new CustomEvent("cabinet:render", { detail: { cat: state.cat } }));
      line.textContent = list.length
        ? t(list.length + " of " + C.raw.length + " raw herbs", "共 " + C.raw.length + " 味，当前显示 " + list.length + " 味")
        : "";
      $("[data-raw-empty]").hidden = list.length > 0;
    } else if (state.cat === "granules") {
      var ol = $("[data-gran]"); ol.innerHTML = "";
      var gl = C.granules.slice().sort(function (a, b) { return a.n.localeCompare(b.n); });
      if (state.q) { var nq = Z.norm(state.q); gl = gl.filter(function (g) { return Z.norm(g.n).indexOf(nq) > -1; }); }
      var last = "";
      gl.forEach(function (g) {
        var li = document.createElement("li");
        var first = g.n.charAt(0).toUpperCase();
        li.innerHTML = '<span><span class="letter" aria-hidden="true"></span><span class="gn"></span></span><button type="button" data-add="' + g.id + '">+</button>';
        $(".letter", li).textContent = first !== last ? first : "";
        $(".letter", li).style.visibility = first !== last ? "visible" : "hidden";
        last = first;
        $(".gn", li).textContent = g.n;
        $("button", li).setAttribute("aria-label", t("Add " + g.n + " granules to order slip", "将 " + g.n + " 颗粒加入订药单"));
        ol.appendChild(li);
      });
      document.dispatchEvent(new CustomEvent("cabinet:render", { detail: { cat: state.cat } }));
      line.textContent = t(gl.length + " of " + C.granules.length + " granules, listed by pharmaceutical name", "共 " + C.granules.length + " 种颗粒剂，按药用拉丁名排列，当前 " + gl.length + " 种");
    } else {
      var bg = $("[data-beads]"); bg.innerHTML = "";
      C.beads.forEach(function (x, i) { var c = specCard(x, i + 2, false); if (i === 0) { $("img", c).src = Z.itemImg(x, "lg"); } bg.appendChild(c); Z.observe(c); });
      document.dispatchEvent(new CustomEvent("cabinet:render", { detail: { cat: state.cat } }));
      line.textContent = t("5 Herb Sense formulas", "Herb Sense 共 5 款配方");
    }
  }

  /* tabs */
  $$("[data-cat]").forEach(function (b, i, all) {
    b.addEventListener("click", function () {
      state.cat = b.getAttribute("data-cat"); history.replaceState(null, "", "#" + state.cat); render();
    });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      var n = all[(i + d + all.length) % all.length]; n.focus(); n.click();
    });
  });
  window.addEventListener("hashchange", function () {
    var hh = location.hash.replace("#", ""); if (["raw", "granules", "beads"].indexOf(hh) > -1) { state.cat = hh; render(); }
  });
  if (input) input.addEventListener("input", function () {
    state.q = input.value.trim();
    // a search for a Latin name jumps to the granules if no raw herb matches
    if (state.cat === "raw" && state.q && !Z.search(state.q, C.raw).length) {
      var nq = Z.norm(state.q);
      if (C.granules.some(function (g) { return Z.norm(g.n).indexOf(nq) > -1; })) state.cat = "granules";
    }
    render();
  });
  var sortSel = $("#sort");
  if (sortSel) sortSel.addEventListener("change", function () { state.sort = sortSel.value; render(); });
  var clearBtn = $("[data-clear-search]");
  if (clearBtn) clearBtn.addEventListener("click", function () { input.value = ""; state.q = ""; state.tag = "all"; renderChips(); render(); input.focus(); });

  /* dialog */
  var dlg = $("#herb"), cur = null;
  function visibleIds() { return $$("[data-open]").filter(function (b) { return b.offsetParent; }).map(function (b) { return b.getAttribute("data-open"); }); }
  function openHerb(id) {
    var x = Z.byId[id]; if (!x || !dlg) return; cur = id;
    var img = $("img", dlg); img.src = Z.itemImg(x, "lg"); img.alt = x.kind === "raw" ? x.n + " " + x.p : Z.itemTitle(x);
    $(".tile", dlg).className = "tile " + (x.kind === "bead" ? "fill-4" : FILLS[C.raw.indexOf(x) % FILLS.length]);
    img.style.objectFit = x.kind === "bead" ? "cover" : ""; img.style.padding = x.kind === "bead" ? "0" : ""; img.style.mixBlendMode = x.kind === "bead" ? "normal" : "";
    $("h2", dlg).textContent = x.kind === "raw" ? x.n : Z.itemTitle(x);
    $(".py", dlg).textContent = x.kind === "raw" ? x.p : "Herb Sense · " + x.c;
    var dl = $("dl", dlg); dl.innerHTML = "";
    var row = function (k, v) { var dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = k; dd.textContent = v; dl.appendChild(dt); dl.appendChild(dd); };
    if (x.kind === "raw") {
      row(t("Category", "类别"), t("Raw herb (decoction pieces)", "中药饮片"));
      row(t("Processing", "炮制"), Z.tagText(x) || t("Unprocessed", "生用"));
    } else {
      row(t("Range", "系列"), "Herb Sense");
      row(t("Code", "编号"), x.c);
      row(t("Formula", "配方"), Z.itemTitle(x));
    }
    row(t("Ordering", "订购"), t("Trade accounts only, prices on request", "仅限合作账户，价格请询"));
    var add = $("[data-dlg-add]", dlg); add.setAttribute("data-add", id);
    var ask = $("[data-dlg-ask]", dlg);
    ask.href = "mailto:sales@zhmedicine.com.au?subject=" + encodeURIComponent(t("Enquiry: ", "咨询：") + (x.kind === "raw" ? x.n + " " + x.p : Z.itemTitle(x)));
    if (!dlg.open) dlg.showModal();
    document.dispatchEvent(new CustomEvent("herb:open", { detail: { dialog: dlg } }));
    var u = new URL(location.href); u.searchParams.set("herb", id); history.replaceState(null, "", u);
  }
  function onClosed() {
    var u = new URL(location.href); if (!u.searchParams.has("herb")) return;
    u.searchParams.delete("herb"); history.replaceState(null, "", u);
    var b = $('[data-open="' + cur + '"]'); b && b.focus({ preventScroll: true });
  }
  function closeHerb() { if (dlg.open) dlg.close(); onClosed(); }
  if (dlg) {
    dlg.addEventListener("close", onClosed);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) closeHerb(); });
    $("[data-dlg-close]", dlg).addEventListener("click", closeHerb);
    $$("[data-step]", dlg).forEach(function (b) {
      b.addEventListener("click", function () {
        var ids = visibleIds(), i = ids.indexOf(cur); if (i < 0) return;
        openHerb(ids[(i + +b.getAttribute("data-step") + ids.length) % ids.length]);
      });
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") $('[data-step="1"]', dlg).click();
      if (e.key === "ArrowLeft") $('[data-step="-1"]', dlg).click();
    });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-open]"); if (b) openHerb(b.getAttribute("data-open")); });

  document.addEventListener("langchange", function () { renderChips(); render(); if (dlg && dlg.open && cur) openHerb(cur); });
  renderChips(); render();
  if (params.get("herb")) {
    var x = Z.byId[params.get("herb")];
    if (x) { state.cat = x.kind === "bead" ? "beads" : x.kind === "granule" ? "granules" : "raw"; render(); openHerb(x.id); }
  }
})();
