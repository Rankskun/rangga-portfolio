
  // Lightbox
  (function() {
    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lightbox-img');
    var lbClose = document.getElementById('lightbox-close');

    function open(src, alt) {
      lbImg.src = src;
      lbImg.alt = alt || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      // slight delay before clearing src to avoid flicker
      setTimeout(function() { lbImg.src = ''; }, 200);
    }

    // Attach to all org card images
    document.querySelectorAll('.org-img-wrap img').forEach(function(img) {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'View full image');
      img.addEventListener('click', function() { open(this.src, this.alt); });
      img.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(this.src, this.alt); }
      });
    });

    lb.addEventListener('click', function(e) {
      if (e.target === lb) close();
    });
    lbClose.addEventListener('click', close);
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && lb.classList.contains('open')) close();
    });
    lbImg.addEventListener('click', function(e) { e.stopPropagation(); });
  })();

  function setLang(lang) {
    document.body.classList.toggle('en', lang === 'en');
    document.documentElement.lang = lang;
    document.getElementById('btn-ja').classList.toggle('active', lang === 'ja');
    document.getElementById('btn-en').classList.toggle('active', lang === 'en');
    // update nav links
    document.querySelectorAll('nav a[lang-ja]').forEach(a => a.style.display = lang === 'en' ? 'none' : '');
    document.querySelectorAll('nav a[lang-en]').forEach(a => a.style.display = lang === 'ja' ? 'none' : '');
  }

  // Scroll spy
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('nav a');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active-nav'));
        navLinks.forEach(l => { if(l.getAttribute('href') === '#' + e.target.id) l.classList.add('active-nav'); });
      }
    });
  }, { threshold: 0.3 });
  sections.forEach(s => observer.observe(s));

  function toggleDlMenu() {
    var m = document.getElementById('dl-menu');
    m.style.display = m.style.display === 'none' ? 'block' : 'none';
  }
  document.addEventListener('click', function(e) {
    var wrap = document.getElementById('dl-dropdown-wrap');
    if (wrap && !wrap.contains(e.target)) {
      var m = document.getElementById('dl-menu');
      if (m) m.style.display = 'none';
    }
  });

  // Smooth scroll for nav links
  document.querySelectorAll('nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const navHeight = document.getElementById('main-nav').offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // =========================================
  //  ENHANCED SCROLL ANIMATIONS
  // =========================================

  // 1. Add reveal classes to elements
  function tagReveal(selector, cls, delayClass) {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add(cls || 'reveal');
      if (delayClass) el.classList.add('reveal-d' + Math.min((i % 6) + 1, 6));
    });
  }

  tagReveal('.project-card',   'reveal', true);
  tagReveal('.cert-card',      'reveal', true);
  tagReveal('.timeline-item',  'reveal-left', true);
  tagReveal('.skill-group',    'reveal', true);
  tagReveal('.about-text p',   'reveal', true);
  tagReveal('.lang-item',      'reveal-scale', true);
  tagReveal('.org-card',       'reveal', true);
  tagReveal('.section-header', 'reveal');
  tagReveal('.stat-box',       'reveal-scale', true);

  // 2. IntersectionObserver for reveal
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-scale').forEach(el => revealObs.observe(el));

  // 3. Section header underline trigger
  const headerObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('header-visible'); headerObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.section-header').forEach(el => headerObs.observe(el));

  // 4. Language bar animation on scroll
  // lang bars: keep widths as-is, already set in HTML
  document.querySelectorAll('.lang-fill').forEach(el => {
    const target = el.style.getPropertyValue('--bar-width') || el.style.width || '0%';
    el.style.setProperty('--bar-width', target);
    // do NOT reset width to 0
  });
  const barObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.lang-fill').forEach(bar => bar.classList.add('bar-animated'));
        barObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.about-langs').forEach(el => barObs.observe(el));

  // 5. Stagger number counter for stat boxes
  function animateCount(el, target) {
    const isDecimal = target.includes('.');
    const isAlpha   = /[A-Za-z+]/.test(target);
    if (isAlpha) { el.textContent = target; return; }
    const num  = parseFloat(target);
    const dur  = 1200;
    const step = 16;
    let cur = 0;
    const inc = num / (dur / step);
    const iv = setInterval(() => {
      cur += inc;
      if (cur >= num) { cur = num; clearInterval(iv); }
      el.textContent = isDecimal ? cur.toFixed(2) : Math.floor(cur).toString();
    }, step);
  }
  const statObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const numEl = e.target.querySelector('.stat-num');
        if (numEl && !numEl.dataset.counted) {
          numEl.dataset.counted = '1';
          animateCount(numEl, numEl.textContent.trim());
        }
        statObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-box').forEach(el => statObs.observe(el));

  // Back to top visibility
  (function() {
    var btn = document.getElementById('back-to-top');
    window.addEventListener('scroll', function() {
      if (window.scrollY > 400) btn.classList.add('visible');
      else btn.classList.remove('visible');
    }, { passive: true });
  })();

  // 6. Smooth cursor highlight on skill tags
  document.querySelectorAll('.skill-tag').forEach(tag => {
    tag.addEventListener('mouseenter', function() {
      this.style.transition = 'background 0.15s, color 0.15s, transform 0.2s cubic-bezier(.22,1,.36,1), box-shadow 0.2s';
    });
  });
