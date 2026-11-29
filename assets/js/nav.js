/* ==========================================================================
   Dylan Photography — Loader, Navigation, Scroll Progress, Smooth Scroll & Concierge
   ========================================================================== */

(function () {
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const LOADER_MARKUP = `
    <div class="site-loader__cursive-wrap">
      <svg class="site-loader__cursive-svg" viewBox="-480 -180 960 420" aria-hidden="true">
        <defs>
          <linearGradient id="loader-gold-rose" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#dfba73"/>
            <stop offset="35%" stop-color="#f5d799"/>
            <stop offset="70%" stop-color="#fb7ca9"/>
            <stop offset="100%" stop-color="#dfba73"/>
          </linearGradient>
        </defs>
        <path class="site-loader__cursive-path" d="M -1322.7 78.0 C -1322.7 78.0, -448.0 83.0, -437.3 80.0 C -388.5 66.3, -329.3 43.0, -306.0 3.0 C -282.7 -37.0, -252.0 -163.0, -283.3 -163.0 C -320.7 -163.0, -329.3 60.2, -280.7 61.0 C -249.3 61.5, -240.7 -1.5, -222.2 -1.5 C -220.7 -1.5, -221.3 -2.0, -221.3 -2.0 C -221.3 -2.0, -230.2 2.3, -230.2 1.5 C -248.7 16.0, -246.3 61.0, -216.7 61.0 C -174.0 61.0, -182.0 -8.0, -200.7 -8.0 C -218.0 -8.0, -210.7 40.5, -177.3 40.5 C -150.0 40.5, -143.3 -8.0, -119.3 -8.0 C -100.0 -8.0, -97.3 0.5, -97.3 0.5 C -97.3 0.5, -98.8 -7.9, -118.9 -7.9 C -145.6 -7.9, -152.9 34.1, -148.0 46.5 C -142.7 60.0, -127.2 67.6, -111.3 45.0 C -104.7 35.5, -105.3 20.0, -105.3 20.0 C -105.3 20.0, -104.6 36.8, -100.0 48.0 C -90.7 71.0, -68.7 55.0, -61.3 43.5 C -55.5 34.4, -37.0 -7.8, -17.7 -7.8 C -17.7 -7.9, -15.5 -7.4, -15.5 -7.4 C -15.5 -7.4, -18.9 -7.7, -18.9 -7.6 C -21.4 -7.5, -50.2 3.5, -50.2 35.0 C -50.2 50.5, -41.7 58.3, -34.3 58.3 C -18.0 58.3, -9.2 34.6, -8.7 33.8 C 5.7 12.2, 47.3 -144.5, 14.7 -144.5 C -15.3 -144.5, -15.3 0.5, 1.3 33.0 C 4.9 39.9, 12.0 57.8, 23.3 57.8 C 37.0 57.8, 62.8 36.2, 62.8 -17.8 C 62.8 -34.6, 51.3 64.0, 77.7 64.0 C 108.3 64.0, 128.3 -13.2, 139.3 -13.2 C 150.3 -13.2, 141.0 56.8, 145.3 56.8 C 149.7 56.8, 175.0 -5.0, 193.7 -5.0 C 209.0 -5.0, 189.7 61.0, 211.3 61.0 C 254.3 61.0, 239.7 -6.8, 283.7 -6.8 C 294.7 -6.8, 303.0 2.2, 303.0 2.2 C 303.0 2.2, 293.0 -6.8, 283.7 -6.8 C 251.0 -6.8, 233.2 48.8, 264.3 58.8 C 269.0 60.2, 293.7 53.2, 293.7 17.2 C 293.7 3.2, 292.7 147.4, 292.7 184.5 C 292.7 212.5, 267.0 251.9, 253.3 215.0 C 246.7 197.0, 260.0 138.0, 282.7 111.5 C 300.1 91.1, 338.5 23.1, 342.3 13.9 C 344.0 10.0, 1286.7 12.0, 1286.7 12.0"/>
      </svg>
    </div>
    <span class="site-loader__line"></span>
    <span class="site-loader__label">Dylan Photography</span>
  `;

  const startTime = Date.now();
  const MIN_DISPLAY_TIME = 850;

  function dismissLoader(immediate) {
    const el = document.getElementById('site-loader');
    if (!el) return;
    if (immediate) {
      el.remove();
      return;
    }
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, MIN_DISPLAY_TIME - elapsed);

    setTimeout(() => {
      el.classList.add('is-leaving');
      el.style.pointerEvents = 'none';
      setTimeout(() => {
        if (el.parentNode) el.remove();
      }, 380);
    }, remaining);
  }

  let el = document.getElementById('site-loader');
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = 'site-loader';
    el.className = 'site-loader';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = LOADER_MARKUP;
    document.body.prepend(el);
  }

  if (document.readyState === 'complete') {
    dismissLoader(false);
  } else {
    window.addEventListener('load', () => dismissLoader(false), { once: true });
    // Fail-safe ceiling so external resources never freeze the screen
    setTimeout(() => dismissLoader(false), 2200);
  }

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) dismissLoader(true);
  });
})();

(function () {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.mobile-menu');

  if (!header) return;

  /* ---- Top Scroll Progress Hairline ---- */
  let progressBar = document.querySelector('.scroll-progress-bar');
  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);
  }

  /* ---- Scroll hide/show + solid/transparent + progress bar ---- */
  const SCROLL_DELTA = 6;
  const SOLID_THRESHOLD = 40;
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const diff = y - lastY;

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (y > SOLID_THRESHOLD) {
      header.classList.add('site-header--solid');
      header.classList.remove('site-header--transparent');
    } else {
      header.classList.remove('site-header--solid');
      header.classList.add('site-header--transparent');
    }

    if (Math.abs(diff) > SCROLL_DELTA) {
      if (diff > 0 && y > 140 && !(menu && menu.dataset.open === 'true')) {
        header.classList.add('nav-up');
        document.documentElement.dataset.headerHidden = 'true';
      } else {
        header.classList.remove('nav-up');
        document.documentElement.dataset.headerHidden = 'false';
      }
      lastY = y;
    }

    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('is-visible', y > 520);
    }
    ticking = false;
  }

  /* ---- Back-to-Top Silk Concierge Button ---- */
  let scrollTopBtn = document.querySelector('.scroll-top-btn');
  if (!scrollTopBtn) {
    scrollTopBtn = document.createElement('button');
    scrollTopBtn.type = 'button';
    scrollTopBtn.className = 'scroll-top-btn';
    scrollTopBtn.setAttribute('aria-label', 'Scroll smoothly back to top');
    scrollTopBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>';
    scrollTopBtn.addEventListener('click', () => {
      if (window._lenis && typeof window._lenis.scrollTo === 'function') {
        window._lenis.scrollTo(0, { duration: 1.15 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
    document.body.appendChild(scrollTopBtn);
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  onScroll();

  /* ---- Mobile menu ---- */
  if (toggle && menu) {
    const body = document.body;
    menu.setAttribute('aria-hidden', menu.dataset.open === 'true' ? 'false' : 'true');

    // Ensure dedicated branded header with Home logo exists inside drawer
    let menuHeader = menu.querySelector('.mobile-menu__header');
    if (!menuHeader) {
      menuHeader = document.createElement('div');
      menuHeader.className = 'mobile-menu__header';

      const headerLogo = header ? header.querySelector('.site-header__logo') : null;
      const homeHref = headerLogo ? (headerLogo.getAttribute('href') || './') : './';
      const logoImg = headerLogo ? headerLogo.querySelector('img') : null;
      const logoSrc = logoImg ? (logoImg.getAttribute('src') || 'assets/img/logo.webp') : 'assets/img/logo.webp';

      const brandLink = document.createElement('a');
      brandLink.href = homeHref;
      brandLink.className = 'mobile-menu__brand';
      brandLink.setAttribute('aria-label', 'Dylan Photography — Return to Home');
      brandLink.innerHTML = `<img src="${logoSrc}" alt="Dylan Photography" class="mobile-menu__brand-img">`;
      brandLink.addEventListener('click', () => closeMenu());

      menuHeader.appendChild(brandLink);
      menu.prepend(menuHeader);
    }

    let closeBtn = menu.querySelector('.mobile-menu__close');
    if (!closeBtn) {
      closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mobile-menu__close';
      closeBtn.setAttribute('aria-label', 'Close menu');
      closeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      menuHeader.appendChild(closeBtn);
    } else if (closeBtn.parentElement !== menuHeader) {
      menuHeader.appendChild(closeBtn);
    }
    closeBtn.addEventListener('click', () => closeMenu());

    function openMenu() {
      menu.dataset.open = 'true';
      menu.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      body.dataset.menuOpen = 'true';
      header.classList.remove('nav-up');
      const firstLink = menu.querySelector('a, button');
      if (firstLink) firstLink.focus({ preventScroll: true });
    }

    function closeMenu() {
      menu.dataset.open = 'false';
      menu.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      body.dataset.menuOpen = 'false';
      toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', () => {
      const isOpen = menu.dataset.open === 'true';
      isOpen ? closeMenu() : openMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.dataset.open === 'true') closeMenu();
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (menu.dataset.open === 'true') closeMenu();
      });
    });

    const mq = window.matchMedia('(min-width: 1140px)');
    mq.addEventListener('change', (e) => {
      if (e.matches && menu.dataset.open === 'true') closeMenu();
    });
  }
})();

/* ==========================================================================
   Scroll reveal (IntersectionObserver with immediate above-fold check)
   ========================================================================== */

(function () {
  const targets = document.querySelectorAll('.fade-in, .fade-move');
  if (!targets.length || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -6% 0px',
    threshold: 0.08,
  });

  targets.forEach((el) => io.observe(el));
})();

/* ==========================================================================
   Current year in footer
   ========================================================================== */

(function () {
  const y = document.querySelector('[data-current-year]');
  if (y) y.textContent = new Date().getFullYear();
})();

/* ==========================================================================
   Global Lenis Inertial Smooth Scroll Singleton
   ========================================================================== */
(function () {
  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isReduced) return;

  function initLenis() {
    if (typeof Lenis !== 'undefined' && !window._lenis) {
      window._lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        smoothTouch: false,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.5,
        infinite: false
      });

      if (typeof ScrollTrigger !== 'undefined') {
        window._lenis.on('scroll', ScrollTrigger.update);
      }

      if (typeof gsap !== 'undefined') {
        gsap.ticker.add((time) => {
          window._lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          window._lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLenis);
  } else {
    initLenis();
  }
})();

/* ==========================================================================
   WhatsApp Concierge Integration
   ========================================================================== */
(function () {
  const WHATSAPP_PHONE = '16474076634';
  const DEFAULT_MESSAGE = "Hi Dylan! I would love to inquire about booking a photography session with Dylan Photography. Could you please share your availability and wedding collections?";

  function openWhatsApp(customText) {
    let message = DEFAULT_MESSAGE;
    if (customText && customText.trim()) {
      message = `Hi Dylan! I'd love to book a photography session with you. Here are my details: ${customText.trim()}`;
    }
    const url = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  window.handleFooterWhatsApp = function (event, form) {
    if (event) event.preventDefault();
    const input = form ? form.querySelector('.footer-newsletter__input, .footer-whatsapp__input') : null;
    const val = input ? input.value : '';
    openWhatsApp(val);
    if (input) input.value = '';
  };

  function initWhatsApp() {
    document.querySelectorAll('.footer-newsletter__form, .footer-whatsapp__form').forEach(form => {
      if (form.dataset.waBound === 'true') return;
      form.dataset.waBound = 'true';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        window.handleFooterWhatsApp(e, form);
      });
    });

    if (!document.querySelector('.whatsapp-float')) {
      const floatBtn = document.createElement('a');
      floatBtn.className = 'whatsapp-float';
      floatBtn.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;
      floatBtn.target = '_blank';
      floatBtn.rel = 'noopener noreferrer';
      floatBtn.setAttribute('aria-label', 'Chat directly with Dylan on WhatsApp');
      floatBtn.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm0 17.84c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.04 8.04 0 0 1-1.23-4.27c0-4.44 3.62-8.06 8.06-8.06 2.15 0 4.18.84 5.7 2.36 1.52 1.52 2.36 3.55 2.36 5.7 0 4.45-3.62 8.07-8.06 8.07zm4.42-6.04c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.21-1.43-1.35-1.67-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.41-.41-.56-.42h-.48c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.09.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28z"/>
        </svg>
        <span>Chat on WhatsApp</span>
      `;
      document.body.appendChild(floatBtn);
    }

    // Tuck floating WhatsApp pill cleanly whenever Footer is on screen
    const siteFooter = document.querySelector('#site-footer') || document.querySelector('.site-footer') || document.querySelector('.footer-newsletter-section');
    if (siteFooter && 'IntersectionObserver' in window) {
      const footerIo = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          document.body.dataset.footerVisible = entry.isIntersecting ? 'true' : 'false';
        });
      }, { threshold: 0.04 });
      footerIo.observe(siteFooter);
    }

    // Smooth Lenis anchor scrolling
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (!href || href.length < 2) return;
      anchor.addEventListener('click', (e) => {
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (window._lenis && typeof window._lenis.scrollTo === 'function') {
          window._lenis.scrollTo(target, { offset: -86, duration: 1.0 });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWhatsApp);
  } else {
    initWhatsApp();
  }
})();

/* ==========================================================================
   Universal Mobile Horizontal Slide Controls Engine
   ========================================================================== */
(function () {
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function bindSlider(ctrlEl) {
    if (!ctrlEl || ctrlEl.dataset.sliderBound === 'true') return;
    const targetSel = ctrlEl.getAttribute('data-slider-controls');
    const track = targetSel ? document.querySelector(targetSel) : null;
    if (!track) return;

    ctrlEl.dataset.sliderBound = 'true';
    const prevBtn = ctrlEl.querySelector('[data-slider-prev]');
    const nextBtn = ctrlEl.querySelector('[data-slider-next]');
    const dotsWrap = ctrlEl.querySelector('[data-slider-dots]');
    const counterEl = ctrlEl.querySelector('[data-slider-counter]');
    let lastCount = -1;

    function getVisibleSlides() {
      const sel = ctrlEl.getAttribute('data-slider-item') || ':scope > *';
      return Array.from(track.querySelectorAll(sel)).filter((el) => {
        return el.style.display !== 'none' && getComputedStyle(el).display !== 'none';
      });
    }

    function getCurrentIndex(slides) {
      if (!slides.length) return 0;
      const trackRect = track.getBoundingClientRect();
      const trackCenter = trackRect.left + track.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      slides.forEach((slide, idx) => {
        const r = slide.getBoundingClientRect();
        const slideCenter = r.left + r.width / 2;
        const dist = Math.abs(slideCenter - trackCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    }

    function buildDots(slides) {
      if (!dotsWrap) return;
      if (slides.length === lastCount) return;
      lastCount = slides.length;
      dotsWrap.innerHTML = '';
      slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'mobile-slide-dot';
        dot.setAttribute('aria-label', `Slide ${idx + 1}`);
        dot.addEventListener('click', () => goTo(idx));
        dotsWrap.appendChild(dot);
      });
    }

    function updateState(rebuild) {
      const slides = getVisibleSlides();
      if (rebuild) buildDots(slides);
      const total = slides.length;
      const idx = getCurrentIndex(slides);

      if (counterEl) {
        counterEl.textContent = total ? `${pad2(idx + 1)} / ${pad2(total)}` : '00 / 00';
      }
      if (dotsWrap) {
        const dots = dotsWrap.querySelectorAll('.mobile-slide-dot');
        dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      }
      if (prevBtn) prevBtn.disabled = idx <= 0 || total <= 1;
      if (nextBtn) nextBtn.disabled = idx >= total - 1 || total <= 1;
      ctrlEl.style.visibility = total <= 1 ? 'hidden' : 'visible';
    }

    function goTo(index) {
      const slides = getVisibleSlides();
      if (!slides.length) return;
      const clamped = Math.max(0, Math.min(index, slides.length - 1));
      const slide = slides[clamped];
      const trackRect = track.getBoundingClientRect();
      const slideRect = slide.getBoundingClientRect();
      const relLeft = slideRect.left - trackRect.left + track.scrollLeft;
      const targetLeft = Math.max(0, relLeft - (track.clientWidth - slideRect.width) / 2);
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const slides = getVisibleSlides();
        goTo(getCurrentIndex(slides) - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const slides = getVisibleSlides();
        goTo(getCurrentIndex(slides) + 1);
      });
    }

    let scrollRaf = null;
    track.addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        updateState(false);
      });
    }, { passive: true });

    if ('MutationObserver' in window) {
      const mo = new MutationObserver(() => {
        requestAnimationFrame(() => updateState(true));
      });
      mo.observe(track, { childList: true, attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
    }

    window.addEventListener('resize', () => updateState(false), { passive: true });
    ctrlEl._refreshSlider = () => updateState(true);
    updateState(true);
  }

  function initMobileSliders() {
    document.querySelectorAll('[data-slider-controls]').forEach(bindSlider);
  }

  window.refreshMobileSliders = function (resetScroll) {
    document.querySelectorAll('[data-slider-controls]').forEach((ctrl) => {
      if (resetScroll) {
        const targetSel = ctrl.getAttribute('data-slider-controls');
        const track = targetSel ? document.querySelector(targetSel) : null;
        if (track) track.scrollTo({ left: 0, behavior: 'auto' });
      }
      if (typeof ctrl._refreshSlider === 'function') ctrl._refreshSlider();
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileSliders);
  } else {
    initMobileSliders();
  }
  document.addEventListener('films:rendered', () => {
    setTimeout(() => window.refreshMobileSliders(true), 40);
  });
})();
