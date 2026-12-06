/* Client redesign previews (public/zhmedicine, public/newayworks) only.
 *
 * Adds one quiet strip under the preview's own footer: it says the page is
 * a Pixdyne design preview and points to the SEO & Content service for
 * search work after launch. It is in the page flow, not fixed, so it never
 * covers the design being reviewed.
 *
 * Loaded by a <script src="/preview-bar.js" defer> tag before </body> in
 * each preview page. When a preview folder is replaced with a fresh export,
 * that tag has to be added again.
 */
(function () {
  var COPY = {
    en: {
      label: 'Pixdyne preview strip',
      note: 'Design preview by Pixdyne.',
      ask: 'Need SEO and AI-search (GEO) work after launch?',
      link: 'See our ongoing services',
    },
    zh: {
      label: 'Pixdyne 预览说明',
      note: '本页是 Pixdyne 制作的设计预览。',
      ask: '上线后需要 SEO 和 GEO（AI 搜索）优化？',
      link: '查看后续服务',
    },
  };

  var css = document.createElement('style');
  css.textContent =
    '.px-preview-bar{position:relative;z-index:1;margin:0;padding:14px 24px;background:#111;color:#b9b9b9;' +
    'border-top:1px solid rgba(255,255,255,.14);font:400 13px/1.5 system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;' +
    'letter-spacing:0;text-align:center;text-transform:none}' +
    '.px-preview-bar p{margin:0;font:inherit;color:inherit}' +
    '.px-preview-bar a{display:inline-block;padding:4px 0;margin-left:6px;color:#fff;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}' +
    '.px-preview-bar a:hover{color:#f0c14b}' +
    '.px-preview-bar a:focus-visible{outline:2px solid #fff;outline-offset:3px}';
  document.head.appendChild(css);

  var bar = document.createElement('aside');
  bar.className = 'px-preview-bar';
  var p = document.createElement('p');
  var text = document.createTextNode('');
  var link = document.createElement('a');
  link.href = '/services/seo-content';
  p.appendChild(text);
  p.appendChild(link);
  bar.appendChild(p);

  function render() {
    var zh = (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
    var c = zh ? COPY.zh : COPY.en;
    bar.lang = zh ? 'zh-Hans' : 'en';
    bar.setAttribute('aria-label', c.label);
    text.nodeValue = c.note + ' ' + c.ask + ' ';
    link.textContent = c.link + ' →';
  }
  render();

  /* 仲华国药 switches language by changing <html lang> in place. */
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });

  /* Sit directly under the site footer; fall back to the end of the page. */
  var footers = document.querySelectorAll('body > footer, footer.g-foot, footer.d-foot, footer.foot');
  var last = footers[footers.length - 1];
  if (last && last.parentNode) last.parentNode.insertBefore(bar, last.nextSibling);
  else document.body.appendChild(bar);
})();
