(function () {
  'use strict';

  const data = window.galleryData;
  if (!data) return;

  const esc = (str) =>
    String(str || '').replace(/[&<>"']/g, (ch) => {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return map[ch];
    });

  const splitDesc = (desc) => {
    const parts = String(desc || '').split('•').map((s) => s.trim()).filter(Boolean);
    return {
      title: parts[0] || 'Untitled Photo',
      location: parts.slice(1).join(', '),
    };
  };

  const toWebp = (folder, file) => {
    const stem = String(file).replace(/\.(jpe?g|png|webp)$/i, '');
    return `media/plates/${encodeURIComponent(folder)}/${encodeURIComponent(stem)}-1200.webp`;
  };

  const toRaw = (folder, file) => toWebp(folder, file);

  // Reverse-geocode photo coordinates matching V1's location API flow
  // (BigDataCloud for city/province + optional /api/gallery?place=1 for landmarks),
  // cached in sessionStorage and fully standalone inside V2.
  const locationCache = new Map();
  const compactPlace = (result) => {
    if (!result || typeof result !== 'object') return '';
    const city = result.city || result.locality || '';
    const region = result.principalSubdivision || '';
    const country = result.countryName || '';
    return [city, region || country].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).join(', ');
  };

  const resolvePhotoLocation = async (lat, lon) => {
    const la = Number(lat);
    const lo = Number(lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) return '';
    const key = `v2-photo-loc:${la.toFixed(5)},${lo.toFixed(5)}`;
    try {
      const cached = sessionStorage.getItem(key);
      if (cached) return cached;
    } catch {}
    if (locationCache.has(key)) return locationCache.get(key);

    const task = (async () => {
      let area = '';
      let landmark = '';
      try {
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(la)}&longitude=${encodeURIComponent(lo)}&localityLanguage=en`,
          { signal: AbortSignal.timeout(10000) }
        );
        if (res.ok) area = compactPlace(await res.json());
      } catch {}
      try {
        const res = await fetch(
          `/api/gallery?place=1&lat=${encodeURIComponent(la)}&lon=${encodeURIComponent(lo)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        if (res.ok) {
          const json = await res.json();
          if (typeof json.name === 'string') landmark = json.name.trim();
        }
      } catch {}
      const label = [landmark, area].filter(Boolean).join(', ');
      if (label) {
        try { sessionStorage.setItem(key, label); } catch {}
      }
      return label;
    })();

    locationCache.set(key, task);
    task.catch(() => locationCache.delete(key));
    return task;
  };

  // 1. Dynamic photo gallery pages (drone, framed, events)
  const galleryHost = document.getElementById('dynamic-gallery');
  if (galleryHost) {
    const key = galleryHost.dataset.collection;
    const folder = galleryHost.dataset.folder;
    const items = Array.isArray(data[key]) ? data[key] : [];
    const countEl = document.getElementById('collection-count');
    const searchEl = document.getElementById('gallery-search');

    const renderGrid = (query) => {
      const q = String(query || '').trim().toLowerCase();
      const filtered = q
        ? items.filter((it) => `${it.desc} ${it.alt} ${it.file}`.toLowerCase().includes(q))
        : items;

      if (countEl) {
        countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'Photo' : 'Photos'}`;
      }

      if (!filtered.length) {
        galleryHost.innerHTML = `<div class="empty-state">No photos match &ldquo;${esc(query)}&rdquo;.</div>`;
        return;
      }

      galleryHost.innerHTML = filtered
        .map((it, idx) => {
          const meta = splitDesc(it.desc);
          const num = String(idx + 1).padStart(2, '0');
          const webp = toWebp(folder, it.file);
          const raw = toRaw(folder, it.file);
          const gps = it.gps || (it.exif && it.exif.gps) || null;
          const gpsAttrs = gps && gps.lat != null && gps.lon != null
            ? ` data-lat="${esc(gps.lat)}" data-lon="${esc(gps.lon)}"`
            : '';
          return `
            <button type="button" class="plate-item" data-src="${raw}" data-fallback="${webp}" data-title="${esc(meta.title)}" data-location="${esc(meta.location)}" data-num="${num}"${gpsAttrs} aria-label="Inspect photo ${num}: ${esc(meta.title)}">
              <img src="${webp}" alt="${esc(it.alt || meta.title)}" loading="lazy" decoding="async" width="1200" height="800" />
              <span class="plate-hover"><span class="tabular">${num}</span><span>${esc(meta.title)}</span></span>
            </button>
          `;
        })
        .join('');

      // Bind error fallback and lightbox opener
      const buttons = Array.from(galleryHost.querySelectorAll('.plate-item'));
      buttons.forEach((btn, idx) => {
        const img = btn.querySelector('img');
        if (img) {
          img.addEventListener('error', () => {
            if (img.dataset.fellBack) return;
            img.dataset.fellBack = '1';
            img.src = btn.dataset.src || '';
          });
        }
        btn.addEventListener('click', () => openDynamicLightbox(buttons, idx));
      });
    };

    // Lightbox controller shared across dynamic gallery items
    const lightbox = document.getElementById('lightbox');
    const lbFigure = document.getElementById('lightbox-figure');
    const lbTitle = document.getElementById('lightbox-title');
    const lbLoc = document.getElementById('lightbox-loc');
    const lbCount = document.getElementById('lightbox-count');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');

    let currentList = [];
    let currentIdx = -1;
    let lastFocused = null;

    const showAt = (idx) => {
      if (!currentList.length || !lbFigure) return;
      currentIdx = (idx + currentList.length) % currentList.length;
      const item = currentList[currentIdx];
      const thumbImg = item.querySelector('img');
      const img = document.createElement('img');
      img.src = item.dataset.fallback || item.dataset.src || '';
      img.alt = thumbImg ? thumbImg.alt : item.dataset.title || '';
      img.addEventListener('error', () => {
        if (!img.dataset.fellBack && item.dataset.src) {
          img.dataset.fellBack = '1';
          img.src = item.dataset.src;
        }
      });
      lbFigure.replaceChildren(img);
      if (lbTitle) lbTitle.textContent = item.dataset.title || '';
      if (lbLoc) lbLoc.textContent = item.dataset.location || '';
      if (lbLoc && item.dataset.lat && item.dataset.lon) {
        const expectedIdx = currentIdx;
        resolvePhotoLocation(item.dataset.lat, item.dataset.lon).then((resolved) => {
          if (resolved && currentIdx === expectedIdx && lbLoc) {
            lbLoc.textContent = resolved;
          }
        }).catch(() => {});
      }
      if (lbCount) {
        lbCount.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(currentList.length).padStart(2, '0')}`;
      }
    };

    const openDynamicLightbox = (list, idx) => {
      if (!lightbox) return;
      lastFocused = document.activeElement;
      currentList = list;
      showAt(idx);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      const closeBtn = lightbox.querySelector('.lb-close');
      if (closeBtn) closeBtn.focus();
    };

    const closeDynamicLightbox = () => {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lbFigure) lbFigure.replaceChildren();
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };

    if (lbPrev) lbPrev.addEventListener('click', () => showAt(currentIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => showAt(currentIdx + 1));
    document.querySelectorAll('[data-close-lightbox]').forEach((el) => {
      el.addEventListener('click', closeDynamicLightbox);
    });
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target.closest('img') || e.target.closest('.lightbox-controls') || e.target.closest('.lightbox-info')) {
          return;
        }
        closeDynamicLightbox();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === 'Escape') closeDynamicLightbox();
      else if (e.key === 'ArrowRight') showAt(currentIdx + 1);
      else if (e.key === 'ArrowLeft') showAt(currentIdx - 1);
    });

    if (searchEl) {
      searchEl.addEventListener('input', () => renderGrid(searchEl.value));
    }

    renderGrid('');
  }

  // 2. Dynamic Screening Room page (videos + videos2)
  const renderFilms = (hostId, list, tagLabel) => {
    const host = document.getElementById(hostId);
    if (!host || !Array.isArray(list)) return;
    host.innerHTML = list
      .map((v) => {
        const fileName = String(v.thumb || '').split('/').pop();
        const thumb = `media/videos/${encodeURIComponent(fileName)}`;
        const fallback = thumb;
        return `
          <button type="button" class="film-card" data-yt="${esc(v.youtubeId)}" data-title="${esc(v.title)}" aria-label="Play ${esc(v.title)} (${esc(v.duration)})">
            <div class="film-frame">
              <img src="${thumb}" data-fallback="${fallback}" alt="${esc(v.title)} thumbnail" loading="lazy" decoding="async" width="800" height="450" />
              <span class="film-play" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </span>
              <span class="film-dur tabular">${esc(v.duration)}</span>
            </div>
            <div class="film-row">
              <span class="film-title">${esc(v.title)}</span>
              <span class="film-tag">${esc(tagLabel)}</span>
            </div>
          </button>
        `;
      })
      .join('');

    host.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        if (img.dataset.fellBack) return;
        img.dataset.fellBack = '1';
        img.src = img.dataset.fallback || '';
      });
    });

    // Attach video modal opener
    const modal = document.getElementById('video-modal');
    const titleEl = document.getElementById('video-modal-title');
    const embed = document.getElementById('video-embed');
    host.querySelectorAll('.film-card').forEach((card) => {
      card.addEventListener('click', () => {
        const ytId = card.dataset.yt;
        if (!ytId || !modal || !embed) return;
        if (titleEl) titleEl.textContent = card.dataset.title || 'Film';
        embed.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="${esc(card.dataset.title || 'Film')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        const closeBtn = modal.querySelector('.lb-close');
        if (closeBtn) closeBtn.focus();
      });
    });
  };

  renderFilms('films-featured', data.videos, 'Reels & Events');
  renderFilms('films-aerial', data.videos2, 'Negros Series');

  // 3. Local preview contact form handler
  const form = document.getElementById('v2-enquiry-form');
  const statusEl = document.getElementById('v2-form-status');
  if (form && statusEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (form.elements.name.value || '').trim();
      const service = (form.elements.service.value || '').trim();
      const message = (form.elements.message.value || '').trim();
      const subject = encodeURIComponent(`Project enquiry: ${service || 'Photography / Film'}`);
      const body = encodeURIComponent(`Hi JC,\n\nName: ${name}\nProject: ${service}\n\n${message}`);
      statusEl.textContent = 'Opening your email app with this brief ready to send.';
      window.location.href = `mailto:jcninonuevo@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();
