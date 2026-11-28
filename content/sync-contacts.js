/**
 * Professional Contact Synchronization Script
 * Reads master contact details from content/contacts.json and ensures
 * all HTML pages, mobile menus, footers, schema markup, and contact cards
 * are perfectly synchronized across the entire site.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const CONTACTS_FILE = path.join(__dirname, 'contacts.json');
const MAP_FILE = path.join(__dirname, 'contact-locations-map.json');

function sync() {
  if (!fs.existsSync(CONTACTS_FILE)) {
    console.error('Error: contacts.json not found in content/');
    process.exit(1);
  }

  const contactsData = JSON.parse(fs.readFileSync(CONTACTS_FILE, 'utf8'));
  const mapData = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8'));

  const biz = contactsData.business;
  const phoneDisplay = biz.phone.display;
  const phoneHref = biz.phone.href;
  const phoneSchema = biz.phone.international || biz.phone.display;

  const emailDisplay = biz.email.display;
  const emailHref = biz.email.href;

  const locationDisplay = biz.location.display;
  const locationFullDisplay = biz.location.fullDisplay;

  console.log('=== DYLAN PHOTOGRAPHY — CONTACT SYNC ===');
  console.log(`Phone:    ${phoneDisplay} (${phoneHref})`);
  console.log(`Email:    ${emailDisplay} (${emailHref})`);
  console.log(`Location: ${locationDisplay}`);
  console.log('--------------------------------------------------');

  let updatedCount = 0;

  for (const entry of mapData.occurrences) {
    const filePath = path.join(ROOT_DIR, entry.filePath);
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${entry.filePath}`);
      continue;
    }

    let content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;

    // 1. Mobile Menu Footer
    // <a href="mailto:...">...</a>\s*<a href="tel:...">...</a>
    content = content.replace(
      /(<div class="mobile-menu__footer"[^>]*>[\s\S]*?<a href="mailto:)[^"]+(">[^<]+<\/a>[\s\S]*?<a href="tel:)[^"]+(">[^<]+<\/a>)/i,
      (match, p1, p2) => {
        return `<div class="mobile-menu__footer">\n      <a href="${emailHref}">${emailDisplay}</a>\n      <a href="${phoneHref}">${phoneDisplay}</a>`;
      }
    );

    // 2. Site Footer Contact Block
    // <p class="site-footer__contact">\s*<a href="mailto:...">...</a><br>\s*<a href="tel:...">...</a><br>\s*[^<]+</p>
    content = content.replace(
      /(<p class="site-footer__contact">[\s\S]*?<a href="mailto:)[^"]+(">[^<]+<\/a><br>\s*<a href="tel:)[^"]+(">[^<]+<\/a><br>\s*)([^<]+)(<\/p>)/i,
      (match, p1, p2, p3, oldLoc, p5) => {
        return `<p class="site-footer__contact">\n            <a href="${emailHref}">${emailDisplay}</a><br>\n            <a href="${phoneHref}">${phoneDisplay}</a><br>\n            ${locationDisplay}\n          </p>`;
      }
    );

    // 3. Contact page main card
    if (entry.filePath === 'contact/index.html') {
      // Email link
      content = content.replace(
        /(<p class="contact-card__detail">\s*<a href="mailto:)[^"]+(">[^<]+<\/a>\s*<\/p>)/i,
        `<p class="contact-card__detail">\n                <a href="${emailHref}">${emailDisplay}</a>\n              </p>`
      );
      // Phone link
      content = content.replace(
        /(<p class="contact-card__detail">\s*<a href="tel:)[^"]+(">[^<]+<\/a>\s*<\/p>)/i,
        `<p class="contact-card__detail">\n                <a href="${phoneHref}">${phoneDisplay}</a>\n              </p>`
      );
      // Location span
      content = content.replace(
        /(<span class="contact-card__detail">)[^<]+(<\/span>)/i,
        `$1${locationFullDisplay}$2`
      );
    }

    // 4. Schema.org LocalBusiness JSON-LD (in index.html)
    if (entry.filePath === 'index.html') {
      content = content.replace(
        /("telephone":\s*")[^"]+(")/i,
        `$1${phoneSchema}$2`
      );
      content = content.replace(
        /("email":\s*")[^"]+(")/i,
        `$1${emailDisplay}$2`
      );
    }

    if (content !== originalContent) {
      fs.writeFileSync(filePath, content, 'utf8');
      updatedCount++;
      console.log(`[UPDATED] ${entry.filePath}`);
    } else {
      console.log(`[IN SYNC] ${entry.filePath}`);
    }
  }

  // Also update map data with current values
  mapData.dataPoints.phone.display = phoneDisplay;
  mapData.dataPoints.phone.href = phoneHref;
  mapData.dataPoints.phone.schemaFormat = phoneSchema;
  mapData.dataPoints.email.display = emailDisplay;
  mapData.dataPoints.email.href = emailHref;
  mapData.dataPoints.location.cityProvince = locationDisplay;
  mapData.dataPoints.location.fullDisplay = locationFullDisplay;
  fs.writeFileSync(MAP_FILE, JSON.stringify(mapData, null, 2), 'utf8');

  console.log('--------------------------------------------------');
  console.log(`Sync completed. Total files updated: ${updatedCount}`);
}

sync();

