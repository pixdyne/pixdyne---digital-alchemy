/* Autoboys C: behaviour and GSAP motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = hasGsap && !reduce;
  var root = document.documentElement;

  /* Light / dark */
  var sw = $('#theme');
  var setTheme = function (t, save) {
    root.setAttribute('data-theme', t);
    sw.setAttribute('aria-checked', t === 'light' ? 'true' : 'false');
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'light' ? '#f1f1f2' : '#000000');
    if (save) try { localStorage.setItem('autoboys-theme', t); } catch (e) {}
  };
  setTheme(root.getAttribute('data-theme') || 'dark');
  sw.addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true); });

  /* Tools gain a backing once the page moves */
  var tools = $('#hd-tools');
  /* Home: the centred wordmark slides to the top left corner as the page moves */
  var homeLogo = $('.hd--home .hd__logo'), heroEl = $('.hero'), slide = 0;
  var measure = function () {
    if (!homeLogo) return;
    var pad = window.innerWidth - tools.getBoundingClientRect().right;
    homeLogo.style.transform = '';
    slide = Math.max(0, homeLogo.getBoundingClientRect().left - pad);
  };
  var onScroll = function () {
    var y = window.scrollY;
    tools.classList.toggle('is-solid', y > 80);
    if (homeLogo) {
      var t = Math.min(1, y / 360), e = t * t * (3 - 2 * t);
      homeLogo.style.transform = 'translateX(' + (-slide * e).toFixed(1) + 'px)';
      homeLogo.classList.toggle('is-past', y > heroEl.offsetHeight - 50);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  measure(); onScroll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); onScroll(); });

  /* Menu */
  var menu = $('#menu'), openBtn = $('#menu-open'), closeBtn = $('#menu-close');
  var setMenu = function (open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) closeBtn.focus(); else openBtn.focus();
    if (open && motion) gsap.from('.menu nav a', { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power4.out' });
  };
  openBtn.addEventListener('click', function () { setMenu(true); });
  closeBtn.addEventListener('click', function () { setMenu(false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('nav a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

  /* Sliders with a counter */
  $$('[data-slider]').forEach(function (sl) {
    var track = $('.sl__track', sl), items = $$('li', track), n = items.length, i = 0;
    var count = $('.sl__count', sl), prev = $('.sl__prev', sl), next = $('.sl__next', sl), unit = sl.getAttribute('data-unit');
    var go = function (to, instant) {
      i = Math.max(0, Math.min(n - 1, to));
      var max = Math.max(0, track.scrollWidth - sl.clientWidth), x = -Math.min(items[i].offsetLeft, max);
      if (motion && !instant) gsap.to(track, { x: x, duration: 1, ease: 'power3.inOut', overwrite: true });
      else track.style.transform = 'translateX(' + x + 'px)';
      count.textContent = (i + 1) + ' / ' + n + ' ' + unit;
      prev.disabled = i === 0; next.disabled = i === n - 1;
    };
    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });
    window.addEventListener('resize', function () { go(i, true); });
    var sx = null;
    track.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) { if (sx === null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); sx = null; });
    go(0, true);
  });

  /* Tabs */
  var tabs = $$('.tabs [role="tab"]');
  var pick = function (k, focus) {
    tabs.forEach(function (t, j) {
      var on = j === k, panel = $('#' + t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; panel.hidden = !on;
      if (on && motion) gsap.from(panel.children, { y: 30, opacity: 0, duration: 0.6, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
    });
    if (focus) tabs[k].focus();
  };
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { pick(k); });
    t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick((k + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true); } });
  });

  /* Open or closed right now, Melbourne time */
  (function () {
    var s = $('#status'), parts;
    if (!s) return;
    try { parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()); } catch (e) { return; }
    var get = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ''; };
    var day = get('weekday'), mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    var weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(day) > -1, open = weekday && mins >= 510 && mins < 1050, text;
    if (open) text = 'Open now · until 5:30pm';
    else if (weekday && mins < 510) text = 'Closed now · opens today 8:30am';
    else if (day === 'Sat') text = 'Saturday · by appointment';
    else if (day === 'Fri' || day === 'Sun') text = 'Closed now · opens Monday 8:30am';
    else text = 'Closed now · opens tomorrow 8:30am';
    s.classList.toggle('is-open', open);
    s.textContent = text;
  })();

  var form = $('#enquiry');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return $('#' + id).value.trim(); };
    var svc = ($('input[name="service"]:checked', form) || {}).value || 'Not sure yet';
    var body = 'Name: ' + v('f-name') + '\nPhone: ' + v('f-phone') + '\nCar: ' + v('f-car') + '\nService: ' + svc;
    window.location.href = 'mailto:info@autoboys.com.au?subject=' + encodeURIComponent('Booking request: ' + svc + ', ' + v('f-car')) + '&body=' + encodeURIComponent(body);
  });
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  if (!motion) { root.classList.remove('intro-on'); return; }
  window.__intro = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  gsap.defaults({ ease: 'power3.out' });

  /* The headline rises word by word from behind its own line */
  var h = $('#lead-h');
  if (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true"><span>' + w + '</span></span>'; }).join(' ');
    var intro = $('#intro'), onIntro = intro && root.classList.contains('intro-on');
    var heroTl = gsap.timeline({ delay: 0.1, paused: onIntro });
    if (onIntro) {
      var iw = $('#intro-w'), ended = false;
      var endIntro = function () {
        if (ended) return; ended = true;
        root.classList.remove('intro-on'); intro.parentNode.removeChild(intro); ScrollTrigger.refresh();
      };
      var runIntro = function () {
        var logo = $('.hd__logo'), a = iw.getBoundingClientRect(), b = logo.getBoundingClientRect();
        var fs = function (el) { return parseFloat(getComputedStyle(el).fontSize); };
        var k = fs(logo) / fs(iw), wide = fs(iw) * 0.66;
        var dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
        /* Only transforms and opacity move, so every frame stays on the compositor */
        iw.innerHTML = iw.textContent.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('');
        var ls = $$('span', iw), mid = (ls.length - 1) / 2;
        gsap.set(logo, { opacity: 0 });
        var tl = gsap.timeline({ onComplete: function () { gsap.set(logo, { opacity: 1 }); iw.parentNode.removeChild(iw); endIntro(); } })
          /* B's wordmark move: the letters gather from wide apart */
          .fromTo(ls, { x: function (i) { return (i - mid) * wide; } }, { x: 0, duration: 1.7, ease: 'power3.out', force3D: true }, 0.15)
          .fromTo(iw, { opacity: 0 }, { opacity: 1, duration: 1.3, ease: 'power2.out' }, 0.15)
          /* then it shrinks to the top while the curtain lifts off the page */
          .to(iw, { x: dx, y: dy, scale: k, duration: 1.2, ease: 'power4.inOut', force3D: true }, 2.05)
          .to(intro, { yPercent: -100, duration: 1.2, ease: 'power4.inOut', force3D: true }, 2.05)
          .add(function () { heroTl.play(); }, 2.75);
        var skip = function () { tl.timeScale(4); };
        document.addEventListener('click', skip, { once: true });
        document.addEventListener('keydown', skip, { once: true });
      };
      /* Start once the wordmark face and the first picture are ready, so nothing decodes mid-move */
      var started = false, start = function () { if (!started) { started = true; requestAnimationFrame(function () { requestAnimationFrame(runIntro); }); } };
      var waits = [], first = $('.hero__bg img');
      if (document.fonts && document.fonts.load) waits.push(document.fonts.load('1em Michroma'));
      if (first && first.decode) waits.push(first.decode());
      Promise.all(waits.map(function (w) { return w.catch(function () {}); })).then(start);
      setTimeout(start, 1800);
    }
    var hero = $('.hero');
    if (hero) {
      if (!onIntro) heroTl.from('.hd__logo', { opacity: 0, duration: 0.8 }, 0);
      heroTl
        .fromTo('.hero__bg', { scale: 1.16 }, { scale: 1, duration: 2.6, ease: 'power3.out' }, 0)
        .from('.lead__meta', { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, ease: 'power4.inOut' }, 0.2)
        .from('.lead__meta > *', { opacity: 0, duration: 0.6 }, 0.8)
        .from('#lead-h .w > span', { yPercent: 110, duration: 1.1, stagger: 0.05, ease: 'power4.out' }, 0.4)
        .from('.lead__txt > *, .hero__count', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.95);
      /* The picture changes slowly, the way the film would; the counter keeps time */
      var pics = $$('.hero__bg img'), cur = 0, hold = 5.2, bar = $('#hero-bar'), hn = $('#hero-n'), hc = $('#hero-cap');
      var run = function () { gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: hold, ease: 'none', onComplete: step }); };
      var step = function () {
        var nx = (cur + 1) % pics.length;
        gsap.to(pics[nx], { opacity: 1, duration: 1.6, ease: 'power2.inOut' });
        gsap.to(pics[cur], { opacity: 0, duration: 1.6, ease: 'power2.inOut' });
        cur = nx; hn.textContent = '0' + (cur + 1); hc.textContent = pics[cur].getAttribute('data-cap');
        run();
      };
      heroTl.add(run, 1.2);
      gsap.to('.hero__bg', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    } else heroTl
      .from('.hd__logo', { yPercent: -120, duration: 0.9, ease: 'power4.out' }, 0)
      .from('#hd-tools > *', { y: -16, opacity: 0, duration: 0.6, stagger: 0.06 }, 0.1)
      .from('.lead__meta', { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, ease: 'power4.inOut' }, 0.1)
      .from('.lead__meta > *', { opacity: 0, duration: 0.6 }, 0.7)
      .from('#lead-h .w > span', { yPercent: 110, duration: 1.1, stagger: 0.05, ease: 'power4.out' }, 0.35)
      .from('.lead__txt > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.9)
      .fromTo('.lead__img', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut' }, 0.6)
      .fromTo('.lead__img img', { scale: 1.35 }, { scale: 1.12, duration: 2, ease: 'power3.out' }, 0.6);
    gsap.to('.lead__img img', { yPercent: 8, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.lead__img', start: 'top 60%', end: 'bottom top', scrub: 0.5 } });
  }

  /* Things arrive in rows */
  ScrollTrigger.batch('[data-in]', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, clearProps: 'transform,opacity' }); }
  });
  $$('.sl').forEach(function (sl) { gsap.from($$('.cardx', sl), { x: 140, opacity: 0, duration: 1.1, stagger: 0.1, clearProps: 'transform,opacity', scrollTrigger: { trigger: sl, start: 'top 85%', once: true } }); });
  gsap.from('#p-img figure', { scale: 0.9, opacity: 0, duration: 0.8, stagger: { each: 0.06, grid: 'auto', from: 'start' }, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#p-img', start: 'top 85%', once: true } });

  /* The years count up */
  $$('.years__n').forEach(function (n) {
    var to = parseInt(n.textContent, 10), o = { v: to - 40 };
    gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: function () { n.textContent = Math.round(o.v); }, scrollTrigger: { trigger: n, start: 'top 88%', once: true } });
  });

  /* Marquee: always moving, faster and reversing with the scroll */
  var mq = $('#marquee');
  if (mq) {
    var loop = gsap.to(mq, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      trigger: '.news', start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        var v = self.getVelocity() / 300;
        gsap.to(loop, { timeScale: (v < 0 ? -1 : 1) * Math.min(8, 1 + Math.abs(v)), duration: 0.3, overwrite: true });
        gsap.to(loop, { timeScale: v < 0 ? -1 : 1, duration: 1.2, delay: 0.3 });
      }
    });
  }
  gsap.from('.news form > *', { y: 20, opacity: 0, duration: 0.6, stagger: 0.05, scrollTrigger: { trigger: '.news form', start: 'top 85%', once: true } });

  $$('details.rowi').forEach(function (q) {
    q.addEventListener('toggle', function () { if (q.open) gsap.from($('p:not(.mono)', q) || q.lastElementChild, { y: -10, opacity: 0, duration: 0.45 }); });
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
