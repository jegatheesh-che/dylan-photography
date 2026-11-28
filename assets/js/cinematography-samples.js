/* ==========================================================================
   cinematography-samples.js
   For each <div class="sample-list" data-sample-playlist="..."> on the
   page, fetches the YouTube playlist via the Data API and renders the
   sample-card thumbnails into the inner <ul>. If the YouTube API fails
   (e.g. HTTP 403 key/referrer restriction), falls back cleanly to curated
   studio film entries in ../assets/data/films.json.
   ========================================================================== */

(function () {
  var cfg = window.DF_SAMPLES_CONFIG || {};
  var apiKey = cfg.apiKey;
  var cachedFallbackPromise = null;

  function escAttr(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;');
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function buildCard(vid, title, thumb) {
    var thumbSrc = thumb || ('https://i.ytimg.com/vi/' + encodeURIComponent(vid) + '/hqdefault.jpg');
    var li = document.createElement('li');
    li.innerHTML =
      '<a class="sample-card" href="https://youtu.be/' + escAttr(vid) + '" ' +
      'target="_blank" rel="noopener noreferrer" ' +
      'data-video-id="' + escAttr(vid) + '" ' +
      'data-title="' + escAttr(title) + '">' +
        '<span class="sample-card__thumb">' +
          '<img src="' + escAttr(thumbSrc) + '" alt="' + escAttr(title || 'Sample wedding film') + '" loading="lazy">' +
          '<span class="sample-card__play" aria-hidden="true">&#9658;</span>' +
        '</span>' +
        (title ? '<span class="sample-card__title">' + escHtml(title) + '</span>' : '') +
      '</a>';
    return li;
  }

  function renderItems(ul, items) {
    ul.innerHTML = '';
    items.forEach(function (item) {
      var vid = item.contentDetails && item.contentDetails.videoId;
      var snippet = item.snippet || {};
      var title = snippet.title || '';
      if (!vid || title === 'Private video' || title === 'Deleted video') return;
      ul.appendChild(buildCard(vid, title));
    });
    if (!ul.childNodes.length) {
      ul.innerHTML = '<li class="sample-list__fallback">Samples coming soon.</li>';
      return false;
    }
    document.dispatchEvent(new CustomEvent('samples:rendered'));
    return true;
  }

  function getFallbackFilms() {
    if (!cachedFallbackPromise) {
      cachedFallbackPromise = fetch('../assets/data/films.json', { cache: 'default' })
        .then(function (r) {
          if (!r.ok) throw new Error('films.json HTTP ' + r.status);
          return r.json();
        })
        .catch(function () { return []; });
    }
    return cachedFallbackPromise;
  }

  function renderFallbackSlice(ul, slotIndex) {
    return getFallbackFilms().then(function (films) {
      if (!Array.isArray(films) || !films.length) {
        ul.innerHTML = '<li class="sample-list__fallback">Samples coming soon.</li>';
        return;
      }
      ul.innerHTML = '';
      var perSlot = 3;
      var start = (slotIndex * perSlot) % films.length;
      for (var i = 0; i < Math.min(perSlot, films.length); i++) {
        var f = films[(start + i) % films.length];
        if (f && f.videoId) {
          ul.appendChild(buildCard(f.videoId, f.title || 'Featured Wedding Film', f.thumb));
        }
      }
      if (!ul.childNodes.length) {
        ul.innerHTML = '<li class="sample-list__fallback">Samples coming soon.</li>';
      } else {
        document.dispatchEvent(new CustomEvent('samples:rendered'));
      }
    });
  }

  function loadPlaylist(listEl, slotIndex) {
    var playlistId = listEl.getAttribute('data-sample-playlist');
    var ul = listEl.querySelector('ul');
    if (!playlistId || !ul) return;

    if (!apiKey) {
      renderFallbackSlice(ul, slotIndex);
      return;
    }

    var url = 'https://www.googleapis.com/youtube/v3/playlistItems' +
              '?part=snippet,contentDetails' +
              '&playlistId=' + encodeURIComponent(playlistId) +
              '&maxResults=10' +
              '&key=' + encodeURIComponent(apiKey);

    fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var ok = renderItems(ul, data.items || []);
        if (!ok) return renderFallbackSlice(ul, slotIndex);
      })
      .catch(function () {
        renderFallbackSlice(ul, slotIndex);
      });
  }

  function init() {
    document.querySelectorAll('.sample-list[data-sample-playlist]').forEach(loadPlaylist);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
