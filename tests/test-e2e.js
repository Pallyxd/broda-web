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

console.log("\n==========================================");
console.log(" ALL INTEGRITY & E2E CHECKS PASSED (5/5) ");
console.log("==========================================");
