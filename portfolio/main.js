/* ===================================================
   SHARED SITE BEHAVIOUR
   =================================================== */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile nav toggle ---------- */
  const toggle = document.querySelector('.navtoggle');
  const routes = document.querySelector('.sysnav .routes');
  if (toggle && routes) {
    toggle.addEventListener('click', () => {
      routes.classList.toggle('open');
      toggle.textContent = routes.classList.contains('open') ? 'close' : 'menu';
    });
    routes.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        routes.classList.remove('open');
        toggle.textContent = 'menu';
      })
    );
  }

  /* ---------- active route highlight ---------- */
  const here = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.sysnav .routes a').forEach(a => {
    if (a.getAttribute('data-page') === here) a.classList.add('active');
  });

  /* ---------- decrypt-in headline animation ----------
     Wrap target text in spans of random glyphs that resolve
     into the real characters. Used once, on load, for h1/h2
     tagged with [data-decrypt].
  --------------------------------------------------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!<>-_\\/[]{}—=+*^?#';

  function decrypt(el, delayStart = 0) {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    const chars = [...text].map(ch => {
      const span = document.createElement('span');
      span.className = 'ch';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      return { span, final: ch };
    });
    chars.forEach(c => el.appendChild(c.span));

    if (reduceMotion) return;

    chars.forEach((c, i) => {
      if (c.final === '\u00A0') return;
      const totalScrambles = 5 + Math.floor(Math.random() * 4);
      const startAt = delayStart + i * 22;
      c.span.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      setTimeout(() => {
        let frame = 0;
        const runner = setInterval(() => {
          if (frame < totalScrambles) {
            c.span.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            frame++;
          } else {
            c.span.textContent = c.final;
            clearInterval(runner);
          }
        }, 32);
      }, startAt);
    });
  }

  document.querySelectorAll('[data-decrypt]').forEach((el, i) => decrypt(el, i * 80));

  /* ---------- scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- 3D tilt on cards ---------- */
  if (!reduceMotion && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const rx = ((y / r.height) - 0.5) * -8;
        const ry = ((x / r.width) - 0.5) * 8;
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(700px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  /* ---------- footer year ---------- */
  const yEl = document.getElementById('year');
  if (yEl) yEl.textContent = new Date().getFullYear();
})();
