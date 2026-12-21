import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCES } from './sources-data.mjs';
import { PAGES_A } from './content-a.mjs';
import { PAGES_B } from './content-b.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..');
const SITE_URL = 'https://jcnino.dev/17';

const NAV = [
  { slug: '', path: '/17', title: 'Overview', short: 'Home', group: 'Core' },
  { slug: 'design', path: '/17/design', title: 'Design and Build', short: 'Design', group: 'Hardware' },
  { slug: 'display', path: '/17/display', title: 'Display', short: 'Display', group: 'Hardware' },
  { slug: 'performance', path: '/17/performance', title: 'Chip and Performance', short: 'Performance', group: 'Hardware' },
  { slug: 'camera', path: '/17/camera', title: 'Camera System', short: 'Camera', group: 'Imaging' },
  { slug: 'video', path: '/17/video', title: 'Video Capabilities', short: 'Video', group: 'Imaging' },
  { slug: 'battery', path: '/17/battery', title: 'Battery and Charging', short: 'Battery', group: 'Hardware' },
  { slug: 'security', path: '/17/security', title: 'Security and Banking', short: 'Security', group: 'Daily Use' },
  { slug: 'connectivity', path: '/17/connectivity', title: 'Connectivity', short: 'Connectivity', group: 'Daily Use' },
  { slug: 'storage', path: '/17/storage', title: 'Storage Guide', short: 'Storage', group: 'Buying' },
  { slug: 'comparison', path: '/17/comparison', title: 'iPhone 17 vs 18 Pro Max', short: '17 vs 18', group: 'Buying' },
  { slug: 'philippines', path: '/17/philippines', title: 'Philippine Pricing and Availability', short: 'Philippines', group: 'Buying' },
  { slug: 'accessories', path: '/17/accessories', title: 'Cases and Accessories', short: 'Accessories', group: 'Buying' },
  { slug: 'ownership', path: '/17/ownership', title: 'Long-Term Ownership', short: 'Ownership', group: 'Buying' },
  { slug: 'verdict', path: '/17/verdict', title: 'Final Buying Recommendation', short: 'Verdict', group: 'Buying' },
  { slug: 'sources', path: '/17/sources', title: 'Sources and References', short: 'Sources', group: 'Meta' }
];

const TOP_NAV_SLUGS = ['', 'design', 'camera', 'battery', 'security', 'comparison', 'philippines', 'verdict'];

const ALL_PAGES = [...PAGES_A, ...PAGES_B];

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderShell(page) {
  const idx = NAV.findIndex(n => n.slug === page.slug);
  const prev = idx > 0 ? NAV[idx - 1] : null;
  const next = idx >= 0 && idx < NAV.length - 1 ? NAV[idx + 1] : null;
  const canonical = page.slug ? `${SITE_URL}/${page.slug}` : SITE_URL;
  const ogImg = page.ogImage ? `https://jcnino.dev${page.ogImage}` : 'https://jcnino.dev/17/assets/img/hero-cosmic-orange.webp';

  const topNavHtml = TOP_NAV_SLUGS.map(s => {
    const item = NAV.find(n => n.slug === s);
    const active = item.slug === page.slug ? ' aria-current="page"' : '';
    return `<a class="nav-link" href="${item.path}"${active}>${item.short}</a>`;
  }).join('');

  const stripHtml = NAV.map(item => {
    const active = item.slug === page.slug ? ' aria-current="page"' : '';
    return `<a class="strip-link" href="${item.path}"${active}>${item.short}</a>`;
  }).join('');

  const groups = ['Core', 'Hardware', 'Imaging', 'Daily Use', 'Buying', 'Meta'];
  const drawerHtml = groups.map(g => {
    const links = NAV.filter(n => n.group === g).map(item => {
      const active = item.slug === page.slug ? ' aria-current="page"' : '';
      return `<a class="drawer-link" href="${item.path}"${active}><span>${item.title}</span><span aria-hidden="true">→</span></a>`;
    }).join('');
    return `<div><p class="drawer-group-title">${g}</p><div class="drawer-links">${links}</div></div>`;
  }).join('');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': page.slug === '' ? 'WebSite' : 'TechArticle',
    name: page.slug === '' ? 'iPhone 17 Pro Max Digital Buying Guide' : page.title,
    headline: page.title,
    description: page.description,
    url: canonical,
    dateModified: '2026-12-21',
    author: { '@type': 'Person', name: 'JC Niñonuevo', url: 'https://jcnino.dev' },
    publisher: { '@type': 'Organization', name: 'jcnino.dev Editorial Guides' }
  };

  const breadcrumbs = page.slug === '' ? '' : `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/17">iPhone 17 Pro Max Guide</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${page.navTitle || page.title}</span>
    </nav>`;

  const tocHtml = (page.toc && page.toc.length) ? `
    <aside class="toc-aside" aria-label="On this page">
      <p class="toc-title">On this page</p>
      <ul class="toc-list">
        ${page.toc.map(t => `<li><a href="#${t.id}">${t.label}</a></li>`).join('')}
      </ul>
    </aside>` : '';

  const pagerHtml = (page.slug === '') ? '' : `
    <nav class="pager" aria-label="Article navigation">
      ${prev ? `<a class="pager-card prev" href="${prev.path}"><span class="pager-dir">← Previous</span><span class="pager-title">${prev.title}</span></a>` : '<div></div>'}
      ${next ? `<a class="pager-card next" href="${next.path}"><span class="pager-dir">Next →</span><span class="pager-title">${next.title}</span></a>` : '<div></div>'}
    </nav>`;

  const mainContent = page.slug === ''
    ? page.body
    : `
      <div class="wrap">
        ${breadcrumbs}
        <div class="article-layout">
          <article class="article-main">
            <header class="article-hero">
              <h1>${page.h1 || page.title}</h1>
              <p class="lead">${page.lead || page.description}</p>
              ${page.badges ? `<div class="tag-row">${page.badges}</div>` : ''}
            </header>
            ${page.body}
            ${pagerHtml}
          </article>
          ${tocHtml}
        </div>
      </div>`;

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeAttr(page.metaTitle || `${page.title} — iPhone 17 Pro Max Guide`)}</title>
  <meta name="description" content="${escapeAttr(page.description)}" />
  <link rel="canonical" href="${canonical}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#0b0c0e" />
  <meta property="og:type" content="${page.slug === '' ? 'website' : 'article'}" />
  <meta property="og:title" content="${escapeAttr(page.metaTitle || `${page.title} — iPhone 17 Pro Max Guide`)}" />
  <meta property="og:description" content="${escapeAttr(page.description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${ogImg}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeAttr(page.metaTitle || `${page.title} — iPhone 17 Pro Max Guide`)}" />
  <meta name="twitter:description" content="${escapeAttr(page.description)}" />
  <meta name="twitter:image" content="${ogImg}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/17/assets/styles.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div class="progress-bar" aria-hidden="true"></div>

  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/17">
        <span class="brand-dot" aria-hidden="true"></span>
        <span>iPhone 17 Pro Max</span>
        <span class="brand-sub">Buying Guide</span>
      </a>
      <nav class="desktop-nav" aria-label="Primary navigation">
        ${topNavHtml}
      </nav>
      <div class="header-actions">
        <button class="icon-btn" type="button" data-search-open aria-label="Search guide (Cmd+K)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <span class="search-btn-label">Search</span>
          <span class="kbd-hint">⌘K</span>
        </button>
        <button class="icon-btn" type="button" data-theme-toggle aria-label="Toggle color theme">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          <span class="theme-label">Dark</span>
        </button>
        <button class="icon-btn menu-btn" type="button" data-menu-open aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </header>

  <div class="chapter-strip" aria-label="All guide chapters">
    <div class="wrap chapter-strip-inner">
      ${stripHtml}
    </div>
  </div>

  <div id="mobile-drawer" class="mobile-drawer" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Navigation menu">
    <div class="drawer-header">
      <span class="brand"><span class="brand-dot" aria-hidden="true"></span>Guide Directory</span>
      <button class="icon-btn" type="button" data-menu-close aria-label="Close navigation menu">✕</button>
    </div>
    <div class="drawer-body">
      ${drawerHtml}
    </div>
  </div>

  <main id="main-content">
    ${mainContent}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-col">
          <a class="brand" href="/17" style="margin-bottom:10px">
            <span class="brand-dot" aria-hidden="true"></span>
            <span>iPhone 17 Pro Max Guide</span>
          </a>
          <p style="font-size:0.86rem;color:var(--ink-muted);max-width:34ch">Independent, research-driven digital encyclopedia and Philippine buying guide. Not affiliated with or sponsored by Apple Inc. Research cutoff: December 21, 2026.</p>
        </div>
        <div class="footer-col">
          <h4>Hardware</h4>
          <ul class="footer-links">
            <li><a href="/17/design">Design &amp; Build</a></li>
            <li><a href="/17/display">Display</a></li>
            <li><a href="/17/performance">Chip &amp; Performance</a></li>
            <li><a href="/17/camera">Camera System</a></li>
            <li><a href="/17/video">Video Capabilities</a></li>
            <li><a href="/17/battery">Battery &amp; Charging</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Daily Use &amp; Buying</h4>
          <ul class="footer-links">
            <li><a href="/17/security">Security &amp; Banking</a></li>
            <li><a href="/17/connectivity">Connectivity</a></li>
            <li><a href="/17/storage">Storage Guide</a></li>
            <li><a href="/17/comparison">17 vs 18 Pro Max</a></li>
            <li><a href="/17/philippines">Philippine Pricing</a></li>
            <li><a href="/17/accessories">Cases &amp; Accessories</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Decisions &amp; Meta</h4>
          <ul class="footer-links">
            <li><a href="/17/ownership">Long-Term Ownership</a></li>
            <li><a href="/17/verdict">Final Verdict</a></li>
            <li><a href="/17/sources">Sources &amp; References</a></li>
            <li><a href="https://jcnino.dev">← Back to jcnino.dev</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>Product imagery &amp; sample photographs courtesy of Apple Newsroom press materials (Sept 9, 2025).</span>
        <span>Last verified: December 21, 2026 · ${SOURCES.length} cited sources</span>
      </div>
    </div>
  </footer>

  <div id="search-modal" class="search-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Search buying guide">
    <div class="search-dialog">
      <div class="search-input-wrap">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="color:var(--ink-muted)"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="search-input" class="search-input" type="search" placeholder="Search 16 guide pages (camera, GCash, Power Mac, 18 Pro Max...)" autocomplete="off" />
        <button class="icon-btn" type="button" onclick="document.getElementById('search-modal').classList.remove('open')" aria-label="Close search">Esc</button>
      </div>
      <div id="search-results" class="search-results"></div>
    </div>
  </div>

  <div id="lightbox" class="lightbox" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Image viewer">
    <button class="lightbox-close" type="button" data-lb-close aria-label="Close image viewer">✕</button>
    <button class="lightbox-prev" type="button" data-lb-prev aria-label="Previous image">‹</button>
    <img src="" alt="" />
    <p class="lightbox-cap"></p>
    <button class="lightbox-next" type="button" data-lb-next aria-label="Next image">›</button>
  </div>

  <script src="/17/assets/data.js"></script>
  <script src="/17/assets/app.js"></script>
</body>
</html>
`;
}

// Build every page
let count = 0;
for (const page of ALL_PAGES) {
  const filename = page.slug === '' ? 'index.html' : `${page.slug}.html`;
  const target = path.join(OUT_DIR, filename);
  fs.writeFileSync(target, renderShell(page), 'utf8');
  count++;
}

// Build dedicated sitemap for /17
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${NAV.map(n => `  <url>
    <loc>${n.slug ? `${SITE_URL}/${n.slug}` : SITE_URL}</loc>
    <lastmod>2026-12-21</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${n.slug === '' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemap, 'utf8');

console.log(`Built ${count} pages + sitemap.xml in ${OUT_DIR}`);
