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
    // 2. Hero Section Cinematic Entrance
    // =========================================================================
    const hero = document.querySelector('.process-hero');
    const heroPhoto = document.querySelector('.process-hero__photo-wrap');
    const heroEyebrow = document.querySelector('.process-hero__eyebrow');
    const heroTitle = document.querySelector('.process-hero__spaced-title');
    const heroCols = document.querySelector('.process-hero__columns');
    const scrollIndicator = document.querySelector('.process-hero__scroll-indicator');

    if (hero) {
      const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      if (heroPhoto) {
        heroTl.fromTo(heroPhoto,
          { opacity: 0, y: 24, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out' },
          0.05
        );
      }

      if (heroEyebrow) {
        heroTl.fromTo(heroEyebrow,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.9 },
          0.12
        );
      }

      if (heroTitle) {
        heroTl.fromTo(heroTitle,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 1.05, ease: 'power3.out' },
          0.2
        );
      }

      if (heroCols) {
        heroTl.fromTo(heroCols,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.95 },
          0.32
        );
      }

      if (scrollIndicator) {
        heroTl.fromTo(scrollIndicator,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.85 },
          0.42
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

      const isMobileView = window.matchMedia && window.matchMedia('(max-width: 960px)').matches;
      const phasePills = document.querySelectorAll('.process-phase-pill');

      const activateStep = (rowIndex) => {
        stepRows.forEach((r, i) => {
          const b = r.querySelector('.process-step__beacon');
          if (i === rowIndex) {
            r.classList.add('is-active');
            if (b) b.classList.add('is-active');
          } else if (i > rowIndex && rowIndex >= 0) {
            r.classList.remove('is-active');
            if (b) b.classList.remove('is-active');
          }
        });
        phasePills.forEach((pill, i) => {
          const isCurrent = i === rowIndex;
          pill.classList.toggle('is-active', isCurrent);
          if (isCurrent) {
            try { pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); } catch (err) {}
          }
        });
      };

      // B. Editorial Content Staggered Entrance
      if (content) {
        const contentTl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: isMobileView ? 'top 92%' : 'top 78%',
            toggleActions: 'play none none none'
          }
        });

        if (tag) {
          contentTl.fromTo(tag,
            { opacity: 0, x: isMobileView ? 0 : (isReverse ? 28 : -28), y: isMobileView ? 12 : 0 },
            { opacity: 1, x: 0, y: 0, duration: isMobileView ? 0.55 : 0.9, ease: 'power3.out' },
            0
          );
        }

        if (title) {
          contentTl.fromTo(title,
            { opacity: 0, y: isMobileView ? 16 : 30 },
            { opacity: 1, y: 0, duration: isMobileView ? 0.65 : 1.0, ease: 'power3.out' },
            0.08
          );
        }

        if (paragraphs.length) {
          contentTl.fromTo(paragraphs,
            { opacity: 0, y: isMobileView ? 14 : 22 },
            { opacity: 1, y: 0, duration: isMobileView ? 0.6 : 0.9, stagger: 0.1, ease: 'power2.out' },
            0.16
          );
        }

        if (bullets.length) {
          contentTl.fromTo(bullets,
            { opacity: 0, x: isMobileView ? 0 : (isReverse ? 20 : -20), y: isMobileView ? 10 : 0 },
            { opacity: 1, x: 0, y: 0, duration: isMobileView ? 0.5 : 0.75, stagger: 0.08, ease: 'power2.out' },
            0.26
          );
        }
      }

      // C. Milestone Beacon & Phase Pill Illumination
      if (beacon) {
        const rowIndex = Array.prototype.indexOf.call(stepRows, row);
        ScrollTrigger.create({
          trigger: row,
          start: isMobileView ? 'top 70%' : 'top 60%',
          end: 'bottom 45%',
          onEnter: () => activateStep(rowIndex),
          onEnterBack: () => activateStep(rowIndex),
          onLeaveBack: () => {
            if (rowIndex > 0) activateStep(rowIndex - 1);
          }
        });
      }
    });

    // Interactive Step Navigation Pills (Mobile / Tablet Stepper)
    const phaseNavPills = document.querySelectorAll('.process-phase-pill');
    phaseNavPills.forEach((pill) => {
      pill.addEventListener('click', (e) => {
        const targetSelector = pill.getAttribute('href');
        const targetEl = targetSelector ? document.querySelector(targetSelector) : null;
        phaseNavPills.forEach((p) => p.classList.toggle('is-active', p === pill));
        if (targetEl) {
          e.preventDefault();
          const activeRowIndex = Array.prototype.indexOf.call(stepRows, targetEl);
          stepRows.forEach((r, i) => {
            r.classList.toggle('is-active', i === activeRowIndex);
            const b = r.querySelector('.process-step__beacon');
            if (b) b.classList.toggle('is-active', i <= activeRowIndex);
          });
          if (window._lenis) {
            window._lenis.scrollTo(targetEl, { offset: -120 });
          } else {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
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
