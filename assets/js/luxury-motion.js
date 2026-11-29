/**
 * Dylan Photography — Global Luxury GSAP & ScrollTrigger Choreography
 * Tactile magnetic interactions, editorial clip-path mask unveils,
 * differential depth parallax, animated KPI tickers, and rock-solid reveals.
 */

(function () {
  'use strict';

  function initLuxuryMotion() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Bridge Lenis -> ScrollTrigger once
    if (window._lenis && !window._lenisScrollTriggerLinked) {
      window._lenis.on('scroll', ScrollTrigger.update);
      window._lenisScrollTriggerLinked = true;
    }

    // -----------------------------------------------------------------------
    // Core Helpers (Guaranteed Never Stuck at Opacity 0)
    // -----------------------------------------------------------------------
    const trackedBatches = [];

    function prepForGsap(elements) {
      elements.forEach((el) => {
        el.classList.remove('fade-move', 'fade-in');
        el.classList.add('is-visible');
      });
    }

    function revealElement(el, cfg, delay) {
      if (!el || el.dataset.gsapRevealed === 'true') return;
      el.dataset.gsapRevealed = 'true';
      gsap.to(el, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: cfg.duration,
        delay: delay || 0,
        ease: cfg.ease,
        overwrite: 'auto',
        clearProps: 'transform,opacity,scale'
      });
    }

    function sweepPassedItems() {
      const thresholdY = (window.innerHeight || 900) * 0.72;
      for (let i = trackedBatches.length - 1; i >= 0; i--) {
        const entry = trackedBatches[i];
        if (!entry.el.isConnected || entry.el.dataset.gsapRevealed === 'true') {
          trackedBatches.splice(i, 1);
          continue;
        }
        if (entry.el.style.display === 'none') continue;
        const rect = entry.el.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top <= thresholdY) {
          revealElement(entry.el, entry.cfg, 0);
          trackedBatches.splice(i, 1);
        }
      }
    }

    let sweepScheduled = false;
    function scheduleSweep() {
      if (sweepScheduled) return;
      sweepScheduled = true;
      requestAnimationFrame(() => {
        sweepScheduled = false;
        sweepPassedItems();
      });
    }

    window.addEventListener('scroll', scheduleSweep, { passive: true });
    window.addEventListener('resize', scheduleSweep, { passive: true });

    const sharedObserver = ('IntersectionObserver' in window)
      ? new IntersectionObserver((entries) => {
          let batchIdx = 0;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            sharedObserver.unobserve(el);
            const rec = trackedBatches.find((b) => b.el === el);
            const cfg = rec ? rec.cfg : { duration: 0.95, stagger: 0.08, ease: 'power3.out' };
            const delay = Math.min(batchIdx * cfg.stagger, 0.32);
            batchIdx++;
            revealElement(el, cfg, delay);
          });
        }, {
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.12
        })
      : null;

    function staggerBatch(selector, opts) {
      const els = Array.from(document.querySelectorAll(selector));
      if (!els.length) return;

      const config = Object.assign({
        y: 38,
        scale: 1,
        duration: 0.95,
        stagger: 0.08,
        ease: 'power3.out'
      }, opts || {});

      prepForGsap(els);

      const fresh = els.filter((el) => el.dataset.gsapBatchInit !== 'true');
      if (!fresh.length) return;

      const viewH = window.innerHeight || 900;
      let immediateIdx = 0;

      fresh.forEach((el) => {
        el.dataset.gsapBatchInit = 'true';
        const rect = el.getBoundingClientRect();

        if (rect.bottom < 0) {
          el.dataset.gsapRevealed = 'true';
          gsap.set(el, { clearProps: 'transform,opacity,scale' });
        } else if (rect.top < viewH * 0.85) {
          gsap.set(el, { opacity: 0.08, y: Math.min(config.y, 28), scale: config.scale });
          const delay = Math.min(immediateIdx * config.stagger, 0.3);
          immediateIdx++;
          requestAnimationFrame(() => revealElement(el, config, delay));
        } else {
          gsap.set(el, { opacity: 0, y: config.y, scale: config.scale });
          trackedBatches.push({ el, cfg: config });
          if (sharedObserver) {
            sharedObserver.observe(el);
          } else {
            revealElement(el, config, 0);
          }
        }
      });
    }

    function animateMaskedMedia(selector, opts) {
      const frames = Array.from(document.querySelectorAll(selector));
      if (!frames.length) return;

      const config = Object.assign({
        duration: 1.15,
        stagger: 0.1
      }, opts || {});

      const fresh = frames.filter((el) => el.dataset.gsapMaskInit !== 'true');
      if (!fresh.length) return;

      const io = ('IntersectionObserver' in window)
        ? new IntersectionObserver((entries) => {
            let idx = 0;
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const frame = entry.target;
              io.unobserve(frame);
              const delay = Math.min(idx * config.stagger, 0.28);
              idx++;
              gsap.to(frame, {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: config.duration,
                delay,
                ease: 'power3.out',
                clearProps: 'clipPath,opacity'
              });
              const img = frame.querySelector('img, video');
              if (img && img.dataset.gsapParallaxInit !== 'true') {
                gsap.to(img, {
                  scale: 1,
                  duration: config.duration * 1.18,
                  delay,
                  ease: 'power2.out',
                  clearProps: 'transform,scale'
                });
              }
            });
          }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
        : null;

      fresh.forEach((frame) => {
        frame.dataset.gsapMaskInit = 'true';
        const rect = frame.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85) {
          return;
        }
        gsap.set(frame, { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.35 });
        const img = frame.querySelector('img, video');
        if (img && img.dataset.gsapParallaxInit !== 'true') {
          gsap.set(img, { scale: 1.08 });
        }
        if (io) io.observe(frame);
      });
    }

    function scrubParallaxImage(mediaEl, triggerEl, opts) {
      if (!mediaEl || !triggerEl || mediaEl.dataset.gsapParallaxInit === 'true') return;
      mediaEl.dataset.gsapParallaxInit = 'true';

      const config = Object.assign({
        scale: 1.16,
        fromY: -12,
        toY: 12,
        scrub: 1.15,
        start: 'top bottom',
        end: 'bottom top'
      }, opts || {});

      gsap.fromTo(
        mediaEl,
        { scale: config.scale, yPercent: config.fromY },
        {
          scale: config.scale,
          yPercent: config.toY,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerEl,
            start: config.start,
            end: config.end,
            scrub: config.scrub
          }
        }
      );
    }

    function animateHeroEntrance(selectorGroup) {
      const container = document.querySelector(selectorGroup.root);
      if (!container) return;

      const items = selectorGroup.items
        .map((sel) => container.querySelector(sel))
        .filter(Boolean);

      if (!items.length) return;

      gsap.fromTo(
        items,
        { opacity: 0.05, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
    }

    // -----------------------------------------------------------------------
    // Tactile Magnetic Pull for Primary Luxury Pills (Desktop Fine Pointer)
    // -----------------------------------------------------------------------
    function bindMagneticPills(selector) {
      if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

      document.querySelectorAll(selector).forEach((el) => {
        if (el.dataset.gsapMagnetic === 'true') return;
        el.dataset.gsapMagnetic = 'true';

        const strength = parseFloat(el.dataset.magneticStrength || '0.2');
        const quickX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
        const quickY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });

        el.addEventListener('mousemove', (e) => {
          const rect = el.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * strength;
          const dy = (e.clientY - rect.top - rect.height / 2) * strength;
          quickX(Math.max(-6, Math.min(6, dx)));
          quickY(Math.max(-5, Math.min(5, dy)));
        });

        el.addEventListener('mouseleave', () => {
          quickX(0);
          quickY(0);
        });
      });
    }

    bindMagneticPills(
      '.btn, .about-cta-link, .locations-cta-btn, .process-cta-btn, .form-submit-btn, ' +
      '.museum-box-btn, .arch-heritage__btn, .btn-process, .faq-closing-cta__link, ' +
      '.map-toggle-btn, .whatsapp-float, .scroll-top-btn'
    );

    // -----------------------------------------------------------------------
    // Animated KPI Number Count-Ups (4.9, 93, 100%, 1,420+, 18.5k)
    // -----------------------------------------------------------------------
    function initStatCountUps() {
      const statGroups = document.querySelectorAll('.social-google-card__stats, .social-profile-card__stats');
      if (!statGroups.length || !('IntersectionObserver' in window)) return;

      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);

          entry.target.querySelectorAll('.stat-number').forEach((el) => {
            const raw = (el.textContent || '').trim();
            const match = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
            if (!match) return;

            const numStr = match[1].replace(/,/g, '');
            const suffix = match[2] || '';
            const target = parseFloat(numStr);
            if (!Number.isFinite(target)) return;

            const decimals = (numStr.split('.')[1] || '').length;
            const useCommas = match[1].includes(',');
            const state = { val: 0 };

            gsap.to(state, {
              val: target,
              duration: 1.2,
              ease: 'power2.out',
              onUpdate: () => {
                let formatted = decimals > 0 ? state.val.toFixed(decimals) : Math.round(state.val).toString();
                if (useCommas) {
                  const parts = formatted.split('.');
                  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                  formatted = parts.join('.');
                }
                el.textContent = formatted + suffix;
              },
              onComplete: () => {
                el.textContent = raw;
              }
            });
          });
        });
      }, { rootMargin: '60px 0px', threshold: 0.05 });

      statGroups.forEach((g) => io.observe(g));
    }

    initStatCountUps();

    // -----------------------------------------------------------------------
    // 1. Subpage Hero Entrances
    // -----------------------------------------------------------------------
    animateHeroEntrance({
      root: '.locations-hero',
      items: ['.locations-hero__eyebrow', 'h1', '.lede']
    });
    animateHeroEntrance({
      root: '.portfolio-hero',
      items: ['.eyebrow', 'h1', '.lede']
    });
    animateHeroEntrance({
      root: '.reviews-hero',
      items: ['.eyebrow', 'h1', '.lede']
    });
    animateHeroEntrance({
      root: '.faq-hero',
      items: ['.eyebrow', 'h1', '.lede']
    });
    animateHeroEntrance({
      root: '.info-hero',
      items: ['.info-hero__eyebrow', 'h1', '.lede', '.edu-toc']
    });

    // -----------------------------------------------------------------------
    // 2. Homepage Hero Video Parallax, Featured Films & Cathedral Depth
    // -----------------------------------------------------------------------
    const homeHero = document.querySelector('main.page--hero .hero');
    if (homeHero) {
      const heroVideo = homeHero.querySelector('.hero__video');
      const heroCue = homeHero.querySelector('.hero__scroll-indicator');

      if (heroVideo && window.matchMedia && window.matchMedia('(min-width: 768px)').matches) {
        gsap.fromTo(
          heroVideo,
          { scale: 1.04, yPercent: 0 },
          {
            scale: 1.15,
            yPercent: 14,
            ease: 'none',
            scrollTrigger: {
              trigger: homeHero,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.0
            }
          }
        );
      }

      if (heroCue) {
        gsap.to(heroCue, {
          opacity: 0,
          y: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: homeHero,
            start: 'top top',
            end: '25% top',
            scrub: true
          }
        });
      }
    }

    staggerBatch('.featured__heading, .gallery-band__header', { y: 26, duration: 0.85 });

    function animateFeaturedFilms() {
      staggerBatch('.featured .film-card', {
        y: 34,
        scale: 0.98,
        stagger: 0.08,
        duration: 0.78
      });
      animateMaskedMedia('.featured .film-card__trigger', { stagger: 0.08 });
    }

    if (document.querySelector('[data-films-grid]')) {
      animateFeaturedFilms();
      document.addEventListener('films:rendered', () => {
        requestAnimationFrame(() => {
          animateFeaturedFilms();
          ScrollTrigger.refresh();
        });
      });
    }

    // Extra desktop 3D depth across Cathedral Arch Cards
    ScrollTrigger.matchMedia({
      '(min-width: 900px)': function () {
        const archGrid = document.querySelector('.arch-heritage__grid');
        const archCards = document.querySelectorAll('.arch-card');
        if (archGrid && archCards.length === 3) {
          gsap.fromTo(archCards[0], { y: 24 }, {
            y: -24, ease: 'none',
            scrollTrigger: { trigger: archGrid, start: 'top bottom', end: 'bottom top', scrub: 1.4 }
          });
          gsap.fromTo(archCards[1], { y: 46 }, {
            y: -46, ease: 'none',
            scrollTrigger: { trigger: archGrid, start: 'top bottom', end: 'bottom top', scrub: 1.4 }
          });
          gsap.fromTo(archCards[2], { y: 24 }, {
            y: -24, ease: 'none',
            scrollTrigger: { trigger: archGrid, start: 'top bottom', end: 'bottom top', scrub: 1.4 }
          });
        }
      }
    });

    // -----------------------------------------------------------------------
    // 3. Portfolio (/galleries/) Tiles & Snappy Filter Transition
    // -----------------------------------------------------------------------
    if (document.querySelector('.portfolio-grid')) {
      staggerBatch('.portfolio-item', {
        y: 32,
        scale: 0.98,
        stagger: 0.045,
        duration: 0.75
      });

      document.querySelectorAll('.portfolio-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          requestAnimationFrame(() => {
            const visible = Array.from(document.querySelectorAll('.portfolio-item'))
              .filter((el) => el.style.display !== 'none');
            visible.forEach((el, idx) => {
              el.dataset.gsapRevealed = 'true';
              gsap.fromTo(
                el,
                { opacity: 0.15, y: 14, scale: 0.985 },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.36,
                  delay: Math.min(idx * 0.015, 0.18),
                  ease: 'power3.out',
                  overwrite: 'auto',
                  clearProps: 'transform,opacity,scale'
                }
              );
            });
            ScrollTrigger.refresh();
          });
        });
      });
    }

    // -----------------------------------------------------------------------
    // 4. Locations (/locations/) Hero Scrub, Card Wave, Map & Directory Reveal
    // -----------------------------------------------------------------------
    function animateLocationCards() {
      staggerBatch('#locations-root .location-card', {
        y: 28,
        scale: 0.985,
        stagger: 0.055,
        duration: 0.72
      });
    }

    if (document.getElementById('locations-root')) {
      const locHero = document.querySelector('.locations-hero');
      if (locHero) {
        gsap.to(locHero, {
          y: 26,
          opacity: 0.85,
          ease: 'none',
          scrollTrigger: {
            trigger: locHero,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1
          }
        });
      }

      animateLocationCards();
      document.addEventListener('locations:rendered', () => {
        requestAnimationFrame(() => {
          animateLocationCards();
          bindMagneticPills('#locations-root .card-inquire-btn');
          sweepPassedItems();
          ScrollTrigger.refresh();
        });
      });

      const dirToggle = document.getElementById('cf-directory-toggle');
      const dirGrid = document.getElementById('cf-directory-grid');
      if (dirToggle && dirGrid) {
        dirToggle.addEventListener('click', () => {
          setTimeout(() => {
            if (!dirGrid.classList.contains('is-collapsed')) {
              gsap.fromTo(
                dirGrid.querySelectorAll('.cf-dir-col'),
                { opacity: 0.1, y: 14 },
                { opacity: 1, y: 0, duration: 0.42, stagger: 0.07, ease: 'power2.out', clearProps: 'transform,opacity' }
              );
            }
            sweepPassedItems();
            ScrollTrigger.refresh();
          }, 30);
        });
      }

      const mapToggle = document.getElementById('map-toggle');
      const mapWrap = document.getElementById('locations-map-wrap');
      if (mapToggle && mapWrap) {
        mapToggle.addEventListener('click', () => {
          setTimeout(() => {
            if (!mapWrap.hasAttribute('hidden')) {
              gsap.fromTo(
                mapWrap,
                { opacity: 0.1, y: 16, scale: 0.99 },
                { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' }
              );
            }
            sweepPassedItems();
            ScrollTrigger.refresh();
          }, 30);
        });
      }

      staggerBatch('.guide-card', { y: 28, stagger: 0.07, duration: 0.72 });
      staggerBatch('.cf-directory-section', { y: 24, duration: 0.78 });
    }

    // -----------------------------------------------------------------------
    // 5. About (/about/) Dual Portraits, Polaroids & Editorial Depth
    // -----------------------------------------------------------------------
    const aboutHero = document.querySelector('.about-hero-editorial');
    if (aboutHero) {
      const heroContent = aboutHero.querySelector('.hero-editorial__content');
      if (heroContent) {
        gsap.fromTo(
          heroContent.children,
          { opacity: 0.05, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        );
      }

      staggerBatch('.about-narrative__text p, .about-cta-link', { y: 20, stagger: 0.08, duration: 0.72 });

      ScrollTrigger.matchMedia({
        '(min-width: 768px)': function () {
          const backdrop = aboutHero.querySelector('.hero-editorial__backdrop');
          const photoBack = aboutHero.querySelector('.hero-editorial__photo-back');
          const photoFront = aboutHero.querySelector('.hero-editorial__photo-front');

          if (backdrop) {
            gsap.to(backdrop, {
              yPercent: 18,
              ease: 'none',
              scrollTrigger: { trigger: aboutHero, start: 'top top', end: 'bottom top', scrub: 1.1 }
            });
          }
          if (photoBack) {
            gsap.fromTo(
              photoBack,
              { y: -24 },
              { y: 46, ease: 'none', scrollTrigger: { trigger: aboutHero, start: 'top top', end: 'bottom top', scrub: 1.1 } }
            );
          }
          if (photoFront) {
            gsap.fromTo(
              photoFront,
              { y: 28 },
              { y: -44, ease: 'none', scrollTrigger: { trigger: aboutHero, start: 'top top', end: 'bottom top', scrub: 1.0 } }
            );
          }

          const polaroids = [
            { sel: '.polaroid-card--1', fromY: 52, toY: -48, fromRot: -7, toRot: -1 },
            { sel: '.polaroid-card--2', fromY: -34, toY: 44, fromRot: 2, toRot: 8 },
            { sel: '.polaroid-card--3', fromY: 62, toY: -54, fromRot: -5, toRot: 2 }
          ];
          const whyFilm = document.querySelector('.about-why-film');
          polaroids.forEach((p) => {
            const el = document.querySelector(p.sel);
            if (el && whyFilm) {
              gsap.fromTo(
                el,
                { y: p.fromY, rotation: p.fromRot },
                {
                  y: p.toY,
                  rotation: p.toRot,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: whyFilm,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1.35
                  }
                }
              );
            }
          });
        }
      });

      const workBanner = document.querySelector('.about-work-banner');
      if (workBanner) {
        const bannerPlacard = workBanner.querySelector('.about-work-banner__link');
        if (bannerPlacard) {
          gsap.fromTo(
            bannerPlacard,
            { y: 30 },
            {
              y: -28,
              ease: 'none',
              scrollTrigger: { trigger: workBanner, start: 'top bottom', end: 'bottom top', scrub: 1.25 }
            }
          );
        }
      }

      staggerBatch('.instagram-card', { y: 26, stagger: 0.06, duration: 0.72 });
    }

    // -----------------------------------------------------------------------
    // 6. Reviews (/reviews/) Profile Cascade & Filter Wave
    // -----------------------------------------------------------------------
    if (document.querySelector('.reviews-grid')) {
      staggerBatch('.social-profile-card', { y: 32, stagger: 0.12, duration: 0.85 });
      staggerBatch('.review-card', { y: 32, stagger: 0.055, duration: 0.75 });

      document.querySelectorAll('.review-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          requestAnimationFrame(() => {
            const visible = Array.from(document.querySelectorAll('.review-card'))
              .filter((card) => card.style.display !== 'none');
            visible.forEach((card, idx) => {
              card.dataset.gsapRevealed = 'true';
              gsap.fromTo(
                card,
                { opacity: 0.15, y: 14, scale: 0.985 },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.36,
                  delay: Math.min(idx * 0.02, 0.16),
                  ease: 'power3.out',
                  overwrite: 'auto',
                  clearProps: 'transform,opacity,scale'
                }
              );
            });
            ScrollTrigger.refresh();
          });
        });
      });
    }

    // -----------------------------------------------------------------------
    // 7. FAQ (/faq/) Item Unfold & Midnight Process Steps
    // -----------------------------------------------------------------------
    if (document.querySelector('.faq-section')) {
      staggerBatch('.faq-item', { y: 24, stagger: 0.06, duration: 0.75 });
      staggerBatch('.faq-step', { y: 34, stagger: 0.08, duration: 0.8 });
      animateMaskedMedia('.faq-media-frame', { duration: 0.95 });
    }

    // -----------------------------------------------------------------------
    // 8. Contact (/contact/) Split Parallax & Concierge Form Reveal
    // -----------------------------------------------------------------------
    const contactHero = document.querySelector('.contact-split-hero');
    if (contactHero) {
      const backdropImg = contactHero.querySelector('.contact-split-hero__backdrop img');
      const detailsCol = contactHero.querySelector('.contact-details-col');
      const formCard = contactHero.querySelector('.contact-form-card');

      if (backdropImg) {
        scrubParallaxImage(backdropImg, contactHero, {
          scale: 1.1,
          fromY: -5,
          toY: 8,
          start: 'top top',
          end: 'bottom top'
        });
      }

      if (detailsCol) {
        gsap.fromTo(
          detailsCol.children,
          { opacity: 0.05, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        );
      }

      if (formCard) {
        gsap.fromTo(
          formCard,
          { opacity: 0.05, y: 30, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            delay: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity,scale'
          }
        );
      }

      staggerBatch('.contact-quote-container', { y: 28, duration: 0.85 });
    }

    // -----------------------------------------------------------------------
    // 9. Info Pages (/cinematography-info/, /education/) Full-Bleed Depth
    // -----------------------------------------------------------------------
    document.querySelectorAll('.info-image-break').forEach((wrap) => {
      scrubParallaxImage(wrap.querySelector('img'), wrap, { scale: 1.1, fromY: -7, toY: 7 });
    });

    document.querySelectorAll('.info-video-break').forEach((wrap) => {
      scrubParallaxImage(wrap.querySelector('video'), wrap, { scale: 1.06, fromY: -5, toY: 5 });
    });

    staggerBatch('.info-section--split', { y: 28, stagger: 0.08, duration: 0.8 });

    if (document.querySelector('.sample-list')) {
      staggerBatch('.sample-card', { y: 22, stagger: 0.06, duration: 0.72 });
      document.addEventListener('samples:rendered', () => {
        requestAnimationFrame(() => {
          staggerBatch('.sample-card', { y: 22, stagger: 0.06, duration: 0.72 });
          sweepPassedItems();
          ScrollTrigger.refresh();
        });
      });
    }

    // -----------------------------------------------------------------------
    // 10. Global CTA Banners & Footer Cascade
    // -----------------------------------------------------------------------
    staggerBatch(
      '.portfolio-cta-banner, .reviews-cta-banner, .locations-cta-strip, .faq-closing-cta, .info-cta, .home-google-profile',
      { y: 28, stagger: 0.08, duration: 0.82 }
    );

    const footerGrid = document.querySelector('.footer-main-section');
    if (footerGrid) {
      staggerBatch('.footer-main-section .footer-col', {
        y: 24,
        stagger: 0.08,
        duration: 0.78
      });
    }
    // -----------------------------------------------------------------------
    // 11. iOS-Style Segmented Pill Sliding Indicator
    // -----------------------------------------------------------------------
    function initSegmentedControls() {
      const rails = document.querySelectorAll('.locations-filters, .reviews-chips, .portfolio-filter-bar');
      rails.forEach((rail) => {
        if (rail.dataset.segmentedInit === 'true') return;
        const buttons = Array.from(rail.querySelectorAll('.filter-btn, .review-chip, .portfolio-filter-btn'));
        if (!buttons.length) return;

        rail.dataset.segmentedInit = 'true';
        rail.classList.add('has-sliding-thumb');

        const thumb = document.createElement('span');
        thumb.className = 'segmented-thumb';
        thumb.setAttribute('aria-hidden', 'true');
        rail.prepend(thumb);

        let currentActive = null;
        let lastRailWidth = rail.clientWidth;

        function moveThumb(animate) {
          const active = rail.querySelector('.is-active') || buttons[0];
          if (!active) return;

          const targetX = active.offsetLeft;
          const targetY = active.offsetTop;
          const targetW = active.offsetWidth;
          const targetH = active.offsetHeight;
          if (!targetW || !targetH) return;

          if (!animate) {
            gsap.killTweensOf(thumb);
            gsap.set(thumb, {
              x: targetX,
              y: targetY,
              width: targetW,
              height: targetH,
              scaleY: 1,
              opacity: 1
            });
          } else {
            gsap.killTweensOf(thumb);
            gsap.to(thumb, {
              x: targetX,
              y: targetY,
              width: targetW,
              height: targetH,
              opacity: 1,
              duration: 0.48,
              ease: 'expo.out',
              overwrite: 'auto'
            });
            gsap.fromTo(
              thumb,
              { scaleY: 0.91 },
              { scaleY: 1, duration: 0.42, ease: 'back.out(2.2)' }
            );

            // Keep active pill comfortably scrolled inside horizontal mobile rails
            if (rail.scrollWidth > rail.clientWidth + 4) {
              const targetScroll = targetX - (rail.clientWidth - targetW) / 2;
              rail.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
            }
          }
          currentActive = active;
        }

        // Initial snap after layout settles
        requestAnimationFrame(() => moveThumb(false));
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(() => moveThumb(false));
        }

        // Slide smoothly whenever `.is-active` switches (clicks OR programmatic resets)
        const mo = new MutationObserver(() => {
          const next = rail.querySelector('.is-active');
          if (next && next !== currentActive) {
            moveThumb(true);
          } else if (!gsap.isTweening(thumb)) {
            moveThumb(false);
          }
        });
        mo.observe(rail, {
          subtree: true,
          attributes: true,
          attributeFilter: ['class'],
          childList: true,
          characterData: true
        });

        if ('ResizeObserver' in window) {
          const ro = new ResizeObserver(() => {
            if (Math.abs(rail.clientWidth - lastRailWidth) > 2 && !gsap.isTweening(thumb)) {
              lastRailWidth = rail.clientWidth;
              moveThumb(false);
            }
          });
          ro.observe(rail);
        }
        window.addEventListener('resize', () => {
          lastRailWidth = rail.clientWidth;
          moveThumb(false);
        }, { passive: true });
      });
    }

    initSegmentedControls();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLuxuryMotion);
  } else {
    initLuxuryMotion();
  }
})();
