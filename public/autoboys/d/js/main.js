/* Autoboys D: behaviour and GSAP motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = hasGsap && !reduce;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* Header slides away going down, returns going up */
  var hd = $('#hd'), lastY = 0, menu = $('#menu'), openBtn = $('#menu-open');
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    hd.classList.toggle('is-away', y > 200 && y > lastY && !menu.classList.contains('is-open'));
    lastY = y;
  }, { passive: true });

  var setMenu = function (open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && motion) gsap.from('.menu a', { y: 24, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
  };
  openBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  /* Chapter sheet */
  var sheet = $('#sheet'), data = $('#chapters');
  if (sheet && data) {
    var ch = JSON.parse(data.textContent), cur = 0, opener = null;
    var img = $('#sheet-img'), t = $('#sheet-t'), body = $('#sheet-p'), go = $('#sheet-go'), num = $('#sheet-n');
    var fill = function (i) {
      cur = (i + ch.length) % ch.length;
      var c = ch[cur];
      img.src = 'assets/img/' + c.img; img.alt = c.alt;
      t.innerHTML = '<span>' + pad(cur + 1) + '.</span> ' + c.t;
      body.innerHTML = c.p.map(function (x) { return '<p>' + x + '</p>'; }).join('');
      go.href = c.href; go.firstChild.nodeValue = c.go + ' ';
      num.textContent = pad(cur + 1) + ' / ' + pad(ch.length);
    };
    var show = function (i, dir) {
      if (!motion) { fill(i); return; }
      gsap.timeline()
        .to('.sheet__txt > *', { y: -16 * dir, opacity: 0, duration: 0.25, stagger: 0.03, ease: 'power2.in' })
        .to(img, { opacity: 0, duration: 0.25 }, 0)
        .add(function () { fill(i); })
        .fromTo(img, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out' })
        .fromTo('.sheet__txt > *', { y: 24 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' }, '<0.05');
    };
    var open = function (i, from) {
      opener = from; fill(i);
      sheet.hidden = false; document.body.style.overflow = 'hidden';
      $('#sheet-close').focus();
      if (motion) gsap.timeline()
        .fromTo(sheet, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power4.inOut', clearProps: 'clipPath' })
        .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.4, ease: 'power3.out' }, 0.1)
        .fromTo('.sheet__txt > *', { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.45);
    };
    var close = function () {
      var done = function () { sheet.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus(); };
      if (motion) gsap.to(sheet, { opacity: 0, duration: 0.3, onComplete: function () { done(); gsap.set(sheet, { clearProps: 'opacity' }); } }); else done();
    };
    $$('[data-ch]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); open(parseInt(a.getAttribute('data-ch'), 10), a); }); });
    $('#sheet-close').addEventListener('click', close);
    $('#sheet-prev').addEventListener('click', function () { show(cur - 1, -1); });
    $('#sheet-next').addEventListener('click', function () { show(cur + 1, 1); });
    go.addEventListener('click', function () { if (go.getAttribute('href').charAt(0) === '#') close(); });
    document.addEventListener('keydown', function (e) {
      if (sheet.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(cur + 1, 1);
      if (e.key === 'ArrowLeft') show(cur - 1, -1);
      if (e.key === 'Tab') {
        var f = $$('button, a[href]', sheet), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* Open or closed right now, Melbourne time */
  (function () {
    var s = $('#status'), parts;
    if (!s) return;
    try { parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()); } catch (e) { return; }
    var get = function (k) { var p = parts.filter(function (x) { return x.type === k; })[0]; return p ? p.value : ''; };
    var day = get('weekday'), mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    var weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(day) > -1, open = weekday && mins >= 510 && mins < 1050, text;
    if (open) text = 'Open now, until 5:30pm';
    else if (weekday && mins < 510) text = 'Closed now, opens today at 8:30am';
    else if (day === 'Sat') text = 'Saturday, by appointment';
    else if (day === 'Fri' || day === 'Sun') text = 'Closed now, opens Monday at 8:30am';
    else text = 'Closed now, opens tomorrow at 8:30am';
    s.classList.toggle('is-open', open);
    ($('span', s) || s).textContent = text + '. Send the form and we will call you back.';
    var bs = $('#bar-status'); if (bs) bs.textContent = text;
  })();

  var barX = $('#bar-x');
  if (barX) barX.addEventListener('click', function () { document.body.classList.remove('has-bar'); });

  var form = $('#enquiry');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return $('#' + id).value.trim(); };
    var body = 'Name: ' + v('f-name') + '\nPhone: ' + v('f-phone') + '\nCar: ' + v('f-car') + '\nService: ' + v('f-service');
    window.location.href = 'mailto:info@autoboys.com.au?subject=' + encodeURIComponent('Booking request: ' + v('f-service') + ', ' + v('f-car')) + '&body=' + encodeURIComponent(body);
  });
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  if (!motion) { document.documentElement.classList.remove('intro-on'); return; }
  window.__intro = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  gsap.defaults({ ease: 'power3.out' });

  /* Arrival: the title settles, the picture opens from a line */
  var introEl = $('#intro'), onIntro = introEl && document.documentElement.classList.contains('intro-on');
  var arrive = gsap.timeline({ delay: 0.1, paused: !!onIntro });
  if (onIntro) {
    var chars = function (el) { el.innerHTML = el.textContent.split('').map(function (c) { return '<i>' + (c === ' ' ? '&nbsp;' : c) + '</i>'; }).join(''); return $$('i', el); };
    var smalls = $$('.intro__s', introEl).map(chars), big = chars($('#intro-big'));
    var type = function (cs) { return gsap.to(cs, { opacity: 1, duration: 0.01, stagger: 0.045, ease: 'none' }); };
    var runIntro = function () {
      var tl = gsap.timeline({ onComplete: function () { document.documentElement.classList.remove('intro-on'); introEl.parentNode.removeChild(introEl); ScrollTrigger.refresh(); } })
        .add(type(smalls[0]), 0.2)
        .to(big, { y: '0%', duration: 1.05, stagger: 0.075, ease: 'power4.out', force3D: true }, 0.65)
        .add(type(smalls[1]), 1.0)
        .add(type(smalls[2]), 1.55)
        .to(introEl, { yPercent: -100, duration: 1.15, ease: 'power4.inOut', force3D: true }, 2.7)
        .add(function () { arrive.play(); }, 3.05);
      var skip = function () { tl.timeScale(4); };
      document.addEventListener('click', skip, { once: true });
      document.addEventListener('keydown', skip, { once: true });
    };
    var started = false, start = function () { if (!started) { started = true; requestAnimationFrame(function () { requestAnimationFrame(runIntro); }); } };
    if (document.fonts && document.fonts.load) document.fonts.load('500 1em "Inter Tight"').then(start, start);
    setTimeout(start, 1500);
  }
  var kh = $('.khero');
  if (kh) {
    arrive
      .fromTo('.khero__bg', { scale: 1.14 }, { scale: 1, duration: 2.6, ease: 'power3.out', force3D: true }, 0)
      .from('.khero__h', { y: 44, opacity: 0, duration: 1.2, ease: 'power3.out' }, 0.3);
    /* The picture changes slowly, the way a film would */
    var kp = $$('.khero__bg img'), kc = 0;
    setInterval(function () {
      var nx = (kc + 1) % kp.length;
      gsap.to(kp[nx], { opacity: 1, duration: 1.6, ease: 'power2.inOut' });
      gsap.to(kp[kc], { opacity: 0, duration: 1.6, ease: 'power2.inOut' });
      kc = nx;
    }, 5200);
    gsap.to('.khero__bg', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: kh, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.from('.say > *', { y: 36, opacity: 0, duration: 0.9, stagger: 0.12, scrollTrigger: { trigger: '.say', start: 'top 88%', once: true } });
  }
  arrive
    .from('.crumbs', { opacity: 0, duration: 0.6 }, 0)
    .from('.top__h span', { y: 40, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.05)
    .from('.top__p', { y: 24, opacity: 0, duration: 0.8 }, 0.3)
    .fromTo('.film__img', { clipPath: 'inset(48% 0% 48% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power4.inOut' }, 0.25)
    .fromTo('.film__img img', { scale: 1.3 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0.25)
    .from('.film__btn', { scale: 0, duration: 0.7, ease: 'back.out(1.6)' }, 1.3)
    .from('.film__t > *', { y: 20, opacity: 0, duration: 0.7, stagger: 0.08 }, 1.2);
  gsap.to('.film__img img', { yPercent: 7, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.film', start: 'top top', end: 'bottom top', scrub: 0.4 } });

  /* Each picture is uncovered from below as its row arrives */
  ScrollTrigger.batch('.eps li', {
    start: 'top 90%', once: true,
    onEnter: function (els) {
      els.forEach(function (li, k) {
        gsap.timeline({ delay: k * 0.09 })
          .fromTo($('.ep__img', li), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.out' })
          .from($('.ep__img img', li), { scale: 1.3, duration: 1.5 }, 0)
          .from($$('strong, .ep__go', li), { y: 18, opacity: 0, duration: 0.6, stagger: 0.07 }, 0.35);
      });
    }
  });
  ScrollTrigger.batch('[data-in]:not(.eps li)', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 32, opacity: 0, duration: 0.8, stagger: 0.07, clearProps: 'transform,opacity' }); }
  });
  $$('.sec__h').forEach(function (h) {
    gsap.from($$('span', h), { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
  $$('.four .num').forEach(function (n) {
    gsap.from(n, { yPercent: 60, opacity: 0, duration: 0.9, scrollTrigger: { trigger: n, start: 'top 92%', once: true } });
  });
  $$('.qa details').forEach(function (q) {
    q.addEventListener('toggle', function () { if (q.open) gsap.from($('p', q), { y: -8, opacity: 0, duration: 0.4 }); });
  });
  gsap.fromTo('.book__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  gsap.from('.book h2, .book__status', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, scrollTrigger: { trigger: '.book', start: 'top 80%', once: true } });
  gsap.from('.book form > input, .book form > select, .book form > .btn', { y: 24, opacity: 0, duration: 0.7, stagger: 0.08, scrollTrigger: { trigger: '.book form', start: 'top 88%', once: true } });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
