/* Neway Works — behaviour first (works without GSAP), then the motion layer. */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const hasGsap = !!window.gsap;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n, l = 2) => String(n).padStart(l, '0');

  /* The words this script writes itself, in the page's language (index.html / zh.html) */
  const zh = root.lang.toLowerCase().startsWith('zh');
  const W = zh ? {
    granted: '验证通过', locked: '已上锁', unlocked: '已解锁', cab: '双排，',
    interested: (name) => `我想咨询 ${name}。`,
    shot: (n, of) => `Neway Works 安装实拍，第 ${n} 张，共 ${of} 张`,
    glyphs: '0123456789',
  } : {
    granted: 'Access granted', locked: 'Locked', unlocked: 'Unlocked', cab: 'Dual cab, ',
    interested: (name) => `I'm interested in the ${name}.`,
    shot: (n, of) => `Neway Works install, photograph ${n} of ${of}`,
    glyphs: 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789',
  };
  /* The language switch keeps the colour theme you are looking at */
  $$('.lang a').forEach((a) => { a.href = a.getAttribute('href') + location.search; });

  /* ---------- Bar: solid once you leave the top, away on the way down, a hairline of progress ---------- */
  const bar = $('.bar');
  const progress = $('.bar__progress');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const max = root.scrollHeight - innerHeight;
    bar.classList.toggle('is-solid', y > 24);
    bar.classList.toggle('is-away', y > 320 && y > lastY);
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu (narrow screens) ---------- */
  const menuBtn = $('.bar__menu');
  const setNav = (open) => { root.classList.toggle('nav-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setNav(!root.classList.contains('nav-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });

  /* ---------- In-page links glide to the section opener ---------- */
  $$('a[href^="#"]:not(.skip)').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id.length > 1 && $(id);
    if (!target) return;
    e.preventDefault();
    setNav(false);
    const anchor = $('.sec-head', target) || target;
    const top = id === '#top' ? 0 : anchor.getBoundingClientRect().top + scrollY - 84;
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  }));

  /* ---------- A readout that settles letter by letter ---------- */
  const GLYPHS = W.glyphs;
  function scramble(el, text, duration = .5) {
    if (el._tw) el._tw.kill();
    if (!hasGsap || reduce) { el.textContent = text; return; }
    const o = { p: 0 };
    el._tw = gsap.to(o, {
      p: 1, duration, ease: 'none',
      onUpdate() {
        const n = Math.floor(o.p * text.length);
        let s = text.slice(0, n);
        for (let i = n; i < text.length; i++) s += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        el.textContent = s;
      },
      onComplete() { el.textContent = text; },
    });
  }

  /* ---------- Fit your ute ---------- */
  const fitForm = $('.fit__list');
  const fitInputs = $$('input[name="ute"]', fitForm);
  const fitImg = $('#fit-img');
  const fitName = $('#fit-name');
  const fitYears = $('#fit-years');
  const fitN = $('#fit-n');
  const fitOut = $('.fit__out');
  const fitGo = $('#fit-go');
  const uteSelect = $('#f-ute');
  const msg = $('#f-msg');
  const uteSrc = (input) => `assets/img/ute-${input.value}.webp`;

  let fitTl;
  function showUte(input) {
    fitImg.src = uteSrc(input);
    fitImg.alt = `${input.dataset.name}, ${input.dataset.years}`;
    fitYears.textContent = `${W.cab}${input.dataset.years}`;
    fitN.textContent = pad(fitInputs.indexOf(input) + 1);
  }
  function pickUte(input) {
    if (!hasGsap || reduce) { showUte(input); fitName.textContent = input.dataset.name; return; }
    if (fitTl) fitTl.progress(1);
    fitOut.setAttribute('aria-busy', 'true');
    fitTl = gsap.timeline({ onComplete: () => fitOut.removeAttribute('aria-busy') })
      .fromTo('.bay__scan', { yPercent: -100, opacity: 1 }, { yPercent: 400, duration: .8, ease: 'power2.inOut' }, 0)
      .to(fitImg, { opacity: 0, scale: 1.05, duration: .22, ease: 'power2.in' }, 0)
      .add(() => showUte(input), .24)
      .add(() => scramble(fitName, input.dataset.name, .45), .24)
      .fromTo(fitImg, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: .7, ease: 'expo.out' }, .36)
      .fromTo(fitYears, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, ease: 'power3.out' }, .42)
      .fromTo('.fit__prices li', { opacity: .25 }, { opacity: 1, duration: .3, stagger: .04 }, .4)
      .set('.bay__scan', { opacity: 0 });
  }
  const stacked = matchMedia('(max-width: 1100px)');
  fitForm.addEventListener('change', (e) => {
    if (e.target.name !== 'ute') return;
    pickUte(e.target);
    /* On narrow screens the answer sits under the list: bring it into view */
    if (stacked.matches) $('.fit__result').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
  fitGo.addEventListener('click', () => {
    const cur = $('input[name="ute"]:checked', fitForm);
    if (!cur) return;
    const want = `${cur.dataset.name}, ${cur.dataset.years}`;
    const opt = [...uteSelect.options].find((o) => o.text === want);
    if (opt) uteSelect.value = opt.value || opt.text;
  });
  /* Fetch the other utes once the page is in, so a pick never shows an empty bay */
  addEventListener('load', () => setTimeout(() => fitInputs.forEach((i) => { new Image().src = uteSrc(i); }), 1500));

  /* ---------- System cards: a soft light follows the pointer ---------- */
  $$('.card').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Dealers by state ---------- */
  const chips = $$('.chips button');
  const groups = $$('.lineup tbody');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const state = chip.dataset.state;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    groups.forEach((g) => { g.hidden = state !== 'all' && g.dataset.state !== state; });
    if (hasGsap && !reduce) {
      const rows = groups.filter((g) => !g.hidden).flatMap((g) => $$('tr:not(.lineup__state)', g));
      gsap.fromTo(rows, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35, stagger: .02, clearProps: 'transform', overwrite: true });
      ScrollTrigger.refresh();
    }
  }));

  /* ---------- Enquiry: a system link fills the message; submit opens the visitor's mail ---------- */
  let autoMsg = '';
  $$('[data-system]').forEach((a) => a.addEventListener('click', () => {
    if (msg.value && msg.value !== autoMsg) return;
    autoMsg = W.interested(a.dataset.system);
    msg.value = autoMsg;
  }));
  $('#enquiry').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const ute = f.ute.value || 'not given';
    const subject = `Enquiry from ${f.name.value}${f.ute.value ? ' / ' + f.ute.value : ''}`;
    const body = `Name: ${f.name.value}\nEmail: ${f.email.value}\nUte: ${ute}\n\n${f.message.value}`;
    location.href = `mailto:admin@newayworks.com.au?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Installs lightbox ---------- */
  const shots = [105, 107, 108, 109, 110, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127];
  const box = $('#box');
  const boxImg = $('#box-img');
  const boxCount = $('#box-count');
  let at = 0;
  function showShot(i) {
    at = (i + shots.length) % shots.length;
    boxImg.src = `assets/img/install-${shots[at]}.webp`;
    boxImg.alt = W.shot(at + 1, shots.length);
    boxCount.textContent = `${pad(at + 1)} / ${shots.length}`;
    if (hasGsap && !reduce) gsap.fromTo(boxImg, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .45, ease: 'expo.out' });
  }
  $$('.installs [data-i]').forEach((b) => b.addEventListener('click', () => { box.showModal(); showShot(+b.dataset.i); }));
  $('.box__close').addEventListener('click', () => box.close());
  $('.box__nav--prev').addEventListener('click', () => showShot(at - 1));
  $('.box__nav--next').addEventListener('click', () => showShot(at + 1));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') showShot(at - 1);
    if (e.key === 'ArrowRight') showShot(at + 1);
  });

  /* ================= Motion ================= */
  if (!hasGsap) { root.classList.add('no-gsap'); return; }
  if (reduce) { root.classList.add('door-done'); return; }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power3.out' });
  const mm = gsap.matchMedia();

  /* ---------- The door: the dial runs to 100, the bolts draw back, the slabs part ---------- */
  let seen = false;
  try { seen = !!sessionStorage.getItem('nw-door'); sessionStorage.setItem('nw-door', '1'); } catch (_) { /* private mode */ }

  gsap.set('.line__in', { yPercent: 110 });
  gsap.set('.hero__rise', { yPercent: 12, opacity: 0, scale: .96 });
  gsap.set('.hero__copy .tag, .hero__side > *, .hero__stats > div, .hero__status', { opacity: 0, y: 18 });
  gsap.set('.mark', { opacity: 0 });
  gsap.set('.hero__light', { opacity: 0 });
  gsap.set(bar, { yPercent: -100 });

  const doorN = $('#door-n');
  const doorStatus = $('#door-status');
  const count = { v: 0 };
  const T = seen ? .1 : .95; /* when the slabs start to part; a return visit skips the dial */
  const intro = gsap.timeline({ onComplete: () => root.classList.add('door-done') });
  if (seen) {
    gsap.set('.door__core, .door__meta', { opacity: 0 });
  } else {
    intro
      .to('.dial__arc', { strokeDashoffset: 0, duration: .72, ease: 'power2.inOut' }, .08)
      .to(count, { v: 100, duration: .72, ease: 'power2.inOut', onUpdate: () => { doorN.textContent = pad(Math.round(count.v), 3); } }, .08)
      .to('.dial__spin', { rotation: 120, svgOrigin: '120 120', duration: .8, ease: 'power3.inOut' }, .04)
      .add(() => { doorStatus.textContent = W.granted; doorStatus.classList.add('is-ok'); }, .8)
      .to('.dial__bolts rect', { x: (i) => [0, 0, 12, -12][i], y: (i) => [12, -12, 0, 0][i], opacity: 0, duration: .16, ease: 'power2.in' }, .8)
      .to('.door__core', { scale: .9, opacity: 0, duration: .2, ease: 'power2.in' }, .88)
      .to('.door__meta', { opacity: 0, duration: .2 }, .9);
  }
  intro
    .fromTo('.door__seam', { scaleY: 0 }, { scaleY: 1, duration: .22, ease: 'power2.out' }, Math.max(0, T - .12))
    .to('.door__slab--l', { xPercent: -101, duration: .9, ease: 'expo.inOut' }, T)
    .to('.door__slab--r', { xPercent: 101, duration: .9, ease: 'expo.inOut' }, T)
    .to('.door__seam', { opacity: 0, duration: .3 }, T + .12)
    .to('.hero__light', { opacity: 1, duration: 1.2, ease: 'power1.out' }, T + .3)
    .to('.line__in', { yPercent: 0, duration: .9, ease: 'expo.out', stagger: .09 }, T + .28)
    .to('.hero__rise', { yPercent: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out' }, T + .28)
    .to('.hero__copy .tag, .hero__side > *', { opacity: 1, y: 0, duration: .6, stagger: .07 }, T + .45)
    .to('.hero__stats > div', { opacity: 1, y: 0, duration: .6, stagger: .06 }, T + .55)
    .to(bar, { yPercent: 0, duration: .5, clearProps: 'transform' }, T + .5)
    .to('.hero__status', { opacity: 1, y: 0, duration: .5 }, T + .75)
    .to('.mark', { opacity: 1, duration: .4, stagger: .12 }, T + .9)
    .from('.mark span', { opacity: 0, x: (i, el) => (el.parentNode.classList.contains('mark--l') ? 14 : -14), duration: .5, stagger: .12 }, T + .9);

  /* ---------- Section openers: the rule draws, the label slides in, the headline rises line by line ---------- */
  $$('.sec-head').forEach((h) => {
    const st = { trigger: h, start: 'top 88%', once: true };
    gsap.fromTo(h, { '--rule': 0 }, { '--rule': 1, duration: 1.2, ease: 'expo.out', scrollTrigger: st });
    const tag = $('.tag', h);
    if (tag) gsap.from(tag, { opacity: 0, x: -14, duration: .6, delay: .1, scrollTrigger: st });
  });
  $$('.head').forEach((h) => {
    SplitText.create(h, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 108, duration: .95, ease: 'expo.out', stagger: .1,
        scrollTrigger: { trigger: h, start: 'top 90%', once: true },
      }),
    });
  });
  const rise = (targets, trigger, vars = {}) => gsap.from(targets, {
    y: 26, opacity: 0, duration: .7, stagger: .07,
    scrollTrigger: { trigger, start: 'top 84%', once: true }, ...vars,
  });
  $$('.sec-head > .lead, .sec-head--stack .lead').forEach((l) => rise(l, l, { delay: .15 }));

  /* ---------- Hero: the copy lifts away and the drawers unlock as you leave ---------- */
  const status = $('.hero__status');
  const statusText = $('#hero-status');
  let isOpen = false;
  const setOpen = (open) => {
    if (open === isOpen) return;
    isOpen = open;
    status.classList.toggle('is-open', open);
    scramble(statusText, open ? W.unlocked : W.locked, .3);
  };
  mm.add('(min-width: 900px)', () => {
    gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=100%', pin: true, scrub: .6, anticipatePin: 1, onUpdate: (self) => setOpen(self.progress > .5) },
    })
      .to('.hero__copy', { yPercent: -28, autoAlpha: 0, duration: .3, ease: 'power1.in' }, 0)
      .to('.marks', { autoAlpha: 0, duration: .12 }, 0)
      .to('.hero__stage', { scale: 1.26, y: () => -innerHeight * .12, transformOrigin: '50% 100%', ease: 'none', duration: .85 }, .08)
      .to('.hero__shot--closed', { opacity: 0, duration: .18, ease: 'none' }, .44)
      .to('.hero__shot--open', { opacity: 1, duration: .18, ease: 'none' }, .44)
      .to({}, { duration: .1 });
  });
  mm.add('(max-width: 899px)', () => {
    gsap.timeline({
      scrollTrigger: { trigger: '.hero__stage', start: 'top 55%', end: 'bottom 12%', scrub: .4, onUpdate: (self) => setOpen(self.progress > .45) },
    })
      .to('.hero__shot--closed', { opacity: 0, duration: .3, ease: 'none' }, .3)
      .to('.hero__shot--open', { opacity: 1, duration: .3, ease: 'none' }, .3)
      .to({}, { duration: .4 });
  });

  /* ---------- The build: four numbers behind four shutters ---------- */
  const specItems = $$('.spec-item');
  const segs = $$('.specs__meter i');
  const setNum = (num, v) => { num.textContent = v.toFixed(+num.dataset.decimals); };
  mm.add('(min-width: 900px)', () => {
    const specs = $('.specs');
    specs.classList.add('is-staged');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.specs__stage', start: 'top top', end: '+=300%', pin: true, scrub: .5, anticipatePin: 1 } });
    gsap.set(segs[0], { '--p': 1 });
    specItems.forEach((it, i) => {
      const pic = $('.spec-item__pic', it), img = $('img', pic), txt = $('.spec-item__txt', it), num = $('[data-count]', it);
      const end = parseFloat(num.dataset.count), o = { v: 0 };
      if (i === 0) {
        const st = { trigger: '.specs__stage', start: 'top 62%', once: true };
        gsap.fromTo(pic, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: st });
        gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: st });
        gsap.fromTo(o, { v: 0 }, { v: end, duration: 1.3, delay: .3, ease: 'power2.out', onUpdate: () => setNum(num, o.v), scrollTrigger: st });
        gsap.from(txt.children, { y: 30, opacity: 0, duration: .7, delay: .3, stagger: .1, scrollTrigger: st });
        gsap.from('.specs__meter', { opacity: 0, duration: .6, delay: .6, scrollTrigger: st });
        return;
      }
      const prev = $('.spec-item__txt', specItems[i - 1]);
      gsap.set(pic, { clipPath: 'inset(0% 0% 0% 100%)' });
      gsap.set(txt, { autoAlpha: 0 });
      tl.to(prev, { autoAlpha: 0, yPercent: -6, duration: .16, ease: 'power1.in' }, i - .62)
        .to(pic, { clipPath: 'inset(0% 0% 0% 0%)', duration: .6, ease: 'power2.inOut' }, i - .6)
        .fromTo(img, { scale: 1.3, xPercent: 8 }, { scale: 1, xPercent: 0, duration: .6, ease: 'power2.out' }, i - .6)
        .to(segs[i], { '--p': 1, duration: .6, ease: 'none' }, i - .6)
        .fromTo(txt, { autoAlpha: 0, yPercent: 6 }, { autoAlpha: 1, yPercent: 0, duration: .2, ease: 'power1.out' }, i - .42)
        .fromTo(o, { v: 0 }, { v: end, duration: .34, ease: 'power1.out', onUpdate: () => setNum(num, o.v) }, i - .42);
    });
    tl.to({}, { duration: .35 });
    return () => {
      specs.classList.remove('is-staged');
      specItems.forEach((it) => { const n = $('[data-count]', it); setNum(n, parseFloat(n.dataset.count)); });
    };
  });
  mm.add('(max-width: 899px)', () => {
    specItems.forEach((it) => {
      const num = $('[data-count]', it), end = parseFloat(num.dataset.count), o = { v: 0 };
      const pic = $('.spec-item__pic', it);
      const st = { trigger: it, start: 'top 80%', once: true };
      gsap.fromTo(pic, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', scrollTrigger: st });
      gsap.fromTo($('img', pic), { scale: 1.2 }, { scale: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: st });
      const st2 = { trigger: $('.spec-item__txt', it), start: 'top 88%', once: true };
      gsap.fromTo(o, { v: 0 }, { v: end, duration: 1.2, ease: 'power2.out', onUpdate: () => setNum(num, o.v), scrollTrigger: st2 });
      gsap.from($('.spec-item__txt', it).children, { y: 22, opacity: 0, duration: .7, stagger: .08, scrollTrigger: st2 });
    });
  });

  /* ---------- Inside every system: the picture lights up, the panel slides in from the right edge, the list follows ---------- */
  const inSt = { trigger: '.inside', start: 'top 66%', once: true };
  const inWide = window.matchMedia('(min-width: 1101px)').matches;
  gsap.fromTo('.inside__bg img', { yPercent: -9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.inside', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.inside__bg img', { scale: 1.16, filter: 'brightness(.35)' }, { scale: 1, filter: 'brightness(1)', duration: 2.2, ease: 'expo.out', scrollTrigger: inSt });
  gsap.from('.inside__wrap', inWide
    ? { xPercent: 101, duration: 1.35, ease: 'expo.out', scrollTrigger: inSt }
    : { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.inside__wrap', start: 'top 86%', once: true } });
  gsap.from('.points li', { y: 26, opacity: 0, duration: .8, ease: 'expo.out', stagger: .07, delay: inWide ? .55 : 0, scrollTrigger: inWide ? inSt : { trigger: '.points', start: 'top 86%', once: true } });
  gsap.from('.points__n', { opacity: 0, x: -10, duration: .5, stagger: .07, delay: inWide ? .8 : .2, scrollTrigger: inWide ? inSt : { trigger: '.points', start: 'top 86%', once: true } });

  /* ---------- Systems ---------- */
  const cardSt = { trigger: '.cards', start: 'top 84%', once: true };
  gsap.from('.cards li', { y: 44, opacity: 0, duration: .9, ease: 'expo.out', stagger: .07, clearProps: 'transform', scrollTrigger: cardSt });
  gsap.from('.card__pic img', { scale: .82, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .07, delay: .15, clearProps: 'transform', scrollTrigger: cardSt });

  /* ---------- Modules: the two drawers come in from either side ---------- */
  const modSt = { trigger: '.modules__pics', start: 'top 78%', once: true };
  gsap.from('.modules__pic--a', { xPercent: -40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: modSt });
  gsap.from('.modules__pic--b', { xPercent: 40, opacity: 0, duration: 1.3, ease: 'expo.out', delay: .12, scrollTrigger: modSt });
  gsap.fromTo('.modules__pic--b', { yPercent: 4 }, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.modules', start: 'top bottom', end: 'bottom top', scrub: true } });
  rise('.spec tr, .modules__body .btn', '.spec', { stagger: .05, y: 16 });

  /* ---------- Fit ---------- */
  gsap.from('.fit__list label', { x: -24, opacity: 0, duration: .55, stagger: .03, clearProps: 'transform', scrollTrigger: { trigger: '.fit__list', start: 'top 84%', once: true } });
  const baySt = { trigger: '.bay', start: 'top 82%', once: true };
  gsap.fromTo('.bay', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', scrollTrigger: baySt });
  gsap.fromTo('.bay__scan', { yPercent: -100, opacity: 1 }, { yPercent: 400, duration: 1.1, delay: .5, ease: 'power2.inOut', scrollTrigger: baySt, onComplete: () => gsap.set('.bay__scan', { opacity: 0 }) });
  rise('.fit__out > *', '.fit__out', { delay: .2 });

  /* ---------- Installs: two rows of photographs drift past each other ---------- */
  $('.reel').classList.add('is-reeled');
  $$('.reel__row').forEach((row, i) => {
    const dist = () => Math.max(0, row.scrollWidth - innerWidth);
    gsap.fromTo(row, { x: () => (i ? -dist() : 0) }, {
      x: () => (i ? 0 : -dist()), ease: 'none',
      scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true },
    });
  });
  gsap.from('.shot', { opacity: 0, y: 30, duration: .8, stagger: .05, scrollTrigger: { trigger: '.reel', start: 'top 85%', once: true } });
  rise('.installs__all', '.installs__side', { delay: .25 });

  /* ---------- Dealers ---------- */
  rise('.chips button', '.chips', { stagger: .04, y: 14 });
  const rows = $$('.lineup tbody tr:not(.lineup__state)');
  gsap.set(rows, { opacity: 0, y: 14 });
  ScrollTrigger.batch(rows, { start: 'top 94%', once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: .5, stagger: .04, clearProps: 'transform' }) });

  /* ---------- Enquire ---------- */
  rise('.enquire__direct div', '.enquire__direct', { stagger: .06, y: 14 });
  const formSt = { trigger: '.form', start: 'top 82%', once: true };
  gsap.from('.form', { y: 48, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: formSt });
  gsap.from('.form > *', { y: 16, opacity: 0, duration: .55, stagger: .07, delay: .25, scrollTrigger: formSt });

  /* ---------- Footer: the wordmark comes up as the page slides off it ---------- */
  gsap.fromTo('.foot__mark svg', { yPercent: 45 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: 'main', start: 'bottom bottom', end: 'bottom 25%', scrub: .4 } });
  gsap.from('.foot__cols > div', { y: 26, opacity: 0, duration: .6, stagger: .08, scrollTrigger: { trigger: 'main', start: 'bottom 72%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
