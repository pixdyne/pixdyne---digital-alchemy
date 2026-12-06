/* Preview only: a small palette switch on the right edge of the screen, so the three colour schemes can be compared
   from the page itself. Mono is the current build (index.html / zh.html); Brass and Green are the previous build
   kept in v2/. To ship one scheme, delete this file and its <script> tag. */
(function () {
  var root = document.documentElement;
  var zh = (root.lang || '').toLowerCase().indexOf('zh') === 0;
  var inV2 = /\/v2\//.test(location.pathname);
  var green = inV2 && new URLSearchParams(location.search).get('theme') === 'green';
  var current = inV2 ? (green ? 'green' : 'brass') : 'mono';
  var file = zh ? 'zh.html' : 'index.html';
  var toV2 = inV2 ? '' : 'v2/';
  var toNew = inV2 ? '../' : '';
  var items = [
    { key: 'mono', href: toNew + file, dot: '#ffffff', en: 'Mono', zh: '黑白' },
    { key: 'brass', href: toV2 + file, dot: '#c9a24a', en: 'Brass', zh: '黄铜' },
    { key: 'green', href: toV2 + file + '?theme=green', dot: '#4a7566', en: 'Green', zh: '原站绿' }
  ];

  var css = document.createElement('style');
  css.textContent =
    /* a slim column of dots on the right edge, half-way down: it sits in the page margin, clear of the content;
       the names slide out to the left on hover or keyboard focus */
    '.nw-switch{position:fixed;right:10px;top:50%;translate:0 -50%;z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:2px;padding:4px;' +
      'border:1px solid rgba(255,255,255,.24);border-radius:19px;background:rgba(17,17,17,.92);' +
      '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font:400 12px/1 inherit;font-family:inherit;color:#fff}' +
    '.nw-switch a{display:flex;flex-direction:row-reverse;align-items:center;height:28px;padding:0 8px;border-radius:14px;color:#fff;text-decoration:none;transition:background-color .2s}' +
    '.nw-switch i{flex:none;width:12px;height:12px;border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.45)}' +
    '.nw-switch span{max-width:0;margin-right:0;overflow:hidden;white-space:nowrap;opacity:0;transition:max-width .3s,margin-right .3s,opacity .3s}' +
    '.nw-switch:hover span,.nw-switch:focus-within span{max-width:6em;margin-right:8px;opacity:1}' +
    '.nw-switch a[aria-current]{background:rgba(255,255,255,.2)}' +
    '.nw-switch a[aria-current] i{box-shadow:0 0 0 2px #2c2c2c,0 0 0 3.5px #fff}' +
    '.nw-switch a:hover{background:rgba(255,255,255,.3)}' +
    '.nw-switch a:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.nav-open .nw-switch{display:none}' +
    '@media (max-width:640px){.nw-switch{right:4px;padding:3px}.nw-switch a{height:24px;padding:0 6px}.nw-switch i{width:10px;height:10px}}' +
    '@media (prefers-reduced-motion:reduce){.nw-switch span,.nw-switch a{transition:none}}';
  document.head.appendChild(css);

  var nav = document.createElement('nav');
  nav.className = 'nw-switch';
  nav.setAttribute('aria-label', zh ? '配色方案' : 'Colour scheme');
  items.forEach(function (it) {
    var a = document.createElement('a');
    a.href = it.href;
    a.title = zh ? it.zh : it.en;
    if (it.key === current) a.setAttribute('aria-current', 'true');
    var dot = document.createElement('i');
    dot.style.background = it.dot;
    var label = document.createElement('span');
    label.textContent = zh ? it.zh : it.en;
    a.appendChild(dot);
    a.appendChild(label);
    a.addEventListener('click', remember);
    nav.appendChild(a);
  });
  document.body.appendChild(nav);

  /* Stay on the same section when switching: remember which section is on screen and how far through it we are */
  var IDS = ['build', 'systems', 'modules', 'fit', 'installs', 'dealers', 'enquire'];
  var KEY = 'nw-at';
  function remember() {
    var mark = scrollY + innerHeight * 0.3, found = null;
    IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var top = el.getBoundingClientRect().top + scrollY;
      if (top <= mark) found = { id: id, off: Math.min(1, (scrollY - top) / Math.max(1, el.offsetHeight)) };
    });
    try {
      if (found) sessionStorage.setItem(KEY, JSON.stringify(found));
      else sessionStorage.removeItem(KEY);
    } catch (e) { /* private mode: just start from the top */ }
  }
  function restore() {
    var at = null;
    try { at = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (e) { /* nothing kept */ }
    var el = at && document.getElementById(at.id);
    if (!el) return;
    var top = el.getBoundingClientRect().top + scrollY;
    scrollTo(0, Math.max(0, Math.round(top + at.off * el.offsetHeight)));
  }
  /* after the page's own scroll scenes have measured themselves */
  if (document.readyState === 'complete') setTimeout(restore, 500);
  else addEventListener('load', function () { setTimeout(restore, 500); });
})();
