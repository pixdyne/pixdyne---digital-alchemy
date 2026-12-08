/* Autoboys E: behaviour and GSAP motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = hasGsap && !reduce;

  /* Header turns white once the page moves */
  var hd = $('#hd');
  var onScroll = function () { hd.classList.toggle('is-solid', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  var since = $('.hd__since b');
  if (since) since.textContent = new Date().getFullYear() - 2013;

  /* Menu drawer */
  var menu = $('#menu'), openBtn = $('#menu-open'), closeBtn = $('#menu-close');
  var scrim = document.createElement('div'); scrim.className = 'scrim'; document.body.appendChild(scrim);
  var setMenu = function (open) {
    menu.classList.toggle('is-open', open); scrim.classList.toggle('is-on', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) closeBtn.focus(); else openBtn.focus();
    if (open && motion) gsap.from('.menu nav a', { x: -40, opacity: 0, duration: 0.5, stagger: 0.05, delay: 0.2, ease: 'power3.out' });
  };
  openBtn.addEventListener('click', function () { setMenu(true); });
  closeBtn.addEventListener('click', function () { setMenu(false); });
  scrim.addEventListener('click', function () { setMenu(false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

  /* Hero slides */
  var slides = $$('.hero .slide'), dots = $$('#hero-dots button'), nextBtn = $('#hero-next');
  if (slides.length > 1) {
    var cur = 0, busy = false, timer = null, HOLD = 6.5, bar = null;
    var mark = function (i) {
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.style.removeProperty('--p'); });
      slides.forEach(function (s, k) {
        s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
        var a = $('a', s); if (a) a.tabIndex = k === i ? 0 : -1;
      });
    };
    var run = function () {
      if (!motion) return;
      if (bar) bar.kill();
      gsap.set(dots[cur], { '--p': 0 });
      bar = gsap.to(dots[cur], { '--p': 1, duration: HOLD, ease: 'none', onComplete: function () { go(cur + 1); } });
    };
    var go = function (to) {
      to = (to + slides.length) % slides.length;
      if (to === cur || busy) return;
      var a = slides[cur], b = slides[to];
      cur = to; mark(to);
      if (!motion) { a.classList.remove('is-on'); b.classList.add('is-on'); return; }
      busy = true;
      gsap.set(b, { zIndex: 2 }); gsap.set(a, { zIndex: 1 }); b.classList.add('is-on');
      gsap.timeline({ onComplete: function () { a.classList.remove('is-on'); gsap.set([a, b], { clearProps: 'zIndex,clipPath' }); busy = false; run(); } })
        .fromTo(b, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut' })
        .fromTo($('img', b), { scale: 1.2, xPercent: 6 }, { scale: 1, xPercent: 0, duration: 1.6, ease: 'power3.out' }, 0)
        .to($('img', a), { xPercent: -6, duration: 1.1, ease: 'power4.inOut' }, 0)
        .fromTo($$('.slide__txt > *', b), { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out' }, 0.55)
        .set($('img', a), { xPercent: 0 });
    };
    nextBtn.addEventListener('click', function () { go(cur + 1); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    var hero = $('.hero');
    hero.addEventListener('mouseenter', function () { if (bar) bar.pause(); });
    hero.addEventListener('mouseleave', function () { if (bar) bar.resume(); });
    hero.addEventListener('focusin', function () { if (bar) bar.pause(); });
    mark(0); run();
  }

  /* Rails */
  $$('[data-rail]').forEach(function (rail) {
    var track = $('.rail__track', rail), items = $$('li', track), prev = $('.rail__prev', rail), next = $('.rail__next', rail), i = 0;
    var go = function (to, instant) {
      var step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : 0;
      var max = Math.max(0, track.scrollWidth - track.clientWidth);
      var last = step ? Math.ceil(max / step) : 0;
      i = Math.max(0, Math.min(last, to));
      var x = -Math.min(i * step, max);
      if (motion && !instant) gsap.to(track, { x: x, duration: 0.9, ease: 'power3.inOut', overwrite: true });
      else track.style.transform = 'translateX(' + x + 'px)';
      prev.disabled = i === 0; next.disabled = i >= last;
    };
    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });
    window.addEventListener('resize', function () { go(i, true); });
    var sx = null;
    track.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) { if (sx === null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); sx = null; });
    go(0, true);
  });

  /* The week: today is picked, any day can be asked */
  (function () {
    var btns = $$('.cal__days button'), s = $('#status'), h = $('#cal-h'), p = $('#cal-p'), parts;
    if (!btns.length) return;
    var names = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
    var pick = function (b, focus) {
      var d = b.getAttribute('data-day');
      btns.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; });
      h.textContent = names[d] + (b.classList.contains('is-today') ? ', today' : '');
      p.textContent = d === 'Sat' ? 'By appointment only. Call 1800 282 697 or send a booking request to arrange a time.'
        : d === 'Sun' ? 'Closed. Send a booking request and we call you back on Monday.'
          : 'Open 8:30am to 5:30pm.';
      if (focus) b.focus();
      if (motion) gsap.from([h, p], { y: 16, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out' });
    };
    btns.forEach(function (b, k) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(btns[(k + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length], true); } });
    });
    try { parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()); } catch (e) { btns[0].tabIndex = 0; return; }
    var get = function (t) { var x = parts.filter(function (y) { return y.type === t; })[0]; return x ? x.value : ''; };
    var day = get('weekday'), mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    var weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(day) > -1, open = weekday && mins >= 510 && mins < 1050, text;
    if (open) text = 'Open now · until 5:30pm';
    else if (weekday && mins < 510) text = 'Closed now · opens today 8:30am';
    else if (day === 'Sat') text = 'Saturday · by appointment';
    else if (day === 'Fri' || day === 'Sun') text = 'Closed now · opens Monday 8:30am';
    else text = 'Closed now · opens tomorrow 8:30am';
    s.textContent = text;
    var today = btns.filter(function (b) { return b.getAttribute('data-day') === day; })[0];
    if (today) { today.classList.add('is-today'); var m = motion; motion = false; pick(today); motion = m; }
  })();

  var form = $('#enquiry');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return $('#' + id).value.trim(); };
    var body = 'Name: ' + v('f-name') + '\nPhone: ' + v('f-phone') + '\nCar: ' + v('f-car') + '\nService: ' + v('f-service');
    window.location.href = 'mailto:info@autoboys.com.au?subject=' + encodeURIComponent('Booking request: ' + v('f-service') + ', ' + v('f-car')) + '&body=' + encodeURIComponent(body);
  });
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  gsap.defaults({ ease: 'power3.out' });

  /* Arrival */
  gsap.timeline({ delay: 0.1 })
    .from('.hd__logo', { y: -20, opacity: 0, duration: 0.7 }, 0)
    .from('.hd__mark i', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.6, stagger: 0.1, ease: 'power4.out' }, 0.2)
    .fromTo('.hero', { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath' }, 0.1)
    .fromTo('.slide.is-on img', { scale: 1.25 }, { scale: 1, duration: 2, ease: 'power3.out' }, 0.1)
    .from('.slide.is-on .slide__txt > *', { y: 40, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.8)
    .from('.hero__next, .hero__dots', { opacity: 0, duration: 0.6 }, 1.3);

  ScrollTrigger.batch('[data-in]', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 36, opacity: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform,opacity' }); }
  });
  $$('.rail').forEach(function (r) { gsap.from($$('li', r), { x: 120, opacity: 0, duration: 0.9, stagger: 0.09, clearProps: 'transform,opacity', scrollTrigger: { trigger: r, start: 'top 88%', once: true } }); });

  /* Banners: the picture drifts, the headline arrives */
  $$('.ban').forEach(function (b) {
    gsap.fromTo($('img', b), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: 0.4 } });
    gsap.from($$('.ban__txt > *', b), { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, scrollTrigger: { trigger: b, start: 'top 55%', once: true } });
  });

  /* Anchor row: the red bar follows the section in view */
  var anchors = $('#anchors'), abar = $('#anchors-bar');
  if (anchors && abar) {
    var links = $$('a', anchors);
    var move = function (a) {
      links.forEach(function (l) { l.classList.toggle('is-on', l === a); });
      gsap.to(abar, { x: a ? a.offsetLeft : 0, width: a ? a.offsetWidth : 0, duration: 0.5, ease: 'power3.out' });
    };
    links.forEach(function (a) {
      var sec = $(a.getAttribute('href'));
      if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 60%', onToggle: function (self) { if (self.isActive) move(a); } });
      a.addEventListener('mouseenter', function () { move(a); });
    });
  }

  gsap.from('.mosaic figure', { scale: 0.86, opacity: 0, duration: 0.7, stagger: { each: 0.06, from: 'random' }, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.mosaic', start: 'top 85%', once: true } });
  $$('.four__n').forEach(function (n, k) { gsap.from(n, { yPercent: 50, opacity: 0, duration: 0.8, delay: k * 0.08, scrollTrigger: { trigger: n, start: 'top 92%', once: true } }); });
  gsap.from('.cal__days button', { y: 20, opacity: 0, duration: 0.5, stagger: 0.05, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.cal', start: 'top 85%', once: true } });
  $$('.qa details').forEach(function (q) {
    q.addEventListener('toggle', function () { if (q.open) gsap.from($('p', q), { y: -8, opacity: 0, duration: 0.4 }); });
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
