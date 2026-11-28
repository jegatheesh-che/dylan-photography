/**
 * Dylan Photography — The Process Experience
 * Award-Winning GSAP & ScrollTrigger Animation Engine
 * Inspired by Awwwards / Locomotive / Studio Freight luxury editorial standards
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', initProcessAnimations);

  function initProcessAnimations() {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Bridge existing Lenis instance from nav.js or initialize lazily
    let lenis = window._lenis;
    if (!prefersReducedMotion && !lenis && typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.6
      });
      window._lenis = lenis;
    }

    if (lenis && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }

    if (prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // =========================================================================
    // 2. Hero Section Cinematic Entrance & Parallax
    // =========================================================================
    const hero = document.querySelector('.process-hero');
    const heroBg = document.querySelector('.process-hero__bg');
    const heroEyebrow = document.querySelector('.process-hero__eyebrow');
    const heroTitle = document.querySelector('.process-hero__title');
    const heroLede = document.querySelector('.process-hero__lede');
    const scrollIndicator = document.querySelector('.process-hero__scroll-indicator');

    if (hero && heroBg) {
      // Parallax background depth
      gsap.to(heroBg, {
        yPercent: 28,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      // Hero Timeline Entrance
      const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      if (heroEyebrow) {
        heroTl.fromTo(heroEyebrow, 
          { opacity: 0, y: 30, letterSpacing: '0.12em' },
          { opacity: 1, y: 0, letterSpacing: '0.28em', duration: 1.2 }, 
          0.1
        );
      }

      if (heroTitle) {
        heroTl.fromTo(heroTitle,
          { opacity: 0, y: 65, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: 'power3.out' },
          0.3
        );
      }

      if (heroLede) {
        heroTl.fromTo(heroLede,
          { opacity: 0, y: 35 },
          { opacity: 0.9, y: 0, duration: 1.2 },
          0.5
        );
      }

      if (scrollIndicator) {
        heroTl.fromTo(scrollIndicator,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1 },
          0.7
        );
      }
    }

    // =========================================================================
    // 3. Central Golden Timeline Spine Drawing
    // =========================================================================
    const stepsContainer = document.querySelector('.process-steps-container');
    const timelineProgress = document.getElementById('process-timeline-progress');

    if (stepsContainer && timelineProgress) {
      ScrollTrigger.create({
        trigger: stepsContainer,
        start: 'top 65%',
        end: 'bottom 75%',
        scrub: 0.8,
        onUpdate: (self) => {
          timelineProgress.style.height = `${(self.progress * 100).toFixed(2)}%`;
        }
      });
    }

    // =========================================================================
    // 4. Step Rows (Masked Numbers Parallax & Staggered Reveal)
    // =========================================================================
    const stepRows = document.querySelectorAll('.process-step-row');

    stepRows.forEach((row, index) => {
      const isReverse = row.classList.contains('process-step-row--reverse');
      const numberEl = row.querySelector('.process-number');
      const numberWrap = row.querySelector('.process-step__number-wrap');
      const beacon = row.querySelector('.process-step__beacon');
      const content = row.querySelector('.process-step__content');
      const tag = row.querySelector('.process-step__tag');
      const title = row.querySelector('.process-step__title');
      const paragraphs = row.querySelectorAll('.process-step__body p');
      const bullets = row.querySelectorAll('.process-step__bullet-list li');

      // A. Parallax photo scrub inside the masked number typography
      if (numberEl) {
        gsap.fromTo(numberEl, 
          { backgroundPositionY: '15%' },
          {
            backgroundPositionY: '85%',
            ease: 'none',
            scrollTrigger: {
              trigger: row,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2
            }
          }
        );

        // Fast & Snappy Entrance animation for number (Instant blur relief)
        gsap.fromTo(numberEl,
          { 
            opacity: 0, 
            scale: 0.9,
            filter: 'blur(8px)',
            y: 25
          },
          {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );

        // Interactive 3D Perspective Mouse Tilt on Desktop
        if (numberWrap && window.matchMedia('(pointer: fine)').matches) {
          numberWrap.addEventListener('mousemove', (e) => {
            const rect = numberWrap.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            const rotX = -(y / (rect.height / 2)) * 12;
            const rotY = (x / (rect.width / 2)) * 14;

            gsap.to(numberEl, {
              rotateX: rotX,
              rotateY: rotY,
              transformPerspective: 1000,
              duration: 0.35,
              ease: 'power2.out',
              scale: 1.05
            });
          });

          numberWrap.addEventListener('mouseleave', () => {
            gsap.to(numberEl, {
              rotateX: 0,
              rotateY: 0,
              scale: 1,
              duration: 0.8,
              ease: 'power3.out'
            });
          });
        }
      }

      // B. Editorial Content Staggered Entrance
      if (content) {
        const contentTl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 75%',
            toggleActions: 'play none none none'
          }
        });

        if (tag) {
          contentTl.fromTo(tag,
            { opacity: 0, x: isReverse ? 35 : -35 },
            { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' },
            0
          );
        }

        if (title) {
          contentTl.fromTo(title,
            { opacity: 0, y: 35 },
            { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' },
            0.15
          );
        }

        if (paragraphs.length) {
          contentTl.fromTo(paragraphs,
            { opacity: 0, y: 25 },
            { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power2.out' },
            0.3
          );
        }

        if (bullets.length) {
          contentTl.fromTo(bullets,
            { opacity: 0, x: isReverse ? 25 : -25 },
            { opacity: 1, x: 0, duration: 0.8, stagger: 0.12, ease: 'power2.out' },
            0.55
          );
        }
      }

      // C. Milestone Beacon Illumination
      if (beacon) {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 60%',
          onEnter: () => beacon.classList.add('is-active'),
          onLeaveBack: () => beacon.classList.remove('is-active')
        });
      }
    });

    // =========================================================================
    // 5. Closing CTA Banner Smooth Expansion
    // =========================================================================
    const ctaBanner = document.querySelector('.process-cta-banner');
    const ctaContainer = document.querySelector('.process-cta-banner__container');
    const ctaBtn = document.querySelector('.process-cta-btn');

    if (ctaBanner && ctaContainer) {
      gsap.fromTo(ctaContainer,
        { opacity: 0, y: 50, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ctaBanner,
            start: 'top 80%',
            toggleActions: 'play none none none'
          }
        }
      );

      // Subtle Magnetic Hover on CTA Button
      if (ctaBtn && window.matchMedia('(pointer: fine)').matches) {
        ctaBtn.addEventListener('mousemove', (e) => {
          const rect = ctaBtn.getBoundingClientRect();
          const x = (e.clientX - rect.left - rect.width / 2) * 0.28;
          const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
          gsap.to(ctaBtn, { x, y, duration: 0.25, ease: 'power2.out' });
        });

        ctaBtn.addEventListener('mouseleave', () => {
          gsap.to(ctaBtn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        });
      }
    }
  }
})();
