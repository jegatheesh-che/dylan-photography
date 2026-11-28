/**
 * Dylan Photography — Universal Footer Parallax Engine
 * Seamlessly drives the organic ribbons and curved wave divider using GSAP ScrollTrigger
 * with high-performance requestAnimationFrame fallback for pages without GSAP.
 */

(function () {
  'use strict';

  let isInitialized = false;

  function initFooterParallax() {
    const footer = document.querySelector('.site-footer');
    if (!footer) return;

    // Prevent duplicate initializations
    if (footer.dataset.parallaxInit === 'true') return;
    footer.dataset.parallaxInit = 'true';

    const ribbon1 = footer.querySelector('.footer-ribbon--1');
    const ribbon2 = footer.querySelector('.footer-ribbon--2');
    const content = footer.querySelector('.footer-newsletter__content');
    const divider = footer.querySelector('.footer-curve-divider svg') || footer.querySelector('.footer-curve-divider');

    // =========================================================================
    // 1. GSAP + ScrollTrigger Mode (When GSAP is loaded)
    // =========================================================================
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      try {
        gsap.registerPlugin(ScrollTrigger);

        if (ribbon1) {
          gsap.fromTo(ribbon1,
            { y: -70, x: -40, rotation: -6 },
            {
              y: 90,
              x: 50,
              rotation: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: footer,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: 1.2
              }
            }
          );
        }

        if (ribbon2) {
          gsap.fromTo(ribbon2,
            { y: 80, x: 50, rotation: 8 },
            {
              y: -90,
              x: -50,
              rotation: -6,
              ease: 'none',
              scrollTrigger: {
                trigger: footer,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: 1.5
              }
            }
          );
        }

        if (content) {
          gsap.fromTo(content,
            { y: 35, opacity: 0.92 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: footer,
                start: 'top 95%',
                end: 'top 50%',
                scrub: 0.8
              }
            }
          );
        }

        if (divider) {
          gsap.fromTo(divider,
            { scaleY: 0.85, transformOrigin: 'bottom center' },
            {
              scaleY: 1.15,
              ease: 'none',
              scrollTrigger: {
                trigger: footer,
                start: 'top 85%',
                end: 'bottom bottom',
                scrub: 1.2
              }
            }
          );
        }

        return;
      } catch (err) {
        console.warn('[footer-parallax] GSAP init error, falling back to RAF:', err);
      }
    }

    // =========================================================================
    // 2. High-Performance RAF Scroll Engine (Universal Fallback)
    // =========================================================================
    let ticking = false;

    function renderParallax() {
      const rect = footer.getBoundingClientRect();
      const windowH = window.innerHeight;

      // Only compute and transform when footer is near or in viewport
      if (rect.top <= windowH && rect.bottom >= 0) {
        const progress = (windowH - rect.top) / (windowH + rect.height);
        const clamped = Math.max(0, Math.min(1, progress));

        if (ribbon1) {
          const y1 = (clamped - 0.5) * 140;
          const x1 = (clamped - 0.5) * 60;
          const r1 = (clamped - 0.5) * 12;
          ribbon1.style.transform = `translate3d(${x1}px, ${y1}px, 0) rotate(${r1}deg)`;
        }

        if (ribbon2) {
          const y2 = (0.5 - clamped) * 150;
          const x2 = (0.5 - clamped) * 70;
          const r2 = (0.5 - clamped) * 14;
          ribbon2.style.transform = `translate3d(${x2}px, ${y2}px, 0) rotate(${r2}deg)`;
        }

        if (content) {
          const yC = (1 - clamped) * 30;
          content.style.transform = `translate3d(0, ${yC}px, 0)`;
        }

        if (divider) {
          const sY = 0.88 + clamped * 0.24;
          divider.style.transformOrigin = 'bottom center';
          divider.style.transform = `scaleY(${sY.toFixed(3)})`;
        }
      }

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(renderParallax);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Listen to Lenis smooth scroll if present
    if (window._lenis) {
      window._lenis.on('scroll', onScroll);
    } else {
      // Check if Lenis is attached later
      const checkLenis = setInterval(() => {
        if (window._lenis) {
          window._lenis.on('scroll', onScroll);
          clearInterval(checkLenis);
        }
      }, 500);
      setTimeout(() => clearInterval(checkLenis), 5000);
    }

    // Initial render
    renderParallax();
  }

  // Safe DOM lifecycle hooks
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFooterParallax);
  } else {
    initFooterParallax();
  }
  window.addEventListener('load', initFooterParallax);
})();
