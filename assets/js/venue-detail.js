/**
 * Dylan Photography — Venue Location Guide & Blog Controller
 */

(function () {
  'use strict';

  const DATA_URL = '../../assets/data/locations.json';

  const FALLBACK_IMAGES = {
    indoor: [
      '../../assets/img/dylan/sabrina.webp',
      '../../assets/img/dylan/1_insta_tejasvi.webp',
      '../../assets/img/dylan/final_edit_ruchi_1_ins.webp',
      '../../assets/img/dylan/harveen_insta_2aiins_main_1topaz_insta.webp'
    ],
    both: [
      '../../assets/img/dylan/our_wedding.webp',
      '../../assets/img/dylan/insta_4_suhen_wedding.webp',
      '../../assets/img/dylan/1_main_image_high_res.webp',
      '../../assets/img/dylan/santhin_ai_santhin_wedding6_insta_for_santhininsta_final_i.webp'
    ],
    outdoor: [
      '../../assets/img/dylan/e-shoots-24.webp',
      '../../assets/img/dylan/luke_for_insta_edits-68.webp',
      '../../assets/img/dylan/1_niru_drone_jepg.webp',
      '../../assets/img/dylan/bhairave_insta_aiinsta_bhairave_editbhairave.webp'
    ]
  };

  // Curated deep-dive editorial profiles for popular GTA venues
  const VENUE_PROFILES = {
    'casa-loma': {
      lede: 'A majestic Gothic Revival castle perched over Toronto, offering fairytale stone towers, manicured estate gardens, and European grandeur without leaving the city.',
      vibe: 'Fairytale Elegance & Royal Heritage',
      bestTime: 'Early morning for quiet courtyards, or late afternoon for golden stone light',
      permit: '$350–$600 depending on interior rooms vs exterior garden access',
      spots: [
        'The Glass Pavilion & Conservatory with stained-glass dome and lush palms',
        'South Terrace balustrade with sweeping panoramic Toronto skyline views',
        'The Great Hall and carved oak staircase for formal bridal portraits',
        'Secret subterranean stone corridors and stables'
      ],
      styling: 'Black tie, dramatic cathedral veils, floor-length silk gowns, and classic velvet or tailored obsidian tuxedos.'
    },
    'mint-room-studios': {
      lede: 'Toronto’s premier natural-light rental studio featuring multiple impeccably curated Parisian and neoclassical salon suites with floor-to-ceiling windows.',
      vibe: 'Parisian Neoclassical & Effortless Luxury',
      bestTime: '10:00 AM – 3:00 PM for peak diffused natural daylight',
      permit: '$95–$140/hr studio booking fee (no municipal permit required)',
      spots: [
        'The Ballroom suite with French boiserie moldings and crystal chandelier',
        'The Lounge with arched windows and neutral textured editorial velvet',
        'The Conservatory with sun-drenched minimalist arches',
        'The Library with floor-to-ceiling built-ins and warm antique wood'
      ],
      styling: 'Contemporary couture, monochrome ivory suits, champagne slip dresses, and minimalist editorial accessories.'
    },
    'distillery-district': {
      lede: 'North America’s largest collection of Victorian industrial architecture, renowned for cobblestone alleys, aged red brickwork, and romantic café lighting.',
      vibe: 'Historic Victorian Brick & Romantic Urban Industrial',
      bestTime: 'Mid-morning on weekdays to avoid tourist crowds, or dusk under string bistro lights',
      permit: 'Approx. $175–$250 commercial photography permit',
      spots: [
        'Trinity Street cobblestone lane framed by towering brick warehouse facades',
        'Under the iconic Gooderham & Worts wind-pump arch',
        'The Love Locks sculpture wall and vintage green copper installations',
        'The Tank House Lane brick corridors under hanging Edison bulb canopies'
      ],
      styling: 'Chic modern trench coats, textured wool blazers, burgundy or emerald cocktail attire, and comfortable dress footwear for cobblestones.'
    },
    'scarborough-bluffs': {
      lede: 'Dramatic 90-meter white clay bluffs towering over the turquoise waters of Lake Ontario, creating a breathtaking Mediterranean-like coastal sanctuary.',
      vibe: 'Coastal Drama & Ethereal Cliffside Romance',
      bestTime: 'Golden Hour (75 minutes before sunset) when soft amber light strikes the cliff face',
      permit: 'City of Toronto Parks Permit (~$120) or free for casual engagement sessions',
      spots: [
        'Bluffer’s Beach shoreline with breaking waves and expansive horizon',
        'The cliff base looking upward at the monumental white sediment spires',
        'The marina pier and grassy coastal dunes',
        'Cathedral Bluffs lookout plateau at twilight'
      ],
      styling: 'Flowing breezy fabrics, neutral creams, beige linen, earthy rust tones, and bare feet or flat sandals on the sand.'
    },
    'evergreen-brick-works': {
      lede: 'An extraordinary union of Toronto industrial heritage and lush restored Don River wetlands, featuring graffiti kilns, quarry ponds, and wooded boardwalks.',
      vibe: 'Rustic Industrial Meets Wild Forest Oasis',
      bestTime: 'Late afternoon in late spring or peak October autumn foliage',
      permit: '$150–$300 commercial photography permit (proceeds support conservation)',
      spots: [
        'The historic brick kilns with weathered iron beams and industrial textures',
        'Quarry trail wooden boardwalk overlooking the lily-pad wetland ponds',
        'Lookout ridge trail offering a view through tree canopies to the city skyline',
        'The covered open-air steel pavilion with natural overhead skylights'
      ],
      styling: 'Warm autumn tones (mustard, terracotta, forest green), textured knitwear, or sleek modern contrasts against the gritty brick surfaces.'
    },
    'high-park': {
      lede: 'Toronto’s largest public park, spanning 400 acres of rare black oak savannah, tranquil ponds, winding forest paths, and seasonal cherry blossom groves.',
      vibe: 'Lush Organic Woodlands & Seasonal Blossoms',
      bestTime: 'Early morning to capture morning mist over Grenadier Pond, or spring blossom week',
      permit: 'Free for non-commercial shoots, City of Toronto parks permit for formal setups',
      spots: [
        'The Hillside Gardens stone bridges and terraced floral water features',
        'Grenadier Pond shoreline under weeping willow trees',
        'The Sakura cherry blossom tree groves along West Road',
        'Sunlit woodland clearing amidst the ancient black oaks'
      ],
      styling: 'Soft pastels (blush, sage, dusty blue, cream), romantic floral dresses, and light linen tailored suits.'
    },
    'aga-khan-museum': {
      lede: 'A masterpiece of contemporary Islamic and modern Japanese architecture designed by Fumihiko Maki, defined by geometric granite walls and mirror-like reflecting pools.',
      vibe: 'Ultra-Modern Minimalist Architecture & Quiet Serenity',
      bestTime: 'Late afternoon when the white granite glow reflects off the shallow water basins',
      permit: '$300–$500 commercial photography permit',
      spots: [
        'The five black granite reflecting pools aligned with the Ismaili Centre',
        'The minimalist white Brazilian granite courtyard facade',
        'The glass-enclosed central light courtyard',
        'The formal Aga Khan Park charbagh gardens with manicured tree avenues'
      ],
      styling: 'Modern architectural silhouettes, high-contrast monochrome (pure black and crisp white), geometric cuts, and sleek jewelry.'
    }
  };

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

  function extractCity(address, region) {
    const match = String(address || '').match(/(Toronto|Scarborough|North York|Etobicoke|Mississauga|Markham|Hamilton|Oshawa|Vaughan|Brampton|Cambridge|Niagara|Barrie|Guelph|Oakville|Ajax|Pickering|Whitby|Bowmanville|Kleinburg|Richmond Hill|Milton)/i);
    if (match) return match[0];
    return String(region || 'GTA').split('/')[0].trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(str) {
    return String(str || '').replace(/"/g, '&quot;');
  }

  // Read URL query parameter ?id=...
  const params = new URLSearchParams(window.location.search);
  const targetId = params.get('id') || window.location.hash.replace('#', '') || 'casa-loma';

  fetch(DATA_URL)
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(data => {
      const allLocations = [];
      data.forEach(reg => {
        reg.locations.forEach(loc => {
          const cat = getSettingCategory(loc.setting);
          allLocations.push({
            ...loc,
            region: reg.region,
            category: cat,
            slug: slugify(loc.name),
            city: extractCity(loc.address, reg.region)
          });
        });
      });

      renderVenueDetail(allLocations, targetId);
    })
    .catch(err => {
      console.error('[venue-detail] Error loading venue:', err);
      const main = document.getElementById('venue-main');
      if (main) {
        main.innerHTML = `
          <div class="container" style="padding: 4rem 1rem; text-align: center;">
            <h2>Unable to load location details</h2>
            <p>Please check your connection or return to the directory.</p>
            <a href="../" class="venue-back-link">&larr; Back to Locations</a>
          </div>
        `;
      }
    });

  function renderVenueDetail(allLocations, targetSlug) {
    let loc = allLocations.find(l => l.slug === targetSlug);
    if (!loc) {
      loc = allLocations.find(l => l.slug === 'casa-loma') || allLocations[0];
    }
    if (!loc) return;

    // Update Page Meta
    document.title = `${loc.name} Photography Guide — Dylan Photography`;

    const profile = VENUE_PROFILES[loc.slug] || {
      lede: `A stunning ${loc.category === 'both' ? 'indoor & outdoor' : loc.category} photography location in ${loc.city}, offering authentic backdrops for timeless wedding and engagement portraiture.`,
      vibe: loc.description || 'Romantic & Timeless',
      bestTime: loc.category === 'indoor' ? '11:00 AM – 3:00 PM for abundant natural light' : 'Golden Hour (60–90 minutes before sunset)',
      permit: loc.category === 'indoor' ? 'Studio hourly rental or venue permit required' : 'City permit may apply for commercial photography',
      spots: [
        `Main architectural entrance and surrounding grounds`,
        `Framed natural light angles along ${loc.address}`,
        `Intimate walking path and candid movement zones`,
        `Iconic elevated viewpoint of the surrounding cityscape`
      ],
      styling: 'Complementary color palettes that harmonize with the venue textures — soft neutrals, black tie, or flowy movement-friendly fabrics.'
    };

    const settingText = loc.category === 'indoor' ? 'Indoor Studio' : (loc.category === 'both' ? 'Indoor & Outdoor' : 'Outdoor Landscape');
    const heroImage = (loc.images && loc.images.length > 0) ? loc.images[0] : (FALLBACK_IMAGES[loc.category] ? FALLBACK_IMAGES[loc.category][0] : FALLBACK_IMAGES.outdoor[0]);

    const mapsQuery = encodeURIComponent(`${loc.name} ${loc.address}`);
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
    const inquireUrl = `../../contact/?location=${encodeURIComponent(loc.name)}`;
    const whatsappMsg = encodeURIComponent(`Hi Dylan! I love the ${loc.name} shoot guide and would love to check your availability for an engagement/wedding session there.`);
    const whatsappUrl = `https://wa.me/16474076634?text=${whatsappMsg}`;

    // Fill Breadcrumbs
    const bcCurrent = document.getElementById('bc-current');
    if (bcCurrent) bcCurrent.textContent = loc.name;

    // Fill Hero
    const heroEl = document.getElementById('venue-hero-container');
    if (heroEl) {
      heroEl.innerHTML = `
        <div class="venue-hero__grid">
          <div class="venue-hero__media">
            <span class="venue-hero__badge">${settingText}</span>
            <img src="${escapeAttr(heroImage)}" alt="${escapeAttr(loc.name)}" class="venue-hero__img" onerror="this.onerror=null; this.src='../../assets/img/dylan/our_wedding.webp';">
          </div>

          <div class="venue-hero__content">
            <span class="venue-hero__eyebrow">Location Shoot Guide &bull; ${escapeHtml(loc.city)}</span>
            <h1 class="venue-hero__title">${escapeHtml(loc.name)}</h1>
            <div class="venue-hero__address">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <span>${escapeHtml(loc.address)}</span>
            </div>
            <p class="venue-hero__lede">${escapeHtml(profile.lede)}</p>

            <div class="venue-quick-facts">
              <div class="venue-fact">
                <span class="venue-fact__label">Setting</span>
                <p class="venue-fact__val">${settingText}</p>
              </div>
              <div class="venue-fact">
                <span class="venue-fact__label">Location Vibe</span>
                <p class="venue-fact__val">${escapeHtml(profile.vibe)}</p>
              </div>
              <div class="venue-fact">
                <span class="venue-fact__label">Optimal Light</span>
                <p class="venue-fact__val">${escapeHtml(profile.bestTime.split('for')[0].trim())}</p>
              </div>
              <div class="venue-fact">
                <span class="venue-fact__label">Area</span>
                <p class="venue-fact__val">${escapeHtml(loc.city)}, ON</p>
              </div>
            </div>

            <div class="venue-hero__actions">
              <a href="${inquireUrl}" class="venue-inquire-btn">
                <span>Plan Shoot Here</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
              <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" class="venue-directions-btn">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                <span>Google Maps Directions</span>
              </a>
            </div>
          </div>
        </div>
      `;
    }

    // Fill Article Body
    const articleEl = document.getElementById('venue-article-container');
    if (articleEl) {
      const spotsListHtml = profile.spots.map(s => `<li>${escapeHtml(s)}</li>`).join('');

      articleEl.innerHTML = `
        <article class="venue-article">
          <section class="venue-section">
            <h2 class="venue-section__title">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <span>The Shooting Experience at ${escapeHtml(loc.name)}</span>
            </h2>
            <p>
              ${escapeHtml(profile.lede)} Capturing portraits here allows Dylan to play with rich architectural textures, balanced natural light, and intentional framing that feels timeless rather than posed.
            </p>
            <div class="venue-tips-box">
              <h4>Dylan’s Insider Tip</h4>
              <p>For the most authentic portraits, we plan around natural breaks in tourist traffic or coordinate with venue staff ahead of time. This ensures you feel relaxed, unhurried, and completely in your element.</p>
            </div>
          </section>

          <section class="venue-section">
            <h2 class="venue-section__title">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
              <span>Signature Angles &amp; Must-Have Frames</span>
            </h2>
            <p>Every corner of ${escapeHtml(loc.name)} offers distinct portrait opportunities. Here are key backdrops we love exploring with our couples:</p>
            <ul>${spotsListHtml}</ul>
          </section>

          <section class="venue-section">
            <h2 class="venue-section__title">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
              <span>Timing &amp; Natural Light Conditions</span>
            </h2>
            <p><strong>Recommended Timing:</strong> ${escapeHtml(profile.bestTime)}.</p>
            <p>Lighting is the fundamental ingredient of fine-art photography. We meticulously monitor the sun's trajectory relative to ${escapeHtml(loc.name)}'s walls and tree lines to ensure skin tones look radiant and shadows are gentle and flattering.</p>
          </section>

          <section class="venue-section">
            <h2 class="venue-section__title">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              <span>Permits &amp; Logistical Advice</span>
            </h2>
            <p><strong>Permit Policy:</strong> ${escapeHtml(profile.permit)}.</p>
            <p>Dylan Photography assists clients with booking guidelines and paperwork coordination so there are zero surprises on the day of your session.</p>
          </section>

          <section class="venue-section">
            <h2 class="venue-section__title">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              <span>Wardrobe &amp; Styling Recommendations</span>
            </h2>
            <p>${escapeHtml(profile.styling)}</p>
          </section>
        </article>

        <!-- Gallery Section -->
        <section class="venue-gallery-section" aria-label="Venue Gallery">
          <h2 class="venue-gallery-title">Visual Inspiration from ${escapeHtml(loc.name)}</h2>
          <p class="venue-gallery-sub">Click any photograph to view high-resolution details.</p>
          <div class="venue-gallery-grid" id="venue-gallery-grid"></div>
        </section>
      `;

      // Render Gallery Images
      const galleryGrid = document.getElementById('venue-gallery-grid');
      if (galleryGrid) {
        const rawImgs = (loc.images && loc.images.length > 0) ? loc.images : (FALLBACK_IMAGES[loc.category] || FALLBACK_IMAGES.outdoor);
        const imgs = rawImgs.slice(0, 8);

        imgs.forEach((imgUrl, i) => {
          const item = document.createElement('div');
          item.className = 'venue-gallery-item';
          item.setAttribute('role', 'button');
          item.setAttribute('tabindex', '0');
          item.setAttribute('aria-label', `View photo ${i + 1} of ${loc.name}`);

          item.innerHTML = `
            <img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(loc.name)} sample ${i + 1}" loading="lazy" class="venue-gallery-img" onerror="this.onerror=null; this.src='../../assets/img/dylan/1_main_image_high_res.webp';">
            <div class="venue-gallery-zoom" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
            </div>
          `;

          const openLightbox = () => showLightbox(imgUrl, loc.name);
          item.addEventListener('click', openLightbox);
          item.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); } });
          galleryGrid.appendChild(item);
        });
      }
    }

    // Fill Sidebar
    const sidebarEl = document.getElementById('venue-sidebar-container');
    if (sidebarEl) {
      // Find 3 related / nearby locations
      const related = allLocations
        .filter(l => l.slug !== loc.slug && (l.city === loc.city || l.category === loc.category))
        .slice(0, 3);

      const relatedHtml = related.map(rel => {
        const thumb = (rel.images && rel.images.length > 0) ? rel.images[0] : (FALLBACK_IMAGES[rel.category] ? FALLBACK_IMAGES[rel.category][0] : FALLBACK_IMAGES.outdoor[0]);
        return `
          <li>
            <a href="./?id=${rel.slug}" class="venue-related-item">
              <img src="${escapeAttr(thumb)}" alt="${escapeAttr(rel.name)}" class="venue-related-thumb" loading="lazy" onerror="this.onerror=null; this.src='../../assets/img/dylan/our_wedding.webp';">
              <div>
                <p class="venue-related-name">${escapeHtml(rel.name)}</p>
                <p class="venue-related-city">${escapeHtml(rel.city)} &bull; ${rel.category === 'both' ? 'Indoor &amp; Outdoor' : rel.category}</p>
              </div>
            </a>
          </li>
        `;
      }).join('');

      sidebarEl.innerHTML = `
        <div class="venue-sidebar-card">
          <h3 class="venue-sidebar-title">Book Dylan for ${escapeHtml(loc.name)}</h3>
          <p class="venue-contact-pitch">
            Whether you are envisioning an intimate golden-hour engagement or full-day wedding coverage, let’s design your unforgettable gallery here.
          </p>
          <a href="${inquireUrl}" class="venue-sidebar-inquire">
            <span>Inquire for This Venue</span>
            <span aria-hidden="true">&rarr;</span>
          </a>
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="venue-sidebar-whatsapp">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm0 17.84c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.04 8.04 0 0 1-1.23-4.27c0-4.44 3.62-8.06 8.06-8.06 2.15 0 4.18.84 5.7 2.36 1.52 1.52 2.36 3.55 2.36 5.7 0 4.45-3.62 8.07-8.06 8.07zm4.42-6.04c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.21-1.43-1.35-1.67-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.41-.41-.56-.42h-.48c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.09.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28z"/></svg>
            <span>Direct WhatsApp Chat</span>
          </a>
        </div>

        <div class="venue-sidebar-card">
          <h3 class="venue-sidebar-title">Venue Details</h3>
          <p style="font-size: 0.84rem; margin-bottom: 0.5rem; color: var(--ink-muted);"><strong>Address:</strong><br>${escapeHtml(loc.address)}</p>
          ${loc.website ? `<p style="font-size: 0.84rem; margin-bottom: 0.5rem;"><a href="${escapeAttr(loc.website)}" target="_blank" rel="noopener noreferrer" style="color: var(--gold-ink); text-decoration: underline;">Visit Official Website &rarr;</a></p>` : ''}
          <p style="font-size: 0.84rem; margin-top: 0.85rem;"><a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--ink-primary); font-weight: 600; text-decoration: none;">Get Directions on Google Maps &rarr;</a></p>
        </div>

        ${related.length > 0 ? `
          <div class="venue-sidebar-card">
            <h3 class="venue-sidebar-title">Nearby / Similar Venues</h3>
            <ul class="venue-related-list">
              ${relatedHtml}
            </ul>
          </div>
        ` : ''}
      `;
    }
  }

  // Lightbox Handler
  function showLightbox(src, alt) {
    let lb = document.getElementById('venue-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'venue-lightbox';
      lb.className = 'venue-lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `
        <button type="button" class="venue-lightbox__close" aria-label="Close Lightbox">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
        <img src="" alt="" class="venue-lightbox__img">
      `;
      document.body.appendChild(lb);

      const closeBtn = lb.querySelector('.venue-lightbox__close');
      const closeLb = () => lb.classList.remove('is-open');
      closeBtn.addEventListener('click', closeLb);
      lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLb(); });
    }

    const img = lb.querySelector('.venue-lightbox__img');
    img.src = src;
    img.alt = alt || 'Enlarged venue photograph';
    lb.classList.add('is-open');
  }

})();
