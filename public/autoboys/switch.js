/* Preview only: a small switch between the design versions. Not part of any design. */
(function () {
  'use strict';
  var me = document.currentScript, cur = (me && me.getAttribute('data-v')) || '';
  var versions = [['c', 'C', 'Newsroom'], ['d', 'D', 'Series'], ['e', 'E', 'Race team']];
  var local = { a: 'site-classic', b: 'site-b', c: 'site-c', d: 'site-d', e: 'site-e', f: 'site-f' };
  var slugs = ['logbook-services', 'car-diagnostic', 'car-repair', 'rwc'];
  var parts = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean);
  var slug = slugs.indexOf(parts[parts.length - 1]) > -1 ? parts[parts.length - 1] : '';
  var dir = parts[parts.length - (slug ? 2 : 1)] || '';
  var isLocal = /^site(-|$)/.test(dir);
  var up = slug ? '../../' : '../';

  var css = '.vsw{position:fixed;left:0;top:50%;z-index:2147483000;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-start;font:600 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:0;text-transform:none}'
    + '.vsw *{box-sizing:border-box}'
    + '.vsw__t{display:none;width:40px;height:40px;border:0;border-radius:0 6px 6px 0;background:#111;color:#fff;font:inherit;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.28)}'
    + '.vsw__l{display:flex;flex-direction:column;background:#111;border-radius:0 8px 8px 0;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.28)}'
    + '.vsw__l a{display:flex;align-items:center;height:40px;color:#fff;text-decoration:none;white-space:nowrap;transition:background .2s}'
    + '.vsw__l a b{flex:none;width:40px;text-align:center;font-weight:700}'
    + '.vsw__l a span{max-width:0;overflow:hidden;font-weight:500;opacity:.85;transition:max-width .3s,padding .3s}'
    + '.vsw__l:hover a span,.vsw__l:focus-within a span{max-width:120px;padding-right:14px}'
    + '.vsw__l a:hover{background:#333}'
    + '.vsw__l a[aria-current]{background:#d5001c}'
    + '.vsw__l a:focus-visible,.vsw__t:focus-visible{outline:2px solid #fff;outline-offset:-3px}'
    + '@media (max-width:900px){.vsw__t{display:block}.vsw__l{display:none;margin-top:4px}.vsw.is-open .vsw__l{display:flex}.vsw.is-open .vsw__l a span{max-width:120px;padding-right:14px}}'
    + '@media print{.vsw{display:none}}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  var box = document.createElement('nav'); box.className = 'vsw'; box.setAttribute('aria-label', 'Design version');
  var label = (versions.filter(function (v) { return v[0] === cur; })[0] || [0, '?'])[1];
  box.innerHTML = '<button class="vsw__t" type="button" aria-expanded="false" aria-label="Design version ' + label + ', switch version">' + label + '</button><div class="vsw__l">'
    + versions.map(function (v) {
      return '<a href="' + up + (isLocal ? local[v[0]] : v[0]) + '/' + (slug ? slug + '/' : '') + 'index.html"' + (v[0] === cur ? ' aria-current="true"' : '') + ' title="Version ' + v[1] + '"><b>' + v[1] + '</b><span>' + v[2] + '</span></a>';
    }).join('') + '</div>';
  var add = function () { document.body.appendChild(box); };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  var t = box.querySelector('.vsw__t');
  t.addEventListener('click', function () { var o = box.classList.toggle('is-open'); t.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) { box.classList.remove('is-open'); t.setAttribute('aria-expanded', 'false'); } });
})();
