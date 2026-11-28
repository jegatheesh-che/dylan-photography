# Content & Client Management System

This folder is the **single source of truth** for all business contact information, client wedding stories, and contact placement mappings across the entire Digital Fusion Production website.

---

## Folder Structure

```
content/
├── contacts.json              <-- Master business & team contact details
├── clients-stories.json       <-- All client wedding stories, couples, venues & vendor credits
├── contact-locations-map.json <-- Registry of every page and component containing contact info
├── sync-contacts.js           <-- Automated sync tool to update contact info across all pages
└── README.md                  <-- System documentation and instructions
```

---

## 1. `contacts.json` (Master Contacts)
Contains all canonical contact details:
- **Phone**: Display format (`647.212.8188`), callable link (`tel:+16472128188`), international schema format (`+1-647-212-8188`).
- **Email**: Display format (`info@digitalfusionpro.com`), link (`mailto:info@digitalfusionpro.com`).
- **Location**: Town, Province, Country (`Ajax, Ontario`), full display tagline, and service regions.
- **Social Media**: Instagram handle/URL, YouTube handle/URL, Plandaro listing.
- **Team Members**: Full names, leadership roles, and headshots.

---

## 2. `clients-stories.json` (Clients & Stories)
Contains structured data for every wedding client and editorial story:
- **Couple Names**: (e.g., *Karzha & Anetes*, *Niru & Abhi*, *Arthi & Branavan*, etc.)
- **Event Types**: Same Day Edit, Next Day Edit, Full Documentary, Highlight, etc.
- **Video IDs & Thumbnails**: Linked YouTube films.
- **Venues**: (e.g., *Aga Khan Museum*, *Château Le Jardin*, *Madison Greenhouse*, etc.)
- **Vendor Credits**: Full list of planners, MUAH artists, florists, DJs, MCs, and decor studios.
- **Story Summaries**: Emotional recaps of the celebration.
- **Blog Articles**: Metadata for featured editorial stories.

---

## 3. `contact-locations-map.json` (The Tracking Map)
A detailed map documenting every single HTML file and DOM section where contact info is displayed:
1. **Mobile Menu Drawer** (`.mobile-menu__footer`) — on all 13 pages
2. **Site Footer** (`.site-footer__contact`) — on all 13 pages
3. **Contact Page Direct Sidebar** (`.contact-card .contact-card__detail`) — on `contact/index.html`
4. **Structured Schema Data** (`application/ld+json`) — on `index.html`

---

## 4. How Contact Updates Work

Whenever you request a change (e.g. *"Change the phone number to 416-555-0199"* or *"Update the email to hello@..."*):

1. **Check & Update Master**: Update `content/contacts.json`.
2. **Consult Map**: Review `content/contact-locations-map.json` to verify affected files.
3. **Sync Across All Pages**: Run `node content/sync-contacts.js` (or automated agent update).
4. **Verification**: Confirm every occurrence (mobile header, footer, contact page, schema JSON-LD) matches perfectly.

