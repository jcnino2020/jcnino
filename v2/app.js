(function () {
  'use strict';

  // 1. Header scroll surface
  const header = document.getElementById('site-header');
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  // 2. Mobile navigation drawer
  const navToggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const setDrawer = (open) => {
    if (!navToggle || !drawer) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') !== 'true';
      setDrawer(open);
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
  }

  // 4. Interactive Discipline Index live preview plate
  const indexRows = Array.from(document.querySelectorAll('.index-row'));
  const previewImg = document.getElementById('preview-img');
  const previewCaption = document.getElementById('preview-caption');
  const previewCount = document.getElementById('preview-count');

  if (indexRows.length && previewImg) {
    const activateRow = (row) => {
      const src = row.dataset.preview;
      if (!src) return;
      indexRows.forEach((r) => {
        const active = r === row;
        r.classList.toggle('is-active', active);
        r.setAttribute('aria-selected', String(active));
      });
      if (previewImg.getAttribute('src') !== src) {
        previewImg.classList.add('is-swapping');
        window.setTimeout(() => {
          previewImg.setAttribute('src', src);
          previewImg.setAttribute('alt', row.dataset.alt || '');
          previewImg.classList.remove('is-swapping');
        }, 120);
      }
      if (previewCaption) previewCaption.textContent = row.dataset.caption || '';
      if (previewCount) previewCount.textContent = row.dataset.count || '';
    };

    indexRows.forEach((row) => {
      row.addEventListener('mouseenter', () => activateRow(row));
      row.addEventListener('focus', () => activateRow(row));
    });
  }

  // 5. Archive category filter
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const plates = Array.from(document.querySelectorAll('.plate-item'));

  const getVisiblePlates = () => plates.filter((el) => !el.hidden);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      plates.forEach((plate) => {
        const match = cat === 'all' || plate.dataset.cat === cat;
        plate.hidden = !match;
      });
    });
  });

  // 6. Fullscreen Plate Lightbox
  const lightbox = document.getElementById('lightbox');
  const lbFigure = document.getElementById('lightbox-figure');
  const lbTitle = document.getElementById('lightbox-title');
  const lbLoc = document.getElementById('lightbox-loc');
  const lbCount = document.getElementById('lightbox-count');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let activeIndex = -1;
  let lastFocused = null;

  const renderLightbox = (index) => {
    const visible = getVisiblePlates();
    if (!visible.length || !lightbox || !lbFigure) return;
    activeIndex = (index + visible.length) % visible.length;
    const item = visible[activeIndex];
    const img = item.querySelector('img');
    const lbImg = document.createElement('img');
    lbImg.src = item.dataset.src || (img ? img.src : '');
    lbImg.alt = img ? img.alt : item.dataset.title || '';
    lbFigure.replaceChildren(lbImg);
    if (lbTitle) lbTitle.textContent = item.dataset.title || '';
    if (lbLoc) lbLoc.textContent = item.dataset.location || '';
    if (lbCount) {
      const cur = String(activeIndex + 1).padStart(2, '0');
      const total = String(visible.length).padStart(2, '0');
      lbCount.textContent = `${cur} / ${total}`;
    }
  };

  const openLightbox = (plate) => {
    const visible = getVisiblePlates();
    const idx = visible.indexOf(plate);
    if (idx < 0 || !lightbox) return;
    lastFocused = document.activeElement;
    renderLightbox(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = lightbox.querySelector('.lb-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lbFigure) lbFigure.replaceChildren();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  plates.forEach((plate) => {
    plate.addEventListener('click', () => openLightbox(plate));
  });

  if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(activeIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => renderLightbox(activeIndex + 1));

  document.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target.closest('img') || e.target.closest('.lightbox-controls') || e.target.closest('.lightbox-info')) {
        return;
      }
      closeLightbox();
    });
  }

  // 7. Screening Room Video Modal (YouTube privacy-enhanced)
  const videoModal = document.getElementById('video-modal');
  const videoTitle = document.getElementById('video-modal-title');
  const videoEmbed = document.getElementById('video-embed');

  const openVideo = (card) => {
    const ytId = card.dataset.yt;
    if (!ytId || !videoModal || !videoEmbed) return;
    lastFocused = document.activeElement;
    if (videoTitle) videoTitle.textContent = card.dataset.title || 'Film';
    videoEmbed.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="${(card.dataset.title || 'Film').replace(/"/g, '&quot;')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    videoModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = videoModal.querySelector('.lb-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeVideo = () => {
    if (!videoModal || videoModal.hidden) return;
    videoModal.hidden = true;
    if (videoEmbed) videoEmbed.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  document.querySelectorAll('.film-card').forEach((card) => {
    card.addEventListener('click', () => openVideo(card));
  });

  document.querySelectorAll('[data-close-video]').forEach((el) => {
    el.addEventListener('click', closeVideo);
  });

  // 8. Global keyboard controls
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      else if (videoModal && !videoModal.hidden) closeVideo();
      else if (drawer && !drawer.hidden) setDrawer(false);
    } else if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowRight') renderLightbox(activeIndex + 1);
      else if (e.key === 'ArrowLeft') renderLightbox(activeIndex - 1);
    }
  });
})();
