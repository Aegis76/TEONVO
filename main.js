/* ============ TEONVO — motion ============ */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  document.getElementById('yr').textContent = new Date().getFullYear();

  /* ---------- 1. Loader + hero entrance ---------- */
  const loader = document.getElementById('loader');
  const num = document.getElementById('loaderNum');
  const bar = document.getElementById('loaderBar');

  function heroIn() {
    document.body.classList.add('is-loaded');
    if (!hasGSAP || reduced) return;

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.hero__media img', { scale: 1.18, duration: 1.6, ease: 'power2.out' }, 0)
      .from('.mega__part', { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.15)
      .from('.mega__tile', { scaleY: 0, transformOrigin: 'bottom', duration: 0.8 }, 0.5)
      .from('.hero__kicker span', { y: 22, opacity: 0, duration: 0.7 }, 0.7)
      .from('.nav__logo, .nav__links a, .nav__burger', { y: -18, opacity: 0, duration: 0.5, stagger: 0.05 }, 0.6)
      .from('.hero__scroll', { opacity: 0, duration: 0.6 }, 0.9);
  }

  if (loader && !reduced && hasGSAP) {
    const state = { v: 0 };
    gsap.to(state, {
      v: 100, duration: 1.1, ease: 'power2.inOut',
      onUpdate() {
        const n = Math.round(state.v);
        num.textContent = String(n).padStart(2, '0');
        bar.style.width = n + '%';
      },
      onComplete() {
        gsap.to(loader, { yPercent: -100, duration: 0.8, ease: 'expo.inOut', onComplete: heroIn });
      }
    });
  } else {
    heroIn();
  }

  /* ---------- 2. Nav: hide on scroll down ---------- */
  let lastY = 0;
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 120 && y > lastY) nav.style.transform = 'translateY(-120%)';
    else nav.style.transform = 'translateY(0)';
    nav.style.transition = 'transform .4s cubic-bezier(.2,.8,.2,1)';
    lastY = y;
  }, { passive: true });

  /* ---------- 3. Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  let open = false;
  function toggleMenu(next) {
    open = next;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      menu.hidden = false;
      document.body.style.overflow = 'hidden';
      if (hasGSAP && !reduced) {
        gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'expo.out' });
        gsap.from('[data-menu-link]', { y: 40, opacity: 0, stagger: 0.06, duration: 0.5, delay: 0.15, ease: 'power3.out' });
      }
    } else {
      document.body.style.overflow = '';
      if (hasGSAP && !reduced) {
        gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.45, ease: 'expo.in', onComplete: () => (menu.hidden = true) });
      } else { menu.hidden = true; }
    }
  }
  burger.addEventListener('click', () => toggleMenu(!open));
  menu.querySelectorAll('[data-menu-link]').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) toggleMenu(false); });

  /* ---------- 4. Word-split reveals on headings ---------- */
  function splitWords(el) {
    const words = el.textContent.split(' ');
    el.innerHTML = words
      .map(w => `<span class="w" style="display:inline-block;overflow:hidden;vertical-align:bottom"><span class="wi" style="display:inline-block">${w}</span></span>`)
      .join(' ');
    return el.querySelectorAll('.wi');
  }

  if (hasGSAP && !reduced) {
    document.querySelectorAll('[data-split]').forEach(el => {
      const inner = splitWords(el);
      gsap.from(inner, {
        yPercent: 115, duration: 0.9, ease: 'power4.out', stagger: 0.06,
        scrollTrigger: { trigger: el.closest('.head') || el, start: 'top 82%' }
      });
    });

    document.querySelectorAll('.head__tile, .says__star').forEach(t => {
      gsap.from(t, {
        scaleY: 0, transformOrigin: 'bottom', duration: 0.7, ease: 'expo.out',
        scrollTrigger: { trigger: t, start: 'top 88%' }
      });
    });

    gsap.utils.toArray('[data-reveal]').forEach(el => {
      gsap.from(el, {
        y: 30, opacity: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
  }

  /* ---------- 5. Parallax on imagery ---------- */
  if (hasGSAP && !reduced) {
    gsap.utils.toArray('[data-parallax] img').forEach(img => {
      gsap.fromTo(img, { yPercent: -7 }, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: img.closest('[data-parallax]'), start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------- 6. Services: scroll-driven pill ---------- */
  const list = document.getElementById('svcList');
  const pill = document.getElementById('svcPill');
  const items = Array.from(document.querySelectorAll('[data-svc]'));

  function movePill(li) {
    if (!li || !pill) return;
    const span = li.querySelector('span');
    const a = span.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    pill.style.width = a.width + 'px';
    pill.style.height = a.height + 'px';
    pill.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
  }
  function setActive(li) {
    items.forEach(i => i.classList.toggle('is-active', i === li));
    movePill(li);
  }
  if (items.length) {
    requestAnimationFrame(() => movePill(document.querySelector('.svc.is-active')));
    items.forEach(li => li.addEventListener('mouseenter', () => setActive(li)));
    window.addEventListener('resize', () => movePill(document.querySelector('.svc.is-active')));

    if (hasGSAP && !reduced) {
      items.forEach((li, i) => {
        ScrollTrigger.create({
          trigger: li,
          start: 'top 62%',
          end: 'bottom 42%',
          onEnter: () => setActive(li),
          onEnterBack: () => setActive(li)
        });
      });
      gsap.from(items, {
        x: -24, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out',
        scrollTrigger: { trigger: '.services', start: 'top 70%' },
        onComplete: () => movePill(document.querySelector('.svc.is-active'))
      });
      gsap.from('.services__title', {
        x: -40, opacity: 0, duration: 0.8, ease: 'power4.out',
        scrollTrigger: { trigger: '.services', start: 'top 75%' }
      });
    }
  }

  /* ---------- 7. Testimonial slider ---------- */
  const quotes = Array.from(document.querySelectorAll('.quote'));
  let qi = 0;
  function goto(n) {
    const next = (n + quotes.length) % quotes.length;
    const from = quotes[qi], to = quotes[next];
    if (from === to) return;
    if (hasGSAP && !reduced) {
      gsap.to(from, { opacity: 0, y: -14, duration: 0.3, onComplete: () => from.classList.remove('is-on') });
      to.classList.add('is-on');
      gsap.fromTo(to, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.15, ease: 'power3.out' });
    } else {
      from.classList.remove('is-on');
      to.classList.add('is-on');
    }
    qi = next;
  }
  document.getElementById('next')?.addEventListener('click', () => goto(qi + 1));
  document.getElementById('prev')?.addEventListener('click', () => goto(qi - 1));

  /* ---------- 8. Marquee ---------- */
  const track = document.getElementById('marquee');
  if (track && hasGSAP && !reduced) {
    const half = track.scrollWidth / 2;
    gsap.to(track, { x: -half, duration: 18, ease: 'none', repeat: -1, modifiers: { x: gsap.utils.unitize(x => parseFloat(x) % half) } });
  }

  /* ---------- 9. Bot idle ---------- */
  if (hasGSAP && !reduced) {
    gsap.to('.bot', { y: -8, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.bot__eye', { scaleY: 0.15, transformOrigin: 'center', duration: 0.08, repeat: -1, repeatDelay: 3.2, yoyo: true });
  }

  /* ---------- 10. Anchor smoothing + refresh ---------- */
  window.addEventListener('load', () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
