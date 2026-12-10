(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');
  const links = [...document.querySelectorAll('.nav-link')];
  const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);

  /* mobile menu */
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
  window.addEventListener('resize', () => { if (innerWidth > 860) setMenu(false); });

  /* smooth scroll for every in-page link (offset handled by scroll-margin-top) */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
      setMenu(false);
    });
  });

  /* header state + active link */
  const update = () => {
    header.classList.toggle('scrolled', scrollY > 20);
    const probe = scrollY + innerHeight * 0.35;
    let current = sections[0];
    sections.forEach(s => { if (s.offsetTop <= probe) current = s; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current.id));
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { update(); ticking = false; }); ticking = true; }
  }, { passive: true });
  addEventListener('resize', update);
  update();

  /* image fallback: keep the gradient frame if a remote photo fails */
  document.querySelectorAll('.img-frame img').forEach(img => {
    img.addEventListener('error', () => { img.style.display = 'none'; });
  });

  /* quote form -> opens the visitor's mail client addressed to Novalati */
  const form = document.getElementById('quoteForm');
  const note = document.getElementById('formNote');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input,textarea')];
    let ok = true;
    fields.forEach(f => {
      const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = 'Please complete all fields with valid details.'; note.style.color = '#c22'; return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `${d.message}\n\n— ${d.name} (${d.email})`;
    location.href = `mailto:Info@novalati.be?subject=${encodeURIComponent('Quote request – ' + d.name)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Opening your email app to send the request…';
    note.style.color = '#1d6b3a';
  });

  /* scroll reveal */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    const groups = [
      ['.intro-card', ''], ['.shaping-head', 'reveal-left'], ['.shaping-body', 'reveal-right'],
      ['.about-head .kicker', ''], ['.about-head h2', 'reveal-line'], ['.about-text p', ''],
      ['.panel', ''], ['.section-title', 'reveal-line'], ['.quote', 'reveal-zoom'],
      ['.services-intro > div:first-child', 'reveal-left'], ['.service', ''],
      ['.highlight-grid > div', 'reveal-zoom'], ['.contact-card', 'reveal-left'], ['.quote-form', 'reveal-right'],
      ['.about-img', 'reveal-clip'], ['.services-img', 'reveal-clip']
    ];
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('in');
        io.unobserve(el);
        // hand transform/transition back to normal hover styles once finished
        const wait = (parseFloat(el.style.getPropertyValue('--d')) || 0) * 1000 + 1900;
        setTimeout(() => el.classList.remove('reveal', 'reveal-left', 'reveal-right', 'reveal-zoom', 'reveal-clip'), wait);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    groups.forEach(([sel, variant]) => {
      document.querySelectorAll(sel).forEach(el => {
        const siblings = [...el.parentElement.children].filter(c => c.matches(sel));
        const i = Math.max(0, siblings.indexOf(el));
        el.style.setProperty('--d', (Math.min(i, 4) * 0.12).toFixed(2) + 's');
        el.classList.add(variant === 'reveal-clip' ? 'reveal-clip' : 'reveal');
        if (variant && variant !== 'reveal-clip') el.classList.add(variant);
        io.observe(el);
      });
    });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
