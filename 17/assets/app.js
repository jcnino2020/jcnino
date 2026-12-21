/* Interactive runtime for the iPhone 17 Pro Max Digital Buying Guide
   Base path: /17 | No external dependencies */

(function () {
  const DATA = window.GUIDE_DATA;
  if (!DATA) return;

  const THEME_KEY = 'ip17-theme';
  const CHECKLIST_KEY = 'ip17-security-checks';

  /* ---------- Theme (Dark / Light / System) ---------- */
  const themes = ['dark', 'light', 'system'];
  function applyTheme(t) {
    const val = themes.includes(t) ? t : 'dark';
    document.documentElement.setAttribute('data-theme', val);
    try { localStorage.setItem(THEME_KEY, val); } catch (_) {}
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const label = val === 'system' ? 'Auto' : val === 'light' ? 'Light' : 'Dark';
      btn.setAttribute('aria-label', `Theme: ${label}. Click to switch.`);
      const text = btn.querySelector('.theme-label');
      if (text) text.textContent = label;
    });
  }
  const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch (_) { return null; } })();
  applyTheme(savedTheme || 'dark');

  document.addEventListener('click', (e) => {
    const tbtn = e.target.closest('[data-theme-toggle]');
    if (!tbtn) return;
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = themes[(themes.indexOf(cur) + 1) % themes.length];
    applyTheme(next);
  });

  /* ---------- Mobile Drawer ---------- */
  const drawer = document.getElementById('mobile-drawer');
  const menuOpenBtn = document.querySelector('[data-menu-open]');
  const menuCloseBtn = document.querySelector('[data-menu-close]');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && menuCloseBtn) menuCloseBtn.focus();
    if (!open && menuOpenBtn) menuOpenBtn.focus();
  }
  if (menuOpenBtn) menuOpenBtn.addEventListener('click', () => setDrawer(true));
  if (menuCloseBtn) menuCloseBtn.addEventListener('click', () => setDrawer(false));

  /* ---------- Reading Progress & TOC Scroll Spy ---------- */
  const progressBar = document.querySelector('.progress-bar');
  const tocLinks = Array.from(document.querySelectorAll('.toc-list a'));
  const headings = tocLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updateProgress() {
    if (progressBar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
    if (headings.length) {
      let current = headings[0].id;
      for (const hd of headings) {
        if (hd.getBoundingClientRect().top <= 140) current = hd.id;
      }
      tocLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
    }
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Search Modal ---------- */
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');

  function renderSearch(query) {
    if (!searchResults) return;
    const q = (query || '').trim().toLowerCase();
    const hits = DATA.nav.filter(item =>
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q)
    );
    if (!hits.length) {
      searchResults.innerHTML = `<div class="search-empty">No matching guides for “${escapeHtml(query)}”. Try <em>camera</em>, <em>battery</em>, <em>GCash</em>, <em>18 Pro Max</em>, or <em>Power Mac</em>.</div>`;
      return;
    }
    searchResults.innerHTML = hits.map(item => `
      <a class="search-hit" href="${item.path}">
        <div class="search-hit-title">${escapeHtml(item.title)}</div>
        <div class="search-hit-meta">${escapeHtml(item.group)} · ${escapeHtml(item.desc)}</div>
      </a>
    `).join('');
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add('open');
    searchModal.setAttribute('aria-hidden', 'false');
    renderSearch(searchInput ? searchInput.value : '');
    if (searchInput) setTimeout(() => searchInput.focus(), 20);
  }
  function closeSearch() {
    if (!searchModal) return;
    searchModal.classList.remove('open');
    searchModal.setAttribute('aria-hidden', 'true');
  }
  document.querySelectorAll('[data-search-open]').forEach(b => b.addEventListener('click', openSearch));
  if (searchModal) {
    searchModal.addEventListener('click', (e) => { if (e.target === searchModal) closeSearch(); });
  }
  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderSearch(e.target.value));
  }

  /* ---------- Image Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = lightbox ? lightbox.querySelector('img') : null;
  const lbCap = lightbox ? lightbox.querySelector('.lightbox-cap') : null;
  let lbItems = [];
  let lbIndex = 0;

  function collectImages() {
    lbItems = Array.from(document.querySelectorAll('[data-lightbox]'));
  }
  function showLightbox(idx) {
    if (!lightbox || !lbImg || !lbItems.length) return;
    lbIndex = (idx + lbItems.length) % lbItems.length;
    const el = lbItems[lbIndex];
    lbImg.src = el.currentSrc || el.src;
    lbImg.alt = el.alt || '';
    if (lbCap) {
      const fig = el.closest('figure');
      lbCap.textContent = fig && fig.querySelector('figcaption')
        ? fig.querySelector('figcaption').textContent.trim()
        : (el.getAttribute('data-caption') || el.alt || '');
    }
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const img = e.target.closest('[data-lightbox]');
    if (img) {
      collectImages();
      const idx = lbItems.indexOf(img);
      if (idx !== -1) showLightbox(idx);
      return;
    }
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.target.closest('[data-lb-close]') || e.target === lightbox) closeLightbox();
    if (e.target.closest('[data-lb-prev]')) showLightbox(lbIndex - 1);
    if (e.target.closest('[data-lb-next]')) showLightbox(lbIndex + 1);
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchModal && searchModal.classList.contains('open')) closeSearch();
      else openSearch();
      return;
    }
    if (e.key === 'Escape') {
      closeLightbox();
      closeSearch();
      setDrawer(false);
      return;
    }
    if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
      if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
    }
  });

  /* ---------- Accordion / Spec Explorer ---------- */
  document.addEventListener('click', (e) => {
    const trig = e.target.closest('.acc-trigger');
    if (!trig) return;
    const item = trig.closest('.acc-item');
    const isOpen = item.classList.toggle('open');
    trig.setAttribute('aria-expanded', String(isOpen));
    const icon = trig.querySelector('.acc-icon');
    if (icon) icon.textContent = isOpen ? '−' : '+';
  });

  /* ---------- Color Finish Selector (Homepage) ---------- */
  const colorImg = document.getElementById('hero-finish-img');
  const colorCap = document.getElementById('hero-finish-caption');
  const colorNote = document.getElementById('hero-finish-note');
  document.querySelectorAll('[data-color-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-color-btn');
      const info = DATA.colors[key];
      if (!info || !colorImg) return;
      document.querySelectorAll('[data-color-btn]').forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      colorImg.src = info.img;
      colorImg.alt = info.alt;
      colorImg.setAttribute('data-caption', info.caption);
      if (colorCap) colorCap.textContent = info.caption;
      if (colorNote) colorNote.textContent = info.note;
    });
  });

  /* ---------- Case Combination Explorer (/17/accessories) ---------- */
  const caseImg = document.getElementById('case-preview-img');
  const caseTitle = document.getElementById('case-preview-title');
  const caseSummary = document.getElementById('case-preview-summary');
  const caseList = document.getElementById('case-preview-list');
  const caseTradeoff = document.getElementById('case-preview-tradeoff');
  document.querySelectorAll('[data-case-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-case-btn');
      const info = DATA.cases[key];
      if (!info) return;
      document.querySelectorAll('[data-case-btn]').forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      if (caseImg) { caseImg.src = info.img; caseImg.alt = info.alt; }
      if (caseTitle) caseTitle.textContent = info.label;
      if (caseSummary) caseSummary.textContent = info.summary;
      if (caseTradeoff) caseTradeoff.textContent = info.tradeoff;
      if (caseList) caseList.innerHTML = info.picks.map(p => `<li>${escapeHtml(p)}</li>`).join('');
    });
  });

  /* ---------- Interactive Comparison Tool (/17/comparison) ---------- */
  const compBody = document.getElementById('comp-tbody');
  let compCat = 'All';
  let compDiffOnly = false;
  function renderComparison() {
    if (!compBody) return;
    const rows = DATA.comparison.filter(r =>
      (compCat === 'All' || r.cat === compCat) && (!compDiffOnly || r.diff)
    );
    compBody.innerHTML = rows.map(r => `
      <tr class="${r.diff ? 'diff-row' : ''}">
        <td><strong>${escapeHtml(r.metric)}</strong><div style="font-size:0.78rem;color:var(--ink-muted)">${escapeHtml(r.cat)}</div></td>
        <td>${escapeHtml(r.v17)}</td>
        <td>${escapeHtml(r.v18)}</td>
        <td>${r.diff ? '<span class="badge badge-accent">Changed</span>' : '<span class="badge">Same</span>'}<div style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px">${escapeHtml(r.note)}</div></td>
      </tr>
    `).join('');
  }
  if (compBody) {
    renderComparison();
    document.querySelectorAll('[data-comp-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        compCat = btn.getAttribute('data-comp-cat');
        document.querySelectorAll('[data-comp-cat]').forEach(b => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        renderComparison();
      });
    });
    const diffToggle = document.getElementById('comp-diff-only');
    if (diffToggle) diffToggle.addEventListener('change', (e) => { compDiffOnly = e.target.checked; renderComparison(); });
  }

  /* ---------- Storage Calculator (/17/storage) ---------- */
  const calcForm = document.getElementById('storage-calc');
  function updateStorageCalc() {
    if (!calcForm) return;
    const photos = Number(calcForm.elements.photos?.value || 0);
    const video = Number(calcForm.elements.video?.value || 0);
    const apps = Number(calcForm.elements.apps?.value || 0);
    const cloud = Number(calcForm.elements.cloud?.value || 0);
    const years = Number(calcForm.elements.years?.value || 3);

    // Conservative real-world footprint in GB (includes ~30GB iOS + system data)
    const rawGb = 35 + apps + (photos * years * 1.1) + (video * years * 1.2) - cloud;
    const needed = Math.max(85, Math.round(rawGb));

    let tier = '256GB';
    let priceHint = '₱83,990–₱86,990 cash (PMC / BTB)';
    let reason = 'Comfortably covers everyday banking apps, moderate photography, and multi-year iOS updates with room to spare.';
    if (needed > 180 && needed <= 380) {
      tier = '512GB';
      priceHint = '₱98,990–₱101,990 cash (PMC / BTB)';
      reason = 'The sweet spot for 3–5 years of ownership if you record 4K video, keep large photo libraries locally, or avoid cloud offload.';
    } else if (needed > 380 && needed <= 780) {
      tier = '1TB';
      priceHint = '₱113,990–₱116,990 cash (PMC / BTB)';
      reason = 'Best for heavy ProRAW, frequent 4K60/120 footage, or local offline media without carrying an external SSD.';
    } else if (needed > 780) {
      tier = '2TB';
      priceHint = '₱144,490–₱146,990 cash (PMC / BTB)';
      reason = 'Only justified for mobile cinema production (ProRes / Log 2) or multi-year archival libraries stored entirely on-device.';
    }

    const outTier = document.getElementById('calc-tier');
    const outGb = document.getElementById('calc-gb');
    const outPrice = document.getElementById('calc-price');
    const outReason = document.getElementById('calc-reason');
    if (outTier) outTier.textContent = tier;
    if (outGb) outGb.textContent = `Estimated ${years}-year footprint: ~${needed} GB`;
    if (outPrice) outPrice.textContent = priceHint;
    if (outReason) outReason.textContent = reason;
  }
  if (calcForm) {
    calcForm.addEventListener('change', updateStorageCalc);
    calcForm.addEventListener('input', updateStorageCalc);
    updateStorageCalc();
  }

  /* ---------- Philippine Price Comparison Filter (/17/philippines) ---------- */
  const phBody = document.getElementById('ph-price-tbody');
  let phStorage = 'All';
  function renderPhPrices() {
    if (!phBody) return;
    const rows = DATA.phPrices.filter(r => phStorage === 'All' || r.storage === phStorage);
    const fmt = n => `₱${n.toLocaleString('en-PH')}`;
    phBody.innerHTML = rows.map(r => `
      <tr>
        <td><strong>${escapeHtml(r.retailer)}</strong><div style="font-size:0.78rem;color:var(--ink-muted)">${escapeHtml(r.type)}</div></td>
        <td class="td-mono"><strong>${escapeHtml(r.storage)}</strong></td>
        <td class="td-mono">${fmt(r.srp)}</td>
        <td class="td-mono" style="color:var(--accent-text);font-weight:650">${fmt(r.cash)}</td>
        <td>${escapeHtml(r.installment)}</td>
        <td><a href="${r.url}" target="_blank" rel="noopener noreferrer">Visit store ↗</a></td>
      </tr>
    `).join('');
  }
  if (phBody) {
    renderPhPrices();
    document.querySelectorAll('[data-ph-storage]').forEach(btn => {
      btn.addEventListener('click', () => {
        phStorage = btn.getAttribute('data-ph-storage');
        document.querySelectorAll('[data-ph-storage]').forEach(b => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        renderPhPrices();
      });
    });
  }

  /* ---------- Interactive Security Checklist (/17/security) ---------- */
  const checkContainer = document.getElementById('security-checklist');
  if (checkContainer) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}'); } catch (_) {}

    function renderChecklist() {
      const doneCount = DATA.securityChecklist.filter(i => saved[i.id]).length;
      const prog = document.getElementById('checklist-count');
      if (prog) prog.textContent = `${doneCount} of ${DATA.securityChecklist.length} completed`;

      checkContainer.innerHTML = DATA.securityChecklist.map(item => {
        const checked = !!saved[item.id];
        const badgeCls = item.cat === 'Essential' ? 'badge-accent' : item.cat === 'Recommended' ? 'badge-blue' : '';
        return `
          <label class="check-item ${checked ? 'done' : ''}">
            <input type="checkbox" data-check-id="${item.id}" ${checked ? 'checked' : ''} />
            <div>
              <div class="check-text">${escapeHtml(item.title)} <span class="badge ${badgeCls}" style="margin-left:6px">${escapeHtml(item.cat)}</span></div>
              <div class="check-meta">${escapeHtml(item.detail)}</div>
            </div>
          </label>
        `;
      }).join('');
    }
    checkContainer.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-check-id]');
      if (!cb) return;
      saved[cb.getAttribute('data-check-id')] = cb.checked;
      try { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(saved)); } catch (_) {}
      renderChecklist();
    });
    const resetBtn = document.getElementById('checklist-reset');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      saved = {};
      try { localStorage.removeItem(CHECKLIST_KEY); } catch (_) {}
      renderChecklist();
    });
    renderChecklist();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }
})();
