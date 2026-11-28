/**
 * Dylan Photography — E-Shoot & Wedding Locations Directory Controller
 * Inspired by CrystalFusion Studios with Luxury Editorial Upgrade
 */

(function () {
  'use strict';

  const DATA_URL = '../assets/data/locations.json';
  const PAGE_CHUNK = 18;

  let allLocations = [];
  let activeFilter = 'all';
  let searchQuery = '';
  let visibleCount = PAGE_CHUNK;
  let leafletMap = null;
  let mapMarkers = [];

  // Curated editorial backup imagery from Dylan Photography collection
  const FALLBACK_IMAGES = {
    indoor: [
      '../assets/img/dylan/sabrina.webp',
      '../assets/img/dylan/1_insta_tejasvi.webp',
      '../assets/img/dylan/final_edit_ruchi_1_ins.webp',
      '../assets/img/dylan/harveen_insta_2aiins_main_1topaz_insta.webp'
    ],
    both: [
      '../assets/img/dylan/our_wedding.webp',
      '../assets/img/dylan/insta_4_suhen_wedding.webp',
      '../assets/img/dylan/1_main_image_high_res.webp',
      '../assets/img/dylan/santhin_ai_santhin_wedding6_insta_for_santhininsta_final_i.webp'
    ],
    outdoor: [
      '../assets/img/dylan/e-shoots-24.webp',
      '../assets/img/dylan/luke_for_insta_edits-68.webp',
      '../assets/img/dylan/1_niru_drone_jepg.webp',
      '../assets/img/dylan/bhairave_insta_aiinsta_bhairave_editbhairave.webp'
    ]
  };

  const dom = {
    root: document.getElementById('locations-root'),
    status: document.getElementById('locations-status'),
    countBadge: document.getElementById('locations-count-badge'),
    inlineReset: document.getElementById('locations-inline-reset'),
    searchInput: document.getElementById('location-search'),
    searchClear: document.getElementById('location-search-clear'),
    filterBtns: document.querySelectorAll('[data-filter]'),
    mapWrap: document.getElementById('locations-map-wrap'),
    mapToggle: document.getElementById('map-toggle'),
    mapCloseBtn: document.getElementById('map-close-btn'),
    chips: document.getElementById('locations-chips'),
    dirToggle: document.getElementById('cf-directory-toggle'),
    dirGrid: document.getElementById('cf-directory-grid'),
    dirToggleLabel: document.getElementById('cf-toggle-label'),
    dirIndoorList: document.getElementById('dir-indoor-list'),
    dirBothList: document.getElementById('dir-both-list'),
    dirOutdoorList: document.getElementById('dir-outdoor-list'),
    dirIndoorCount: document.getElementById('dir-indoor-count'),
    dirBothCount: document.getElementById('dir-both-count'),
    dirOutdoorCount: document.getElementById('dir-outdoor-count'),
    paginationWrap: document.getElementById('locations-pagination'),
    paginationStatus: document.getElementById('pagination-status'),
    paginationProgressBar: document.getElementById('pagination-progress-bar'),
    loadMoreBtn: document.getElementById('load-more-btn'),
    showAllBtn: document.getElementById('show-all-btn')
  };

  fetch(DATA_URL, { cache: 'default' })
    .then(res => res.ok ? res.json() : Promise.reject(res.status))
    .then(data => {
      processData(data);
      initUI();
    })
    .catch(err => {
      console.error('[locations] Failed to load locations:', err);
      if (dom.status) {
        dom.status.textContent = 'Could not load shooting locations. Please refresh.';
      }
    });

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function getSettingCategory(setting) {
    const s = String(setting || '').toLowerCase();
    if (s.includes('indoor') && s.includes('outdoor')) return 'both';
    if (s.includes('indoor')) return 'indoor';
    if (s.includes('outdoor')) return 'outdoor';
    return 'outdoor';
  }

  function getFallbackImage(loc, index) {
    const arr = FALLBACK_IMAGES[loc.category] || FALLBACK_IMAGES.outdoor;
    return arr[index % arr.length];
  }

  function processData(regions) {
    const list = [];
    let idx = 0;
    regions.forEach(r => {
      r.locations.forEach(loc => {
        const cat = getSettingCategory(loc.setting);
        const heroImg = (loc.images && loc.images.length > 0) ? loc.images[0] : getFallbackImage({ category: cat }, idx);
        
        list.push({
          ...loc,
          region: r.region,
          category: cat,
          slug: slugify(loc.name),
          heroImage: heroImg,
          hasOriginalImage: !!(loc.images && loc.images.length > 0)
        });
        idx++;
      });
    });

    // Sort alphabetically by name
    list.sort((a, b) => a.name.localeCompare(b.name));
    allLocations = list;
  }

  function resetAllFilters() {
    if (dom.searchInput) dom.searchInput.value = '';
    searchQuery = '';
    if (dom.searchClear) dom.searchClear.hidden = true;
    activeFilter = 'all';
    dom.filterBtns.forEach(b => {
      const isAll = b.dataset.filter === 'all';
      b.classList.toggle('is-active', isAll);
      b.setAttribute('aria-selected', isAll);
    });
    updateChipStates();
    visibleCount = PAGE_CHUNK;
    renderCards();
  }

  function updateChipStates() {
    if (!dom.chips) return;
    dom.chips.querySelectorAll('.chip-btn').forEach(btn => {
      const q = (btn.dataset.query || btn.textContent || '').trim().toLowerCase();
      btn.classList.toggle('is-active', !!searchQuery && searchQuery === q);
    });
  }

  function extractCity(address, region) {
    const cityMatch = String(address || '').match(/(Toronto|Scarborough|North York|Etobicoke|Mississauga|Markham|Hamilton|Oshawa|Vaughan|Brampton|Cambridge|Niagara|Barrie|Guelph|Oakville|Ajax|Pickering|Whitby|Bowmanville|Kleinburg|Richmond Hill|Milton)/i);
    if (cityMatch) return cityMatch[0];
    return String(region || 'GTA').split('/')[0].trim();
  }

  function initUI() {
    if (dom.status) dom.status.hidden = true;

    // 1. Populate the A-Z directory
    populateDirectory();

    // 2. Setup category filter pills
    dom.filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        dom.filterBtns.forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        activeFilter = btn.dataset.filter;
        visibleCount = PAGE_CHUNK; // Reset pagination chunk
        renderCards();
      });
    });

    // 3. Setup live search with clear button
    if (dom.searchInput) {
      dom.searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        if (dom.searchClear) {
          dom.searchClear.hidden = !searchQuery;
        }
        updateChipStates();
        visibleCount = searchQuery ? 1000 : PAGE_CHUNK;
        renderCards();
      });
    }

    if (dom.searchClear) {
      dom.searchClear.addEventListener('click', () => {
        if (dom.searchInput) {
          dom.searchInput.value = '';
          dom.searchInput.focus();
        }
        searchQuery = '';
        dom.searchClear.hidden = true;
        updateChipStates();
        visibleCount = PAGE_CHUNK;
        renderCards();
      });
    }

    if (dom.inlineReset) {
      dom.inlineReset.addEventListener('click', resetAllFilters);
    }

    // 4. Quick search chips (toggleable!)
    if (dom.chips) {
      dom.chips.addEventListener('click', (e) => {
        const btn = e.target.closest('.chip-btn');
        if (!btn) return;
        const rawQ = (btn.dataset.query || btn.textContent || '').trim();
        const q = rawQ.toLowerCase();
        if (searchQuery === q) {
          if (dom.searchInput) dom.searchInput.value = '';
          searchQuery = '';
          if (dom.searchClear) dom.searchClear.hidden = true;
          visibleCount = PAGE_CHUNK;
        } else {
          if (dom.searchInput) dom.searchInput.value = rawQ;
          searchQuery = q;
          if (dom.searchClear) dom.searchClear.hidden = false;
          visibleCount = 1000;
        }
        updateChipStates();
        renderCards();

        if (searchQuery) {
          const gridSec = document.getElementById('venues-grid-section');
          if (gridSec) {
            gridSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    }

    // 5. Setup A-Z Directory Toggle
    if (dom.dirToggle && dom.dirGrid) {
      dom.dirToggle.addEventListener('click', () => {
        const isCollapsed = dom.dirGrid.classList.toggle('is-collapsed');
        const arrow = dom.dirToggle.querySelector('.cf-toggle-arrow');
        dom.dirToggle.setAttribute('aria-expanded', !isCollapsed);
        if (dom.dirToggleLabel) {
          dom.dirToggleLabel.textContent = isCollapsed 
            ? `View Full A–Z Index (${allLocations.length} Venues)` 
            : `Collapse Index (Show Less)`;
        }
        if (arrow) {
          arrow.textContent = isCollapsed ? '▼' : '▲';
        }
      });
    }

    // 6. Setup Map Toggle & Close
    if (dom.mapToggle && dom.mapWrap) {
      dom.mapToggle.addEventListener('click', toggleMap);
    }
    if (dom.mapCloseBtn && dom.mapWrap) {
      dom.mapCloseBtn.addEventListener('click', toggleMap);
    }

    // 7. Setup Pagination "Load More" & "Show All"
    if (dom.loadMoreBtn) {
      dom.loadMoreBtn.addEventListener('click', () => {
        visibleCount += PAGE_CHUNK;
        renderCards({ append: true });
      });
    }
    if (dom.showAllBtn) {
      dom.showAllBtn.addEventListener('click', () => {
        visibleCount = 1000;
        renderCards({ append: true });
      });
    }

    // 8. Initial cards render
    renderCards();
  }

  const MAP_ICON_SVG = '<span class="map-toggle-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg></span>';

  function toggleMap() {
    if (!dom.mapWrap) return;
    const isHidden = dom.mapWrap.hasAttribute('hidden');
    if (isHidden) {
      dom.mapWrap.removeAttribute('hidden');
      if (dom.mapToggle) {
        dom.mapToggle.innerHTML = `
          <span class="map-toggle-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></span>
          <span class="map-toggle-text">Close Map</span>
        `;
        dom.mapToggle.classList.add('is-active');
      }
      if (!leafletMap) {
        initLeafletMap();
      } else {
        setTimeout(() => leafletMap.invalidateSize(), 250);
      }
      dom.mapWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      dom.mapWrap.setAttribute('hidden', '');
      if (dom.mapToggle) {
        dom.mapToggle.innerHTML = `
          ${MAP_ICON_SVG}
          <span class="map-toggle-text">Explore On Map</span>
        `;
        dom.mapToggle.classList.remove('is-active');
      }
    }
  }

  function populateDirectory() {
    const indoor = allLocations.filter(l => l.category === 'indoor');
    const both = allLocations.filter(l => l.category === 'both');
    const outdoor = allLocations.filter(l => l.category === 'outdoor');

    if (dom.dirIndoorCount) dom.dirIndoorCount.textContent = indoor.length;
    if (dom.dirBothCount) dom.dirBothCount.textContent = both.length;
    if (dom.dirOutdoorCount) dom.dirOutdoorCount.textContent = outdoor.length;

    // Update filter pill counts
    const btnAll = document.querySelector('[data-filter="all"] .filter-count');
    const btnIndoor = document.querySelector('[data-filter="indoor"] .filter-count');
    const btnBoth = document.querySelector('[data-filter="both"] .filter-count');
    const btnOutdoor = document.querySelector('[data-filter="outdoor"] .filter-count');
    if (btnAll) btnAll.textContent = `(${allLocations.length})`;
    if (btnIndoor) btnIndoor.textContent = `(${indoor.length})`;
    if (btnBoth) btnBoth.textContent = `(${both.length})`;
    if (btnOutdoor) btnOutdoor.textContent = `(${outdoor.length})`;

    function renderList(list, container) {
      if (!container) return;
      container.innerHTML = '';
      list.forEach(loc => {
        const li = document.createElement('li');
        li.className = 'cf-dir-item';
        
        const cityMatch = loc.address.match(/(Toronto|Scarborough|Mississauga|Markham|Hamilton|Oshawa|Vaughan|Brampton|Cambridge|Niagara|Barrie|Guelph|Oakville)/i);
        const city = cityMatch ? cityMatch[0] : 'GTA';

        li.innerHTML = `
          <a href="#${loc.slug}" class="cf-dir-link" data-jump="${loc.slug}">${escapeHtml(loc.name)}</a>
          <span class="cf-dir-badge">${city}</span>
        `;
        container.appendChild(li);
      });
    }

    renderList(indoor, dom.dirIndoorList);
    renderList(both, dom.dirBothList);
    renderList(outdoor, dom.dirOutdoorList);

    // Jump to card on directory link click
    document.querySelectorAll('[data-jump]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const slug = link.dataset.jump;
        jumpToCard(slug);
      });
    });
  }

  function getCategoryLabel(cat) {
    if (cat === 'indoor') return 'Indoor Studio & Loft';
    if (cat === 'both') return 'Indoor & Outdoor Estate';
    return 'Outdoor & Scenic Sanctuary';
  }

  function createLocationCard(loc) {
    const card = document.createElement('article');
    card.className = 'location-card';
    card.id = loc.slug;

    const badgeClass = loc.category === 'indoor' ? 'setting-badge--indoor' : (loc.category === 'both' ? 'setting-badge--both' : 'setting-badge--outdoor');
    const badgeText = loc.category === 'indoor' ? 'Indoor' : (loc.category === 'both' ? 'Indoor & Outdoor' : 'Outdoor');

    const tags = (loc.description || '').split(/\s*\|\s*/).filter(Boolean);
    const traitsText = tags.slice(0, 3).map(escapeHtml).join(' \u00B7 ');
    const cityLabel = escapeHtml(extractCity(loc.address, loc.region));

    const mapsQuery = encodeURIComponent(`${loc.name} ${loc.address}`);
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
    const inquireUrl = `../contact/?location=${encodeURIComponent(loc.name)}`;

    const fallbackUrl = getFallbackImage(loc, 0);

    card.innerHTML = `
      <div class="location-card__media">
        <img
          src="${escapeAttr(loc.heroImage)}"
          alt="${escapeAttr(loc.name)} wedding & engagement shoot location"
          loading="lazy"
          class="location-card__img"
          onerror="this.onerror=null; this.src='${fallbackUrl}';"
        >
        <div class="location-card__overlay">
          <span class="setting-badge ${badgeClass}">${badgeText}</span>
          <span class="location-card__region">${cityLabel}</span>
        </div>
      </div>

      <div class="location-card__body">
        <h3 class="location-card__name">${escapeHtml(loc.name)}</h3>

        ${traitsText ? `<p class="location-card__traits">${traitsText}</p>` : ''}

        <div class="location-card__address">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          <span>${escapeHtml(loc.address)}</span>
        </div>

        <div class="location-card__actions">
          <a href="${inquireUrl}" class="card-inquire-btn" title="Plan your wedding or engagement shoot here">
            <span>Plan Shoot Here</span>
            <span class="btn-arrow" aria-hidden="true">&rarr;</span>
          </a>

          <div class="card-action-icons">
            ${loc.website ? `
              <a href="${escapeAttr(loc.website)}" target="_blank" rel="noopener noreferrer" class="card-icon-link" title="Official Venue Website" aria-label="Official Website">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              </a>
            ` : ''}

            <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" class="card-icon-link card-icon-link--map" title="Get Directions on Google Maps" aria-label="Get Directions">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
            </a>
          </div>
        </div>
      </div>
    `;

    return card;
  }

  function renderCards(opts) {
    if (!dom.root) return;
    const appendMode = !!(opts && opts.append);

    let filtered = allLocations;

    // Category filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(l => l.category === activeFilter);
    }

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(l => {
        const text = `${l.name} ${l.address} ${l.description} ${l.region}`.toLowerCase();
        return text.includes(searchQuery);
      });
    }

    const totalMatches = filtered.length;
    const isFiltered = activeFilter !== 'all' || !!searchQuery;
    if (dom.inlineReset) dom.inlineReset.hidden = !isFiltered;

    if (dom.countBadge) {
      dom.countBadge.textContent = searchQuery
        ? `${totalMatches} ${totalMatches === 1 ? 'match' : 'matches'} found`
        : `Showing ${Math.min(visibleCount, totalMatches)} of ${totalMatches} spots`;
    }

    // Empty state
    if (!totalMatches) {
      dom.root.innerHTML = `
        <div class="locations-empty-state">
          <div class="empty-state-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </div>
          <h3>No Locations Found Matching "${escapeHtml(searchQuery)}"</h3>
          <p>Try searching for a different area, loft name, or reset your filters.</p>
          <button type="button" class="empty-state-btn" id="reset-filter-btn">Reset All Filters</button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-filter-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', resetAllFilters);
      }
      if (dom.paginationWrap) dom.paginationWrap.hidden = true;
      return;
    }

    // Slice for pagination
    const displayed = filtered.slice(0, visibleCount);
    const existingGrid = appendMode ? dom.root.querySelector('.locations-grid') : null;

    if (existingGrid) {
      const existingCount = existingGrid.children.length;
      displayed.slice(existingCount).forEach(loc => {
        existingGrid.appendChild(createLocationCard(loc));
      });
    } else {
      const grid = document.createElement('div');
      grid.className = 'locations-grid';
      displayed.forEach(loc => grid.appendChild(createLocationCard(loc)));
      dom.root.innerHTML = '';
      dom.root.appendChild(grid);
    }

    document.dispatchEvent(new CustomEvent('locations:rendered', {
      detail: { count: displayed.length, total: totalMatches }
    }));

    // Update pagination controls
    if (dom.paginationWrap) {
      if (displayed.length < totalMatches) {
        dom.paginationWrap.hidden = false;
        const pct = Math.round((displayed.length / totalMatches) * 100);
        if (dom.paginationProgressBar) dom.paginationProgressBar.style.width = `${pct}%`;
        if (dom.paginationStatus) {
          dom.paginationStatus.textContent = `Showing ${displayed.length} of ${totalMatches} locations`;
        }
      } else {
        dom.paginationWrap.hidden = true;
      }
    }
  }

  function initLeafletMap() {
    const mapEl = document.getElementById('locations-map');
    if (!mapEl || typeof L === 'undefined') return;

    const points = allLocations.filter(l => typeof l.lat === 'number' && typeof l.lng === 'number');
    if (!points.length) return;

    const bounds = L.latLngBounds(points.map(p => [p.lat, p.lng]));
    leafletMap = L.map(mapEl, {
      scrollWheelZoom: true,
      tap: true
    }).fitBounds(bounds, { padding: [40, 40] });

    leafletMap.attributionControl.setPrefix(false);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(leafletMap);

    const colors = {
      indoor: '#141d30',
      both: '#c59e5e',
      outdoor: '#22543d'
    };

    points.forEach(loc => {
      const color = colors[loc.category] || '#141d30';
      const marker = L.circleMarker([loc.lat, loc.lng], {
        radius: 7,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      }).addTo(leafletMap);

      const mapsQuery = encodeURIComponent(`${loc.name} ${loc.address}`);
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
      const fallbackUrl = getFallbackImage(loc, 0);

      const popupHtml = `
        <div class="map-popup-card">
          <div class="map-popup-img-wrap">
            <img src="${escapeAttr(loc.heroImage)}" alt="${escapeAttr(loc.name)}" class="map-popup-img" onerror="this.onerror=null; this.src='${fallbackUrl}';">
            <span class="setting-badge setting-badge--${loc.category}">${loc.category.toUpperCase()}</span>
          </div>
          <div class="map-popup-body">
            <h4 class="map-popup-title">${escapeHtml(loc.name)}</h4>
            <p class="map-popup-address">${escapeHtml(loc.address)}</p>
            <div class="map-popup-actions">
              <button type="button" class="map-popup-jump" onclick="window.__jumpToLocation('${loc.slug}')">View Details &darr;</button>
              <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" class="map-popup-dir">Directions &rarr;</a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 280,
        className: 'luxury-map-popup'
      });

      mapMarkers.push(marker);
    });
  }

  // Global helper for map popup jump
  window.__jumpToLocation = function (slug) {
    jumpToCard(slug);
  };

  function jumpToCard(slug) {
    const targetLoc = allLocations.find(l => l.slug === slug);
    if (!targetLoc) return;

    // Clear active search and mismatched filter so target card is guaranteed visible
    if (searchQuery) {
      searchQuery = '';
      if (dom.searchInput) dom.searchInput.value = '';
      if (dom.searchClear) dom.searchClear.hidden = true;
      updateChipStates();
    }
    if (activeFilter !== 'all' && targetLoc.category !== activeFilter) {
      activeFilter = 'all';
      dom.filterBtns.forEach(b => {
        b.classList.toggle('is-active', b.dataset.filter === 'all');
        b.setAttribute('aria-selected', b.dataset.filter === 'all');
      });
    }

    const itemIndex = allLocations.findIndex(l => l.slug === slug);
    if (itemIndex >= visibleCount) {
      visibleCount = Math.max(visibleCount, itemIndex + 6);
    }
    renderCards();

    // Give DOM time to update then scroll
    setTimeout(() => {
      const card = document.getElementById(slug);
      if (!card) return;

      const header = document.querySelector('.site-header');
      const toolbar = document.querySelector('.locations-toolbar');
      const offset = (header?.offsetHeight || 60) + (toolbar?.offsetHeight || 60) + 20;

      const y = card.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });

      card.style.transition = 'transform 0.4s ease, box-shadow 0.4s ease';
      card.style.transform = 'translateY(-6px) scale(1.02)';
      card.style.boxShadow = '0 0 0 3px #c59e5e, 0 20px 40px rgba(20, 29, 48, 0.2)';
      setTimeout(() => {
        card.style.transform = '';
        card.style.boxShadow = '';
      }, 2000);
    }, 60);
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/"/g, '&quot;');
  }
})();
