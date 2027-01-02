/* Shared client behavior for ojt.jcnino.dev */
(function () {
  const STORAGE_KEY = 'usls_ojt_checklist_v1';
  const META_KEY = 'usls_ojt_sync_meta_v1';
  const SYNC_KEY_STORAGE = 'usls_ojt_sync_key_v1';
  const API_ENDPOINT = '/api/ojt-progress';
  const DEFAULT_SYNC_KEY = 'jc';

  // --- Toast notification ---
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('ojt-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ojt-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // --- Mobile drawer ---
  const menuBtn = document.querySelector('.menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    function setDrawer(open) {
      drawer.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    menuBtn.addEventListener('click', () => {
      setDrawer(!drawer.classList.contains('open'));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        setDrawer(false);
        menuBtn.focus();
      }
    });
  }

  // --- Persistent checklists (localStorage + MongoDB cloud sync) ---
  function getSyncKey() {
    try {
      const k = (localStorage.getItem(SYNC_KEY_STORAGE) || DEFAULT_SYNC_KEY).trim().toLowerCase();
      return /^[a-z0-9_-]{2,32}$/.test(k) ? k : DEFAULT_SYNC_KEY;
    } catch {
      return DEFAULT_SYNC_KEY;
    }
  }
  function setSyncKey(raw) {
    const k = String(raw || '').trim().toLowerCase();
    if (!/^[a-z0-9_-]{2,32}$/.test(k)) return null;
    try { localStorage.setItem(SYNC_KEY_STORAGE, k); } catch {}
    return k;
  }

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }
  function saveState(state, updatedAt) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(META_KEY, JSON.stringify({ updatedAt: updatedAt || new Date().toISOString() }));
    } catch {
      // Ignore storage quota errors
    }
  }
  function loadLocalUpdatedAt() {
    try {
      const meta = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      return meta.updatedAt || null;
    } catch {
      return null;
    }
  }

  // All canonical checklist IDs across the site so the home page progress bar is accurate
  const ALL_IDS = [
    'pre-orient', 'pre-fb', 'pre-choose', 'pre-loe', 'pre-app', 'pre-resume',
    'pre-consent', 'pre-med', 'pre-psych', 'pre-folder', 'pre-cdc', 'pre-dc', 'pre-scan',
    'out-loa', 'out-loi', 'out-notarized',
    'dep-enroll', 'dep-orient', 'dep-profile', 'dep-consent', 'dep-info',
    'dep-undertaking', 'dep-val-enroll', 'dep-dtr5', 'dep-plan', 'dep-sticker',
    'dep-dtr-feb', 'dep-dtr-mar', 'dep-dtr-apr', 'dep-dtr-may',
    'comp-journal', 'comp-insights', 'comp-sef', 'comp-pics', 'comp-eval',
    'comp-cert', 'comp-soft', 'comp-hard', 'comp-pass'
  ];

  function applyStateToCheckboxes(state) {
    document.querySelectorAll('input[type="checkbox"][data-check-id]').forEach((box) => {
      box.checked = Boolean(state[box.getAttribute('data-check-id')]);
    });
  }

  function setSyncStatus(mode, text) {
    document.querySelectorAll('[data-sync-text]').forEach((el) => {
      el.textContent = text;
    });
    document.querySelectorAll('[data-sync-dot]').forEach((dot) => {
      dot.classList.toggle('is-saving', mode === 'saving');
      dot.classList.toggle('is-local', mode === 'local');
    });
  }

  function updateChecklistCounts() {
    const state = loadState();

    document.querySelectorAll('[data-checklist-group]').forEach((group) => {
      const boxes = group.querySelectorAll('input[type="checkbox"][data-check-id]');
      let done = 0;
      boxes.forEach((b) => { if (b.checked) done++; });
      const label = group.querySelector('[data-checklist-count]');
      if (label) {
        label.textContent = `${done} of ${boxes.length} done`;
      }
    });

    const totalDone = ALL_IDS.filter((id) => Boolean(state[id])).length;
    const pct = Math.round((totalDone / ALL_IDS.length) * 100);
    document.querySelectorAll('[data-overall-count]').forEach((el) => {
      el.textContent = `${totalDone} / ${ALL_IDS.length} items (${pct}%)`;
    });
    document.querySelectorAll('[data-overall-bar]').forEach((el) => {
      el.style.width = `${pct}%`;
    });
  }

  let pushTimer = null;
  async function pushToCloud(nextState) {
    setSyncStatus('saving', 'Saving to MongoDB…');
    try {
      const res = await fetch(API_ENDPOINT, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: getSyncKey(), checked: nextState })
      });
      if (!res.ok) throw new Error('Sync HTTP ' + res.status);
      const data = await res.json();
      if (data.updatedAt) saveState(nextState, data.updatedAt);
      setSyncStatus('ok', `Synced (${getSyncKey()})`);
    } catch {
      setSyncStatus('local', 'Saved locally (offline)');
    }
  }

  function scheduleCloudPush(nextState) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => pushToCloud(nextState), 220);
  }

  async function pullFromCloud() {
    setSyncStatus('saving', 'Syncing…');
    try {
      const key = getSyncKey();
      const res = await fetch(`${API_ENDPOINT}?key=${encodeURIComponent(key)}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Sync HTTP ' + res.status);
      const data = await res.json();
      const remoteChecked = data.checked || {};
      const localChecked = loadState();
      const remoteHasData = Boolean(data.updatedAt);
      const localHasData = Object.keys(localChecked).length > 0;
      const localTs = loadLocalUpdatedAt();

      if (remoteHasData) {
        const remoteTime = new Date(data.updatedAt).getTime();
        const localTime = localTs ? new Date(localTs).getTime() : 0;
        if (!localHasData || remoteTime >= localTime) {
          saveState(remoteChecked, data.updatedAt);
          applyStateToCheckboxes(remoteChecked);
          updateChecklistCounts();
        } else {
          await pushToCloud(localChecked);
          return;
        }
      } else if (localHasData) {
        await pushToCloud(localChecked);
        return;
      }
      setSyncStatus('ok', `Synced (${key})`);
    } catch {
      setSyncStatus('local', 'Saved locally');
    }
  }

  const initialState = loadState();
  applyStateToCheckboxes(initialState);
  document.querySelectorAll('input[type="checkbox"][data-check-id]').forEach((box) => {
    box.addEventListener('change', () => {
      const id = box.getAttribute('data-check-id');
      const next = loadState();
      if (box.checked) next[id] = true;
      else delete next[id];
      saveState(next);
      updateChecklistCounts();
      scheduleCloudPush(next);
    });
  });

  document.querySelectorAll('[data-reset-checklist]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const scope = btn.getAttribute('data-reset-checklist');
      const next = loadState();
      if (scope === 'all') {
        ALL_IDS.forEach((id) => delete next[id]);
        document.querySelectorAll('input[type="checkbox"][data-check-id]').forEach((b) => { b.checked = false; });
      } else {
        const group = btn.closest('[data-checklist-group]');
        if (group) {
          group.querySelectorAll('input[type="checkbox"][data-check-id]').forEach((b) => {
            delete next[b.getAttribute('data-check-id')];
            b.checked = false;
          });
        }
      }
      saveState(next);
      updateChecklistCounts();
      scheduleCloudPush(next);
      showToast('Checklist cleared');
    });
  });

  document.querySelectorAll('[data-sync-key-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = getSyncKey();
      const input = window.prompt('Enter your sync code (2–32 letters/numbers, e.g. "jc"). Use the same code on your phone and laptop:', current);
      if (input === null) return;
      const valid = setSyncKey(input);
      if (!valid) {
        showToast('Use 2–32 letters, numbers, - or _');
        return;
      }
      showToast(`Sync code set to "${valid}"`);
      pullFromCloud();
    });
  });

  updateChecklistCounts();
  pullFromCloud();

  // --- Live PHT (Asia/Manila) time, CDC/clinic status, and deadline schedule ---
  const PHT_TZ = 'Asia/Manila';
  const SCHEDULE_EVENTS = [
    { id: 'med-1', start: '2026-11-18', end: '2026-11-24', title: 'Main Clinic Medical Cert (CTH, CoE, CAS)' },
    { id: 'med-2', start: '2026-11-25', end: '2026-12-02', title: 'Main Clinic Medical Cert (YAL-CBA & CCS)' },
    { id: 'ojt-start', start: '2027-01-04', end: '2027-01-04', title: 'First Day of OJT — LGU Bacolod (MITCS)' },
    { id: 'day5', start: '2027-01-08', end: '2027-01-08', title: 'Day-5 Deployment Docs Due (2.4.1–2.4.7)' },
    { id: 'exit-1', start: '2027-01-25', end: '2027-01-25', title: "Seniors' Exit Seminar (CAS & CEd)" },
    { id: 'exit-2', start: '2027-01-29', end: '2027-01-29', title: "Seniors' Exit Seminar (CCS & others)" },
    { id: 'dtr-feb', start: '2027-02-05', end: '2027-02-05', title: 'Monthly DTR & Activity Sheets (Feb)' },
    { id: 'dtr-mar', start: '2027-03-05', end: '2027-03-05', title: 'Monthly DTR & Activity Sheets (Mar)' },
    { id: 'jobfair-on', start: '2027-03-19', end: '2027-03-19', title: 'Job Fair (Onsite)' },
    { id: 'dtr-apr', start: '2027-04-02', end: '2027-04-02', title: 'Monthly DTR & Activity Sheets (Apr)' },
    { id: 'jobfair-vr', start: '2027-04-16', end: '2027-04-16', title: 'Job Fair (Virtual)' },
    { id: 'portfolio', start: '2027-04-30', end: '2027-04-30', title: 'Internship Portfolio Deadline' },
    { id: 'dtr-may', start: '2027-05-07', end: '2027-05-07', title: 'Monthly DTR & Activity Sheets (May)' }
  ];

  function getPHTParts(date) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: PHT_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(date);
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    const h = Number(map.hour) % 24;
    const m = Number(map.minute);
    const ymd = `${map.year}-${map.month}-${map.day}`;
    return { ymd, weekday: map.weekday, hour: h, minute: m, mins: h * 60 + m };
  }

  function dayDiff(fromYmd, toYmd) {
    const a = Date.parse(`${fromYmd}T00:00:00Z`);
    const b = Date.parse(`${toYmd}T00:00:00Z`);
    return Math.round((b - a) / 86400000);
  }

  function getCdcStatus(p) {
    const isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(p.weekday);
    if (!isWeekday) return { cls: 'is-closed', text: 'CDC Closed (weekend)' };
    if (p.mins >= 480 && p.mins < 690) return { cls: 'is-open', text: 'CDC Receiving (until 11:30 AM)' };
    if (p.mins >= 690 && p.mins < 810) return { cls: 'is-break', text: 'CDC Lunch break (Releasing 1:30 PM)' };
    if (p.mins >= 810 && p.mins < 1050) return { cls: 'is-open', text: 'CDC Releasing (until 5:30 PM)' };
    if (p.mins < 480) return { cls: 'is-closed', text: 'CDC Opens 8:00 AM (Receiving)' };
    return { cls: 'is-closed', text: 'CDC Closed (opens 8:00 AM)' };
  }

  function getClinicDoctors(p) {
    const isClinicDay = ['Mon', 'Tue', 'Wed', 'Thu'].includes(p.weekday);
    if (!isClinicDay) return { cls: 'is-closed', text: 'Clinic: Mon–Thu only' };
    const onDuty = [];
    if (p.mins >= 480 && p.mins < 840) onDuty.push('Doc Sam');
    if (p.mins >= 630 && p.mins < 810) onDuty.push('Doc Erika');
    if (p.mins >= 840 && p.mins < 990) onDuty.push('Doc Love');
    if (onDuty.length) return { cls: 'is-open', text: `Clinic on duty: ${onDuty.join(' & ')}` };
    return { cls: 'is-closed', text: 'Clinic: No doctor on duty' };
  }

  function renderLiveSchedule() {
    const now = new Date();
    const p = getPHTParts(now);
    const timeLabel = new Intl.DateTimeFormat('en-US', {
      timeZone: PHT_TZ,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(now) + ' PHT';

    const cdc = getCdcStatus(p);
    const clinic = getClinicDoctors(p);

    let nextEv = null;
    for (const ev of SCHEDULE_EVENTS) {
      if (ev.end >= p.ymd) {
        nextEv = ev;
        break;
      }
    }

    const nextText = nextEv
      ? (() => {
          const d = dayDiff(p.ymd, nextEv.start);
          const rel = d <= 0 ? (p.ymd <= nextEv.end ? 'Today' : 'Passed') : d === 1 ? 'Tomorrow' : `in ${d} days`;
          return { title: nextEv.title, rel, full: `Next: ${nextEv.title} (${rel})` };
        })()
      : { title: 'All A.Y. 2026–2027 dates passed', rel: 'Done', full: 'All listed A.Y. 2026–2027 dates have passed' };

    document.querySelectorAll('[data-live-clock]').forEach((el) => { el.textContent = timeLabel; });
    document.querySelectorAll('[data-cdc-status]').forEach((el) => { el.textContent = cdc.text; });
    document.querySelectorAll('[data-cdc-dot]').forEach((el) => { el.className = `live-dot ${cdc.cls}`; });
    document.querySelectorAll('[data-clinic-status]').forEach((el) => { el.textContent = clinic.text; });
    document.querySelectorAll('[data-clinic-dot]').forEach((el) => { el.className = `live-dot ${clinic.cls}`; });
    document.querySelectorAll('[data-next-event-title]').forEach((el) => { el.textContent = nextText.title; });
    document.querySelectorAll('[data-next-event-rel]').forEach((el) => { el.textContent = nextText.rel; });
    document.querySelectorAll('[data-next-event-full]').forEach((el) => { el.textContent = nextText.full; });

    // Annotate schedule table rows if present
    let foundNext = false;
    document.querySelectorAll('tr[data-start-date]').forEach((row) => {
      const start = row.getAttribute('data-start-date');
      const end = row.getAttribute('data-end-date') || start;
      const badge = row.querySelector('[data-row-countdown]');
      row.classList.remove('is-past', 'is-next');
      if (end < p.ymd) {
        row.classList.add('is-past');
        if (badge) { badge.textContent = 'Passed'; badge.className = 'countdown-badge is-past'; }
      } else if (start <= p.ymd && p.ymd <= end) {
        row.classList.add('is-next');
        foundNext = true;
        if (badge) { badge.textContent = 'Today'; badge.className = 'countdown-badge is-soon'; }
      } else {
        const d = dayDiff(p.ymd, start);
        if (!foundNext) {
          row.classList.add('is-next');
          foundNext = true;
          if (badge) { badge.textContent = d === 1 ? 'Next · Tomorrow' : `Next · in ${d}d`; badge.className = 'countdown-badge is-next'; }
        } else if (d <= 14) {
          if (badge) { badge.textContent = `in ${d}d`; badge.className = 'countdown-badge is-soon'; }
        } else if (badge) {
          badge.textContent = `in ${d}d`;
          badge.className = 'countdown-badge';
        }
      }
    });
  }

  // Inject compact live time & CDC status bar right under the header on every page
  const header = document.querySelector('.site-header');
  if (header && !document.getElementById('live-sched-bar')) {
    const bar = document.createElement('div');
    bar.id = 'live-sched-bar';
    bar.className = 'live-sched-bar';
    bar.innerHTML =
      '<div class="container live-sched-inner">' +
        '<div class="live-sched-group">' +
          '<span class="sched-status-label" data-live-clock></span>' +
          '<span class="sched-status-label"><span class="live-dot" data-cdc-dot aria-hidden="true"></span><span data-cdc-status></span></span>' +
          '<span class="sched-status-label"><span class="live-dot" data-clinic-dot aria-hidden="true"></span><span data-clinic-status></span></span>' +
        '</div>' +
        '<a href="schedule.html" class="sched-status-label" style="color:var(--brand);text-decoration:none;" data-next-event-full></a>' +
      '</div>';
    header.insertAdjacentElement('afterend', bar);
  }

  renderLiveSchedule();
  setInterval(renderLiveSchedule, 30000);

  // Hide-past toggle on schedule page
  const hidePastBtn = document.getElementById('toggle-past-dates');
  if (hidePastBtn) {
    let hiding = false;
    hidePastBtn.addEventListener('click', () => {
      hiding = !hiding;
      hidePastBtn.classList.toggle('active', hiding);
      hidePastBtn.textContent = hiding ? 'Show past dates' : 'Hide past dates';
      document.querySelectorAll('tr.is-past').forEach((r) => { r.hidden = hiding; });
    });
  }

  // --- Copy buttons ---
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(val);
        showToast('Copied to clipboard');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Copied to clipboard');
      }
    });
  });

  // --- Filter & search controller ---
  document.querySelectorAll('[data-filter-root]').forEach((root) => {
    const items = Array.from(root.querySelectorAll('[data-item]'));
    const buttons = Array.from(root.querySelectorAll('[data-filter]'));
    const search = root.querySelector('[data-search]');
    const empty = root.querySelector('[data-empty]');
    let activeFilter = 'all';

    function apply() {
      const q = (search ? search.value : '').trim().toLowerCase();
      let visible = 0;
      items.forEach((item) => {
        const cats = (item.getAttribute('data-category') || '').split(/\s+/);
        const text = item.textContent.toLowerCase();
        const okCat = activeFilter === 'all' || cats.includes(activeFilter);
        const okQ = !q || text.includes(q);
        const show = okCat && okQ;
        item.hidden = !show;
        if (show) visible++;
      });
      if (empty) empty.hidden = visible > 0;
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-filter');
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        apply();
      });
    });
    if (search) {
      search.addEventListener('input', apply);
    }
    apply();
  });

  // --- Lightbox for slides & inline preview images ---
  const lbTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  if (lbTriggers.length > 0) {
    let lb = document.getElementById('ojt-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'ojt-lightbox';
      lb.className = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Slide preview');
      lb.innerHTML =
        '<div class="lightbox-bar">' +
          '<div class="lightbox-title" id="lb-title"></div>' +
          '<div class="lightbox-actions">' +
            '<button type="button" class="lb-btn" id="lb-prev" aria-label="Previous slide">Prev</button>' +
            '<button type="button" class="lb-btn" id="lb-next" aria-label="Next slide">Next</button>' +
            '<button type="button" class="lb-btn" id="lb-close" aria-label="Close preview">Close</button>' +
          '</div>' +
        '</div>' +
        '<img id="lb-img" alt="" />';
      document.body.appendChild(lb);
    }
    const lbImg = document.getElementById('lb-img');
    const lbTitle = document.getElementById('lb-title');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    const lbClose = document.getElementById('lb-close');
    let currentIndex = 0;

    function getVisibleTriggers() {
      return lbTriggers.filter((el) => !el.hidden);
    }

    function openAt(idx) {
      const list = getVisibleTriggers();
      if (!list.length) return;
      currentIndex = ((idx % list.length) + list.length) % list.length;
      const el = list[currentIndex];
      lbImg.src = el.getAttribute('data-lightbox-src');
      const title = el.getAttribute('data-lightbox-title') || '';
      lbImg.alt = title;
      lbTitle.textContent = `${title} (${currentIndex + 1} / ${list.length})`;
      const single = list.length <= 1;
      lbPrev.hidden = single;
      lbNext.hidden = single;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    }

    function closeLb() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    lbTriggers.forEach((el) => {
      el.addEventListener('click', () => {
        const list = getVisibleTriggers();
        openAt(list.indexOf(el));
      });
    });

    lbPrev.addEventListener('click', () => openAt(currentIndex - 1));
    lbNext.addEventListener('click', () => openAt(currentIndex + 1));
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') openAt(currentIndex - 1);
      if (e.key === 'ArrowRight') openAt(currentIndex + 1);
    });
  }

  // --- Client-side ICS calendar download ---
  const icsBtn = document.getElementById('download-ics');
  if (icsBtn) {
    icsBtn.addEventListener('click', () => {
      const events = [
        { uid: 'med-1@ojt.jcnino.dev', start: '20261118', end: '20261125', summary: 'USLS Clinic Medical Certificate (CTH, CoE, CAS)', desc: 'University Main Clinic schedule (Mon-Thu). Doc Sam 8AM-2PM, Doc Erika 10:30AM-1:30PM, Doc Love 2PM-4:30PM.' },
        { uid: 'med-2@ojt.jcnino.dev', start: '20261125', end: '20261203', summary: 'USLS Clinic Medical Certificate (YAL-CBA & CCS)', desc: 'University Main Clinic schedule (Mon-Thu). Doc Sam 8AM-2PM, Doc Erika 10:30AM-1:30PM, Doc Love 2PM-4:30PM.' },
        { uid: 'exit-1@ojt.jcnino.dev', start: '20270125', end: '20270126', summary: "Seniors' Exit Seminar (CAS & CEd)", desc: 'Clearance requirement — failure to attend will result in deficiency in AIMS.' },
        { uid: 'exit-2@ojt.jcnino.dev', start: '20270129', end: '20270130', summary: "Seniors' Exit Seminar (CBA, CCS, CoE, CTH, CoN)", desc: 'Clearance requirement — failure to attend will result in deficiency in AIMS.' },
        { uid: 'dtr-feb@ojt.jcnino.dev', start: '20270205', end: '20270206', summary: 'OJT Monthly DTR & Activity Sheets Submission (Feb)', desc: '1st Friday of the Month — upload to Google Drive and keep original copy.' },
        { uid: 'dtr-mar@ojt.jcnino.dev', start: '20270305', end: '20270306', summary: 'OJT Monthly DTR & Activity Sheets Submission (Mar)', desc: '1st Friday of the Month — upload to Google Drive and keep original copy.' },
        { uid: 'jobfair-on@ojt.jcnino.dev', start: '20270319', end: '20270320', summary: 'USLS Job Fair (Onsite)', desc: 'Clearance requirement — hosted by USLS Career Development Centre.' },
        { uid: 'dtr-apr@ojt.jcnino.dev', start: '20270402', end: '20270403', summary: 'OJT Monthly DTR & Activity Sheets Submission (Apr)', desc: '1st Friday of the Month — upload to Google Drive and keep original copy.' },
        { uid: 'jobfair-vr@ojt.jcnino.dev', start: '20270416', end: '20270417', summary: 'USLS Job Fair (Virtual)', desc: 'Hosted by USLS Career Development Centre.' },
        { uid: 'portfolio@ojt.jcnino.dev', start: '20270430', end: '20270501', summary: 'OJT Internship Portfolio Deadline (Softcopy & Hardcopy)', desc: '2nd Sem A.Y. 2026-2027 deadline. Hardbound: white cover with green font via Upress, then pass to CDC office.' },
        { uid: 'dtr-may@ojt.jcnino.dev', start: '20270507', end: '20270508', summary: 'OJT Monthly DTR & Activity Sheets Submission (May)', desc: '1st Friday of the Month — upload to Google Drive and keep original copy.' }
      ];
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//USLS OJT Guide//ojt.jcnino.dev//EN',
        'CALSCALE:GREGORIAN',
        'X-WR-CALNAME:USLS OJT 2026-2027 Deadlines'
      ];
      events.forEach((ev) => {
        lines.push(
          'BEGIN:VEVENT',
          `UID:${ev.uid}`,
          `DTSTART;VALUE=DATE:${ev.start}`,
          `DTEND;VALUE=DATE:${ev.end}`,
          `SUMMARY:${ev.summary}`,
          `DESCRIPTION:${ev.desc}`,
          'END:VEVENT'
        );
      });
      lines.push('END:VCALENDAR');
      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'usls-ojt-2026-2027.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Calendar (.ics) downloaded');
    });
  }
})();
