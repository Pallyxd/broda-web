// Comprehensive verification test for BRODA Web
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const baseDir = path.join(__dirname, '..');

console.log("=== BRODA WEB: E2E INTEGRITY TEST ===");

// 1. Check HTML
const htmlPath = path.join(baseDir, 'index.html');
assert(fs.existsSync(htmlPath), "index.html must exist");
const html = fs.readFileSync(htmlPath, 'utf8');

const requiredIds = [
  'seriesFilters',
  'productsGrid',
  'zoomModal',
  'modalImage',
  'modalTitle',
  'modalClose',
  'heroWhatsAppBtn',
  'customQuoteBtn',
  'floatingWhatsApp',
  'socialInstagramBtn',
  'socialTikTokBtn'
];

requiredIds.forEach(id => {
  assert(html.includes(`id="${id}"`), `index.html must contain id="${id}"`);
});
console.log("✓ HTML structure and all critical IDs present");

// 2. Check CSS
const cssPath = path.join(baseDir, 'css/styles.css');
assert(fs.existsSync(cssPath), "styles.css must exist");
const css = fs.readFileSync(cssPath, 'utf8');

const requiredSelectors = [
  '--color-petro',
  '--color-bone',
  '--color-night',
  '.hero-brand-title',
  '.btn-pill',
  '.btn-primary',
  '.product-card',
  '.color-swatch',
  '.size-btn',
  '.btn-order-wa',
  '.modal-overlay',
  '.floating-whatsapp'
];

requiredSelectors.forEach(sel => {
  assert(css.includes(sel), `styles.css must contain "${sel}"`);
});
console.log("✓ CSS design system and Brand Kit tokens present");

// 3. Check assets referenced in data-fallback
const fallbackPath = path.join(baseDir, 'js/data-fallback.js');
const fallbackContent = fs.readFileSync(fallbackPath, 'utf8');
const mockWindow = {};
new Function('window', fallbackContent)(mockWindow);

mockWindow.FALLBACK_PRODUCTS.forEach(p => {
  const imgPath = path.join(baseDir, p.imagen);
  assert(fs.existsSync(imgPath), `Product asset image ${p.imagen} must exist on disk`);
  const stats = fs.statSync(imgPath);
  assert(stats.size > 1000, `Product image ${p.imagen} must not be empty`);
});
console.log("✓ All fallback product images exist on disk with valid file size");

// 4. Check Vercel configuration
const vercelPath = path.join(baseDir, 'vercel.json');
assert(fs.existsSync(vercelPath), "vercel.json must exist");
const vercelConfig = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
assert(vercelConfig.cleanUrls === true, "vercel.json must have cleanUrls enabled");
console.log("✓ Vercel configuration valid");

// 5. Check SEO, Open Graph, Favicon, robots.txt & sitemap.xml
const requiredMetaSnippets = [
  'rel="canonical" href="https://broda-peru.pages.dev/"',
  'name="robots" content="index, follow"',
  'name="theme-color" content="#0C0ED6"',
  'rel="icon" type="image/svg+xml" href="assets/images/favicon.svg"',
  'property="og:locale" content="es_PE"',
  'property="og:url" content="https://broda-peru.pages.dev/"',
  'property="og:image" content="https://broda-peru.pages.dev/assets/images/hero-showcase.png"',
  'property="og:image:width" content="1024"',
  'property="og:image:height" content="571"'
];
requiredMetaSnippets.forEach(snippet => {
  assert(html.includes(snippet), `index.html must contain SEO/OG tag: ${snippet}`);
});
assert(!html.includes('name="twitter:'), "index.html must not contain Twitter Card tags");

const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert(jsonLdMatch, "index.html must contain JSON-LD structured data");
const jsonLd = JSON.parse(jsonLdMatch[1]);
assert(jsonLd['@type'] === 'ClothingStore', "JSON-LD @type must be ClothingStore");
assert(jsonLd.url === 'https://broda-peru.pages.dev/', "JSON-LD url must match production domain");

assert(fs.existsSync(path.join(baseDir, 'assets/images/favicon.svg')), "favicon.svg must exist");
const robotsTxt = fs.readFileSync(path.join(baseDir, 'robots.txt'), 'utf8');
assert(robotsTxt.includes('https://broda-peru.pages.dev/sitemap.xml'), "robots.txt must reference sitemap.xml");
const sitemapXml = fs.readFileSync(path.join(baseDir, 'sitemap.xml'), 'utf8');
assert(sitemapXml.includes('<loc>https://broda-peru.pages.dev/</loc>'), "sitemap.xml must include production URL");
console.log("✓ SEO, Open Graph, JSON-LD, favicon, robots.txt and sitemap.xml valid");

// 6. Check Security Hardening (CSP, HSTS, XSS sanitization, internal file blocking)
assert(!/\bonclick\s*=/i.test(html), "index.html must not contain inline onclick handlers (CSP-safe)");

const headersTxt = fs.readFileSync(path.join(baseDir, '_headers'), 'utf8');
[
  'Strict-Transport-Security:',
  'Cross-Origin-Opener-Policy: same-origin-allow-popups',
  "Content-Security-Policy:",
  "script-src 'self'",
  "https://fonts.googleapis.com",
  "https://fonts.gstatic.com",
  "https://script.google.com",
  "https://script.googleusercontent.com"
].forEach(h => {
  assert(headersTxt.includes(h), `_headers must include "${h}"`);
});

const appJs = fs.readFileSync(path.join(baseDir, 'js/app.js'), 'utf8');
assert(appJs.includes('function escapeHtml('), "app.js must define escapeHtml");
assert(appJs.includes('function sanitizeImageUrl('), "app.js must define sanitizeImageUrl");
assert(appJs.includes("getElementById('tabSizePolera')"), "app.js must bind tabSizePolera click event");
assert(appJs.includes('function getSortedSeries('), "app.js must sort series by design count");
assert(appJs.includes('TOP_SERIES_LIMIT = 8'), "app.js must use Option A Top 8 + expandable filters");
assert(appJs.includes('HOVER_SLIDE_INTERVAL_MS = 1800'), "app.js must slide garments every 1.8s on hover");
assert(css.includes('.filter-chip-count') && css.includes('.filter-chip-more'), "styles.css must style count badges and expand button");
assert(css.includes('.media-slider') && css.includes('.slide-label-pill') && css.includes('.slide-dots'), "styles.css must style card horizontal slider");
assert(fs.existsSync(path.join(baseDir, 'assets/images/cursor-katana.png')), "cursor-katana.png must exist");
assert(fs.existsSync(path.join(baseDir, 'assets/images/cursor-katana-pointer.png')), "cursor-katana-pointer.png must exist");
assert(css.includes('cursor-katana.png') && css.includes('cursor-katana-pointer.png'), "styles.css must apply custom katana cursors");

const routesJson = JSON.parse(fs.readFileSync(path.join(baseDir, '_routes.json'), 'utf8'));
assert(routesJson.version === 1 && Array.isArray(routesJson.include), "_routes.json must be valid");
assert(routesJson.include.includes('/CONTEXTO_PROYECTO.md'), "_routes.json must block CONTEXTO_PROYECTO.md");
assert(routesJson.include.includes('/google_apps_script_catalogo.js'), "_routes.json must block google_apps_script_catalogo.js");
assert(!routesJson.include.includes('/'), "_routes.json must never intercept root /");
assert(fs.existsSync(path.join(baseDir, 'functions/_middleware.js')), "functions/_middleware.js must exist");
console.log("✓ Security hardening (XSS, CSP, HSTS, internal route protection) valid");

console.log("\n==========================================");
console.log(" ALL INTEGRITY & E2E CHECKS PASSED (6/6) ");
console.log("==========================================");
