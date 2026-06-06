/* =====================================================
   AYAS İNŞAAT MÜHENDİSLİK — Premium Interactions
   ===================================================== */

(() => {
  'use strict';

  const isTouch = matchMedia('(hover: none)').matches;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('done'), 900);
    });
    // Also hide after a max timeout in case load doesn't fire
    setTimeout(() => loader && loader.classList.add('done'), 2500);
  }

  /* ---------- Scroll progress bar ---------- */
  const progress = document.getElementById('scrollProgress');
  const updateProgress = () => {
    if (!progress) return;
    const h = document.documentElement;
    const scrolled = (h.scrollTop || document.body.scrollTop) / (h.scrollHeight - h.clientHeight);
    progress.style.width = (scrolled * 100) + '%';
  };

  /* ---------- Nav scroll + mobile menu ---------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const toTop = document.getElementById('toTop');

  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (toTop) toTop.classList.toggle('visible', y > 600);
    updateProgress();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('no-scroll', open);
    });
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  /* ---------- Trail Cursor (desktop only) ---------- */
  if (!isTouch && !reducedMotion && window.innerWidth > 720) {
    document.body.classList.add('custom-cursor-active');

    const dot = document.createElement('div');
    const ring = document.createElement('div');
    const label = document.createElement('span');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    label.className = 'cursor-ring__label';
    label.textContent = 'BAK';
    ring.appendChild(label);
    document.body.append(dot, ring);

    // Create trail dots — 8 dots, each follows previous with decreasing lerp speed
    const TRAIL_COUNT = 8;
    const trail = [];
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const t = document.createElement('div');
      t.className = 'cursor-trail';
      const size = 5 - i * 0.4;
      t.style.width = size + 'px';
      t.style.height = size + 'px';
      t.style.opacity = (0.55 - i * 0.06).toFixed(2);
      document.body.appendChild(t);
      trail.push({ el: t, x: window.innerWidth / 2, y: window.innerHeight / 2 });
    }

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
    }, { passive: true });

    const animate = () => {
      // Ring follows with elastic lerp
      rx += (mx - rx) * 0.22;
      ry += (my - ry) * 0.22;
      const scale = document.body.classList.contains('cursor-click') ? 0.7 : 1;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;

      // Trail — each dot follows the previous with decreasing speed (snake effect)
      let px = mx, py = my;
      for (let i = 0; i < trail.length; i++) {
        const t = trail[i];
        const speed = 0.45 - i * 0.035;
        t.x += (px - t.x) * speed;
        t.y += (py - t.y) * speed;
        t.el.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) translate(-50%, -50%)`;
        px = t.x; py = t.y;
      }

      requestAnimationFrame(animate);
    };
    animate();

    // Click squeeze
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => document.body.classList.add('cursor-hidden'));
    document.addEventListener('mouseenter', () => document.body.classList.remove('cursor-hidden'));

    // State definitions
    const states = [
      { cls: 'cursor-view',  sel: '.project, .teaser__img--1, .founder__photo, .service-detail__img, .image-reveal', label: 'BAK' },
      { cls: 'cursor-drag',  sel: '.testimonials__carousel', label: '← →' },
      { cls: 'cursor-text',  sel: 'input[type=text], input[type=tel], input[type=email], input[type=search], textarea', label: '' },
      { cls: 'cursor-hover', sel: 'a, button, .service, .why-card, .quote, .faq__q, select, label, .filter button, .step, .stat, [data-cursor=hover]', label: '' }
    ];

    // Attach listeners per element for reliability
    states.forEach(state => {
      document.querySelectorAll(state.sel).forEach(el => {
        el.addEventListener('pointerenter', () => {
          // Clear other states first
          states.forEach(s => document.body.classList.remove(s.cls));
          document.body.classList.add(state.cls);
          if (state.label) label.textContent = state.label;
        });
        el.addEventListener('pointerleave', () => {
          document.body.classList.remove(state.cls);
        });
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealSelectors = '.section__head, .teaser__text, .teaser__media, .service, .step, .project, .why-card, .quote, .contact__text, .contact__form, .value, .timeline__item, .founder__photo, .founder__text, .service-detail__text, .service-detail__img, .faq__item, .cta-band__inner, .map-block, .footer__col';
  const reveals = document.querySelectorAll(revealSelectors);
  reveals.forEach(el => {
    if (!el.classList.contains('reveal-left') && !el.classList.contains('reveal-right') && !el.classList.contains('reveal-scale')) {
      el.classList.add('reveal');
    }
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in'), (i % 5) * 80);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .image-reveal').forEach(el => io.observe(el));

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.stat__num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1800;
      const startTime = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(target * eased).toLocaleString('tr-TR');
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('tr-TR');
      };
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---------- Smooth scroll with offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    const id = a.getAttribute('href');
    if (id.length <= 1 || id === '#') return;
    a.addEventListener('click', (e) => {
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !reducedMotion) {
    document.querySelectorAll('.magnetic').forEach(el => {
      const strength = parseFloat(el.dataset.magnet || 0.4);
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0,0)';
      });
    });
  }

  /* ---------- 3D tilt on cards ---------- */
  if (!isTouch && !reducedMotion) {
    document.querySelectorAll('.service, .why-card, .project').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-py * 4}deg) rotateY(${px * 4}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Hero parallax ---------- */
  const heroBg = document.querySelector('.hero__bg');
  if (heroBg && !reducedMotion) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        heroBg.style.transform = `translateY(${y * 0.35}px) scale(${1 + y * 0.0004})`;
      }
    }, { passive: true });
  }

  /* ---------- Active nav highlight (multi-page) ---------- */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__menu a[data-page]').forEach(a => {
    if (a.dataset.page === path.replace('.html', '')) a.classList.add('active');
  });

  /* ---------- Project filter ---------- */
  const filterBtns = document.querySelectorAll('.filter button');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.project[data-cat]').forEach(p => {
          const show = cat === 'all' || p.dataset.cat === cat;
          p.style.display = show ? '' : 'none';
        });
      });
    });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq__q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      const open = item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq__item').forEach(i => i.classList.remove('open'));
      if (!open) item.classList.add('open');
    });
  });

  /* ---------- Testimonials carousel ---------- */
  const car = document.querySelector('.testimonials__carousel');
  if (car) {
    const track = car.querySelector('.testimonials__track');
    const prev = document.querySelector('[data-car="prev"]');
    const next = document.querySelector('[data-car="next"]');
    let idx = 0;
    const update = () => {
      const itemW = track.querySelector('.quote').getBoundingClientRect().width;
      const gap = 28;
      track.style.transform = `translateX(-${idx * (itemW + gap)}px)`;
    };
    const max = () => {
      const items = track.querySelectorAll('.quote').length;
      const visible = window.innerWidth > 1100 ? 3 : window.innerWidth > 720 ? 2 : 1;
      return Math.max(0, items - visible);
    };
    if (prev) prev.addEventListener('click', () => { idx = Math.max(0, idx - 1); update(); });
    if (next) next.addEventListener('click', () => { idx = Math.min(max(), idx + 1); update(); });
    window.addEventListener('resize', () => { idx = Math.min(idx, max()); update(); });
  }

  /* ---------- Contact form (placeholder handler) ---------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (note) {
        note.hidden = false;
        note.textContent = 'Talebiniz alındı. En kısa sürede sizinle iletişime geçeceğiz.';
        form.reset();
        setTimeout(() => { note.hidden = true; }, 6000);
      }
    });
  }

  /* ---------- Page transition on internal nav links ---------- */
  const trans = document.getElementById('pageTrans');
  if (trans && !reducedMotion) {
    document.querySelectorAll('a[href$=".html"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const url = a.getAttribute('href');
        if (!url || url.startsWith('http') || a.target === '_blank') return;
        // Only animate for in-site navigation (not anchor or hash)
        if (url.includes('#')) return;
        if (url === location.pathname.split('/').pop()) return;
        e.preventDefault();
        trans.classList.add('in');
        setTimeout(() => { location.href = url; }, 520);
      });
    });
  }

  /* ---------- Auto year in footer ---------- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

})();
