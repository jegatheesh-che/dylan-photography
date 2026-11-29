/* ==========================================================================
   Dylan Photography — Loader, Navigation, Scroll Progress, Smooth Scroll & Concierge
   ========================================================================== */

(function () {
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  // Prevent repetitive full-screen blocking across internal page navigation
  const sessionKey = 'dp_session_entered';
  const hasVisited = (() => {
    try {
      return sessionStorage.getItem(sessionKey) === 'true';
    } catch (_) {
      return false;
    }
  })();

  const LOADER_MARKUP = `
    <div class="site-loader__viewfinder">
      <span class="site-loader__bracket site-loader__bracket--tl"></span>
      <span class="site-loader__bracket site-loader__bracket--tr"></span>
      <span class="site-loader__bracket site-loader__bracket--bl"></span>
      <span class="site-loader__bracket site-loader__bracket--br"></span>
      <svg class="site-loader__iris" viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="32" cy="32" r="23" stroke-opacity="0.25"/>
        <g class="site-loader__blades" stroke="currentColor">
          <line x1="32.0" y1="9.0" x2="41.71" y2="33.42"/>
          <line x1="51.92" y1="20.5" x2="35.63" y2="41.12"/>
          <line x1="51.92" y1="43.5" x2="25.92" y2="39.7"/>
          <line x1="32.0" y1="55.0" x2="22.29" y2="30.58"/>
          <line x1="12.08" y1="43.5" x2="28.37" y2="22.88"/>
          <line x1="12.08" y1="20.5" x2="38.08" y2="24.3"/>
        </g>
      </svg>
    </div>
    <span class="site-loader__line"></span>
    <span class="site-loader__label">Dylan Photography</span>
  `;

  function dismissLoader(immediate) {
    const el = document.getElementById('site-loader');
    if (!el) return;
    if (immediate) {
      el.remove();
      return;
    }
    el.classList.add('is-leaving');
    el.style.pointerEvents = 'none';
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 240);
  }

  // If already visited this session or page is already fully rendered, do not show blocking loader
  if (hasVisited || document.readyState === 'complete') {
    return;
  }

  try {
    sessionStorage.setItem(sessionKey, 'true');
  } catch (_) {}

  let el = document.getElementById('site-loader');
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = 'site-loader';
    el.className = 'site-loader';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = LOADER_MARKUP;
    document.body.prepend(el);
  }

  // Gracefully dismiss as soon as the initial DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => dismissLoader(false), 80);
    }, { once: true });
  } else {
    setTimeout(() => dismissLoader(false), 80);
  }

  // Fail-safe ceiling so external resources never hold the view
  setTimeout(() => dismissLoader(false), 450);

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

    // Tuck floating WhatsApp pill gently when Footer WhatsApp section is on screen
    const footerCta = document.querySelector('.footer-newsletter-section');
    if (footerCta && 'IntersectionObserver' in window) {
      const footerIo = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          document.body.dataset.footerVisible = entry.isIntersecting ? 'true' : 'false';
        });
      }, { threshold: 0.12 });
      footerIo.observe(footerCta);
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
