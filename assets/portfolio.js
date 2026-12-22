/**
 * Portfolio Shared JavaScript
 * JC Niñonuevo Portfolio
 */

function initPortfolioApp() {
    applyGlobalSettings();
    injectComponents();
    initMobileMenu();
    initPublicMoreNavigation();
    updateYear();
    initLightboxListeners();
    initInteractiveEffects();

    initVideoLightboxObserver();

    // Defer non-critical metrics and analytics so initial rendering stays fast
    const deferTask = (typeof window !== 'undefined' && 'requestIdleCallback' in window)
        ? (cb) => window.requestIdleCallback(cb, { timeout: 1500 })
        : (cb) => setTimeout(cb, 100);

    deferTask(() => {
        loadPortfolioLikes();
        initVisitorTracking();
    });
}

/**
 * Global templates for Navigation, Footer, and Lightbox Elements.
 * This completely isolates layout changes to this single JavaScript file
 * and avoids fetching HTML over CORS, supporting direct local execution.
 */
const moreNavigationLinks = [
    ['Gallery', 'gallery.html'],
    ['Services', 'services.html'],
    ['Project stories', 'stories.html'],
    ['Map', 'map.html'],
    ['Favourites', 'gallery.html?view=favourites'],
    ['About', 'index.html#about'],
    ['Media kit (PDF)', 'assets/downloads/jc-ninonuevo-media-kit.pdf']
];
function moreNavigation(id) {
    return `<div class="public-nav-more"><button type="button" class="public-nav-more-toggle" aria-expanded="false" aria-controls="${id}">More <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div id="${id}" class="public-nav-more-links" hidden>${moreNavigationLinks.map(([label,href]) => `<a href="${href}"${href.endsWith('.pdf') ? ' download' : ''}>${label}</a>`).join('')}</div></div>`;
}
const navHtml = `
<nav id="main-nav" class="fixed top-0 left-0 right-0 z-50 bg-black border-b border-border">
  <div class="max-w-7xl mx-auto px-6 sm:px-10">
    <div class="flex items-center justify-between h-16 md:h-20">
      <a href="index.html" class="flex items-center">
        <img src="images/logo.png" alt="Portfolio" class="h-5 w-auto opacity-90 hover:opacity-100 transition-opacity" />
      </a>

      <!-- Desktop Nav -->
      <div class="hidden md:flex items-center gap-10" id="nav-links">
        <a href="index.html" data-page="index.html" class="nav-link text-text-muted hover:text-white text-sm font-bold tracking-normal transition-colors">Home</a>
        <a href="drone-shots.html" data-page="drone-shots.html" class="nav-link text-text-muted hover:text-white text-sm font-bold tracking-normal transition-colors">Drone</a>
        <a href="framed-moments.html" data-page="framed-moments.html" class="nav-link text-text-muted hover:text-white text-sm font-bold tracking-normal transition-colors">Framed</a>
        <a href="school-events.html" data-page="school-events.html" class="nav-link text-text-muted hover:text-white text-sm font-bold tracking-normal transition-colors">Events</a>
        <a href="video-projects.html" data-page="video-projects.html" class="nav-link text-text-muted hover:text-white text-sm font-bold tracking-normal transition-colors">Videos</a>
        ${moreNavigation('desktop-more-navigation')}
      </div>

      <div class="hidden md:flex items-center gap-6" id="nav-cta">
        <a href="contact.html" class="inline-flex items-center justify-center px-6 pt-[11px] pb-[9px] border border-transparent bg-white text-black text-sm font-bold rounded-full hover:bg-opacity-90 transition-all hover:scale-105 leading-none">Contact</a>
      </div>

      <!-- Mobile Menu Button -->
      <button id="hamburger" class="md:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors" aria-label="Menu" aria-expanded="false" aria-controls="mobile-menu">
        <svg id="ham-icon" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h16"/></svg>
        <svg id="close-icon" class="w-6 h-6 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>

    <!-- Mobile Menu -->
    <div id="mobile-menu" class="closed md:hidden" aria-hidden="true">
      <div class="mobile-menu__inner">
        <div class="py-6 flex flex-col gap-5 border-t border-white/10">
          <a href="index.html" data-page="index.html" class="text-text-muted hover:text-white text-2xl font-bold transition-colors">Home</a>
          <a href="drone-shots.html" data-page="drone-shots.html" class="text-text-muted hover:text-white text-2xl font-bold transition-colors">Drone Shots</a>
          <a href="framed-moments.html" data-page="framed-moments.html" class="text-text-muted hover:text-white text-2xl font-bold transition-colors">Framed Moments</a>
          <a href="school-events.html" data-page="school-events.html" class="text-text-muted hover:text-white text-2xl font-bold transition-colors">School Events</a>
          <a href="video-projects.html" data-page="video-projects.html" class="text-text-muted hover:text-white text-2xl font-bold transition-colors">Video Projects</a>
          ${moreNavigation('mobile-more-navigation')}
          <div class="pt-4 border-t border-white/10">
            <a href="contact.html" class="flex items-center justify-center w-full pt-[13px] pb-[11px] rounded-full text-lg font-bold bg-white text-black leading-none">Get in Touch</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</nav>
`;


const imageLightboxHtml = `
<div id="lightbox" class="photo-viewer hidden" role="dialog" aria-modal="true" aria-label="Photo viewer" tabindex="-1" hidden>
  <div class="viewer-header">
    <div class="viewer-photo-heading"><h2 id="viewer-photo-title">Photograph</h2><p id="viewer-photo-location"></p></div>
    <div id="lightbox-toolbar" class="viewer-actions">
      <button id="lightbox-like-btn" onclick="toggleImageLike()" aria-label="Appreciate photo"><svg id="lightbox-like-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg><span class="viewer-action-label">Like</span><span id="lightbox-like-count">0</span></button>
      <span id="lightbox-desc-divider" hidden></span>
      <div id="lightbox-desc-wrapper"><button id="lightbox-info-btn" onclick="toggleLightboxDesc(event)" aria-label="View photo details" aria-controls="lightbox-desc-tooltip" aria-expanded="false"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></svg><span>Details</span></button>
      <aside id="lightbox-desc-tooltip" aria-label="Photo details" hidden><div class="viewer-details-heading"><h3>Photo details</h3><button type="button" onclick="toggleLightboxDesc(event)" aria-label="Close photo details"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div id="lightbox-desc-text"></div></aside></div>
    </div>
    <button onclick="closeLightbox()" aria-label="Close photo viewer" class="lightbox__close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="viewer-stage"><img id="lightbox-img" src="" alt="Portfolio photograph"/><div id="lightbox-loader" class="hidden" aria-hidden="true"><div class="spinner"></div></div></div>
  <div class="viewer-bottom" aria-label="Photo navigation"><button onclick="prevImage()" aria-label="Previous image"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg><span>Previous</span></button><p id="lightbox-counter" aria-live="polite"></p><button onclick="nextImage()" aria-label="Next image"><span>Next</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button></div>
</div>
`;

const videoLightboxHtml = `
<div id="video-lightbox" class="fixed inset-0 z-[9999] bg-black/98 hidden flex-col items-center justify-center p-4 md:p-8" role="dialog" aria-modal="true" aria-label="Video player" tabindex="-1" hidden>
  <div class="film-grain"></div>
  <button onclick="closeVideoLightbox()" aria-label="Close video player"
    class="video-lightbox__close absolute top-6 right-6 z-50 w-12 h-12 flex items-center justify-center text-white bg-black/50 backdrop-blur-md hover:bg-white/10 transition-all rounded-full border border-white/10">
    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
    </svg>
  </button>

  <div id="video-player-container" class="w-full max-w-5xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative border border-white/5">
    <iframe id="video-iframe" class="w-full h-full" src="" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
  </div>

  <div class="flex flex-row items-center justify-between w-full max-w-5xl mt-6 px-2 gap-4">
    <p id="video-title" class="text-white text-lg font-bold text-left"></p>

    <!-- Like Button -->
    <button id="video-like-btn" onclick="toggleVideoLike()" class="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:border-white/30 text-white transition-all duration-300 hover:scale-105 active:scale-95 group shrink-0 leading-none">
      <svg id="video-like-icon" class="w-4 h-4 text-white group-hover:text-red-500 transition-colors shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
      </svg>
      <span id="video-like-count" class="text-xs font-bold min-w-[10px] leading-none">0</span>
    </button>
  </div>
</div>
`;

/**
 * Dynamic Component Injector
 */
function injectComponents() {
    // Determine current page context
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';

    // Normalize page names by stripping the .html extension to support clean/extensionless URLs
    const normPage = page.replace(/\.html$/, '') || 'index';

    // 1. Inject Navbar
    const navPlaceholder = document.getElementById('navbar-placeholder');
    if (navPlaceholder) {
        navPlaceholder.innerHTML = navHtml;
    }

    // Toggle Nav Link Active classes
    document.querySelectorAll('#nav-links a, #mobile-menu a').forEach(a => {
        const pageAttr = a.getAttribute('data-page');
        if (pageAttr) {
            const normAttr = pageAttr.replace(/\.html$/, '');
            if (normPage === normAttr || (normPage === 'index' && normAttr === 'index')) {
                a.classList.remove('text-text-muted');
                a.classList.add('text-white', 'active');
            } else {
                a.classList.remove('text-white', 'active');
                a.classList.add('text-text-muted');
            }
        }
    });

    // 2. Inject Lightboxes
    const lightboxPlaceholder = document.getElementById('lightbox-placeholder');
    if (lightboxPlaceholder) {
        if (normPage !== 'video-projects') {
            if (!document.getElementById('lightbox')) {
                lightboxPlaceholder.innerHTML = imageLightboxHtml;
            }
        } else {
            if (!document.getElementById('video-lightbox')) {
                lightboxPlaceholder.innerHTML = videoLightboxHtml;
            }
        }
    }



    // Toggle Footer Link Active classes
    document.querySelectorAll('#site-footer a').forEach(a => {
        const pageAttr = a.getAttribute('data-page');
        if (pageAttr) {
            const normAttr = pageAttr.replace(/\.html$/, '');
            if (normPage === normAttr || (normPage === 'index' && normAttr === 'index')) {
                a.classList.remove('text-text-muted');
                a.classList.add('text-white');
            } else {
                a.classList.remove('text-white');
                a.classList.add('text-text-muted');
            }
        }
    });
}

/**
 * Accessible focus trap helper for modal surfaces (mobile menu, lightboxes)
 */
function trapFocus(container, e) {
    const focusables = Array.from(container.querySelectorAll(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )).filter(el => el.offsetParent !== null || el.offsetWidth > 0 || el.offsetHeight > 0);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
}
window.trapFocus = trapFocus;

/**
 * Mobile Menu Accessible Controller
 * Includes grid-rows transition, scroll lock, focus trap, and Escape key handling.
 */
function initMobileMenu() {
    const btn = document.getElementById('hamburger');
    const menu = document.getElementById('mobile-menu');

    if (!btn || !menu) return;

    // Remove any duplicate events
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    function openMobileMenu() {
        menu.classList.remove('closed');
        menu.classList.add('open');
        newBtn.setAttribute('aria-expanded', 'true');
        menu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        const hamIcon = document.getElementById('ham-icon');
        const closeIcon = document.getElementById('close-icon');
        if (hamIcon) hamIcon.classList.add('hidden');
        if (closeIcon) closeIcon.classList.remove('hidden');

        // Focus first link in menu
        const firstLink = menu.querySelector('a[href]');
        if (firstLink) {
            setTimeout(() => firstLink.focus(), 60);
        }
    }

    function closeMobileMenu() {
        menu.classList.remove('open');
        menu.classList.add('closed');
        newBtn.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';

        const hamIcon = document.getElementById('ham-icon');
        const closeIcon = document.getElementById('close-icon');
        if (hamIcon) hamIcon.classList.remove('hidden');
        if (closeIcon) closeIcon.classList.add('hidden');

        newBtn.focus();
    }

    newBtn.addEventListener('click', () => {
        const isOpen = menu.classList.contains('open');
        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });

    // Close menu on link click, awaiting menu close before scrolling for in-page anchors
    menu.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', (e) => {
            const href = a.getAttribute('href');
            closeMobileMenu();
            if (href && href.startsWith('#')) {
                e.preventDefault();
                setTimeout(() => {
                    const target = document.querySelector(href);
                    if (target) target.scrollIntoView({ behavior: 'smooth' });
                }, 320);
            }
        });
    });

    // Keyboard navigation: Escape closes, Tab traps focus
    document.addEventListener('keydown', (e) => {
        if (!menu.classList.contains('open')) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            closeMobileMenu();
        } else if (e.key === 'Tab') {
            trapFocus(menu, e);
        }
    });
}

/* Shared, interruptible motion for both More disclosures. */
const disclosureAnimations = new WeakMap();
function setPortfolioDisclosure(panel, button, open, restoreFocus = false) {
    if (button.getAttribute('aria-expanded') === String(open)) {
        if (restoreFocus) button.focus();
        return;
    }
    const previous = disclosureAnimations.get(panel);
    const style = previous && getComputedStyle(panel);
    const from = style ? {opacity:style.opacity, transform:style.transform} :
        {opacity:open ? 0 : 1, transform:open ? 'translateY(-5px) scaleY(.97)' : 'none'};
    previous?.cancel();
    button.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
    if (restoreFocus) button.focus();
    if (!panel.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) {
        panel.hidden = !open; disclosureAnimations.delete(panel); return;
    }
    panel.hidden = false;
    const animation = panel.animate([from, {opacity:open ? 1 : 0, transform:open ? 'none' : 'translateY(-3px) scaleY(.98)'}],
        {duration:open ? 180 : 120, easing:'cubic-bezier(.16,1,.3,1)', fill:'both'});
    disclosureAnimations.set(panel, animation);
    animation.onfinish = () => {
        if (disclosureAnimations.get(panel) !== animation) return;
        panel.hidden = !open; animation.cancel(); disclosureAnimations.delete(panel);
    };
}
window.setPortfolioDisclosure = setPortfolioDisclosure;
function bindPortfolioDisclosureHover(group, button, open, close) {
    let timer, openedByHover = false;
    group.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
        clearTimeout(timer);
        openedByHover = button.getAttribute('aria-expanded') !== 'true';
        open();
    });
    group.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (!group.contains(document.activeElement) || document.activeElement === button) close();
        }, 180);
    });
    return () => {const consumed = openedByHover && button.getAttribute('aria-expanded') === 'true'; openedByHover = false; return consumed;};
}
window.bindPortfolioDisclosureHover = bindPortfolioDisclosureHover;

/** Secondary navigation uses a disclosure so links retain normal Tab behavior. */
function initPublicMoreNavigation() {
    const groups = [...document.querySelectorAll('.public-nav-more')];
    const close = (group, restoreFocus = false) => {
        setPortfolioDisclosure(group.querySelector('.public-nav-more-links'), group.querySelector('button'), false, restoreFocus);
    };
    for (const group of groups) {
        const toggle = group.querySelector('button');
        const links = group.querySelector('.public-nav-more-links');
        const open = () => {groups.forEach(other => {if (other !== group) close(other);});setPortfolioDisclosure(links, toggle, true);};
        const consumeHover = bindPortfolioDisclosureHover(group, toggle, open, () => close(group));
        toggle.addEventListener('click', () => {
            if (consumeHover()) return;
            if (toggle.getAttribute('aria-expanded') === 'true') close(group); else open();
        });
        toggle.addEventListener('keydown', event => {
            if (event.key !== 'ArrowDown') return;
            event.preventDefault(); open(); links.querySelector('a').focus();
        });
        group.addEventListener('focusout', event => {
            if (!group.contains(event.relatedTarget)) close(group);
        });
        links.addEventListener('click', event => {
            if (event.target.closest('a')) close(group);
        });
        const current = new URL(location.href);
        for (const link of links.querySelectorAll('a')) {
            const target = new URL(link.href);
            const normal = path => path.replace(/\.html$/, '').replace(/\/$/, '') || '/index';
            if (!target.hash && normal(target.pathname) === normal(current.pathname) && [...target.searchParams].every(([key,value]) => current.searchParams.get(key) === value)) {
                link.setAttribute('aria-current', 'page');toggle.classList.add('is-current');
            }
        }
    }
    document.addEventListener('pointerdown', event => {
        groups.forEach(group => { if (!group.contains(event.target)) close(group); });
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const open = groups.find(group => group.querySelector('button').getAttribute('aria-expanded') === 'true');
        if (open) { event.preventDefault(); event.stopImmediatePropagation(); close(open, true); }
    }, true);
    matchMedia('(min-width:768px)').addEventListener('change', () => groups.forEach(group => close(group)));
}

/**
 * Automatically update copyright year
 */
function updateYear() {
    document.querySelectorAll('.year').forEach(e => {
        e.textContent = new Date().getFullYear();
    });
}

/**
 * Premium Interactive Effects: Mouse-Tilt Card Glare
 */
function initInteractiveEffects() {
    // Mouse Glare overlay tracking on categories & project cards
    const cards = document.querySelectorAll('.service-card, .video-card, #selected-work > div > div');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

/**
 * Lightbox Core Logic
 * Global variables to track state
 */
var currentGallery = [];
var currentIndex = 0;
var swipeTriggered = false;

/**
 * Preload cache — tracks URLs already requested to avoid duplicate fetches.
 * Persists for the lifetime of the page session.
 */
const preloadCache = new Set();

/**
 * Resolve a gallery src to its 1600px WebP counterpart for preloading.
 * (Same logic as getLightboxSrc but targeting the 1600/ folder.)
 */
function getPreloadSrc(src) {
    const decoded = decodeURIComponent(src);
    const match = decoded.match(/^images\/(?:(.+)\/)?([^\/]+)\.(jpe?g|png|webp)$/i);
    if (!match) return null;
    const subfolder = match[1] || null;
    const baseName = match[2];
    const webpName = `${baseName}-1600.webp`;
    return subfolder
        ? `images/optimized/1600/${subfolder}/${webpName}`
        : `images/optimized/1600/${webpName}`;
}

/**
 * Preload the ±3 images around the current index using the 1600px WebP.
 * Uses the Image() constructor so the browser caches the response;
 * subsequent requests for the same URL are served instantly from cache.
 * @param {Array}  gallery  - The current photo array
 * @param {number} index    - The current active index
 */
function preloadNearbyImages(gallery, index) {
    if (!gallery || gallery.length === 0) return;
    const RANGE = 3;
    for (let offset = -RANGE; offset <= RANGE; offset++) {
        if (offset === 0) continue; // current image is already displayed
        const targetIndex = index + offset;
        // Edge-case guard: skip out-of-bounds indexes
        if (targetIndex < 0 || targetIndex >= gallery.length) continue;
        const photo = gallery[targetIndex];
        if (!photo || !photo.src) continue;
        const preloadUrl = getPreloadSrc(photo.src);
        if (!preloadUrl) continue;
        // Skip if already in cache (no duplicate requests)
        if (preloadCache.has(preloadUrl)) continue;
        preloadCache.add(preloadUrl);
        const img = new Image();
        img.src = preloadUrl;
        // No onerror needed — failed preloads are silently ignored;
        // the lightbox fallback chain handles it at display time.
    }
}

var lastFocusedElement = null;

const viewerAnimations = new WeakMap();

function useGsapViewer() {
    return Boolean(window.gsap) && !document.body.classList.contains('enhanced-viewer');
}

function cancelViewerAnimation(element) {
    viewerAnimations.get(element)?.cancel();
    viewerAnimations.delete(element);
}

function animateViewer(element, keyframes, duration, onComplete) {
    if (!element) { onComplete?.(); return; }
    cancelViewerAnimation(element);
    if (!element.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        onComplete?.();
        return;
    }
    const animation = element.animate(keyframes, {
        duration, easing: 'cubic-bezier(.2,.8,.2,1)'
    });
    viewerAnimations.set(element, animation);
    animation.finished.then(() => {
        if (viewerAnimations.get(element) !== animation) return;
        viewerAnimations.delete(element);
        onComplete?.();
    }).catch(() => {});
}

function settleViewerDrag(img, lb) {
    const transform = img.style.transform || 'none';
    const opacity = img.style.opacity || '1';
    const backdropOpacity = lb.style.opacity || '1';
    img.style.transform = '';
    img.style.opacity = '1';
    lb.style.opacity = '1';
    animateViewer(img, [{ transform, opacity }, { transform: 'none', opacity: 1 }], 180);
    animateViewer(lb, [{ opacity: backdropOpacity }, { opacity: 1 }], 180);
}

function focusLightboxModal(lb, closeSelector, triggerEl) {
    const activeTrigger = triggerEl || document.activeElement;
    const keyboardOpened = Boolean(
        activeTrigger && typeof activeTrigger.matches === 'function' && activeTrigger.matches(':focus-visible')
    );
    const target = keyboardOpened
        ? (lb.querySelector(closeSelector) || lb.querySelector('button') || lb)
        : lb;
    setTimeout(() => {
        if (target && typeof target.focus === 'function') {
            target.focus({ preventScroll: true });
        }
    }, 60);
}

function openLightbox(photo, gallery, triggerEl) {
    lastFocusedElement = triggerEl || document.activeElement;
    globalThis.PhotoViewerFeatures?.onOpen();
    currentGallery = gallery;
    currentIndex = gallery.indexOf(photo);

    const lb = document.getElementById('lightbox');
    if (!lb) return;

    lb.classList.remove('hidden', 'viewer-closing');
    lb.style.pointerEvents = '';
    for (const element of [lb, ...lb.querySelectorAll('.viewer-stage, .viewer-header, .viewer-bottom, #lightbox-desc-tooltip')]) cancelViewerAnimation(element);
    lb.classList.add('flex');
    lb.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    // Focus close button only when opened via keyboard; otherwise focus the dialog container
    focusLightboxModal(lb, '.lightbox__close', triggerEl);

    // Isolate background for assistive tech
    const mainContent = document.getElementById('main-content');
    if (mainContent) mainContent.setAttribute('inert', '');
    const mainNav = document.getElementById('main-nav');
    if (mainNav) mainNav.setAttribute('inert', '');

    // GSAP: fade in the backdrop
    if (useGsapViewer()) {
        gsap.fromTo(lb,
            { opacity: 0 },
            { opacity: 1, duration: 0.3, ease: 'power2.out' }
        );
        const img = document.getElementById('lightbox-img');
        if (img) {
            gsap.set(img, { x: 0, y: 0, opacity: 0 });
        }
    } else {
        lb.style.opacity = '1';
        animateViewer(lb, [{ opacity: 0 }, { opacity: 1 }], 180);
    }

    // Let the photograph lead; controls settle into their own edges.
    animateViewer(lb.querySelector('.viewer-header'), [
        { opacity: 0, transform: 'translateY(-12px)' },
        { opacity: 1, transform: 'none' }
    ], 260);
    animateViewer(lb.querySelector('.viewer-bottom'), [
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none' }
    ], 300);

    // The loaded image gets its own short entry animation.
    syncLightbox('open');

    // Preload nearby images
    preloadNearbyImages(currentGallery, currentIndex);
}

/**
 * Convert a gallery image src to its 2048px WebP counterpart.
 * Handles paths like:
 *   images/GH-01.JPG                        → images/optimized/2048/GH-01-2048.webp
 *   images/Drone%20Shots/Drone-001.JPG      → images/optimized/2048/Drone Shots/Drone-001-2048.webp
 *   images/Framed%20Moments/FM-01.JPG       → images/optimized/2048/Framed Moments/FM-01-2048.webp
 *   images/School%20Events/SE-01.JPG        → images/optimized/2048/School Events/SE-01-2048.webp
 *   images/Video%20Thumbnails/VI-01.jpg     → images/optimized/2048/Video Thumbnails/VI-01-2048.webp
 */
function getLightboxSrc(src) {
    // Decode any percent-encoded chars in the path
    const decoded = decodeURIComponent(src);
    // Match pattern: images/[optional subfolder/]FILENAME.EXT
    const match = decoded.match(/^images\/(?:(.+)\/)?([^\/]+)\.(jpe?g|png|webp)$/i);
    if (!match) return src; // fallback — return original
    const subfolder = match[1] || null;  // e.g. "Drone Shots", or null for root
    const baseName = match[2];           // e.g. "GH-01"
    const webpName = `${baseName}-2048.webp`;
    if (subfolder) {
        return `images/optimized/2048/${subfolder}/${webpName}`;
    } else {
        return `images/optimized/2048/${webpName}`;
    }
}

function syncLightbox(direction = null) {
    resetLightboxZoom();
    const p = currentGallery[currentIndex];
    if (!p) return;
    globalThis.PhotoViewerFeatures?.onChange(p, currentGallery, currentIndex);
    const img = document.getElementById('lightbox-img');
    const counter = document.getElementById('lightbox-counter');

    if (img) {
        const webpSrc = getLightboxSrc(p.src);
        const probe = new Image();
        probe.src = webpSrc;

        // Helper to perform the actual source swap
        const startLoading = () => {
            img.src = webpSrc;
            img.alt = p.alt || p.title || 'Portfolio Image';

            // Sync description popover & icon button on the right of favorites
            const descText = document.getElementById('lightbox-desc-text');
            const descWrapper = document.getElementById('lightbox-desc-wrapper');
            const descDivider = document.getElementById('lightbox-desc-divider');
            const descTooltip = document.getElementById('lightbox-desc-tooltip');
            const descVal = p.desc || p.alt || '';
            const captureHtml = photoCameraDetails(p.media || p) + photoLocationDetails(p.media || p);
            const detailsOpen = document.getElementById('lightbox').classList.contains('viewer-details-open');
            document.getElementById('lightbox-info-btn')?.setAttribute('aria-expanded', String(detailsOpen));
            document.getElementById('viewer-photo-title').textContent = (p.desc || p.title || p.alt || 'Photograph').split('•')[0].trim();
            document.getElementById('viewer-photo-location').textContent = (p.desc || '').split('•').slice(1).map(part=>part.trim()).join(' · ');
            updatePhotoLocationSubtitle(document.getElementById('viewer-photo-location'), p.media || p);

            if (descTooltip) { descTooltip.classList.remove('active-mobile-desc'); descTooltip.hidden = !detailsOpen; }

            if (descText && descWrapper) {
                if (descVal || captureHtml) {
                    if (descVal.includes('•')) {
                        const parts = descVal.split('•').map(s => escapeGalleryText(s.trim())).filter(Boolean);
                        const title = parts[0] || '';
                        const subtitle = parts.slice(1).join(' · ');
                        descText.innerHTML = `<div class="photo-details-hero"><h4 class="photo-details-title">${title}</h4>${subtitle ? `<p class="photo-details-sub">${subtitle}</p>` : ''}</div>`;
                    } else if (descVal) {
                        descText.innerHTML = `<div class="photo-details-hero"><h4 class="photo-details-title">${escapeGalleryText(descVal)}</h4></div>`;
                    } else {
                        descText.innerHTML = '';
                    }
                    attachPhotoDescriptionEditor(descText, p);
                    if (captureHtml) {
                        descText.insertAdjacentHTML('beforeend', captureHtml);
                        enrichPhotoLocations(descText);
                        const initializeLocationMaps = () => descText.querySelectorAll('.photo-location-map:not([data-ready])').forEach((el) => {
                            if (!window.L) return;
                            const lat = Number(el.dataset.lat), lon = Number(el.dataset.lon);
                            if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
                            const locationName = el.closest('.photo-location')?.querySelector('p:not(.photo-location-landmark)');
                            const locationNote = el.closest('.photo-location')?.querySelector('small');
                            if (locationNote) {
                                // Preserve the source and privacy label supplied by photoLocationDetails.
                                const disclosure = document.createElement('details');
                                disclosure.className = 'photo-coordinate-disclosure';
                                const summary = document.createElement('summary');
                                summary.textContent = 'Show coordinates';
                                disclosure.append(summary, document.createTextNode(lat.toFixed(6) + ', ' + lon.toFixed(6)));
                                locationNote.after(disclosure);
                            }
                            if (locationName) {
                                locationName.textContent = '\u00a0';
                                locationName.classList.add('location-loading');
                                fetchPhotoAreaLabel(lat, lon)
                                    .then(label => { locationName.textContent = label || 'Photo location'; })
                                    .catch(() => { locationName.textContent = 'Photo location'; })
                                    .finally(() => locationName.classList.remove('location-loading'));
                            }
                            const map = window.L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView([lat, lon], 15);
                            window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>' }).addTo(map);
                            window.L.circleMarker([lat, lon], { radius: 9, color: '#fff', weight: 3, fillColor: '#228b45', fillOpacity: 1 }).addTo(map);
                            map.attributionControl.setPrefix(false);
                            el.dataset.ready = 'true';
                            const recenter = () => {
                                if (!el.clientWidth || !el.clientHeight) return;
                                map.invalidateSize({ pan: false });
                                map.setView([lat, lon], 15, { animate: false });
                            };
                            const observer = new ResizeObserver(recenter);
                            observer.observe(el);
                            [0, 250, 750, 1500].forEach((delay) => setTimeout(recenter, delay));
                        });
                        if (window.L) initializeLocationMaps();
                        else {
                            if (!document.querySelector('link[data-viewer-leaflet]')) {
                                const css = document.createElement('link');
                                css.rel = 'stylesheet'; css.href = '/assets/vendor/leaflet/leaflet.css'; css.dataset.viewerLeaflet = 'true';
                                document.head.appendChild(css);
                            }
                            let script = document.querySelector('script[data-viewer-leaflet]');
                            if (!script) {
                                script = document.createElement('script'); script.src = '/assets/vendor/leaflet/leaflet.js'; script.dataset.viewerLeaflet = 'true';
                                document.head.appendChild(script);
                            }
                            script.addEventListener('load', initializeLocationMaps, { once: true });
                        }
                    }
                    descWrapper.classList.remove('hidden');
                    if (descDivider) descDivider.classList.remove('hidden');
                } else {
                    descText.innerHTML = '';
                    descWrapper.classList.add('hidden');
                    if (descDivider) descDivider.classList.add('hidden');
                }
            }

            globalThis.PhotoViewerFeatures?.onDetails();

            // Show loading state if not already cached
            if (!probe.complete) {
                img.classList.add('lb-loading');
                const loader = document.getElementById('lightbox-loader');
                if (loader) {
                    loader.classList.remove('hidden');
                    loader.classList.add('flex');
                }
            }
        };

        // Transition: Fade out the old image before showing the new one
        if (useGsapViewer() && (direction === 'next' || direction === 'prev') && !swipeTriggered) {
            gsap.to(img, {
                opacity: 0,
                x: direction === 'next' ? -30 : 30,
                duration: 0.15,
                ease: 'power2.inOut',
                onComplete: startLoading
            });
        } else {
            // Instant hide or direct jump for initial open, vertical/swipe loads
            if (useGsapViewer()) gsap.killTweensOf(img);
            cancelViewerAnimation(img);
            img.style.opacity = '0';
            startLoading();
            swipeTriggered = false; // Reset the flag
        }

        // Trigger smooth entry once loaded
        img.onload = function () {
            if (currentGallery[currentIndex] !== p) return;
            if (img.naturalWidth && img.naturalHeight) document.getElementById('lightbox').style.setProperty('--viewer-photo-ratio', img.naturalWidth / img.naturalHeight);
            globalThis.PhotoViewerFeatures?.onLoaded();
            img.classList.remove('lb-loading');
            const loader = document.getElementById('lightbox-loader');
            if (loader) {
                loader.classList.add('hidden');
                loader.classList.remove('flex');
            }

            if (useGsapViewer()) {
                let xOffset = 0;
                if (direction === 'next') xOffset = 30;
                if (direction === 'prev') xOffset = -30;

                gsap.fromTo(img,
                    {
                        x: xOffset,
                        y: 0,
                        opacity: 0,
                        scale: direction === 'open' ? 0.96 : 0.99
                    },
                    {
                        x: 0,
                        y: 0,
                        opacity: 1,
                        scale: 1,
                        duration: 0.25,
                        ease: 'power2.out',
                        clearProps: 'transform'
                    }
                );
            } else {
                img.style.opacity = '1';
                img.style.transform = '';
                const offset = direction === 'next' ? 28 : direction === 'prev' ? -28 : 0;
                animateViewer(img, [
                    { opacity: 0, transform: direction === 'open' ? 'scale(.975)' : `translateX(${offset}px)` },
                    { opacity: 1, transform: 'none' }
                ], direction === 'open' ? 320 : 240);
            }
        };

        // Try the published original once, then present an explicit retry state.
        let triedOriginal = false;
        img.onerror = function () {
            if (currentGallery[currentIndex] !== p) return;
            img.classList.remove('lb-loading');
            const loader = document.getElementById('lightbox-loader');
            if (loader) { loader.classList.add('hidden'); loader.classList.remove('flex'); }
            if (!triedOriginal && new URL(img.src, location.href).href !== new URL(p.src, location.href).href) {
                triedOriginal = true;
                img.src = p.src;
            } else {
                img.style.opacity = '0';
                globalThis.PhotoViewerFeatures?.onError();
            }
        };
    }
    if (counter) {
        counter.textContent = `${currentIndex + 1} / ${currentGallery.length}`;
    }

    // Update Heart Likes System inside the lightbox
    updateLightboxLikeUI();

    // Track unique views
    if (p && p.base) {
        trackImageView(p.base);
    }
}

// City and landmark requests can finish in either order; keep both in the header.
function updatePhotoLocationSubtitle(subtitle, photo) {
    const point = photo.locationVisibility === 'approximate' ? photoLocation(photo) : photo.location || photo.gps || photo.exif?.gps;
    const lat = Number(point?.lat ?? point?.latitude);
    const lon = Number(point?.lon ?? point?.longitude);
    const token = String(Date.now()) + Math.random();
    subtitle.dataset.locationRequest = token;
    subtitle.classList.remove('location-loading');
    subtitle.removeAttribute('aria-busy');
    if (photo.locationVisibility === 'hidden') { subtitle.textContent = ''; return; }
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    let area = subtitle.textContent;
    let landmark = '';
    const render = () => {
        if (subtitle.dataset.locationRequest !== token) return;
        subtitle.textContent = [...new Set([landmark, area].filter(Boolean))].join(' · ');
        subtitle.classList.remove('location-loading');
        subtitle.removeAttribute('aria-busy');
    };
    if (photo.locationVisibility !== 'approximate') {
        lookupPhotoLandmark(lat, lon).then(name => { landmark = name; render(); }).catch(() => {});
    }
    subtitle.classList.add('location-loading');
    subtitle.setAttribute('aria-busy', 'true');
    fetchPhotoAreaLabel(lat, lon)
        .then(label => {
            if (label) area = label;
            render();
        }).catch(render);
}

// Separate from /api/gallery?place=1: BigDataCloud provides the city/province area label,
// while /api/gallery?place=1 resolves specific named landmarks on the server.
const photoAreaRequests = new Map();
function fetchPhotoAreaLabel(lat, lon) {
    const key = 'photo-place:' + Number(lat).toFixed(5) + ',' + Number(lon).toFixed(5);
    let cached;
    try { cached = sessionStorage.getItem(key); } catch {}
    if (cached) return Promise.resolve(cached);
    if (photoAreaRequests.has(key)) return photoAreaRequests.get(key);
    const request = fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&localityLanguage=en', { signal: AbortSignal.timeout(10000) })
        .then(response => { if (!response.ok) throw Error('Location unavailable'); return response.json(); })
        .then(result => {
            const label = compactPhotoPlace(result);
            if (label) { try { sessionStorage.setItem(key, label); } catch {} }
            return label;
        });
    photoAreaRequests.set(key, request);
    request.catch(() => photoAreaRequests.delete(key));
    return request;
}

// Keep landmark lookup independent of Leaflet and the city/province lookup.
const photoLandmarkRequests = new Map();
function lookupPhotoLandmark(lat, lon) {
    const key = 'photo-landmark:v1:' + Number(lat).toFixed(5) + ',' + Number(lon).toFixed(5);
    if (photoLandmarkRequests.has(key)) return photoLandmarkRequests.get(key);
    const request = (async () => {
        try {
            const cached = sessionStorage.getItem(key);
            if (cached !== null) return cached;
        } catch {}
        const response = await fetch('/api/gallery?place=1&lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon), { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error('Place lookup unavailable');
        const result = await response.json();
        const name = typeof result.name === 'string' ? result.name : '';
        try { sessionStorage.setItem(key, name); } catch {}
        return name;
    })();
    photoLandmarkRequests.set(key, request);
    request.catch(() => photoLandmarkRequests.delete(key));
    return request;
}
function enrichPhotoLocations(root) {
    root.querySelectorAll('.photo-location[data-source="gps"]').forEach(section => {
        const map = section.querySelector('.photo-location-map');
        const landmark = section.querySelector('.photo-location-landmark');
        if (!map || !landmark) return;
        lookupPhotoLandmark(map.dataset.lat, map.dataset.lon).then(name => {
            landmark.textContent = name;
            landmark.hidden = !name;
        }).catch(() => {}); // The city/province remains useful if no landmark is found.
    });
}

function compactPhotoPlace(result) {
    const city = result.city || result.locality;
    let province = result.principalSubdivision;
    if (/Cebu|Lapu.Lapu|Mandaue|Cordova|Compostela|Sibonga/i.test(city || '')) province = 'Cebu';
    if (/Bacolod|Silay|Cadiz|Victorias|Murcia|Salvador Benedicto/i.test(city || '')) province = 'Negros Occidental';
    return [...new Set([city, province].filter(Boolean))].join(', ') || result.countryName || '';
}
function photoCameraDetails(photo) {
    photo = { ...photo };
    let dateText = '';
    if (typeof photo.dateTaken === 'string' && photo.dateTaken.trim()) {
        const date = new Date(photo.dateTaken.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3').replace(' ', 'T'));
        dateText = !Number.isNaN(date.getTime())
            ? date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' · ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
            : photo.dateTaken.trim();
    }
    const exposureSpecs = [['focalLength','Focal'],['aperture','Aperture'],['shutter','Shutter'],['iso','ISO']]
        .filter(([key]) => typeof photo?.[key] === 'string' && photo[key].trim())
        .map(([key, label]) => [label, escapeGalleryText(photo[key].trim())]);
    const gearItems = [];
    if (typeof photo?.camera === 'string' && photo.camera.trim()) {
        const val = cameraDisplayName(photo.camera.trim());
        gearItems.push({
            value: val,
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'
        });
    }
    if (typeof photo?.lens === 'string' && photo.lens.trim()) {
        const val = photo.lens.trim();
        gearItems.push({
            value: val,
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>'
        });
    }
    if (!dateText && !exposureSpecs.length && !gearItems.length) return '';
    let html = '<section class="photo-capture-details" aria-label="Camera details">';
    if (dateText) html += '<p class="photo-details-date">' + escapeGalleryText(dateText) + '</p>';
    if (exposureSpecs.length) {
        html += '<div class="photo-exposure-strip" aria-label="Exposure settings">' +
            exposureSpecs.map(([label, value]) => '<div class="photo-exposure-stat"><strong>' + value + '</strong><span>' + label + '</span></div>').join('') +
            '</div>';
    }
    if (gearItems.length) {
        html += '<h3 class="photo-details-label">Gear</h3><div class="photo-gear-pills">' +
            gearItems.map(item => '<a class="photo-gear-pill" href="https://www.google.com/search?q=' + encodeURIComponent(item.value) + '" target="_blank" rel="noopener noreferrer">' + item.icon + '<span>' + escapeGalleryText(item.value) + '</span></a>').join('') +
            '</div>';
    }
    return html + '</section>';
}

function attachPhotoDescriptionEditor(root, photo) {
    let token;
    try { token = sessionStorage.getItem('pm_auth'); } catch {}
    if (!token) return;
    // Client-side expiry check is strictly a UI hint; server verifies signature and expiry on every request.
    try {
        const rawPart = token.split('.')[0];
        if (!rawPart) return;
        const padded = rawPart.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(rawPart.length / 4) * 4, '=');
        const payload = JSON.parse(atob(padded));
        if (!Number.isFinite(payload?.expiresAt) || payload.expiresAt <= Date.now()) return;
    } catch { return; }
    const file = photo.media?.file || photo.file || (photo.base ? photo.base + '.webp' : '');
    if (!file) return;
    const editor = document.createElement('div');
    editor.className = 'photo-description-editor';
    editor.innerHTML = '<button type="button" class="photo-edit-toggle">Edit description</button><form hidden><label>Description<textarea rows="4" maxlength="2000" required></textarea></label><small>Use • between the title and location. Saving publishes this photo’s description.</small><div class="photo-edit-actions"><button type="submit">Save description</button><button type="button" class="photo-edit-cancel">Cancel</button></div></form><p role="status" aria-live="polite"></p>';
    const toggle = editor.querySelector('.photo-edit-toggle');
    const form = editor.querySelector('form');
    const field = editor.querySelector('textarea');
    const status = editor.querySelector('[role="status"]');
    if (photo.descriptionJustSaved) {
        status.textContent = 'Description saved.';
        delete photo.descriptionJustSaved;
    }
    toggle.addEventListener('click', () => {
        field.value = photo.desc || photo.media?.desc || '';
        form.hidden = false; toggle.hidden = true; status.textContent = ''; field.focus();
    });
    editor.querySelector('.photo-edit-cancel').addEventListener('click', () => {
        form.hidden = true; toggle.hidden = false; status.textContent = ''; toggle.focus();
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const description = field.value.trim();
        if (!description) { field.focus(); return; }
        const controls = [...form.querySelectorAll('button,textarea')];
        controls.forEach(el => el.disabled = true);
        status.textContent = 'Saving…';
        try {
            const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
            const response = await fetch('/api/gallery', { headers, cache: 'no-store' });
            if (!response.ok) throw Error('Could not load the latest gallery. Try again.');
            const saved = await response.json();
            let matches = 0;
            for (const category of ['highlights', 'drone', 'framed', 'events']) {
                for (const item of saved.data?.[category] || []) {
                    if (item.file === file) { item.desc = description; matches++; }
                }
            }
            if (!matches) throw Error('This photo is no longer in the gallery. Reload before editing.');
            const published = await fetch('/api/gallery', { method: 'POST', headers, body: JSON.stringify({ data: saved.data, revision: saved.revision }) });
            if (published.status === 401) throw Error('Your admin session expired. Sign in again; your text is kept here.');
            if (published.status === 409) throw Error('The gallery changed while saving. Your text is kept here; try saving again.');
            const result = await published.json();
            if (!published.ok || !result.success) throw Error(result.error || 'Could not save. Try again.');
            photo.desc = description;
            if (photo.media) photo.media.desc = description;
            for (const category of ['highlights', 'drone', 'framed', 'events']) {
                for (const item of window.galleryData?.[category] || []) if (item.file === file) item.desc = description;
            }
            window.galleryRevision = result.revision;
            if (currentGallery[currentIndex] === photo) {
                photo.descriptionJustSaved = true;
                syncLightbox();
            }
            // Cards and derived captions refresh from the saved gallery on reload.
            if (editor.isConnected) { form.hidden = true; toggle.hidden = false; status.textContent = 'Description saved.'; }
            else {
                const message = document.querySelector('#lightbox-desc-text .photo-description-editor [role="status"]');
                if (currentGallery[currentIndex] === photo && message) message.textContent = 'Description saved.';
            }
        } catch (error) { status.textContent = error.message; }
        finally { controls.forEach(el => el.disabled = false); }
    });
    root.append(editor);
}

function toggleLightboxDesc(e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    const tooltip = document.getElementById('lightbox-desc-tooltip');
    if (!tooltip) return;
    const viewer = document.getElementById('lightbox');
    const stage = viewer.querySelector('.viewer-stage');
    const before = stage.getBoundingClientRect();
    const expanded = viewer.classList.toggle('viewer-details-open');
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const offset = mobile ? 'translateY(24px)' : 'translateX(24px)';
    cancelViewerAnimation(tooltip);
    if (expanded) {
        tooltip.hidden = false;
        animateViewer(tooltip, [
            { opacity: 0, transform: offset },
            { opacity: 1, transform: 'none' }
        ], 280);
    } else {
        animateViewer(tooltip, [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: offset }
        ], 160, () => { if (!viewer.classList.contains('viewer-details-open')) tooltip.hidden = true; });
    }
    // FLIP the image stage instead of animating layout on every frame.
    const after = stage.getBoundingClientRect();
    if (!mobile && before.width && after.width) {
        animateViewer(stage, [
            { transform: `translateX(${(before.x + before.width / 2) - (after.x + after.width / 2)}px)` },
            { transform: 'none' }
        ], 280);
    }
    document.getElementById('lightbox-info-btn')?.setAttribute('aria-expanded', String(expanded));
}
window.toggleLightboxDesc = toggleLightboxDesc;

function closeLightbox(immediate = false) {
    const lb = document.getElementById('lightbox');
    if (!lb || lb.hidden || (lb.classList.contains('viewer-closing') && !immediate)) return;
    globalThis.PhotoViewerFeatures?.onClosing();
    lb.classList.add('viewer-closing');
    lb.style.pointerEvents = 'none';

    const descTooltip = document.getElementById('lightbox-desc-tooltip');
    if (descTooltip) cancelViewerAnimation(descTooltip);

    const restorePage = () => {
        resetLightboxZoom();
        lb.classList.remove('viewer-closing', 'viewer-details-open');
        lb.style.pointerEvents = '';
        for (const element of lb.querySelectorAll('.viewer-stage, .viewer-header, .viewer-bottom, #lightbox-desc-tooltip')) cancelViewerAnimation(element);
        if (descTooltip) { descTooltip.classList.remove('active-mobile-desc'); descTooltip.hidden = true; }
        lb.classList.add('hidden');
        lb.classList.remove('flex');
        lb.setAttribute('hidden', '');
        document.body.style.overflow = '';

        // Restore background content
        const mainContent = document.getElementById('main-content');
        if (mainContent) mainContent.removeAttribute('inert');
        const mainNav = document.getElementById('main-nav');
        if (mainNav) mainNav.removeAttribute('inert');

        // Restore focus to triggering element
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }

        const img = document.getElementById('lightbox-img');
        if (img) {
            cancelViewerAnimation(img);
            img.style.opacity = '1';
            img.style.transform = '';
        }
        cancelViewerAnimation(lb);
        lb.style.opacity = '';
        if (img && useGsapViewer()) {
            gsap.set(img, { clearProps: 'all' });
        }
        if (lb && useGsapViewer()) {
            gsap.set(lb, { clearProps: 'all' });
        }
        const loader = document.getElementById('lightbox-loader');
        if (loader) {
            loader.classList.add('hidden');
            loader.classList.remove('flex');
        }
    };

    if (immediate) {
        restorePage();
    } else if (useGsapViewer()) {
        gsap.to(lb, {
            opacity: 0,
            duration: 0.25,
            ease: 'power2.in',
            onComplete: restorePage
        });
    } else {
        // Keep the composition intact until the exit finishes, including zoom and details.
        const stage = lb.querySelector('.viewer-stage');
        animateViewer(stage, [
            { opacity: 1, transform: 'scale(1)', transformOrigin: 'center' },
            { opacity: 0, transform: 'scale(.96)', transformOrigin: 'center' }
        ], 200);
        animateViewer(lb.querySelector('.viewer-header'), [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: 'translateY(-10px)' }
        ], 160);
        animateViewer(lb.querySelector('.viewer-bottom'), [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: 'translateY(10px)' }
        ], 160);
        if (descTooltip && !descTooltip.hidden) animateViewer(descTooltip, [{ opacity: 1 }, { opacity: 0 }], 160);
        animateViewer(lb, [{ opacity: lb.style.opacity || '1' }, { opacity: 0 }], 220, restorePage);
    }
}

function prevImage() {
    if (document.getElementById('lightbox')?.classList.contains('viewer-closing')) return;
    if (currentGallery.length === 0) return;
    currentIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
    syncLightbox('prev');
    preloadNearbyImages(currentGallery, currentIndex);
}

function nextImage() {
    if (document.getElementById('lightbox')?.classList.contains('viewer-closing')) return;
    if (currentGallery.length === 0) return;
    currentIndex = (currentIndex + 1) % currentGallery.length;
    syncLightbox('next');
    preloadNearbyImages(currentGallery, currentIndex);
}

const lightboxZoom = { scale: 1, x: 0, y: 0, baseW: 0, baseH: 0, pointers: new Map() };

function applyLightboxZoom(scale, x = lightboxZoom.x, y = lightboxZoom.y) {
    if (!document.body.classList.contains('enhanced-viewer')) return;
    const img = document.getElementById('lightbox-img');
    if (!img) return;
    const nextScale = Math.max(1, Math.min(4, scale));
    if (nextScale > 1 && (!lightboxZoom.baseW || !lightboxZoom.baseH)) {
        lightboxZoom.baseW = img.clientWidth;
        lightboxZoom.baseH = img.clientHeight;
    }
    lightboxZoom.scale = nextScale;
    const zoomed = lightboxZoom.scale > 1 && lightboxZoom.baseW > 0 && lightboxZoom.baseH > 0;
    if (zoomed) {
        const stage = img.parentElement;
        const zoomedW = lightboxZoom.baseW * lightboxZoom.scale;
        const zoomedH = lightboxZoom.baseH * lightboxZoom.scale;
        const stageW = stage?.clientWidth || window.innerWidth;
        const stageH = stage?.clientHeight || window.innerHeight;
        const maxX = Math.max(0, (zoomedW - stageW) / 2);
        const maxY = Math.max(0, (zoomedH - stageH) / 2);
        lightboxZoom.x = Math.max(-maxX, Math.min(maxX, x));
        lightboxZoom.y = Math.max(-maxY, Math.min(maxY, y));
        img.style.width = `${zoomedW}px`;
        img.style.height = `${zoomedH}px`;
        img.style.maxWidth = 'none';
        img.style.maxHeight = 'none';
        img.style.flexShrink = '0';
        img.style.scale = '';
        img.style.translate = `${lightboxZoom.x}px ${lightboxZoom.y}px`;
    } else {
        lightboxZoom.scale = 1;
        lightboxZoom.x = 0;
        lightboxZoom.y = 0;
        lightboxZoom.baseW = 0;
        lightboxZoom.baseH = 0;
        img.style.width = '';
        img.style.height = '';
        img.style.maxWidth = '';
        img.style.maxHeight = '';
        img.style.flexShrink = '';
        img.style.scale = '';
        img.style.translate = '';
    }
    document.getElementById('lightbox')?.classList.toggle('is-zoomed', zoomed);
    const button = document.getElementById('lightbox-zoom-btn');
    if (button) {
        button.setAttribute('aria-pressed', String(zoomed));
        button.setAttribute('aria-label', zoomed ? 'Fit photo' : 'Zoom in');
        button.title = zoomed ? 'Fit photo' : 'Zoom in';
        const label = button.querySelector('.viewer-action-label');
        if(label)label.textContent = zoomed ? 'Fit' : 'Zoom';
    }
}

function resetLightboxZoom() {
    lightboxZoom.pointers.clear();
    applyLightboxZoom(1, 0, 0);
}

function initLightboxZoom() {
    if (!document.body.classList.contains('enhanced-viewer')) return;
    const img = document.getElementById('lightbox-img');
    const toolbar = document.getElementById('lightbox-toolbar');
    if (!img || !toolbar) return;
    const button = document.createElement('button');
    button.id = 'lightbox-zoom-btn';
    button.type = 'button';
    button.title = 'Zoom in';
    button.setAttribute('aria-label', 'Zoom in');
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6"/><path class="zoom-plus" d="M10.5 7.5v6"/></svg>';
    button.insertAdjacentHTML('beforeend','<span class="viewer-action-label">Zoom</span>');
    toolbar.appendChild(button);
    const toggleZoom = () => applyLightboxZoom(lightboxZoom.scale > 1 ? 1 : 2, 0, 0);
    button.addEventListener('click', toggleZoom);

    let previousPoint = null;
    let pinchDistance = 0;
    let pinchScale = 1;
    let dragged = false;
    let dragOrigin = null;
    const distance = points => Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    const center = points => ({ x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 });

    img.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        cancelViewerAnimation(img);
        if (lightboxZoom.pointers.size === 0) {
            dragged = false;
            dragOrigin = { x: e.clientX, y: e.clientY };
        }
        lightboxZoom.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        img.setPointerCapture(e.pointerId);
        const points = [...lightboxZoom.pointers.values()];
        if (points.length === 2) {
            pinchDistance = distance(points);
            pinchScale = lightboxZoom.scale;
            previousPoint = center(points);
            dragged = true;
        } else {
            previousPoint = points[0];
        }
    });

    img.addEventListener('pointermove', e => {
        if (!lightboxZoom.pointers.has(e.pointerId)) return;
        lightboxZoom.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const points = [...lightboxZoom.pointers.values()];
        const point = points.length === 2 ? center(points) : points[0];
        if (points.length === 2 || lightboxZoom.scale > 1) {
            const dx = point.x - previousPoint.x;
            const dy = point.y - previousPoint.y;
            if (Math.hypot(e.clientX - dragOrigin.x, e.clientY - dragOrigin.y) > 4) dragged = true;
            const scale = points.length === 2 && pinchDistance > 0
                ? pinchScale * distance(points) / pinchDistance : lightboxZoom.scale;
            applyLightboxZoom(scale, lightboxZoom.x + dx, lightboxZoom.y + dy);
        }
        previousPoint = point;
    });

    const endPointer = e => {
        lightboxZoom.pointers.delete(e.pointerId);
        previousPoint = [...lightboxZoom.pointers.values()][0] || null;
    };
    img.addEventListener('pointerup', endPointer);
    img.addEventListener('pointercancel', endPointer);
    img.addEventListener('click', e => {
        if (e.pointerType === 'touch' || dragged || window.matchMedia('(max-width: 767px)').matches) return;
        toggleZoom();
    });
    window.addEventListener('resize', () => {
        if (lightboxZoom.scale > 1) applyLightboxZoom(lightboxZoom.scale);
    });
}

function initLightboxListeners() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    initLightboxZoom();

    // Keyboard navigation & Focus Trap
    document.addEventListener('keydown', e => {
        if (lb.classList.contains('hidden')) return;
        if (e.target.closest('textarea, input, [contenteditable="true"]')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'Tab') trapFocus(lb, e);
    });

    let suppressTapUntil = 0;
    // On phones, the stage edges navigate; the remaining backdrop dismisses.
    lb.addEventListener('click', e => {
        if (e.defaultPrevented || Date.now() < suppressTapUntil || e.target.closest('button, a, input, iframe, #lightbox-desc-tooltip')) return;
        const stage = lb.querySelector('.viewer-stage');
        const bounds = stage.getBoundingClientRect();
        const mobile = window.matchMedia('(max-width: 767px)').matches;
        if (mobile && lightboxZoom.scale === 1 && e.clientY >= bounds.top && e.clientY <= bounds.bottom) {
            if (e.clientX < window.innerWidth * .25) { prevImage(); return; }
            if (e.clientX > window.innerWidth * .75) { nextImage(); return; }
        }
        if (!e.target.closest('#lightbox-img')) closeLightbox();
    });

    // Touch & Swipe Support (Mobile Lightbox Gestures)
    let startX = 0, startY = 0;
    let startTime = 0;
    let isDragging = false;
    let dragDirection = null; // 'horizontal' or 'vertical'

    lb.addEventListener('touchstart', e => {
        if (e.touches.length > 1) suppressTapUntil = Date.now() + 700;
        if (lightboxZoom.scale > 1 || e.touches.length > 1) {
            isDragging = false;
            return;
        }
        // Ignore touches initiating on interactive controls or metadata tooltips
        if (e.target.closest('button, a, #lightbox-desc-tooltip, input')) return;

        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = Date.now();
        isDragging = true;
        dragDirection = null;

        const img = document.getElementById('lightbox-img');
        if (img) cancelViewerAnimation(img);
        cancelViewerAnimation(lb);
        if (img && useGsapViewer()) {
            gsap.killTweensOf(img);
        }
        if (useGsapViewer()) {
            gsap.killTweensOf(lb);
        }
    }, { passive: true });

    lb.addEventListener('touchmove', e => {
        suppressTapUntil = Date.now() + 700;
        if (lightboxZoom.scale > 1 || e.touches.length > 1) {
            isDragging = false;
            return;
        }
        if (!isDragging) return;

        const img = document.getElementById('lightbox-img');
        if (!img) return;

        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        // Lock gesture axis once user moves beyond initial 8px slop threshold
        if (!dragDirection && (absX > 8 || absY > 8)) {
            dragDirection = absX > absY ? 'horizontal' : 'vertical';
        }

        if (dragDirection === 'horizontal') {
            const xVal = dx * 0.85;
            const opacity = Math.max(0.35, 1 - Math.abs(xVal) / (window.innerWidth * 0.7));
            if (useGsapViewer()) {
                gsap.set(img, { x: xVal, opacity: opacity });
            } else {
                img.style.transform = `translateX(${xVal}px)`;
                img.style.opacity = opacity;
            }
        } else if (dragDirection === 'vertical') {
            // Downward drag dismisses; upward drag receives elastic resistance
            const yVal = dy > 0 ? dy * 0.85 : dy * 0.25;
            const imgOpacity = Math.max(0.3, 1 - Math.max(0, yVal) / (window.innerHeight * 0.6));
            const backdropOpacity = Math.max(0.2, 1 - Math.max(0, yVal) / (window.innerHeight * 0.75));

            if (useGsapViewer()) {
                gsap.set(img, { y: yVal, opacity: imgOpacity });
                gsap.set(lb, { opacity: backdropOpacity });
            } else {
                img.style.transform = `translateY(${yVal}px)`;
                img.style.opacity = imgOpacity;
                lb.style.opacity = backdropOpacity;
            }
        }
    }, { passive: true });

    lb.addEventListener('touchend', e => {
        if (!isDragging) return;
        isDragging = false;

        const img = document.getElementById('lightbox-img');
        if (!img) return;

        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        const elapsed = Date.now() - startTime;
        const absX = Math.abs(dx);
        const isFlickX = elapsed < 300 && absX > 35;
        const isFlickY = elapsed < 300 && dy > 40;

        if (dragDirection === 'horizontal') {
            if (absX > 60 || isFlickX) {
                const targetX = dx < 0 ? -window.innerWidth * 0.85 : window.innerWidth * 0.85;
                if (useGsapViewer()) {
                    gsap.to(img, {
                        x: targetX,
                        opacity: 0,
                        duration: 0.18,
                        ease: 'power2.in',
                        onComplete: () => {
                            swipeTriggered = true;
                            if (dx < 0) {
                                nextImage();
                            } else {
                                prevImage();
                            }
                        }
                    });
                } else {
                    animateViewer(img, [
                        { transform: img.style.transform, opacity: img.style.opacity },
                        { transform: `translateX(${targetX}px)`, opacity: 0 }
                    ], 120, () => {
                        if (dx < 0) nextImage();
                        else prevImage();
                    });
                }
            } else {
                if (useGsapViewer()) {
                    gsap.to(img, {
                        x: 0,
                        opacity: 1,
                        duration: 0.25,
                        ease: 'power2.out'
                    });
                } else {
                    settleViewerDrag(img, lb);
                }
            }
        } else if (dragDirection === 'vertical') {
            // Dismiss triggered on downward pull past 80px or quick downward flick
            if (dy > 80 || isFlickY) {
                const targetY = window.innerHeight * 0.75;
                if (useGsapViewer()) {
                    gsap.to(img, {
                        y: targetY,
                        opacity: 0,
                        duration: 0.22,
                        ease: 'power2.in'
                    });
                    gsap.to(lb, {
                        opacity: 0,
                        duration: 0.22,
                        ease: 'power2.in',
                        onComplete: () => {
                            closeLightbox(true);
                        }
                    });
                } else {
                    closeLightbox();
                }
            } else {
                // Snap back if dismissed threshold not reached
                if (useGsapViewer()) {
                    gsap.to(img, {
                        y: 0,
                        opacity: 1,
                        duration: 0.25,
                        ease: 'power2.out'
                    });
                    gsap.to(lb, {
                        opacity: 1,
                        duration: 0.25,
                        ease: 'power2.out'
                    });
                } else {
                    settleViewerDrag(img, lb);
                }
            }
        }

        dragDirection = null;
    }, { passive: true });
}

/**
 * Shared GSAP Animation Helpers
 */
function revealOnScroll(elements, options = {}) {
    return;
    if (!window.ScrollTrigger) return;

    gsap.utils.toArray(elements).forEach(el => {
        gsap.fromTo(el,
            { y: options.y || 30, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: options.duration || 0.8,
                ease: options.ease || 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: options.start || 'top 85%',
                    once: true
                }
            }
        );
    });
}

/**
 * ============================================================================
 * REAL-TIME PORTFOLIO LIKES SYSTEM (MONGODB & VERCEL SERVERLESS BACKEND)
 * ============================================================================
 */
let portfolioLikes = {};
let portfolioViews = {};
const LIKES_API_URL = '/api/likes';
const VIEWS_API_URL = '/api/views';

// Local file:// viewing has no backend (fetch to /api/* is blocked by the browser).
// Skip API calls unless the page is actually served over http(s), so the console stays clean.
const isHttpContext = () => (location.protocol === 'http:' || location.protocol === 'https:');

// Load all items counts and views on launch
async function loadPortfolioLikes() {
    if (!isHttpContext()) return;
    try {
        const [likesRes, viewsRes] = await Promise.all([
            fetch(LIKES_API_URL),
            fetch(VIEWS_API_URL).catch(() => null)
        ]);
        if (likesRes && likesRes.ok) {
            portfolioLikes = await likesRes.json();
        }
        if (viewsRes && viewsRes.ok) {
            portfolioViews = await viewsRes.json();
        }
        updateLightboxLikeUI();
        updateVideoLightboxLikeUI();
    } catch (e) {
        console.warn('Metrics sync unavailable.', e);
    }
}

const inFlightLikeRequests = new Set();
let fallbackVisitorSid = null;

function safeStorageGet(store, key) {
    try { return store.getItem(key); } catch { return null; }
}
function safeStorageSet(store, key, value) {
    try { store.setItem(key, value); } catch {}
}
function safeStorageRemove(store, key) {
    try { store.removeItem(key); } catch {}
}
function generateVisitorSessionId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return 'vs_' + window.crypto.randomUUID();
    }
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return 'vs_' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    }
    return 'vs_' + Date.now().toString(36);
}

// Track unique image/video view per session
async function trackImageView(itemId) {
    if (!itemId || !isHttpContext()) return;
    const sessionKey = 'viewed_' + itemId;
    if (safeStorageGet(sessionStorage, sessionKey) === 'true') {
        return; // Already counted this session
    }

    const hadPrevView = Object.prototype.hasOwnProperty.call(portfolioViews, itemId);
    const prevCount = portfolioViews[itemId];

    // Optimistic cache update
    safeStorageSet(sessionStorage, sessionKey, 'true');
    portfolioViews[itemId] = (portfolioViews[itemId] || 0) + 1;

    try {
        const res = await fetch(VIEWS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId })
        });
        if (!res.ok) throw new Error('Views update failed');
        const data = await res.json();
        portfolioViews[itemId] = data.count;
    } catch (e) {
        safeStorageRemove(sessionStorage, sessionKey);
        if (hadPrevView) portfolioViews[itemId] = prevCount;
        else delete portfolioViews[itemId];
        console.error('Metrics sync unavailable.', e);
    }
}

/**
 * ============================================================================
 * REAL-TIME VISITOR & PAGE TRAFFIC TRACKER
 * ============================================================================
 */
async function initVisitorTracking() {
    // Avoid tracking within the admin panel or admin endpoints
    const path = window.location.pathname || '/';
    if (path.toLowerCase().includes('/admin') || path.toLowerCase().includes('/api/admin')) {
        return;
    }
    if (!isHttpContext()) return;

    let sid = safeStorageGet(sessionStorage, 'vs_sid') || fallbackVisitorSid;
    if (!sid) {
        sid = generateVisitorSessionId();
        fallbackVisitorSid = sid;
        safeStorageSet(sessionStorage, 'vs_sid', sid);
    }

    const payload = {
        session_id: sid,
        page_url: path || '/',
        page_title: document.title || 'JC Niñonuevo Portfolio',
        referrer: document.referrer || 'Direct / Bookmark',
        screen_resolution: (window.screen ? `${window.screen.width}x${window.screen.height}` : 'Unknown')
    };

    try {
        await fetch('/api/track_visitor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            keepalive: true
        });
    } catch (e) {}
}

// Observe and automatically intercept Vercel/HTML5 video lightboxes
function initVideoLightboxObserver() {
    const videoLightbox = document.getElementById('video-lightbox');
    if (!videoLightbox) return;

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === 'class') {
                const isHidden = videoLightbox.classList.contains('hidden');
                if (!isHidden) {
                    // Extract YouTube ID dynamically
                    const iframe = document.getElementById('video-iframe');
                    const src = iframe ? iframe.src : '';
                    if (src) {
                        const match = src.match(/\/embed\/([^/?]+)/);
                        const youtubeId = match ? match[1] : '';
                        if (youtubeId) {
                            window.activeVideoId = youtubeId;
                            updateVideoLightboxLikeUI();
                            // Track unique views
                            trackImageView(youtubeId);
                        }
                    }
                }
            }
        });
    });

    observer.observe(videoLightbox, { attributes: true });
}

// Sync photo likes to the glassmorphic lightbox UI
function updateLightboxLikeUI() {
    const countSpan = document.getElementById('lightbox-like-count');
    const icon = document.getElementById('lightbox-like-icon');
    if (!countSpan || !icon) return;

    const p = currentGallery[currentIndex];
    if (!p || !p.base) return;

    const photoId = p.base;
    const likes = portfolioLikes[photoId] || 0;
    countSpan.textContent = likes;

    const hasLiked = safeStorageGet(localStorage, 'liked_' + photoId) === 'true';
    if (hasLiked) {
        icon.classList.remove('text-white');
        icon.classList.add('text-red-500', 'fill-current');
    } else {
        icon.classList.remove('text-red-500', 'fill-current');
        icon.classList.add('text-white');
    }
}

// Sync video likes to the video lightbox UI
function updateVideoLightboxLikeUI() {
    const countSpan = document.getElementById('video-like-count');
    const icon = document.getElementById('video-like-icon');
    if (!countSpan || !icon || !window.activeVideoId) return;

    const videoId = window.activeVideoId;
    const likes = portfolioLikes[videoId] || 0;
    countSpan.textContent = likes;

    const hasLiked = safeStorageGet(localStorage, 'liked_' + videoId) === 'true';
    if (hasLiked) {
        icon.classList.remove('text-white');
        icon.classList.add('text-red-500', 'fill-current');
    } else {
        icon.classList.remove('text-red-500', 'fill-current');
        icon.classList.add('text-white');
    }
}

// Toggle likes for active photo
async function toggleImageLike() {
    const p = currentGallery[currentIndex];
    if (!p || !p.base) return;

    const photoId = p.base;
    if (inFlightLikeRequests.has(photoId)) return;

    const storageKey = 'liked_' + photoId;
    const hasLiked = safeStorageGet(localStorage, storageKey) === 'true';
    const hadPrevCount = Object.prototype.hasOwnProperty.call(portfolioLikes, photoId);
    const prevCount = portfolioLikes[photoId];

    // Fast Optimistic UI render
    if (hasLiked) {
        safeStorageRemove(localStorage, storageKey);
        portfolioLikes[photoId] = Math.max(0, (portfolioLikes[photoId] || 1) - 1);
    } else {
        safeStorageSet(localStorage, storageKey, 'true');
        portfolioLikes[photoId] = (portfolioLikes[photoId] || 0) + 1;
    }
    updateLightboxLikeUI();
    window.dispatchEvent(new Event('photo-likes-changed'));

    if (!isHttpContext()) return;
    inFlightLikeRequests.add(photoId);
    try {
        const res = await fetch(LIKES_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId: photoId, decrement: hasLiked })
        });
        if (!res.ok) throw new Error('Like sync failed');
        const data = await res.json();
        portfolioLikes[photoId] = data.count;
        updateLightboxLikeUI();
    } catch (e) {
        if (hasLiked) safeStorageSet(localStorage, storageKey, 'true');
        else safeStorageRemove(localStorage, storageKey);
        if (hadPrevCount) portfolioLikes[photoId] = prevCount;
        else delete portfolioLikes[photoId];
        updateLightboxLikeUI();
        window.dispatchEvent(new Event('photo-likes-changed'));
        console.error('Metrics sync unavailable.', e);
    } finally {
        inFlightLikeRequests.delete(photoId);
    }
}

// Toggle likes for active video
async function toggleVideoLike() {
    if (!window.activeVideoId) return;

    const videoId = window.activeVideoId;
    if (inFlightLikeRequests.has(videoId)) return;

    const storageKey = 'liked_' + videoId;
    const hasLiked = safeStorageGet(localStorage, storageKey) === 'true';
    const hadPrevCount = Object.prototype.hasOwnProperty.call(portfolioLikes, videoId);
    const prevCount = portfolioLikes[videoId];

    // Fast Optimistic UI render
    if (hasLiked) {
        safeStorageRemove(localStorage, storageKey);
        portfolioLikes[videoId] = Math.max(0, (portfolioLikes[videoId] || 1) - 1);
    } else {
        safeStorageSet(localStorage, storageKey, 'true');
        portfolioLikes[videoId] = (portfolioLikes[videoId] || 0) + 1;
    }
    updateVideoLightboxLikeUI();

    if (!isHttpContext()) return;
    inFlightLikeRequests.add(videoId);
    try {
        const res = await fetch(LIKES_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId: videoId, decrement: hasLiked })
        });
        if (!res.ok) throw new Error('Like sync failed');
        const data = await res.json();
        portfolioLikes[videoId] = data.count;
        updateVideoLightboxLikeUI();
    } catch (e) {
        if (hasLiked) safeStorageSet(localStorage, storageKey, 'true');
        else safeStorageRemove(localStorage, storageKey);
        if (hadPrevCount) portfolioLikes[videoId] = prevCount;
        else delete portfolioLikes[videoId];
        updateVideoLightboxLikeUI();
        console.error('Metrics sync unavailable.', e);
    } finally {
        inFlightLikeRequests.delete(videoId);
    }
}

// ── Default YouTube Lightbox Controller ──
let lastFocusedVideoElement = null;

function openVideoLightbox(src, title, triggerEl) {
    lastFocusedVideoElement = triggerEl || document.activeElement;
    const lb = document.getElementById('video-lightbox');
    const container = document.getElementById('video-player-container');
    const titleEl = document.getElementById('video-title');
    const iframe = document.getElementById('video-iframe');
    if (!lb) return;

    // Extract YouTube ID dynamically
    const match = src.match(/\/embed\/([^/?]+)/);
    const youtubeId = match ? match[1] : '';
    if (!youtubeId) return;

    window.activeVideoId = youtubeId;
    if (titleEl) titleEl.textContent = title;

    // Set iframe src to use YouTube's default player with default controls
    if (iframe) {
        iframe.src = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&controls=1`;
    }

    // Show Lightbox Modal
    lb.classList.remove('hidden');
    lb.classList.add('flex');
    lb.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    // Focus close button only when opened via keyboard; otherwise focus the dialog container
    focusLightboxModal(lb, '.video-lightbox__close', triggerEl);

    // Isolate background for assistive tech
    const mainContent = document.getElementById('main-content');
    if (mainContent) mainContent.setAttribute('inert', '');
    const mainNav = document.getElementById('main-nav');
    if (mainNav) mainNav.setAttribute('inert', '');

    updateVideoLightboxLikeUI();
    trackImageView(youtubeId);

    // Close on background click
    if (!lb.dataset.clickListenerAttached) {
        lb.addEventListener('click', e => {
            if (e.target === lb) closeVideoLightbox();
        });
        lb.dataset.clickListenerAttached = "true";
    }

    if (useGsapViewer()) {
        gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
        gsap.fromTo(container, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'power3.out' });
    } else {
        animateViewer(lb, [{ opacity: 0 }, { opacity: 1 }], 180);
    }
}

function closeVideoLightbox() {
    const lb = document.getElementById('video-lightbox');
    const iframe = document.getElementById('video-iframe');
    if (!lb) return;

    // Reset iframe src to stop the video playback
    if (iframe) {
        iframe.src = '';
    }

    const restorePage = () => {
        lb.classList.add('hidden');
        lb.classList.remove('flex');
        lb.setAttribute('hidden', '');
        document.body.style.overflow = '';

        // Restore background content
        const mainContent = document.getElementById('main-content');
        if (mainContent) mainContent.removeAttribute('inert');
        const mainNav = document.getElementById('main-nav');
        if (mainNav) mainNav.removeAttribute('inert');

        // Restore focus to triggering element
        if (lastFocusedVideoElement && typeof lastFocusedVideoElement.focus === 'function') {
            lastFocusedVideoElement.focus();
        }
    };

    if (useGsapViewer()) {
        gsap.to(lb, {
            opacity: 0,
            duration: 0.25,
            ease: 'power2.in',
            onComplete: restorePage
        });
    } else {
        animateViewer(lb, [{ opacity: 1 }, { opacity: 0 }], 150, restorePage);
    }
}

// Global Keyboard bindings for video lightbox
document.addEventListener('keydown', e => {
    const lb = document.getElementById('video-lightbox');
    if (!lb || lb.classList.contains('hidden')) return;

    if (e.key === 'Escape') {
        closeVideoLightbox();
    }
    if (e.key === 'Tab') {
        trapFocus(lb, e);
    }
});

// Export handlers to window for HTML inline access
window.toggleImageLike = toggleImageLike;
window.toggleVideoLike = toggleVideoLike;
window.openVideoLightbox = openVideoLightbox;
window.closeVideoLightbox = closeVideoLightbox;
window.applyGlobalSettings = applyGlobalSettings;

/**
 * Dynamic Global Settings & Customizations Injection
 */
function applyGlobalSettings() {
    if (!window.galleryData || !window.galleryData.settings) return;
    const settings = window.galleryData.settings;

    // 1. Maintenance Mode
    if (settings.app && settings.app.maintenanceMode) {
        // Prevent layout flash and show full-screen overlay without HTML interpolation
        const maintenanceOverlay = document.createElement('div');
        maintenanceOverlay.id = 'maintenance-overlay';
        maintenanceOverlay.className = 'fixed inset-0 z-[99999] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6 text-center select-none';

        const card = document.createElement('div');
        card.className = 'max-w-md p-10 rounded-2xl border border-white/10 bg-white/[0.01] shadow-2xl flex flex-col items-center space-y-6';

        const monogram = document.createElement('div');
        monogram.className = 'w-16 h-16 rounded-full border border-white/20 flex items-center justify-center bg-white/5 text-white font-bold text-lg animate-pulse';
        monogram.textContent = 'JN';

        const copy = document.createElement('div');
        const heading = document.createElement('h2');
        heading.className = 'text-2xl font-bold tracking-tight text-white';
        heading.textContent = 'Undergoing Maintenance';
        const message = document.createElement('p');
        message.className = 'text-sm text-text-muted mt-2';
        message.textContent = 'JC is currently updating and expanding his galleries. Please come back shortly!';
        copy.append(heading, message);

        const safeHttpUrl = (value) => {
            if (typeof value !== 'string') return '';
            try {
                const parsed = new URL(value);
                return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
            } catch {
                return '';
            }
        };
        const safeEmail = (value) => {
            if (typeof value !== 'string') return '';
            const trimmed = value.trim();
            return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(trimmed) ? trimmed : '';
        };

        const socialLinks = [];
        const fbUrl = safeHttpUrl(settings.socials?.facebook);
        if (fbUrl) socialLinks.push({ label: 'Facebook', href: fbUrl, external: true });
        const igUrl = safeHttpUrl(settings.socials?.instagram);
        if (igUrl) socialLinks.push({ label: 'Instagram', href: igUrl, external: true });
        const emailAddr = safeEmail(settings.socials?.email);
        if (emailAddr) socialLinks.push({ label: 'Email', href: 'mailto:' + emailAddr, external: false });

        card.append(monogram, copy);
        if (socialLinks.length) {
            const divider = document.createElement('div');
            divider.className = 'h-[1px] bg-white/10 w-full';
            const linksRow = document.createElement('div');
            linksRow.className = 'flex gap-4';
            socialLinks.forEach((item, idx) => {
                if (idx > 0) {
                    const sep = document.createElement('span');
                    sep.className = 'text-white/20';
                    sep.textContent = '•';
                    linksRow.appendChild(sep);
                }
                const a = document.createElement('a');
                a.href = item.href;
                a.className = 'text-xs font-bold text-white hover:underline';
                a.textContent = item.label;
                if (item.external) {
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                }
                linksRow.appendChild(a);
            });
            card.append(divider, linksRow);
        }

        maintenanceOverlay.appendChild(card);
        document.body.appendChild(maintenanceOverlay);
        document.body.style.overflow = 'hidden';
        return; // Halt other dynamics since site is in maintenance
    }

    // 2. Dynamic SEO & Metadata Injections
    if (settings.seo) {
        const seoTitle = String(settings.seo.title || '').replace(/\s*\|\s*/g, ' - ');
        // Only override the <title> on the homepage; subpages keep their own per-page titles
        const path = (window.location.pathname.split('/').pop() || 'index.html');
        const norm = path.replace(/\.html$/, '');
        const isHome = (norm === 'index' || norm === '');
        if (settings.seo.title && isHome) {
            document.title = seoTitle;
        }
        if (settings.seo.description) {
            let descEl = document.querySelector('meta[name="description"]');
            if (!descEl) {
                descEl = document.createElement('meta');
                descEl.name = 'description';
                document.head.appendChild(descEl);
            }
            descEl.content = settings.seo.description;

            // Update Open Graph and Twitter metatags if present
            const ogDesc = document.querySelector('meta[property="og:description"]');
            if (ogDesc) ogDesc.content = settings.seo.description;
            const twDesc = document.querySelector('meta[name="twitter:description"]');
            if (twDesc) twDesc.content = settings.seo.description;
        }
        if (settings.seo.keywords) {
            let keyEl = document.querySelector('meta[name="keywords"]');
            if (!keyEl) {
                keyEl = document.createElement('meta');
                keyEl.name = 'keywords';
                document.head.appendChild(keyEl);
            }
            keyEl.content = settings.seo.keywords;
        }
        if (settings.seo.title && isHome) {
            const ogTitle = document.querySelector('meta[property="og:title"]');
            if (ogTitle) ogTitle.content = seoTitle;
            const twTitle = document.querySelector('meta[name="twitter:title"]');
            if (twTitle) twTitle.content = seoTitle;
        }
    }

    // 3. Dynamic Accent Colors Integration
    if (settings.app && settings.app.accentColor && settings.app.accentColor !== 'default') {
        let hex = '#ffffff';
        const colorName = settings.app.accentColor;
        if (colorName === 'emerald') hex = '#10b981';
        else if (colorName === 'violet') hex = '#8b5cf6';
        else if (colorName === 'gold') hex = '#f59e0b';

        const customCss = `
            :root {
                --accent: ${hex} !important;
            }
            /* Smooth overrides for dynamic items */
            .active, .nav-link.active, .nav-link.active::after {
                color: var(--accent) !important;
            }
            .contact-link:hover, .service-card:hover {
                border-color: var(--accent) !important;
            }
            .glow-hover:hover {
                box-shadow: 0 0 25px rgba(${hex.match(/\w\w/g).map(x => parseInt(x, 16)).join(', ')}, 0.2) !important;
            }
            /* Override custom buttons or accents styled via inline white colors */
            .bg-accent, [onclick*="scrollIntoView"] .w-10 {
                border-color: var(--accent) !important;
            }
        `;
        let styleEl = document.getElementById('dynamic-accent-style');
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = 'dynamic-accent-style';
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = customCss;
    }

    // 4. Dynamic About Profile Bio & Camera Kit
    if (settings.about) {
        const bioEl = document.getElementById('about-bio');
        if (bioEl) bioEl.textContent = settings.about.bio;

        const kitBody = document.getElementById('about-kit-body');
        if (kitBody) kitBody.textContent = settings.about.kitBody;

        const kitPrimes = document.getElementById('about-kit-primes');
        if (kitPrimes) kitPrimes.textContent = settings.about.kitPrimes;

        const kitZooms = document.getElementById('about-kit-zooms');
        if (kitZooms) kitZooms.textContent = settings.about.kitZooms;

        const workPhoto = document.getElementById('about-work-photo');
        if (workPhoto) workPhoto.textContent = settings.about.workPhoto;

        const workVideo = document.getElementById('about-work-video');
        if (workVideo) workVideo.textContent = settings.about.workVideo;

        const workMachine = document.getElementById('about-work-machine');
        if (workMachine) workMachine.textContent = settings.about.workMachine;
    }

    // 5. Dynamic Social Icons & Email Addresses
    if (settings.socials) {
        document.querySelectorAll('a[href*="facebook.com"]').forEach(link => {
            if (settings.socials.facebook) link.href = settings.socials.facebook;
        });

        document.querySelectorAll('a[href*="instagram.com"]').forEach(link => {
            if (settings.socials.instagram) link.href = settings.socials.instagram;
        });

        const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
        emailLinks.forEach(link => {
            if (settings.socials.email) {
                link.href = 'mailto:' + settings.socials.email;
                if (link.hasAttribute('data-footer-email')) link.textContent = settings.socials.email;
            }
        });
    }
}

window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;
window.prevImage = prevImage;
window.nextImage = nextImage;
if (typeof openVideoLightbox !== 'undefined') window.openVideoLightbox = openVideoLightbox;
if (typeof closeVideoLightbox !== 'undefined') window.closeVideoLightbox = closeVideoLightbox;
window.initPortfolioApp = initPortfolioApp;

// Run initialization once all templates, state, and functions are declared
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortfolioApp);
} else {
    initPortfolioApp();
}
