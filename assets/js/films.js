/* ==========================================================================
   Dylan Photography — Films page
   - Fetches a YouTube playlist via Data API v3
   - Renders a responsive grid (tiling on desktop, stacked on mobile)
   - Desktop hover: muted YouTube preview plays in the tile, title overlays
   - Mobile: title + description sit beneath the thumbnail
   - Click any card: lightbox with full-quality autoplay + full description
   ========================================================================== */

(function () {
  const cfg = window.DF_FILMS_CONFIG;
  const gridEl = document.querySelector('[data-films-grid]');
  const statusEl = document.querySelector('[data-films-status]');
  if (!cfg || !gridEl) return;

  const API = 'https://www.googleapis.com/youtube/v3/playlistItems';
  const CACHE_KEY = `df_films_${cfg.playlistId}`;
  const CACHE_TTL = 30 * 60 * 1000;
  const MAX_ITEMS = 200;
  const HOVER_DELAY = 220;   // ms before preview loads — avoids mouse drive-by
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const isDesktop = () => matchMedia('(min-width: 1024px)').matches;

  /* ---------- utilities ---------- */

  const escHtml = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const truncate = (s, n) => (s && s.length > n ? s.slice(0, n).trim() + '…' : s || '');

  const bestThumb = (thumbs) =>
    (thumbs.maxres || thumbs.standard || thumbs.high || thumbs.medium || thumbs.default).url;

  const setStatus = (text, state = 'loading') => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.dataset.state = state;
    statusEl.hidden = !text;
  };

  /* ---------- fetch w/ cache ---------- */

  async function fetchPlaylist() {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const { t, items } = JSON.parse(cached);
        if (Date.now() - t < CACHE_TTL) return items;
      }
    } catch (_) {}

    const all = [];
    let pageToken = '';
    try {
      do {
        const params = new URLSearchParams({
          part: 'snippet,contentDetails',
          maxResults: '50',
          playlistId: cfg.playlistId,
          key: cfg.apiKey,
        });
        if (pageToken) params.set('pageToken', pageToken);

        const res = await fetch(`${API}?${params}`);
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error?.message || `YouTube API ${res.status}`);
        }
        const data = await res.json();
        all.push(...(data.items || []));
        pageToken = data.nextPageToken || '';
      } while (pageToken && all.length < MAX_ITEMS);

      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), items: all }));
      } catch (_) {}

      return all;
    } catch (apiErr) {
      console.warn('[Films] YouTube API restricted or offline, using fallback dataset:', apiErr.message);
      const isSubdir = window.location.pathname.includes('/films/');
      const fallbackUrls = [
        isSubdir ? '../assets/data/films.json' : 'assets/data/films.json',
        '/assets/data/films.json'
      ];
      for (const u of fallbackUrls) {
        try {
          const localRes = await fetch(u);
          if (localRes.ok) {
            const raw = await localRes.json();
            return raw.map(r => ({
              snippet: {
                resourceId: { videoId: r.videoId },
                title: r.title,
                description: r.desc,
                thumbnails: {
                  maxres: { url: r.thumb || `https://i.ytimg.com/vi/${r.videoId}/maxresdefault.jpg` }
                }
              }
            }));
          }
        } catch (_) {}
      }
      throw apiErr;
    }
  }

  /* ---------- render ---------- */

  function buildCard(item, idx) {
    const videoId = item.snippet?.resourceId?.videoId;
    const title = item.snippet?.title || '';
    const desc = item.snippet?.description || '';
    const thumbs = item.snippet?.thumbnails || {};
    const thumbUrl = Object.keys(thumbs).length ? bestThumb(thumbs) : '';

    const card = document.createElement('article');
    card.className = 'film-card fade-move';

    card.innerHTML = `
      <button type="button" class="film-card__trigger"
              data-video-id="${escHtml(videoId)}"
              data-title="${escHtml(title)}"
              data-desc="${escHtml(desc)}"
              aria-label="Play: ${escHtml(title)}">
        <img class="film-card__thumb"
             src="${escHtml(thumbUrl)}"
             alt=""
             loading="${idx < 6 ? 'eager' : 'lazy'}">
        <div class="film-card__video-slot" aria-hidden="true"></div>
        <div class="film-card__overlay">
          <h3 class="film-card__overlay-title">${escHtml(title)}</h3>
        </div>
      </button>
      <div class="film-card__meta">
        <h3 class="film-card__title">${escHtml(title)}</h3>
        ${desc ? `<p class="film-card__desc">${escHtml(truncate(desc, 140))}</p>` : ''}
      </div>
    `;
    return card;
  }

  function render(items) {
    const valid = items.filter((i) => {
      const t = i?.snippet?.title;
      const id = i?.snippet?.resourceId?.videoId;
      return id && t && t !== 'Deleted video' && t !== 'Private video';
    });

    if (!valid.length) {
      setStatus('No films published yet. Check back soon.', 'empty');
      return;
    }

    // Optional sort — `data-films-sort="newest"` → newest-uploaded first
    let ordered = valid;
    if (gridEl.dataset.filmsSort === 'newest') {
      ordered = [...valid].sort((a, b) => {
        const da = a.contentDetails?.videoPublishedAt || a.snippet?.publishedAt || '';
        const db = b.contentDetails?.videoPublishedAt || b.snippet?.publishedAt || '';
        return db.localeCompare(da);
      });
    }

    // Optional cap — e.g. Featured Films on the home page uses data-films-limit="3"
    const limit = parseInt(gridEl.dataset.filmsLimit, 10);
    const subset = Number.isFinite(limit) && limit > 0 ? ordered.slice(0, limit) : ordered;

    setStatus('', 'loaded');
    gridEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    subset.forEach((item, idx) => frag.appendChild(buildCard(item, idx)));
    gridEl.appendChild(frag);

    attachCardHandlers();
    observeReveals();

    document.dispatchEvent(new CustomEvent('films:rendered', {
      detail: { count: subset.length }
    }));
  }

  /* ---------- hover preview (desktop only) ---------- */

  function attachHoverPreview(btn) {
    const slot = btn.querySelector('.film-card__video-slot');
    const videoId = btn.dataset.videoId;
    let hoverTimer = null;
    let iframe = null;

    function start() {
      if (!isDesktop()) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        if (iframe) return;
        iframe = document.createElement('iframe');
        iframe.setAttribute('src',
          `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`
          + `?autoplay=1&mute=1&controls=0&playsinline=1&loop=1`
          + `&playlist=${encodeURIComponent(videoId)}`
          + `&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0`);
        iframe.setAttribute('title', '');
        iframe.setAttribute('tabindex', '-1');
        iframe.setAttribute('aria-hidden', 'true');
        iframe.setAttribute('allow', 'autoplay; encrypted-media');
        slot.appendChild(iframe);
        btn.dataset.playing = 'true';
      }, HOVER_DELAY);
    }

    function stop() {
      clearTimeout(hoverTimer);
      btn.dataset.playing = 'false';
      if (iframe) {
        iframe.remove();
        iframe = null;
      }
    }

    btn.addEventListener('mouseenter', start);
    btn.addEventListener('mouseleave', stop);
    btn.addEventListener('focus', start);
    btn.addEventListener('blur', stop);
  }

  function attachCardHandlers() {
    gridEl.querySelectorAll('.film-card__trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightbox({
          videoId: btn.dataset.videoId,
          title: btn.dataset.title,
          desc: btn.dataset.desc,
        });
      });
      if (!isTouch) attachHoverPreview(btn);
    });
  }

  function observeReveals() {
    const targets = gridEl.querySelectorAll('.fade-move');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    targets.forEach((el) => io.observe(el));
  }

  /* ---------- lightbox ---------- */

  const lightbox = document.querySelector('[data-lightbox]');
  const lbFrame  = lightbox?.querySelector('[data-lightbox-frame]');
  const lbTitle  = lightbox?.querySelector('[data-lightbox-title]');
  const lbDesc   = lightbox?.querySelector('[data-lightbox-desc]');
  const lbClose  = lightbox?.querySelector('[data-lightbox-close]');
  let lastFocus = null;

  function openLightbox({ videoId, title, desc }) {
    if (!lightbox || !videoId) return;
    lastFocus = document.activeElement;
    const src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`
              + `?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    lbFrame.setAttribute('src', src);
    lbTitle.textContent = title || '';
    lbDesc.textContent = desc || '';
    lbDesc.hidden = !desc;
    lightbox.hidden = false;
    requestAnimationFrame(() => (lightbox.dataset.open = 'true'));
    document.body.dataset.lightboxOpen = 'true';
    lbClose?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.dataset.open = 'false';
    document.body.dataset.lightboxOpen = 'false';
    lbFrame.setAttribute('src', 'about:blank');
    setTimeout(() => { lightbox.hidden = true; }, 320);
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  }

  if (lightbox && lbClose) {
    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.dataset.open === 'true') closeLightbox();
    });
  }

  /* ---------- go ---------- */

  setStatus('Loading films…', 'loading');

  fetchPlaylist()
    .then(render)
    .catch((err) => {
      console.error('[Films]', err);
      setStatus(
        "We couldn't load the film library right now. Please refresh or try again later.",
        'error'
      );
    });
})();
