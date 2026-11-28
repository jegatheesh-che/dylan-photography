/**
 * Dylan Photography — FAQ Sticky Media Smooth Scroll Controller
 * Smoothly cross-fades editorial images on the sticky frame as the user scrolls through the FAQ questions.
 */

(function () {
  'use strict';

  const CAPTIONS = [
    'Dylan Photography • Toronto & Worldwide',
    'Sunset Sanctuary • Engagement Sessions',
    'Heritage Architecture • Full-Day Celebrations',
    'Vedic & Cultural Traditions • Rain or Shine'
  ];

  function initFAQScrollMedia() {
    const section = document.querySelector('.faq-section');
    const grid = document.querySelector('.faq-grid');
    const slides = document.querySelectorAll('.faq-media-slide');
    const counter = document.getElementById('faq-media-counter');
    const dots = document.querySelectorAll('.faq-media-dot');
    const caption = document.getElementById('faq-media-caption');

    if (!section || !grid || !slides.length) return;

    const totalSlides = slides.length;
    let currentIndex = 0;
    let isTicking = false;

    function setSlide(index) {
      if (index === currentIndex && slides[index].classList.contains('is-active')) return;
      if (index < 0 || index >= totalSlides) return;

      currentIndex = index;

      // 1. Update slides active class
      slides.forEach((slide, i) => {
        if (i === currentIndex) {
          slide.classList.add('is-active');
        } else {
          slide.classList.remove('is-active');
        }
      });

      // 2. Update dots
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === currentIndex);
      });

      // 3. Update counter text
      if (counter) {
        const num = String(currentIndex + 1).padStart(2, '0');
        const tot = String(totalSlides).padStart(2, '0');
        counter.textContent = `${num} / ${tot}`;
      }

      // 4. Update caption with subtle fade
      if (caption && CAPTIONS[currentIndex]) {
        caption.style.opacity = '0';
        caption.style.transform = 'translateY(4px)';
        setTimeout(() => {
          caption.innerHTML = CAPTIONS[currentIndex];
          caption.style.opacity = '1';
          caption.style.transform = 'translateY(0)';
        }, 200);
      }
    }

    function onScroll() {
      if (isTicking) return;
      isTicking = true;

      window.requestAnimationFrame(() => {
        updateProgress();
        isTicking = false;
      });
    }

    function updateProgress() {
      const rect = grid.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Calculate how far into the grid we've scrolled
      // Starting when grid top reaches upper viewport (e.g. 150px from top)
      const startOffset = windowHeight * 0.25;
      const totalScrollable = rect.height - windowHeight * 0.7;

      if (totalScrollable <= 0) return;

      const currentScroll = -rect.top + startOffset;
      const progress = Math.max(0, Math.min(0.9999, currentScroll / totalScrollable));

      const targetIndex = Math.min(totalSlides - 1, Math.floor(progress * totalSlides));
      setSlide(targetIndex);
    }

    // Allow user to click dots to switch directly
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        setSlide(idx);
      });
    });

    // Initial check and scroll listener
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    
    // Initial run
    updateProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFAQScrollMedia);
  } else {
    initFAQScrollMedia();
  }
})();
