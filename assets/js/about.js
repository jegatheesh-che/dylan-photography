/**
 * About page — Luxury Curtain Reveal Animation & Stat Tickers
 * Dylan Photography
 */

(function () {
  'use strict';

  // Respect reduced motion preferences
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     1. Luxury Curtain Reveal Animation for Important Editorial Images
     ========================================================================== */
  function initCurtainReveals() {
    const revealTargets = document.querySelectorAll('.curtain-reveal');
    if (!revealTargets.length) return;

    if (prefersReducedMotion) {
      revealTargets.forEach(el => el.classList.add('is-revealed'));
      return;
    }

    revealTargets.forEach(wrapper => {
      // Create and append the two-layer luxury shutters if not already present
      if (!wrapper.querySelector('.curtain-shutter')) {
        const accentShutter = document.createElement('div');
        accentShutter.className = 'curtain-shutter-accent';
        accentShutter.setAttribute('aria-hidden', 'true');

        const mainShutter = document.createElement('div');
        mainShutter.className = 'curtain-shutter';
        mainShutter.setAttribute('aria-hidden', 'true');

        wrapper.appendChild(accentShutter);
        wrapper.appendChild(mainShutter);
      }

      // Mark ready for initial scale
      wrapper.classList.add('curtain-ready');
    });

    function revealCurtain(target) {
      if (!target || target.classList.contains('is-revealed')) return;
      const delay = parseInt(target.getAttribute('data-curtain-delay') || '0', 10);
      if (delay > 0) {
        setTimeout(() => target.classList.add('is-revealed'), delay);
      } else {
        target.classList.add('is-revealed');
      }
    }

    const curtainObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          revealCurtain(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.25,
      rootMargin: '0px 0px -10% 0px'
    });

    function sweepCurtains() {
      const viewH = window.innerHeight || 900;
      revealTargets.forEach(el => {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        // Reveal only when scrolled cleanly into upper 65% of screen or passed above top
        if (rect.bottom <= 40 || rect.top < viewH * 0.65) {
          revealCurtain(el);
          curtainObserver.unobserve(el);
        }
      });
    }

    revealTargets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.6) {
        setTimeout(() => revealCurtain(el), 220);
      } else {
        curtainObserver.observe(el);
      }
    });

    window.addEventListener('scroll', sweepCurtains, { passive: true });
  }

  /* ==========================================================================
     2. Count-Up Tickers for Stat Elements (if present)
     ========================================================================== */
  function initStatTickers() {
    const stats = document.querySelectorAll('[data-count-to]');
    if (!stats.length) return;

    function animate(el) {
      const target = parseInt(el.dataset.countTo, 10);
      if (!Number.isFinite(target)) return;

      if (prefersReducedMotion) {
        el.textContent = target;
        return;
      }

      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const value = Math.floor(target * eased);
        el.textContent = value;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }

      requestAnimationFrame(tick);
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    stats.forEach((el) => io.observe(el));
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initCurtainReveals();
      initStatTickers();
    });
  } else {
    initCurtainReveals();
    initStatTickers();
  }
})();
