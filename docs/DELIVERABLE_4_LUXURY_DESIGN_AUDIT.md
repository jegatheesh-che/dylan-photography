# DELIVERABLE 4 — LUXURY DESIGN AUDIT & ELEVATION BLUEPRINT
**Project:** Dylan Photography Website (`f:\website-development-agency\dylan photography`)  
**Scope:** Complete visual, typographic, color, layout, motion, and responsive design audit across all 10 active HTML pages, 12 stylesheets, and shared JavaScript modules  
**Viewports Audited:** Desktop (`1440×900`), Laptop (`1280×800`), Tablet (`768×1024`), Mobile (`375×812`)  
**Audit Date:** November 28, 2026  
**Status:** Pre-Edit Audit Documented (Zero website source edits made during audit)

---

## 1. Executive Summary

While the existing Dylan Photography website has strong editorial foundations—custom luxury serif typography (`Safira March`), dark-navy & champagne-gold brand intent, GSAP/Lenis scroll integrations, and rich photography—**different pages were built independently over time without enforcing a single unified design system**.

As a result, moving from Home → Portfolio → About → Locations → Contact feels like shifting across three slightly different templates:
1. **40+ unstandardized hex colors** (mixing midnight navy `#141c2e` / `#1f2a44` with generic charcoal `#1a1a1a` / `#222222`, warm browns `#63523f`, and 6+ shades of gold).
2. **Conflicting surface geometry** (sharp `2px–4px` editorial frames on Home/Galleries/Reviews vs. `12px–28px` SaaS-rounded cards on Locations/FAQ/Social cards).
3. **Critical horizontal overflow on the Homepage (`/`) across all 4 viewports**, caused by `width: 100vw` on `.gallery-band` colliding with the Windows vertical scrollbar.
4. **WCAG contrast failures** where light champagne gold (`#e5c690` / `#c59e5e`) sits directly on white (`#ffffff`) for hero italic accents, eyebrows, and pricing figures.
5. **Structural & layer bugs in navigation/mobile experience**, including a mismatched mobile drawer DOM on `/locations/`, `.site-header` (`z-index: 90`) and `.whatsapp-float` (`z-index: 88`) overlapping `.mobile-menu` (`z-index: 55`), and mobile QR/button collisions on `/contact/` and `/locations/`.
6. **Duplicate JS scroll/parallax initializations** (`nav.js`, `footer-parallax.js`, `process.js`, `index.html`) and dead GSAP selectors on the homepage hero.

---

## 2. Quantified Visual Inconsistencies (By Domain)

### 2.1 Color Palette Drift (Confirmed via CSS Token & Hex Audit)
`assets/css/theme.css` defines the intended core palette (`#1f2a44` Navy, `#141c2e` Deep Ink, `#ffffff` Crisp White, `#f6f8fb` Soft Secondary, `#e5c690` Champagne Gold, `#c59e5e` Accent Gold), yet page stylesheets bypass tokens with conflicting hard-coded colors:

| Layer | Expected Brand Token | Observed Inconsistencies Across Files |
|---|---|---|
| **Primary Dark / Ink** | `#1f2a44` / `#141c2e` | `home.css` (`#141d30`, `#1f2a44`, `#242f48`), `layout.css` (`#141d30`, `#182238`, `#1c2842`, `#0d1424`), `about.css` (`#1a1a1a`, `#222222`, `#383838`, `#4a4a4a`), `contact.css` (`#1a1a1a`, `#222222`, `#333333`, `#555555`, `#63523f`) |
| **Light Surfaces** | `#ffffff` / `#f6f8fb` | `home.css` (`#fbfaf7`, `#fbfaf8`, `#f3efe6`, `#f4efe6`), `about.css` (`#eceae5`, `#dedbd4`), `contact.css` (`#f7f5f1`, `#faf9f6`, `#f7f6f2`), `locations.css` (`#f7f6f2`, `#ede8dc`, `#f1f5f9`) |
| **Gold Accents** | `#e5c690` / `#c59e5e` | `#caa15e`, `#c5a059`, `#d4af37`, `#b8914c`, `#b8862d`, `#eddab5`, `#9b783e`, `#8c7355` |
| **WCAG Contrast Issues** | >= 4.5:1 text contrast | `galleries.css` (`.portfolio-hero h1 em` uses `#e5c690` on `#ffffff` ≈ 1.6:1), `reviews.css` (`.reviews-hero h1 em` uses `#e5c690` on `#ffffff`), `theme.css` (`.eyebrow` `#c59e5e` on white ≈ 2.4:1), `training.css` (`.training-price__amount` `#c59e5e` on white) |
| **Clashing Third-Party Gradients** | Harmonized luxury badges | Bright `#25d366` green WhatsApp buttons/FAB (`layout.css`), Google 4-color rainbow stripe (`home.css`, `reviews.css`), neon Instagram `#f09433`–`#bc1888` gradient (`reviews.css`) |

### 2.2 Typography & Font Loading Drift
- **`theme.css` specifies:** `--ff-serif: "Safira March", "Bodoni Moda", "Didot", "Bodoni MT", "Playfair Display", Georgia, serif;` and `--ff-sans: "Plus Jakarta Sans", "Inter", ...`.
- **Inconsistency 1 (`/locations/index.html`):** The Google Fonts `<link>` omits `Pinyon Script` and `Playfair Display`, unlike the other 9 pages.
- **Inconsistency 2 (Mixed Serif Voices):** `home.css`, `about.css`, `contact.css`, `reviews.css` explicitly hard-code `'Cormorant Garamond'` and `'Inter'` in multiple selectors instead of cleanly separating **Display Headings (`Safira March`)**, **Editorial Body/Quotes (`Cormorant Garamond`)**, and **UI/Meta Sans (`Plus Jakarta Sans`)**.
- **Inconsistency 3 (Body Copy Readability):** `faq.css` uses `var(--ff-serif)` (`Safira March` display face!) for long FAQ answer paragraphs (`.faq-item__text`), whereas `about.css` and `process.css` use sans-serif for multi-paragraph prose and `home.css` uses serif for editorial blurbs. Long body answers read dramatically cleaner in `Cormorant Garamond` or `Plus Jakarta Sans` than a wide high-contrast display serif (`Safira March`).
- **Inconsistency 4 (Header Nav Tracking):** `.site-header .nav-link` uses `Safira March` uppercase at `clamp(0.68rem, 0.74vw, 0.78rem)` (~11–12.5px) with `letter-spacing: 0.18em`—tight hairline strokes at 11px reduce crispness on standard DPI screens compared to `Plus Jakarta Sans` or slightly larger optical sizing.

### 2.3 Surface Radius & Component Grammar Drift
- **Cards & Containers:**
  - `galleries.css`, `reviews.css`, `about.css`: `border-radius: 2px` to `4px` (architectural editorial).
  - `faq.css` (`.faq-media-frame`): `border-radius: 12px`.
  - `reviews.css` (`.social-profile-card__inner`): `border-radius: 14px`.
  - `locations.css`: `border-radius: 10px`, `12px`, `14px`, `16px`, `20px`.
  - `layout.css` (`.social-google-card__inner`): `border-radius: clamp(18px, 2.5vw, 28px)`.
- **Buttons & CTAs (7 conflicting treatments):**
  - `.btn` (`theme.css`): sharp rectangular, `letter-spacing: 0.12em`
  - `.museum-box-btn` (`home.css`): sharp rectangular, `letter-spacing: 0.25em`
  - `.arch-heritage__btn` (`home.css`), `.process-cta-btn` (`process.css`), `.btn-process` (`faq.css` — also contains duplicate `border-color` override bug on lines 392–393), `.locations-cta-btn` (`locations.css`): rounded `9999px` / `999px` pills with inconsistent shadows, padding, and hover colors
  - `.form-submit-btn` (`contact.css`): bare text with bottom border
  - Inline style overrides (`style="background: var(--gold); color: var(--navy); border-color: var(--gold);"`) in `galleries/index.html` (line 345) and `reviews/index.html` (line 489)

---

## 3. Page-by-Page Layout, Responsive & Functional Audit

| Page | Viewport Issues Observed | Code / DOM Root Cause | Severity |
|---|---|---|---|
| **All Pages (Header / Nav)** | Mobile drawer opens *behind* header (`z-index: 90`) and WhatsApp FAB (`z-index: 88`); `.site-header--on-dark:not(.site-header--solid)` renders opaque `#ffffff` at `y=0`; inconsistent cache-busting (`theme.css?v=3/4/5/25`, `info-page.css?v=3/5`, `footer-parallax.js`); phone formatting differs in mobile footer (`+1 647.407.6634` vs `647.407.6634` vs `+1 (647) 407-6634`); `lenis.min.js` missing on 8 of 10 pages. | `assets/css/layout.css` (`z-index: 55` on `.mobile-menu`, overridden `--on-dark` background); inconsistent `<head>`/`<div>` across HTML pages. | **High** |
| **Home (`/`)** | **Horizontal scrollbar at `1440px`, `1280px`, `768px`, `375px`** (`x: -8`, `width: vpW` vs `body: vpW - 15`). Empty/sr-only `<h1>` over hero video (`education.mp4`, `65.57 MB` causing `ERR_ABORTED` on abort). Dead hero parallax JS. Duplicate Lenis & Footer Parallax engines (`nav.js` + `footer-parallax.js` + inline `<script>`). Inline `style="margin-top: ..."` on `.museum-experience__item`. | `home.css` line 501–502 (`margin-inline: calc(50% - 50vw); width: 100vw;`); `index.html` lines 100, 108, 269, 1012–1084. | **Critical** |
| **Portfolio (`/galleries/`)** | Filter pills hardcode `All Work (28)` (`11`, `6`, `7`, `4`) while grid actually contains **18 items** (`1 / 18` in lightbox). CSS `column-count: 3` causes uneven column tails; `.lightbox-title` is `display: none !important` hiding couple titles in zoom view; inline button style on CTA banner. | `galleries/index.html` lines 107–111, 345, 540; `galleries.css` lines 33, 97, 259–261. | **High** |
| **Process (`/process/`)** | `process.js` re-initializes Lenis even when `nav.js` loads first; `footer-parallax.js` loaded after `nav.js` without `?v=6`; hero height `clamp(420px, 55vh, 600px)` feels slightly cramped behind fixed header on smaller laptops (`1280×800`). | `process/index.html`, `process.js` lines 13–40, `process.css` line 24. | **Medium** |
| **Locations (`/locations/`)** | **Incompatible mobile-menu HTML** (`.mobile-menu__backdrop`, `.mobile-menu__panel` unstyled in `layout.css`); omits `Playfair Display` & `Pinyon Script` fonts; mobile (`375px`) search input clips (`"Search b..."`) and WhatsApp FAB overlaps `"Explore On Map"` button; raw `🗺️` emoji inside `.map-toggle-btn` (`locations/index.html` & `locations.js`); SaaS-heavy `16px–20px` card radii clash with editorial brand. | `locations/index.html` lines 32, 84–108, 153; `locations.js` lines 244, 259; `locations.css`. | **High** |
| **About (`/about/`)** | `about.css` uses `#1a1a1a` / `#eceae5` / `#dedbd4` instead of navy/ivory tokens; `.hero-editorial__photo-front` and `.polaroid-card` use flat borders without subtle luxury hairline framing; tablet/mobile polaroid stack (`300px` height) gets tight. | `about.css` lines 8, 53, 120, 212, 558. | **Medium** |
| **Reviews (`/reviews/`)** | Neon Instagram gradient & Google rainbow stripe clash with luxury aesthetic; unused `.google-profile-card` rules bloat `reviews.css`; inline button style on CTA banner; inconsistent `14px` vs `4px` vs `2px` radii. | `reviews.css` lines 14, 26–249, 543, 707; `reviews/index.html` line 489. | **Medium** |
| **FAQ (`/faq/`)** | `.faq-item__text` uses `var(--ff-serif)` (`Safira March`) for dense paragraphs (low long-form legibility); `.faq-media-frame` uses `12px` radius vs sharp `4px` steps; duplicate `border-color` property on `.btn-process:hover` (lines 392–393). | `faq.css` lines 98, 141, 392–393. | **Medium** |
| **Contact (`/contact/`)** | On `375×812` mobile, `.whatsapp-float` overlaps the right text of `.contact-qr-card`; `<label style="opacity: 0;">Last</label>` renders an awkward blank row gap when `.form-group-row` stacks vertically (`<= 640px`); warm brown `#63523f` quote & `#1a1a1a` buttons drift from navy/gold palette; form submits directly via inline `onsubmit` to WhatsApp without inline validation/confirmation feedback. | `contact/index.html` line 187; `contact.css` lines 26, 86, 384, 514. | **High** |
| **Education (`/education/`)** | Outdated `?v=3` CSS references; `edu-coming-soon` uses low-contrast `#c59e5e` on white; `info-video-break` renders cleanly on scroll, while placeholder `0x0` layout occurs briefly before load. | `education/index.html` lines 38, 40; `training.css` lines 17, 84, 120, 163. | **Low–Med** |
| **Cinematography Info (`/cinematography-info/`)** | YouTube API `HTTP 403` leaves all 5 playlist sections showing `"Samples coming soon."` instead of rich fallback sample cards (unlike `/` which falls back to `films.json`). | `assets/js/cinematography-samples.js` lines 55–66. | **Medium** |

---

## 4. Luxury Elevation Blueprint (Awwwards-Inspired Standard)

To elevate Dylan Photography into a **cohesive, world-class luxury atelier** while preserving its authentic brand identity (**Midnight Navy `#141c2e` / `#1f2a44`, Warm Editorial Ivory `#faf8f4`, Crisp White `#ffffff`, Champagne Gold `#e5c690`, Burnished Gold `#9a722f` for WCAG-compliant text on light surfaces**):

1. **Unified Design Token Architecture (`theme.css`):**
   - Separate `--ff-display` (`Safira March`), `--ff-editorial` (`Cormorant Garamond` for refined quotes, prose, and poetic italic subheads), and `--ff-sans` (`Plus Jakarta Sans` for UI navigation, micro-labels, and clear body text).
   - Establish clean light/dark surface tokens (`--surface-ivory: #faf8f4`, `--surface-cream: #f4efe6`, `--surface-stone: #ebe6dc`, `--navy: #1f2a44`, `--navy-deep: #141c2e`, `--navy-abyss: #0c1322`), WCAG-safe `--gold-ink: #966f2b` on light surfaces and `--gold: #e5c690` / `--gold-bright: #ecd5a7` on dark surfaces, plus consistent `--radius-sharp: 2px`, `--radius-card: 4px`, `--radius-pill: 9999px`, and `--shadow-editorial` elevation tokens.
2. **Signature Header, Mobile Drawer & Luxury WhatsApp Integration (`layout.css` + `nav.js` + all 10 HTML pages):**
   - Restore genuine **transparent-over-hero luxury glass** on `.site-header--on-dark:not(.site-header--solid)` (crisp white typography + white logo `logo-white.png` / invert filter over dark hero imagery, smoothly transitioning to frosted ivory-white glass on scroll), while keeping frosted white on light-hero pages.
   - Fix `.mobile-menu` (`z-index: 95`) above `.site-header` (`z-index: 90`) and hide `.whatsapp-float` (`z-index: 88`) whenever `body[data-menu-open="true"]`, eliminating overlap bugs; standardize `.mobile-menu` DOM & phone format (`+1 (647) 407-6634`) across all 10 pages including `/locations/`.
   - Elevate `.whatsapp-float` and footer WhatsApp CTA from harsh flat `#25d366` green into a bespoke **Deep Emerald-Obsidian & Champagne Gold (`#0f3b2c` / `#154734` with gold hairline border)** luxury concierge pill that complements Midnight Navy without breaking the visual mood!
   - Add a refined **scroll progress indicator** hairline under the header and smooth Lenis scroll across **all 10 pages**.
3. **Eliminate All Layout & Overflow Bugs:**
   - Fix `.gallery-band` full-bleed overflow on `/` (`width: 100%; margin-inline: 0;`) so horizontal scroll = `0px` across all viewports.
   - Add a refined, understated architectural **hero bottom cue & subtle edge vignette** on `/` (respecting the minimalist cinematic video hero while grounding the composition and making `<h1>` semantic + accessible).
   - Fix `/contact/` mobile stacked `<label>` blank gap, add inline feedback toast, and keep `.whatsapp-float` clear of cards on mobile.
   - Fix `/locations/` mobile search toolbar spacing, replace the `🗺️` emoji with a bespoke architectural map SVG, harmonize card radii (`4px–6px` editorial instead of `16px–20px` SaaS bubbles), and ensure `Pinyon Script` & `Playfair Display` load cleanly.
   - Fix `/galleries/` dynamic filter pill counts (`18` real items, exact category totals computed dynamically), enhance the masonry/editorial hover & lightbox (displaying couple titles cleanly), and replace inline CTA button styles with `.btn--gold`.
   - Fix `/cinematography-info/` fallback so when YouTube API returns 403, sample slots fall back cleanly to curated films from `assets/data/films.json` instead of empty `"Samples coming soon."` text!
4. **Normalize Cache-Busting & Clean Duplicate JS:**
   - Standardize CSS/JS links across all 10 pages (`?v=40`), unify `nav.js` + `footer-parallax.js` + `index.html` inline Lenis/parallax so only one clean engine runs per page, and remove dead `.hero-video-wrap` selectors.
