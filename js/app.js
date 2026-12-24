/* UYAP Classic Desktop Interactive Simulator — 657.com.tr
 * %100 sentetik eğitim verisi, offline/localStorage kalıcılık, XSS-safe DOM üretimi. */
(function () {
  'use strict';

  const SEED = window.UYAP_SEED;
  const STORE_KEY = 'uyap_sim_state_v1';
  const collator = new Intl.Collator('tr-TR', { numeric: true, sensitivity: 'base' });
  const fmtMoney = (n) => Number(n || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.cases) && Array.isArray(parsed.workItems)) return parsed;
      }
    } catch (_) {}
    return freshState();
  }

  function freshState() {
    return {
      unit: clone(SEED.UNIT_DEFAULT),
      cases: clone(SEED.CASES),
      workItems: clone(SEED.WORK_ITEMS),
      pttRecords: clone(SEED.PTT_RECORDS),
      hearings: clone(SEED.HEARINGS),
      activeCaseId: '2026/1',
      workFolder: 'tumu',
      workPrioFilter: '',
      workSearch: '',
      selectedWorkId: SEED.WORK_ITEMS[0].id,
      selectedPttId: SEED.PTT_RECORDS[0].id,
      pttCaseFilter: '2026/1',
      pttStatusFilter: 'ALL',
      pttBarcodeSearch: '',
      pttQueriedIds: [],
      pttSelectedIds: [],
      pttCostDateByCase: {},
      questsDone: {},
      theme: 'classic',
      largeFont: false,
      openTabs: ['is_listesi', 'dosya_detay', 'ptt'],
      activeTab: 'is_listesi',
      nextSeq: 200
    };
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- Classic SVG Icons ----------
  const ICONS = {
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#2563eb" stroke="#1e3a8a" stroke-width="1"/><text x="12" y="17" text-anchor="middle" fill="#fff" font-size="14" font-weight="700" font-family="Arial">?</text></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#9ca3af" stroke-width="4" stroke-linecap="round"/></svg>',
    calc: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2" fill="#e5e7eb" stroke="#475569"/><rect x="6" y="5" width="12" height="4" fill="#cbd5e1" stroke="#64748b" stroke-width="0.6"/><path d="M7 12h2M11 12h2M15 12h2M7 15h2M11 15h2M15 15h2M7 18h2M11 18h6" stroke="#334155" stroke-width="1.6"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" fill="#fff" stroke="#334155"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16" stroke="#2563eb" stroke-width="1.1"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" fill="#fff" stroke="#475569"/><rect x="3" y="5" width="18" height="5" fill="#dc2626"/><text x="12" y="17" text-anchor="middle" fill="#1e293b" font-size="9" font-weight="700">21</text></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 00-6 6v5l-2 3h16l-2-3V9a6 6 0 00-6-6z" fill="#facc15" stroke="#a16207" stroke-width="1.2"/><circle cx="12" cy="19" r="2" fill="#a16207"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M5 3h14v18H5z" fill="#fef3c7" stroke="#b45309"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#92400e" stroke-width="1.4"/></svg>',
    folder: '<svg viewBox="0 0 24 24"><path d="M3 6h7l2 2h9v11H3z" fill="#fbbf24" stroke="#b45309" stroke-width="1.1"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" fill="#e0f2fe" stroke="#1d4ed8" stroke-width="2"/><path d="M15.2 15.2L20 20" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></svg>',
    tree: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" fill="#dbeafe" stroke="#1d4ed8"/><path d="M7 8h10M10 12h7M10 16h7" stroke="#1e40af" stroke-width="1.4"/></svg>',
    print: '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="5" fill="#fff" stroke="#475569"/><rect x="3" y="8" width="18" height="8" rx="1" fill="#cbd5e1" stroke="#475569"/><rect x="6" y="13" width="12" height="8" fill="#fff" stroke="#475569"/></svg>',
    mailIn: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" fill="#fef08a" stroke="#ca8a04" stroke-width="1.2"/><path d="M3 6l9 7 9-7" fill="none" stroke="#a16207" stroke-width="1.3"/></svg>',
    mailOut: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="11" fill="#fde68a" stroke="#b45309"/><path d="M12 13V3m0 0l-3 3m3-3l3 3" stroke="#16a34a" stroke-width="2" fill="none"/></svg>',
    docNew: '<svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5z" fill="#fff" stroke="#1d4ed8"/><path d="M8 10h8M8 14h8M8 18h5" stroke="#1e40af" stroke-width="1.3"/></svg>',
    approve: '<svg viewBox="0 0 24 24"><path d="M4 12.5l5 5 11-11" fill="none" stroke="#16a34a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#475569"/><path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" fill="#1e293b"/></svg>',
    screen: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" fill="#60a5fa" stroke="#1e3a8a"/><path d="M8 20h8M12 17v3" stroke="#475569" stroke-width="2"/></svg>',
    ribbon: '<svg viewBox="0 0 16 16" width="14" height="14" aria-label="Öncelikli"><circle cx="8" cy="6" r="4" fill="#facc15" stroke="#dc2626" stroke-width="1.3"/><path d="M6 9.5L4.5 15l3.5-2 3.5 2L10 9.5" fill="#dc2626"/></svg>',
    flag: '<svg viewBox="0 0 16 16" width="14" height="14" aria-label="Yüksek öncelik"><path d="M3 14V2" stroke="#334155" stroke-width="1.4"/><path d="M3.5 2.5h9L10 6l2.5 3.5h-9z" fill="#2563eb" stroke="#1e3a8a" stroke-width="0.7"/></svg>',
    clock: '<svg viewBox="0 0 16 16" width="14" height="14" aria-label="Süreli"><circle cx="8" cy="8" r="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.1"/><path d="M8 4.5V8l2.5 1.8" stroke="#1e3a8a" stroke-width="1.2" fill="none"/></svg>',
    folderBlue: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M1.5 3.5h5l1.5 1.5h6.5v8.5h-13z" fill="#60a5fa" stroke="#1d4ed8" stroke-width="0.8"/></svg>',
    info: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="#38bdf8" stroke="#0369a1"/><text x="8" y="11.5" text-anchor="middle" fill="#fff" font-size="10" font-weight="700" font-family="Georgia">i</text></svg>',
    env: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="1.5" y="3.5" width="13" height="9" fill="#fde047" stroke="#ca8a04" stroke-width="0.9"/><path d="M1.5 3.5L8 8.5l6.5-5" fill="none" stroke="#a16207" stroke-width="0.9"/></svg>',
    arrowDoc: '<svg viewBox="0 0 28 16" width="28" height="14" aria-hidden="true"><path d="M1 8h5V5l5 4-5 4v-3H1z" fill="#f59e0b" stroke="#b45309" stroke-width="0.5"/><path d="M16 2h7l3 3v9H16z" fill="#fff" stroke="#64748b" stroke-width="0.8"/><path d="M18 6h5M18 9h6M18 11.5h4" stroke="#475569" stroke-width="0.9"/></svg>',
    dotSmall: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="#dc2626" stroke="#7f1d1d" stroke-width="0.8"/><circle cx="8" cy="8" r="2.5" fill="#fef2f2"/></svg>',
    folderDark: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M1.5 3.5h5l1.5 1.5h6.5v8.5h-13z" fill="#64748b" stroke="#334155" stroke-width="0.8"/></svg>',
    folderYellowSm: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M1.5 3.5h5l1.5 1.5h6.5v8.5h-13z" fill="#fbbf24" stroke="#b45309" stroke-width="0.8"/></svg>',
    folderSearchSm: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M1 4h4.5l1.2 1.2H12v7.3H1z" fill="#fbbf24" stroke="#b45309" stroke-width="0.7"/><circle cx="11.2" cy="6.2" r="3" fill="#e0f2fe" stroke="#1d4ed8" stroke-width="1.2"/><path d="M13.3 8.3L15.2 10.2" stroke="#1e3a8a" stroke-width="1.3" stroke-linecap="round"/></svg>',
    docLinesSm: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 1.5h7l3 3v10H3z" fill="#fff" stroke="#64748b" stroke-width="0.8"/><path d="M5.5 6h5M5.5 8.5h5M5.5 11h3.5" stroke="#2563eb" stroke-width="0.9"/></svg>',
    bellSm: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 2a4 4 0 00-4 4v3.5L2.5 11h11L12 9.5V6a4 4 0 00-4-4z" fill="#facc15" stroke="#b45309" stroke-width="0.8"/><circle cx="8" cy="12.5" r="1.3" fill="#b91c1c"/></svg>',
    monitorSm: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="8.5" fill="#60a5fa" stroke="#1e3a8a" stroke-width="0.8"/><path d="M5.5 13h5M8 11v2" stroke="#334155" stroke-width="1.1"/></svg>',
    refreshBlue: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M12.8 8a4.8 4.8 0 11-1.3-3.3" fill="none" stroke="#1d6fd1" stroke-width="1.8" stroke-linecap="round"/><path d="M11.6 2.3l1.8 2.9-3.3.3z" fill="#1d6fd1"/></svg>',
    searchBlue: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.2" fill="#e0f2fe" stroke="#1d6fd1" stroke-width="1.6"/><path d="M10 10l4 4" stroke="#1e40af" stroke-width="1.8" stroke-linecap="round"/></svg>',
    helpSmall: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="#2563eb"/><text x="8" y="11.5" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700" font-family="Arial">?</text></svg>',
    printSmall: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="4" y="2" width="8" height="3.5" fill="#fff" stroke="#64748b" stroke-width="0.8"/><rect x="2" y="5.5" width="12" height="5.5" rx="0.8" fill="#cbd5e1" stroke="#475569" stroke-width="0.8"/><rect x="4" y="9" width="8" height="5" fill="#fff" stroke="#64748b" stroke-width="0.8"/></svg>',
    arrowDown: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 2.5v9.5M4.5 8.5L8 12.2l3.5-3.7" fill="none" stroke="#4b5563" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrowUp: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="#64748b" stroke-width="1.1"/><path d="M8 11.2V4.8M5.5 7.3L8 4.8l2.5 2.5" fill="none" stroke="#475569" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    calc657: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="2" fill="#1d4ed8"/><rect x="3.5" y="3.5" width="9" height="3" fill="#fff"/><path d="M4.5 9h2M9.5 9h2M4.5 11.5h2M9.5 11.5h2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>'
  };

  // ---------- Toast / Status / Quests ----------
  let toastTimer = null;
  function toast(msg) {
    const el = $('#uyap-toast');
    el.textContent = msg;
    el.hidden = false;
    el.onclick = () => { el.hidden = true; clearTimeout(toastTimer); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
    const sr = $('#sr-status');
    if (sr) sr.textContent = msg;
    $('#status-left').textContent = msg;
  }

  function completeQuest(id, label) {
    if (!state.questsDone[id]) {
      state.questsDone[id] = true;
      saveState();
      updateQuestBadge();
      toast(`Eğitim görevi tamamlandı: ${label}`);
    }
  }

  function updateQuestBadge() {
    const done = SEED.TRAINING_QUESTS.filter(q => state.questsDone[q.id]).length;
    $('#quest-progress-badge').textContent = `${done}/${SEED.TRAINING_QUESTS.length}`;
  }

  // ---------- Native <dialog> Helper ----------
  const dlg = $('#uyap-dialog');
  let dlgResolve = null;

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dlg.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dlg); });
    dlg.addEventListener('pointerup', (e) => {
      if (dlg.getAttribute('closedby') === 'any' && pressedOutside && outside(e, dlg)) dlg.close('');
    });
  }

  dlg.addEventListener('close', () => {
    const val = dlg.returnValue;
    dlg.returnValue = '';
    if (dlgResolve) { const r = dlgResolve; dlgResolve = null; r(val); }
  });
  $('#uyap-dialog-close-x').addEventListener('click', () => dlg.close('cancel'));

  function openDialog({ title, bodyHtml, buttons = [{ label: 'Kapat', value: 'close', cls: 'uyap-btn' }], closedby = 'closerequest', onMount }) {
    $('#uyap-dialog-title').textContent = title;
    $('#uyap-dialog-body').innerHTML = bodyHtml;
    const footer = $('#uyap-dialog-footer');
    footer.innerHTML = '';
    buttons.forEach((b, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b.cls || 'uyap-btn';
      btn.textContent = b.label;
      if (b.autofocus || i === buttons.length - 1) btn.setAttribute('autofocus', '');
      btn.addEventListener('click', () => {
        if (b.onClick) {
          const keep = b.onClick(dlg);
          if (keep === false) return;
        }
        dlg.close(b.value || 'ok');
      });
      footer.appendChild(btn);
    });
    dlg.setAttribute('closedby', closedby);
    if (!dlg.open) dlg.showModal();
    if (onMount) onMount(dlg);
    return new Promise((resolve) => { dlgResolve = resolve; });
  }

  // ---------- Utility ----------
  function getCase(id) {
    return state.cases.find(c => c.id === id) || state.cases[0];
  }

  function applyPrefs() {
    document.body.classList.toggle('hc-theme', state.theme === 'hc');
    document.body.classList.toggle('large-font', Boolean(state.largeFont));
    $('#hdr-user').textContent = `${state.unit.user} - ${state.unit.abCode}`;
    $('#hdr-unit').textContent = `${state.unit.code} / ${state.unit.name}`;
    $('#status-mid').textContent = `Rol: ${state.unit.role}`;
  }

  function updateClock() {
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    $('#hdr-clock').textContent = `${p(now.getDate())}/${p(now.getMonth() + 1)}/${now.getFullYear()} ${p(now.getHours())}:${p(now.getMinutes())}`;
  }

  // ---------- 17-Menu Application Menubar (modern-web-guidance app-menus) ----------
  const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
  const flatSearchItems = [];
  let rootTriggers = [];
  let windowBlurred = false;

  window.addEventListener('blur', () => { windowBlurred = true; });
  window.addEventListener('focus', () => { setTimeout(() => { windowBlurred = false; }, 60); });

  function hideAllMenus() {
    $$('.mb-popover').forEach(p => {
      if (supportsPopover && p.matches(':popover-open')) p.hidePopover();
      else p.classList.remove('manual-open');
    });
    rootTriggers.forEach(t => t.setAttribute('aria-expanded', 'false'));
  }

  function positionMenuFallback(menu, trigger) {
    const r = trigger.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.left = Math.max(2, Math.min(r.left, window.innerWidth - 230)) + 'px';
    menu.style.top = Math.min(r.bottom, window.innerHeight - 280) + 'px';
    menu.style.zIndex = '9999';
  }

  function openMenuPopover(menu, trigger, focusFirst = false) {
    hideAllMenus();
    if (supportsPopover) {
      menu.showPopover();
      positionMenuFallback(menu, trigger);
    } else {
      menu.classList.add('manual-open');
      positionMenuFallback(menu, trigger);
    }
    trigger.setAttribute('aria-expanded', 'true');
    if (focusFirst) {
      const first = $('button.mb-item:not(:disabled)', menu);
      if (first) first.focus({ preventScroll: true });
    }
  }

  function isMenuOpen(menu) {
    return supportsPopover ? menu.matches(':popover-open') : menu.classList.contains('manual-open');
  }

  function buildMenubar() {
    const bar = $('#uyap-menubar');
    bar.innerHTML = '';
    rootTriggers = [];
    flatSearchItems.length = 0;

    SEED.MENUS.forEach((m, idx) => {
      const trig = document.createElement('button');
      trig.type = 'button';
      trig.id = `mb-trig-${m.id}`;
      trig.className = 'mb-trigger' + (m.red ? ' mb-red' : '') + (m.plugin ? ' mb-plugin' : '');
      trig.setAttribute('role', 'menuitem');
      trig.setAttribute('aria-haspopup', 'menu');
      trig.setAttribute('aria-expanded', 'false');
      trig.tabIndex = idx === 0 ? 0 : -1;
      trig.textContent = m.label;

      const pop = document.createElement('div');
      pop.id = `mb-pop-${m.id}`;
      pop.className = 'mb-popover';
      if (supportsPopover) pop.setAttribute('popover', 'auto');
      pop.setAttribute('aria-labelledby', trig.id);

      const listWrap = document.createElement('div');
      listWrap.setAttribute('role', 'menu');

      m.items.forEach(it => {
        if (it.submenu) {
          const row = document.createElement('div');
          row.className = 'mb-item-row';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mb-item';
          btn.setAttribute('role', 'menuitem');
          btn.setAttribute('aria-haspopup', 'menu');
          btn.innerHTML = `<span>${esc(it.label)}</span><span aria-hidden="true">▸</span>`;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            row.classList.toggle('sub-open');
          });
          const sub = document.createElement('div');
          sub.className = 'mb-submenu';
          sub.setAttribute('role', 'menu');
          it.submenu.forEach(subIt => {
            const sb = document.createElement('button');
            sb.type = 'button';
            sb.className = 'mb-item';
            sb.setAttribute('role', 'menuitem');
            sb.textContent = subIt.label;
            sb.addEventListener('click', () => { hideAllMenus(); runAction(subIt.action, subIt.args); });
            sub.appendChild(sb);
            flatSearchItems.push({ path: `${m.label} ▸ ${it.label}`, label: subIt.label, action: subIt.action, args: subIt.args });
          });
          row.append(btn, sub);
          listWrap.appendChild(row);
        } else if (it.sep) {
          const hr = document.createElement('hr');
          hr.className = 'mb-sep';
          listWrap.appendChild(hr);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mb-item';
          btn.setAttribute('role', 'menuitem');
          btn.textContent = it.label;
          if (it.shortcut) {
            const sc = document.createElement('span');
            sc.className = 'mb-shortcut';
            sc.textContent = it.shortcut;
            btn.appendChild(sc);
          }
          btn.addEventListener('click', () => { hideAllMenus(); runAction(it.action, it.args); });
          listWrap.appendChild(btn);
          flatSearchItems.push({ path: m.label, label: it.label, action: it.action, args: it.args });
        }
      });

      pop.appendChild(listWrap);
      if (supportsPopover) {
        pop.addEventListener('toggle', (ev) => {
          trig.setAttribute('aria-expanded', ev.newState === 'open' ? 'true' : 'false');
        });
      }

      const moveTo = (dir) => {
        const next = rootTriggers[(rootTriggers.indexOf(trig) + dir + rootTriggers.length) % rootTriggers.length];
        rootTriggers.forEach(t => { t.tabIndex = t === next ? 0 : -1; });
        openMenuPopover(document.getElementById(next.id.replace('mb-trig-', 'mb-pop-')), next, false);
        next.focus({ preventScroll: true });
      };

      trig.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isMenuOpen(pop)) hideAllMenus();
        else openMenuPopover(pop, trig, false);
      });
      trig.addEventListener('pointerenter', () => {
        if (rootTriggers.some(t => isMenuOpen(document.getElementById(t.id.replace('mb-trig-', 'mb-pop-')))) && !isMenuOpen(pop)) {
          openMenuPopover(pop, trig, false);
          trig.focus({ focusVisible: false });
        }
      });
      trig.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); moveTo(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); moveTo(-1); }
        else if (e.key === 'ArrowDown' || e.key === 'Home') { e.preventDefault(); openMenuPopover(pop, trig, true); }
        else if (e.key === 'End') {
          e.preventDefault();
          openMenuPopover(pop, trig, false);
          const all = $$('button.mb-item:not(:disabled)', pop);
          if (all.length) all[all.length - 1].focus({ preventScroll: true });
        } else if (e.key === 'Escape') { hideAllMenus(); }
      });

      pop.addEventListener('keydown', (e) => {
        const items = $$('button.mb-item:not(:disabled)', pop).filter(el => el.offsetParent !== null);
        const ci = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(ci + 1) % items.length]?.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); items[(ci - 1 + items.length) % items.length]?.focus(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); moveTo(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); moveTo(-1); }
        else if (e.key === 'Escape') { e.preventDefault(); hideAllMenus(); trig.focus(); }
        else if (e.key === 'Tab') { hideAllMenus(); }
      });

      bar.append(trig, pop);
      rootTriggers.push(trig);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.menubar-row') && !e.target.closest('.mb-popover')) hideAllMenus();
    });
    document.addEventListener('focusin', (e) => {
      if (!windowBlurred && !e.target.closest('.menubar-row') && !e.target.closest('.mb-popover')) hideAllMenus();
    });
  }

  // ---------- Icon Toolbar ----------
  function buildToolbar() {
    const tb = $('#icon-toolbar');
    const btns = [
      { icon: 'help', tip: 'Yardım ve Kısayollar (F1)', action: 'action:help_modal' },
      { icon: 'close', tip: 'Aktif Sekmeyi Kapat', action: 'action:close_active_tab' },
      { sep: true },
      { icon: 'calc', tip: '657 Kesinleşme Zaman Hesaplayıcı (Ctrl+Alt+K)', action: 'action:plugin_kesinlesme' },
      { icon: 'grid', tip: 'Raporlar / Hedef Süre', action: 'tab:raporlar' },
      { icon: 'calendar', tip: 'Duruşma Listesi', action: 'tab:durusma' },
      { icon: 'bell', tip: 'Geç Kalan İşler / Uyarılar', action: 'tab:is_listesi', args: { folder: 'gec' } },
      { icon: 'note', tip: 'Eğitim Senaryoları', action: 'tab:senaryolar' },
      { icon: 'folder', tip: 'Ayrıntılı Ceza Dosya Bilgileri', action: 'tab:dosya_detay' },
      { icon: 'search', tip: 'Ceza Dosya Arama', action: 'tab:ceza_arama' },
      { icon: 'tree', tip: 'Evrak Arama', action: 'tab:evrak_arama' },
      { icon: 'print', tip: 'Aktif Ekranı Yazdır', action: 'action:print' },
      { sep: true },
      { icon: 'mailIn', tip: 'İş Listesi (Gelen İşler)', action: 'tab:is_listesi', args: { folder: 'tumu' } },
      { icon: 'mailOut', tip: 'PTT den Tebligat/Gönderi Sorgulama', action: 'tab:ptt' },
      { icon: 'docNew', tip: 'Giden Evrak Oluşturma', action: 'tab:evrak_olustur' },
      { icon: 'approve', tip: 'Seçili İşi Onayla', action: 'action:approve_selected' },
      { icon: 'user', tip: 'Kullanıcı Rolü Değiştir', action: 'action:role_modal' },
      { icon: 'screen', tip: 'UDF Kelime İşlemci (udf.657.com.tr)', action: 'ext:https://udf.657.com.tr/' }
    ];
    tb.innerHTML = '';
    btns.forEach(b => {
      if (b.sep) {
        const s = document.createElement('span');
        s.className = 'tb-sep';
        s.setAttribute('aria-hidden', 'true');
        tb.appendChild(s);
        return;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tb-btn';
      btn.title = b.tip;
      btn.setAttribute('aria-label', b.tip);
      btn.innerHTML = ICONS[b.icon];
      btn.addEventListener('click', () => runAction(b.action, b.args));
      tb.appendChild(btn);
    });
    const s657 = document.createElement('span');
    s657.className = 'tb-sep';
    s657.setAttribute('aria-hidden', 'true');
    tb.appendChild(s657);
    const b657 = document.createElement('button');
    b657.type = 'button';
    b657.id = 'tb-btn-657';
    b657.className = 'tb-btn-657';
    b657.title = '657 Kesinleşme Zaman Hesaplayıcı (Ctrl+Alt+K)';
    b657.setAttribute('aria-label', '657 Kesinleşme Zaman Hesaplayıcı');
    b657.innerHTML = `${ICONS.calc657}<span>657</span>`;
    b657.addEventListener('click', () => runAction('action:plugin_kesinlesme'));
    tb.appendChild(b657);

    $('#btn-quick-case-search').addEventListener('click', () => openTab('ceza_arama'));
    $('#tab-scroll-left').addEventListener('click', () => { $('#workspace-tablist').scrollLeft -= 150; });
    $('#tab-scroll-right').addEventListener('click', () => { $('#workspace-tablist').scrollLeft += 150; });
    $('#btn-quests-top').addEventListener('click', () => openTab('senaryolar'));
  }

  function renderRecentCasesSelect() {
    const sel = $('#recent-case-select');
    sel.innerHTML = state.cases.map(c => `<option value="${esc(c.id)}"${c.id === state.activeCaseId ? ' selected' : ''}>${esc(c.id)} - ${esc(c.tur)}</option>`).join('');
    sel.onchange = () => {
      state.activeCaseId = sel.value;
      state.pttCaseFilter = sel.value;
      saveState();
      openTab('dosya_detay');
      if (state.openTabs.includes('ptt')) renderPanel('ptt');
      toast(`Dosya açıldı: ${sel.value}`);
    };
  }

  // ---------- Menu Search ----------
  function bindMenuSearch() {
    const inp = $('#menu-search-input');
    const res = $('#menu-search-results');
    const doSearch = () => {
      const q = inp.value.trim().toLocaleLowerCase('tr-TR');
      if (!q) { res.hidden = true; res.innerHTML = ''; return; }
      const hits = flatSearchItems.filter(it => (it.label + ' ' + it.path).toLocaleLowerCase('tr-TR').includes(q)).slice(0, 14);
      if (!hits.length) {
        res.innerHTML = '<div style="padding:8px;color:#6b7280">Eşleşen menü bulunamadı.</div>';
        res.hidden = false;
        return;
      }
      res.innerHTML = hits.map((h, i) => `<button type="button" class="ms-row" data-i="${i}"><strong>${esc(h.label)}</strong><span>${esc(h.path)}</span></button>`).join('');
      $$('.ms-row', res).forEach(el => {
        el.addEventListener('click', () => {
          const h = hits[Number(el.dataset.i)];
          res.hidden = true;
          inp.value = '';
          runAction(h.action, h.args);
        });
      });
      res.hidden = false;
    };
    inp.addEventListener('input', doSearch);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { res.hidden = true; inp.blur(); }
      else if (e.key === 'Enter') { const first = $('.ms-row', res); if (first) first.click(); }
    });
    $('#menu-search-btn').addEventListener('click', () => { inp.focus(); doSearch(); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.menu-search-wrap')) res.hidden = true; });
  }

  // ---------- Tabs ----------
  const TAB_META = {
    is_listesi: { title: 'İş Listesi', code: 'GNL_IS_001', pinned: true },
    dosya_detay: { title: 'Ayrıntılı Ceza Dosya Bilgileri', code: 'AyrintiliCezaDosyaBilgileri' },
    ptt: { title: 'PTT den Tebligat/Gönderi Sorgulama', code: 'TBL_PTT_0011' },
    ceza_arama: { title: 'Ceza Dosya Arama', code: 'CZM_SRG_001' },
    evrak_arama: { title: 'Evrak Arama', code: 'EVR_SRG_004' },
    evrak_olustur: { title: 'Giden Evrak Oluşturma', code: 'EVR_GDN_002' },
    tebligat_yeni: { title: 'Tebligat Hazırlama', code: 'TBL_HZR_003' },
    durusma: { title: 'Duruşma Listesi', code: 'DRS_LST_001' },
    kesinlesme: { title: 'Kesinleşme Şerhi Sihirbazı', code: 'KRR_KSN_005' },
    raporlar: { title: 'Raporlar / Hedef Süre', code: 'RPR_HDF_002' },
    senaryolar: { title: 'Eğitim Senaryoları (Görev Modu)', code: 'EGT_SNR_001' }
  };
  const GE = Object.fromEntries((window.UYAP_EKRANLAR || []).map(e => ['ge_' + e.kod, e]));
  for (const id in GE) TAB_META[id] = { title: GE[id].ad, code: GE[id].kod };

  function openTab(id) {
    if (!TAB_META[id]) return;
    if (!state.openTabs.includes(id)) state.openTabs.push(id);
    state.activeTab = id;
    saveState();
    renderTabs();
    if (id === 'dosya_detay' && state.activeCaseId === '2026/1') completeQuest('q-case', '2026/1 Dosyası Görüntülendi');
    const tabEl = $(`#tab-btn-${id}`);
    if (tabEl) tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function closeTab(id) {
    if (TAB_META[id]?.pinned) { toast('İş Listesi sekmesi sabitlidir, kapatılamaz.'); return; }
    state.openTabs = state.openTabs.filter(t => t !== id);
    if (state.activeTab === id) state.activeTab = state.openTabs[state.openTabs.length - 1] || 'is_listesi';
    saveState();
    renderTabs();
  }

  function renderTabs() {
    const list = $('#workspace-tablist');
    const panels = $('#workspace-panels');
    list.innerHTML = '';
    // Create missing panels, hide inactive ones
    state.openTabs.forEach(id => {
      const m = TAB_META[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `tab-btn-${id}`;
      btn.className = 'ws-tab';
      btn.setAttribute('role', 'tab');
      const sel = state.activeTab === id;
      btn.setAttribute('aria-selected', String(sel));
      btn.toggleAttribute('focusgroupstart', sel);
      btn.tabIndex = sel ? 0 : -1;
      btn.innerHTML = `<span>${esc(m.title)}</span>`;
      if (!m.pinned) {
        const x = document.createElement('span');
        x.className = 'ws-tab-close';
        x.setAttribute('role', 'button');
        x.setAttribute('aria-label', `${m.title} sekmesini kapat`);
        x.textContent = '×';
        x.addEventListener('click', (e) => { e.stopPropagation(); closeTab(id); });
        btn.appendChild(x);
      }
      btn.addEventListener('click', () => { state.activeTab = id; saveState(); renderTabs(); });
      btn.addEventListener('keydown', (e) => {
        const tabs = $$('.ws-tab', list);
        const i = tabs.indexOf(btn);
        if (e.key === 'ArrowRight') { e.preventDefault(); const n = tabs[(i + 1) % tabs.length]; n.click(); n.focus(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i - 1 + tabs.length) % tabs.length]; n.click(); n.focus(); }
      });
      list.appendChild(btn);

      let p = $(`#panel-${id}`, panels);
      if (!p) {
        p = document.createElement('div');
        p.id = `panel-${id}`;
        p.className = 'ws-panel';
        p.setAttribute('role', 'tabpanel');
        p.setAttribute('aria-labelledby', `tab-btn-${id}`);
        p.addEventListener('beforematch', () => { state.activeTab = id; saveState(); renderTabs(); });
        panels.appendChild(p);
      }
      if (sel) {
        p.removeAttribute('hidden');
        p.tabIndex = 0;
        renderPanel(id);
      } else {
        p.setAttribute('hidden', 'until-found');
        p.removeAttribute('tabindex');
      }
    });
    // Clean removed panels
    $$('.ws-panel', panels).forEach(p => {
      const id = p.id.replace('panel-', '');
      if (!state.openTabs.includes(id)) p.remove();
    });
  }

  function bannerHtml(tabId) {
    const m = TAB_META[tabId];
    return `
      <div class="screen-banner">
        <div class="screen-banner-left">${ICONS.dotSmall}<span>${esc(m.title)} (${esc(m.code)})</span></div>
        <div class="screen-banner-dots">
          <button type="button" class="dot-btn dot-yellow" title="Yenile" aria-label="Ekranı yenile" data-act="refresh-tab" data-tab="${esc(tabId)}"></button>
          <button type="button" class="dot-btn dot-red" title="Kapat" aria-label="Ekranı kapat" data-act="close-tab" data-tab="${esc(tabId)}"></button>
        </div>
      </div>`;
  }

  function wireBanner(root) {
    $$('[data-act="refresh-tab"]', root).forEach(b => b.addEventListener('click', () => { renderPanel(b.dataset.tab); toast('Ekran yenilendi.'); }));
    $$('[data-act="close-tab"]', root).forEach(b => b.addEventListener('click', () => closeTab(b.dataset.tab)));
  }

  // ---------- Sortable Table Helper (modern-web-guidance) ----------
  function wireSortableTable(table) {
    if (!table) return;
    const sortBy = (button) => {
      const th = button.closest('th');
      const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      for (const h of table.tHead.rows[0].cells) h.removeAttribute('aria-sort');
      th.setAttribute('aria-sort', dir);
      const tbody = table.tBodies[0];
      const idx = th.cellIndex;
      const type = th.dataset.type || 'text';
      const factor = dir === 'ascending' ? 1 : -1;
      const rows = [...tbody.rows].sort((a, b) => {
        const va = a.cells[idx].dataset.value ?? a.cells[idx].textContent.trim();
        const vb = b.cells[idx].dataset.value ?? b.cells[idx].textContent.trim();
        return factor * (type === 'number' ? (parseFloat(va) || 0) - (parseFloat(vb) || 0) : collator.compare(va, vb));
      });
      for (const r of rows) {
        if (typeof tbody.moveBefore === 'function') tbody.moveBefore(r, null);
        else tbody.appendChild(r);
      }
      const sr = $('#sr-status');
      if (sr) sr.textContent = `${button.textContent.trim()} sütununa göre ${dir === 'ascending' ? 'artan' : 'azalan'} sıralandı (${rows.length} satır).`;
    };
    table.addEventListener('command', (ev) => { if (ev.command === '--sort') sortBy(ev.source); });
    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      $$('button[command="--sort"]', table.tHead).forEach(b => b.addEventListener('click', () => sortBy(b)));
    }
  }

  // ---------- SCREEN RENDERERS ----------
  function renderPanel(id) {
    const p = $(`#panel-${id}`);
    if (!p) return;
    if (id === 'is_listesi') renderIsListesi(p);
    else if (id === 'dosya_detay') renderDosyaDetay(p);
    else if (id === 'ptt') renderPtt(p);
    else if (id === 'ceza_arama') renderCezaArama(p);
    else if (id === 'evrak_arama') renderEvrakArama(p);
    else if (id === 'evrak_olustur') renderEvrakOlustur(p);
    else if (id === 'tebligat_yeni') renderTebligatYeni(p);
    else if (id === 'durusma') renderDurusma(p);
    else if (id === 'kesinlesme') renderKesinlesme(p);
    else if (id === 'raporlar') renderRaporlar(p);
    else if (id === 'senaryolar') renderSenaryolar(p);
    else if (GE[id]) p.innerHTML = bannerHtml(id) + window.UyapEkranCiz(GE[id]);
    wireBanner(p);
  }

  // 1) İŞ LİSTESİ (GNL_IS_001)
  function getFolderCounts() {
    const all = state.workItems;
    return {
      tumu: all.length,
      bugun: all.filter(w => w.bucket === 'bugun' && w.status === 'pending').length,
      gec: all.filter(w => w.bucket === 'gec' && w.status === 'pending').length,
      reddedilen: all.filter(w => w.bucket === 'reddedilen').length,
      onayladiklarim: all.filter(w => w.status === 'approved').length,
      reddettiklerim: all.filter(w => w.bucket === 'reddettiklerim' || (w.status === 'rejected' && w.bucket !== 'reddedilen')).length,
      onaya: all.filter(w => w.bucket === 'onaya' && w.status === 'pending').length
    };
  }

  function filteredWorkItems() {
    const q = state.workSearch.trim().toLocaleLowerCase('tr-TR');
    return state.workItems.filter(w => {
      if (state.workFolder === 'bugun' && !(w.bucket === 'bugun' && w.status === 'pending')) return false;
      if (state.workFolder === 'gec' && !(w.bucket === 'gec' && w.status === 'pending')) return false;
      if (state.workFolder === 'reddedilen' && w.bucket !== 'reddedilen') return false;
      if (state.workFolder === 'onayladiklarim' && w.status !== 'approved') return false;
      if (state.workFolder === 'reddettiklerim' && !(w.bucket === 'reddettiklerim' || (w.status === 'rejected' && w.bucket !== 'reddedilen'))) return false;
      if (state.workFolder === 'onaya' && !(w.bucket === 'onaya' && w.status === 'pending')) return false;
      if (state.workPrioFilter && w.prio !== state.workPrioFilter) return false;
      if (q && !(w.dosya + ' ' + w.baslatanKurum + ' ' + w.baslatanKisi + ' ' + w.gonderenKurum + ' ' + w.baslik + ' ' + w.detay).toLocaleLowerCase('tr-TR').includes(q)) return false;
      return true;
    });
  }

  function renderIsListesi(panel) {
    const counts = getFolderCounts();
    const rows = filteredWorkItems();
    const folders = [
      { id: 'tumu', label: `Tümü (${counts.tumu})` },
      { id: 'bugun', label: `Bugün (${counts.bugun})` },
      { id: 'gec', label: `Geç Kalanlar (${counts.gec})` },
      { id: 'reddedilen', label: `Reddedilenler (${counts.reddedilen})` },
      { id: 'onayladiklarim', label: `Onayladıklarım (${counts.onayladiklarim})` },
      { id: 'reddettiklerim', label: `Reddettiklerim (${counts.reddettiklerim})` },
      { id: 'onaya', label: `Onaya Gelecekler (${counts.onaya})` }
    ];

    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('is_listesi')}
      <div class="is-list-layout">
        <aside class="is-sidebar" aria-label="Aktif Görevlendirmeler">
          <div class="is-sidebar-hdr">Aktif Görevlendirmeler</div>
          <div class="is-tree">
            <div class="is-tree-root">
              ${ICONS.folderDark}
              <div><strong style="display:block">${esc(state.unit.name)}</strong><span class="cell-sub">${esc(state.unit.role)}</span></div>
            </div>
            <div class="is-tree-children">
              ${folders.map(f => `<button type="button" class="is-tree-item${state.workFolder === f.id ? ' active' : ''}" data-folder="${f.id}">${ICONS.folderBlue}<span>${esc(f.label)}</span></button>`).join('')}
            </div>
          </div>
        </aside>
        <section class="is-main">
          <div class="is-toolbar">
            <div class="is-tb-left">
              <button type="button" class="is-flat-btn" id="is-btn-new">${ICONS.refreshBlue}<span><strong>Yeni İşler</strong></span></button>
              <button type="button" class="is-flat-btn" id="is-btn-csv" title="CSV olarak indir" aria-label="CSV indir">${ICONS.arrowDown}</button>
              <button type="button" class="is-flat-btn" id="is-btn-detail-search">${ICONS.searchBlue}<span>Detaylı Arama</span></button>
              <button type="button" class="is-flat-btn" id="is-btn-help">${ICONS.helpSmall}<span>Yardım</span></button>
              <button type="button" class="is-flat-btn" id="is-btn-refresh" title="Yenile" aria-label="Yenile">${ICONS.refreshBlue}</button>
              <button type="button" class="is-flat-btn" id="is-btn-print" title="Yazdır" aria-label="Yazdır">${ICONS.printSmall}</button>
              <button type="button" class="is-flat-btn" id="is-btn-top-scroll" title="Üste git" aria-label="Üste git">${ICONS.arrowUp}</button>
            </div>
            <div class="is-tb-right">
              <button type="button" class="flag-btn${state.workPrioFilter === 'ribbon' ? ' active' : ''}" data-prio="ribbon" title="Öncelikli (Kurdele)">${ICONS.ribbon}</button>
              <button type="button" class="flag-btn${state.workPrioFilter === 'flag' ? ' active' : ''}" data-prio="flag" title="Yüksek Öncelik (Bayrak)">${ICONS.flag}</button>
              <button type="button" class="flag-btn${state.workPrioFilter === 'clock' ? ' active' : ''}" data-prio="clock" title="Süreli İşler">${ICONS.clock}</button>
              <input type="search" class="uyap-input is-search-box" id="is-search-input" placeholder="İş listesinde ara..." value="${esc(state.workSearch)}" aria-label="İş listesinde ara">
            </div>
          </div>
          <div class="table-scroll" role="region" aria-label="İş Listesi Tablosu" tabindex="0">
            <table class="uyap-table" id="is-list-table">
              <caption class="sr-only">UYAP İş Listesi</caption>
              <thead>
                <tr>
                  <th scope="col" class="cell-center"><input type="checkbox" id="is-chk-all" aria-label="Tümünü seç"></th>
                  <th scope="col" class="cell-center" title="Öncelik">${ICONS.ribbon}</th>
                  <th scope="col" class="cell-center" title="Evrak Türü">${ICONS.info}</th>
                  <th scope="col" class="has-sort-btn" data-type="text"><button type="button" commandfor="is-list-table" command="--sort" aria-description="Sıralanabilir">Dosya <span class="sort-ind" aria-hidden="true"></span></button></th>
                  <th scope="col" class="has-sort-btn" data-type="text"><button type="button" commandfor="is-list-table" command="--sort" aria-description="Sıralanabilir">Başlatan <span class="sort-ind" aria-hidden="true"></span></button></th>
                  <th scope="col" class="has-sort-btn" data-type="text"><button type="button" commandfor="is-list-table" command="--sort" aria-description="Sıralanabilir">Gönderen <span class="sort-ind" aria-hidden="true"></span></button></th>
                  <th scope="col" class="cell-center" title="İşlem / Evrak" aria-label="İşlem ve Evrak"></th>
                  <th scope="col" class="has-sort-btn" data-type="text"><button type="button" commandfor="is-list-table" command="--sort" aria-description="Sıralanabilir">Tarih <span class="sort-ind" aria-hidden="true"></span></button></th>
                  <th scope="col">Açıklama</th>
                </tr>
              </thead>
              <tbody>
                ${rows.length ? rows.map(w => `
                  <tr data-wid="${esc(w.id)}" class="${state.selectedWorkId === w.id ? 'is-selected' : ''}">
                    <td class="cell-center"><input type="checkbox" class="is-row-chk" aria-label="${esc(w.baslik)} seç"></td>
                    <td class="cell-center">${w.prio === 'ribbon' ? ICONS.ribbon : w.prio === 'flag' ? ICONS.flag : w.prio === 'clock' ? ICONS.clock : ''}</td>
                    <td class="cell-center">${ICONS.env}</td>
                    <td data-value="${esc(w.dosya)}" style="white-space:pre-line">${esc(w.dosya)}</td>
                    <td data-value="${esc(w.baslatanKurum)}">${esc(w.baslatanKurum)}<span class="cell-sub">${esc(w.baslatanKisi)}</span></td>
                    <td data-value="${esc(w.gonderenKurum)}">${esc(w.gonderenKurum)}<span class="cell-sub">${esc(w.gonderenKisi)}</span></td>
                    <td class="cell-icon-pair">${ICONS.arrowDoc}</td>
                    <td data-value="${esc(w.tarih)}" style="white-space:nowrap">${esc(w.tarih)}<span class="cell-sub">${esc(w.tarihGun)}${w.status === 'approved' ? ' • Onaylandı' : w.status === 'rejected' ? ' • Reddedildi' : ''}</span></td>
                    <td><div class="cell-title">${esc(w.baslik)}</div><span class="cell-sub">${esc(w.detay)}</span></td>
                  </tr>`).join('') : '<tr><td colspan="9" style="padding:18px;text-align:center;color:#6b7280">Bu klasörde veya arama kriterinde kayıt bulunamadı.</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="is-bottom-bar">
            <span>Gösterilen kayıt: <strong>${rows.length}</strong> / Toplam: <strong>${state.workItems.length}</strong> (Satıra çift tıklayarak evrakı açın)</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              <button type="button" class="uyap-btn uyap-btn-success" id="is-act-approve">Seçili İşi Onayla</button>
              <button type="button" class="uyap-btn uyap-btn-danger" id="is-act-reject">Reddet / İade Et</button>
              <button type="button" class="uyap-btn" id="is-act-open-case">Dosyaya Git</button>
              <button type="button" class="uyap-btn" id="is-act-preview">Evrakı Gör</button>
            </div>
          </div>
        </section>
      </div>
    </div>`;

    wireSortableTable($('#is-list-table', panel));
    $$('[data-folder]', panel).forEach(b => b.addEventListener('click', () => { state.workFolder = b.dataset.folder; saveState(); renderPanel('is_listesi'); }));
    $$('[data-prio]', panel).forEach(b => b.addEventListener('click', () => { state.workPrioFilter = state.workPrioFilter === b.dataset.prio ? '' : b.dataset.prio; renderPanel('is_listesi'); }));
    $('#is-search-input', panel).addEventListener('input', (e) => {
      state.workSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderPanel('is_listesi');
      const ni = $('#is-search-input', panel);
      ni.focus(); ni.setSelectionRange(pos, pos);
    });
    $('#is-chk-all', panel).addEventListener('change', (e) => $$('.is-row-chk', panel).forEach(c => { c.checked = e.target.checked; }));
    $('#is-btn-new', panel).addEventListener('click', () => openNewWorkDialog());
    $('#is-btn-detail-search', panel).addEventListener('click', () => openTab('ceza_arama'));
    $('#is-btn-help', panel).addEventListener('click', () => showHelpModal());
    $('#is-btn-refresh', panel).addEventListener('click', () => { renderPanel('is_listesi'); toast('İş Listesi güncellendi.'); });
    $('#is-btn-print', panel).addEventListener('click', () => window.print());
    $('#is-btn-top-scroll', panel).addEventListener('click', () => { const sc = $('.table-scroll', panel); if (sc) sc.scrollTop = 0; });
    $('#is-btn-csv', panel).addEventListener('click', () => exportCsv('uyap-is-listesi.csv', ['Dosya', 'Baslatan', 'Gonderen', 'Tarih', 'Baslik', 'Durum'], rows.map(w => [w.dosya.replace(/\n/g, ' '), w.baslatanKurum, w.gonderenKurum, w.tarih, w.baslik, w.status])));

    $$('#is-list-table tbody tr[data-wid]', panel).forEach(tr => {
      tr.addEventListener('click', () => {
        state.selectedWorkId = tr.dataset.wid;
        $$('#is-list-table tbody tr', panel).forEach(r => r.classList.toggle('is-selected', r === tr));
      });
      tr.addEventListener('dblclick', () => openWorkPreview(tr.dataset.wid));
      tr.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        state.selectedWorkId = tr.dataset.wid;
        showCtxMenu(e.clientX, e.clientY, [
          { label: 'Evrakı Görüntüle', fn: () => openWorkPreview(tr.dataset.wid) },
          { label: 'Dosyaya Git (Ayrıntılı)', fn: () => openWorkCase(tr.dataset.wid) },
          { label: 'Onayla', fn: () => decideWork(tr.dataset.wid, 'approved') },
          { label: 'Reddet / İade Et', fn: () => decideWork(tr.dataset.wid, 'rejected') }
        ]);
      });
    });
    $('#is-act-approve', panel).addEventListener('click', () => decideWork(state.selectedWorkId, 'approved'));
    $('#is-act-reject', panel).addEventListener('click', () => decideWork(state.selectedWorkId, 'rejected'));
    $('#is-act-open-case', panel).addEventListener('click', () => openWorkCase(state.selectedWorkId));
    $('#is-act-preview', panel).addEventListener('click', () => openWorkPreview(state.selectedWorkId));
  }

  function decideWork(id, status) {
    const w = state.workItems.find(x => x.id === id);
    if (!w) { toast('Lütfen önce bir iş satırı seçin.'); return; }
    w.status = status;
    w.bucket = status === 'approved' ? 'onayladiklarim' : 'reddettiklerim';
    saveState();
    renderPanel('is_listesi');
    completeQuest('q-approve', 'Evrak Onaylama / Red İşlemi');
    toast(status === 'approved' ? `İş onaylandı: ${w.baslik}` : `İş reddedildi / iade edildi: ${w.baslik}`);
  }

  function openWorkCase(id) {
    const w = state.workItems.find(x => x.id === id);
    if (!w) return;
    state.activeCaseId = w.caseId || state.activeCaseId;
    state.pttCaseFilter = state.activeCaseId;
    saveState();
    renderRecentCasesSelect();
    openTab('dosya_detay');
  }

  function openWorkPreview(id) {
    const w = state.workItems.find(x => x.id === id);
    if (!w) return;
    openDialog({
      title: `Evrak Önizleme — ${w.docType} (${w.caseId || 'Genel'})`,
      bodyHtml: `<div class="doc-preview-sheet">
        <div class="dp-head">T.C.<br>${esc(state.unit.name.toLocaleUpperCase('tr-TR'))}</div>
        <div class="dp-meta"><strong>Dosya:</strong> ${esc(w.dosya.replace(/\n/g, ' '))}<br><strong>Başlatan:</strong> ${esc(w.baslatanKurum)} (${esc(w.baslatanKisi)})<br><strong>Gönderen:</strong> ${esc(w.gonderenKurum)} (${esc(w.gonderenKisi)})<br><strong>Tarih:</strong> ${esc(w.tarih)}<br><strong>Evrak Türü:</strong> ${esc(w.docType)}</div>
        <hr>
        <pre><strong>${esc(w.baslik)}</strong>\n\n${esc(w.detay)}\n\n(Bu içerik %100 sentetik UYAP eğitim simülasyonu evrakıdır.)</pre>
        <div class="dp-sign"><span>${esc(state.unit.clerk)}</span><span>${esc(state.unit.judge)}<br>e-imzalıdır (simülasyon)</span></div>
      </div>`,
      buttons: [
        { label: 'Dosyayı Aç', value: 'case', cls: 'uyap-btn', onClick: () => openWorkCase(w.id) },
        { label: 'Reddet / İade', value: 'reject', cls: 'uyap-btn uyap-btn-danger', onClick: () => decideWork(w.id, 'rejected') },
        { label: 'Onayla', value: 'approve', cls: 'uyap-btn uyap-btn-success', onClick: () => decideWork(w.id, 'approved') },
        { label: 'Kapat', value: 'close', cls: 'uyap-btn' }
      ],
      closedby: 'any'
    });
  }

  function openNewWorkDialog() {
    openDialog({
      title: 'Yeni Sentetik İş / Evrak Kaydı',
      bodyHtml: `<form id="new-work-form" style="display:grid;grid-template-columns:120px 1fr;gap:6px 8px;align-items:center">
        <label for="nw-case">Dosya</label>
        <select id="nw-case" class="uyap-select">${state.cases.map(c => `<option value="${esc(c.id)}">${esc(c.id)} — ${esc(c.suc)}</option>`).join('')}</select>
        <label for="nw-type">Evrak Türü</label>
        <select id="nw-type" class="uyap-select"><option>Müzekkere Cevabı</option><option>Avukat Evrakı</option><option>Bilirkişi Raporu</option><option>Mazeret Dilekçesi</option><option>İstinaf Evrakı</option></select>
        <label for="nw-title">Açıklama Başlığı</label>
        <input id="nw-title" class="uyap-input" value="Örnek Gelen Evrak Onayı" required>
        <label for="nw-prio">Öncelik</label>
        <select id="nw-prio" class="uyap-select"><option value="normal">Normal</option><option value="ribbon">Öncelikli (Kurdele)</option><option value="flag">Yüksek (Bayrak)</option><option value="clock">Süreli</option></select>
      </form>`,
      buttons: [
        { label: 'İptal', value: 'cancel', cls: 'uyap-btn' },
        {
          label: 'İş Listesine Ekle', value: 'ok', cls: 'uyap-btn uyap-btn-primary',
          onClick: (d) => {
            const cId = $('#nw-case', d).value;
            const t = $('#nw-title', d).value.trim() || 'Sentetik İş Kaydı';
            state.workItems.unshift({
              id: `w-u-${state.nextSeq++}`,
              caseId: cId, dosya: cId,
              baslatanKurum: state.unit.name, baslatanKisi: state.unit.user,
              gonderenKurum: 'Dış Birim (Eğitim)', gonderenKisi: 'Simülasyon Kullanıcı',
              tarih: $('#hdr-clock').textContent, tarihGun: 'Bugün',
              baslik: t, detay: 'Kullanıcı tarafından simülatörde eklenen sentetik kayıt.',
              prio: $('#nw-prio', d).value, bucket: 'bugun', status: 'pending', docType: $('#nw-type', d).value
            });
            state.workFolder = 'tumu';
            saveState();
            renderPanel('is_listesi');
            toast('Yeni iş İş Listesine eklendi.');
          }
        }
      ]
    });
  }

  // 2) AYRINTILI CEZA DOSYA BİLGİLERİ
  function buildGaugeSvg(c) {
    const pct = Math.max(0.02, Math.min(1, c.gecenGun / Math.max(1, c.hedefGun)));
    const r = 74, circ = 2 * Math.PI * r;
    const dash = (pct * circ).toFixed(2);
    return `
      <div class="gauge-svg-wrap">
        <svg viewBox="0 0 178 178" width="178" height="178" role="img" aria-label="Hedef süre: ${c.hedefGun} gün, geçen süre: ${c.gecenGun} gün">
          <circle cx="89" cy="89" r="85" fill="none" stroke="#2d8a2d" stroke-width="1.4"/>
          <circle cx="89" cy="89" r="${r}" fill="none" stroke="#edf0f3" stroke-width="20"/>
          <circle cx="89" cy="89" r="${r}" fill="none" stroke="#228422" stroke-width="20"
            stroke-dasharray="${dash} ${circ.toFixed(2)}" transform="rotate(-90 89 89)"/>
          <circle cx="89" cy="89" r="63" fill="none" stroke="#2d8a2d" stroke-width="1.4"/>
        </svg>
        <div class="gauge-center">
          <span class="g-label">Dosyanız</span>
          <span class="g-num">${esc(c.gecenGun)}</span>
          <span class="g-sub">${c.kararaCikti ? 'GÜNDE<br>KARARA ÇIKMIŞTIR' : 'GÜNDÜR<br>DERDESTTİR'}</span>
        </div>
      </div>
      <div class="gauge-side">
        <div class="gs-t">Toplam Hedef Süre</div>
        <div class="gs-n">${esc(c.hedefGun)}</div>
        <div class="gs-u">GÜN</div>
      </div>`;
  }

  function renderTreeHtml(nodes, pathPrefix = 't') {
    return nodes.map((n, i) => {
      const k = `${pathPrefix}-${i}`;
      if (n.children) {
        const cls = n.color === 'red' ? ' tree-red' : n.color === 'blue' ? ' tree-blue' : '';
        return `<div class="tree-node">
          <button type="button" class="tree-row${cls}" data-toggle="${k}" aria-expanded="${Boolean(n.expanded)}">
            <span>${n.expanded ? '▾' : '▸'}</span>
            ${n.type === 'bell' ? ICONS.bellSm : n.type === 'root' ? ICONS.monitorSm : ICONS.folderBlue}
            <span>${esc(n.name)}</span>
          </button>
          <div class="tree-children" id="tc-${k}"${n.expanded ? '' : ' hidden'}>${renderTreeHtml(n.children, k)}</div>
        </div>`;
      }
      return `<div class="tree-node"><button type="button" class="tree-row" data-doc-id="${esc(n.docId)}">${ICONS.docLinesSm}<span>${esc(n.name)}</span></button></div>`;
    }).join('');
  }

  function renderDosyaDetay(panel) {
    const c = getCase(state.activeCaseId);
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('dosya_detay')}
      <div class="case-scroll">
        <div class="case-top-grid">
          <fieldset class="uyap-group">
            <legend>Ceza Dosya Bilgileri</legend>
            <div class="form-grid-4">
              <span class="form-lbl">Esas No</span>
              <div class="split-inputs"><input class="uyap-input yr" readonly value="${esc(c.esasYil)}"><span>/</span><input class="uyap-input no" readonly value="${esc(c.esasNo)}"></div>
              <span class="form-lbl">Talik Duruşma Tarihi</span>
              <input class="uyap-input" readonly value="${esc(c.talikTarihi)}">
              <span class="form-lbl">Karar No</span>
              <div class="split-inputs"><input class="uyap-input yr" readonly value="${esc(c.kararYil)}"><span>/</span><input class="uyap-input no" readonly value="${esc(c.kararNo)}"></div>
              <span class="form-lbl">Karar Tarihi</span>
              <input class="uyap-input" readonly value="${esc(c.kararTarihi)}">
              <span class="form-lbl">C.B.S No</span>
              <div class="split-inputs"><input class="uyap-input yr" readonly value="${esc(c.cbsYil)}"><span>/</span><input class="uyap-input no" readonly value="${esc(c.cbsNo)}"></div>
              <span class="form-lbl">Dava Açılış Tarihi</span>
              <input class="uyap-input" readonly value="${esc(c.acilisTarihi)}">
              <span class="form-lbl">Statü Bilgisi</span>
              <input class="uyap-input" readonly value="${esc(c.statu)}">
              <span class="form-lbl">Dosya Türü</span>
              <input class="uyap-input" readonly value="${esc(c.tur)}">
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:5px;gap:6px">
              <select id="cd-switch-case" class="uyap-select" aria-label="Dosya değiştir">${state.cases.map(x => `<option value="${esc(x.id)}"${x.id === c.id ? ' selected' : ''}>${esc(x.id)} (${esc(x.statu)})</option>`).join('')}</select>
              <button type="button" class="uyap-btn" id="cd-btn-safahat">Safahat</button>
            </div>
          </fieldset>
          <fieldset class="uyap-group">
            <legend>Yasa Yolu / Açılış</legend>
            <div class="form-grid-pair">
              <span class="form-lbl">Temyiz No</span>
              <input class="uyap-input" readonly value="${esc(c.temyizNo || 'Yıl / Sıra')}">
              <span class="form-lbl">İstinaf No</span>
              <input class="uyap-input" readonly value="${esc(c.istinafNo || 'Yıl / Sıra')}">
              <span class="form-lbl">Açılış Türü</span>
              <input class="uyap-input form-span-3" readonly value="${esc(c.acilisTuru)}">
              <div class="form-kyb-row">
                <span class="form-lbl">Kanun Yararına Bozma</span>
                <input class="uyap-input" readonly value="${esc(c.kyb)}">
                <span class="form-suc" title="${esc(c.suc)} (${esc(c.sevk)})">Suç: <strong>${esc(c.suc)}</strong> (${esc(c.sevk)})</span>
              </div>
            </div>
          </fieldset>
        </div>

        <div class="case-mid-grid">
          <div class="doc-tree-pane">
            <div style="font-size:11px;font-weight:700;color:#1f2937">Dosya Evrakı</div>
            <div class="doc-tree-box" role="tree" aria-label="Dosya Evrak Ağacı">${renderTreeHtml(c.tree)}</div>
            <div class="doc-tree-btns">
              <button type="button" class="uyap-btn" id="cd-btn-evraklar">${ICONS.folderYellowSm}<span>Evrakları Göster</span></button>
              <button type="button" class="uyap-btn" id="cd-btn-gerekceli">${ICONS.folderYellowSm}<span>Gerekçeli Karar</span></button>
              <button type="button" class="uyap-btn" id="cd-btn-onemli">${ICONS.folderSearchSm}<span>Önemli Evraklar</span></button>
              <button type="button" class="uyap-btn" id="cd-btn-iddianame">${ICONS.folderSearchSm}<span>İddianame</span></button>
              <button type="button" class="uyap-btn" id="cd-btn-ptt">${ICONS.env}<span>PTT Tebligatları</span></button>
            </div>
          </div>
          <div class="gauge-pane">
            <div class="gauge-title">Toplam Hedef Süre Bilgisi</div>
            <div class="gauge-body">${buildGaugeSvg(c)}</div>
          </div>
          ${(() => {
            const P = window.UyapPlugin657;
            const rem = P?.getReminder(c.id);
            const fallbackIso = rem ? rem.kesinIso : P?.trDateToIso(c.parties?.[0]?.kesinlesmeTarihi || '');
            const cd = fallbackIso && P ? P.formatCountdown(fallbackIso) : null;
            const noteRec = P?.getNote(c.id) || { text: '', updatedAt: '' };
            const bannerText = cd
              ? (rem ? cd.text : `${cd.text} · dosya özeti`)
              : 'Henüz hatırlatma yok — PTT ekranında sorgu yapınca otomatik hesaplanır';
            const bannerCls = cd ? cd.cls : '';
            return `<aside class="dosya-note-pane" aria-label="657 Dosya Notları ve Hatırlatma">
              <div class="dosya-note-title">
                <span>657 Dosya Notları &amp; Hatırlatma (${esc(c.id)})</span>
                <button type="button" class="uyap-btn k657-mini" id="cd-note-calc" title="Kesinleşme Hesaplayıcı">Hesapla</button>
              </div>
              <div class="dosya-note-banner ${bannerCls}" id="cd-note-banner">${esc(bannerText)}</div>
              <textarea class="uyap-textarea dosya-note-textarea" id="cd-note-text" placeholder="Bu dosyaya özel notlarınızı buraya yazın (tarayıcıda dosya bazlı saklanır)...">${esc(noteRec.text)}</textarea>
              <div class="dosya-note-foot">
                <span class="dosya-note-meta" id="cd-note-meta">${noteRec.updatedAt ? `Kayıt: ${esc(noteRec.updatedAt)}` : 'Dosya bazında yerel kayıt'}</span>
                <div style="display:flex;gap:4px">
                  <button type="button" class="uyap-btn k657-mini" id="cd-note-all">Hatırlatmalar</button>
                  <button type="button" class="uyap-btn uyap-btn-primary k657-mini" id="cd-note-save">Notu Kaydet</button>
                </div>
              </div>
            </aside>`;
          })()}
        </div>

        <div class="splitter-dots" aria-hidden="true">•••••••• ▲ ▽ ••••••••</div>
        <div style="display:flex;align-items:center;gap:6px">
          <input type="search" class="uyap-input" id="cd-party-filter" placeholder="Taraflarda ara..." style="width:240px">
          <span style="color:#525c68;font-size:10.5px">${c.parties.length} taraf kaydı</span>
        </div>
        <div class="table-scroll" role="region" aria-label="Taraf ve Karar Tablosu" tabindex="0" style="min-height:92px;max-height:175px">
          <table class="uyap-table" id="cd-party-table">
            <caption class="sr-only">Taraf Bilgileri ve Karar Özeti</caption>
            <thead>
              <tr>
                <th scope="col">Sıfatı</th><th scope="col">Adı</th><th scope="col">Vekilleri</th>
                <th scope="col">Uygulama Maddeleri</th><th scope="col">Sevk Maddeleri</th><th scope="col">Sevk Destek Maddeleri</th>
                <th scope="col">Karar Türü</th><th scope="col">Verilen Ceza</th><th scope="col">Tecil Bilgisi</th>
                <th scope="col">Kesinleşme Tarihi</th><th scope="col">Kesinleşme Türü</th><th scope="col">İlamat Numaraları</th>
              </tr>
            </thead>
            <tbody>
              ${c.parties.map((pt, i) => `<tr class="${i === 0 ? 'is-selected-strong' : ''}">
                <td>${esc(pt.sifat)}</td><td class="cell-bold">${esc(pt.ad)}</td><td>${esc(pt.vekil)}</td>
                <td>${esc(pt.uygulama)}</td><td>${esc(pt.sevk)}</td><td>${esc(pt.destek)}</td>
                <td>${esc(pt.kararTuru)}</td><td>${esc(pt.ceza)}</td><td>${esc(pt.tecil)}</td>
                <td>${esc(pt.kesinlesmeTarihi)}</td><td>${esc(pt.kesinlesmeTuru)}</td><td>${esc(pt.ilamat)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="case-footer">
        <div class="case-footer-fields">
          <span class="form-lbl">Savcılık Görüldüsü</span><input class="uyap-input" readonly value="${esc(c.savcilikGoruldusu)}">
          <span class="form-lbl">Tüm Dosya Kararı</span><input class="uyap-input" readonly value="${esc(c.tumKarar)}">
          <span class="form-lbl">Yargıtay Bilgileri</span><input class="uyap-input" readonly value="${esc(c.yargitayBilgi)}" style="grid-column: span 3">
        </div>
        <div class="case-footer-btns">
          <button type="button" class="uyap-btn" id="cd-f-yasa">Yasa Yolu Bilgileri</button>
          <button type="button" class="uyap-btn" id="cd-f-takip">Sanık Karar Takip Formu</button>
          <button type="button" class="uyap-btn" id="cd-f-ilam">İlam Dosya Bilgileri</button>
          <button type="button" class="uyap-btn uyap-btn-657" id="cd-f-657">657 Kesinleşme</button>
          <button type="button" class="uyap-btn" id="cd-f-erteleme">Taraf Erteleme Kararları</button>
          <button type="button" class="uyap-btn" id="cd-f-cezaevi">Kişi Cezaevi Bilgileri</button>
          <button type="button" class="uyap-btn" id="cd-f-diger">Diğer Dosya Bilgileri</button>
          <button type="button" class="uyap-btn uyap-btn-close-green" id="cd-f-kapat">Kapat</button>
        </div>
      </div>
    </div>`;

    $('#cd-switch-case', panel).addEventListener('change', (e) => {
      state.activeCaseId = e.target.value;
      state.pttCaseFilter = e.target.value;
      saveState();
      renderRecentCasesSelect();
      renderPanel('dosya_detay');
    });
    $('#cd-btn-safahat', panel).addEventListener('click', () => showSafahatModal(c));
    $$('[data-toggle]', panel).forEach(b => {
      b.addEventListener('click', () => {
        const box = $(`#tc-${b.dataset.toggle}`, panel);
        const open = box.hidden;
        box.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
        b.firstElementChild.textContent = open ? '▾' : '▸';
      });
    });
    $$('[data-doc-id]', panel).forEach(b => b.addEventListener('click', () => showDocModal(c, b.dataset.docId)));
    const firstDocByType = (kw) => Object.keys(c.docs).find(k => (c.docs[k].type + c.docs[k].title).toLocaleLowerCase('tr-TR').includes(kw)) || Object.keys(c.docs)[0];
    $('#cd-btn-evraklar', panel).addEventListener('click', () => $$('[data-toggle]', panel).forEach(b => { const box = $(`#tc-${b.dataset.toggle}`, panel); box.hidden = false; b.setAttribute('aria-expanded', 'true'); b.firstElementChild.textContent = '▾'; }));
    $('#cd-btn-gerekceli', panel).addEventListener('click', () => showDocModal(c, firstDocByType('gerekçeli')));
    $('#cd-btn-onemli', panel).addEventListener('click', () => showDocModal(c, Object.keys(c.docs)[0]));
    $('#cd-btn-iddianame', panel).addEventListener('click', () => showDocModal(c, firstDocByType('iddianame')));
    $('#cd-btn-ptt', panel).addEventListener('click', () => { state.pttCaseFilter = c.id; saveState(); openTab('ptt'); });
    $('#cd-party-filter', panel).addEventListener('input', (e) => {
      const q = e.target.value.toLocaleLowerCase('tr-TR');
      $$('#cd-party-table tbody tr', panel).forEach(tr => { tr.hidden = q && !tr.textContent.toLocaleLowerCase('tr-TR').includes(q); });
    });
    $('#cd-f-yasa', panel).addEventListener('click', () => showYasaYoluModal(c));
    $('#cd-f-takip', panel).addEventListener('click', () => openDialog({ title: `Sanık Karar Takip Formu — ${c.id}`, bodyHtml: `<p><strong>Dosya:</strong> ${esc(c.id)} — ${esc(c.suc)}</p><p><strong>Karar:</strong> ${esc(c.tumKarar || 'Henüz karar verilmedi.')}</p><p><strong>İlamat:</strong> ${esc(c.parties[0]?.ilamat || 'Oluşturulmadı')}</p>` }));
    $('#cd-f-ilam', panel).addEventListener('click', () => openDialog({ title: `İlam Dosya Bilgileri — ${c.id}`, bodyHtml: `<p><strong>İlamat:</strong> ${esc(c.parties[0]?.ilamat || 'Kesinleşme sonrası oluşturulacaktır.')}</p><p><strong>Kesinleşme:</strong> ${esc(c.parties[0]?.kesinlesmeTarihi || 'Beklemede')} ${esc(c.parties[0]?.kesinlesmeTuru || '')}</p>` }));
    $('#cd-f-657', panel).addEventListener('click', () => window.UyapPlugin657?.openKesinlesmeDialog(null, `${c.id} · ${c.kararTarihi || c.acilisTarihi}`));
    $('#cd-f-erteleme', panel).addEventListener('click', () => openDialog({ title: 'Taraf Erteleme Kararları', bodyHtml: '<p>Bu sentetik dosyada aktif erteleme/HAGB denetim kaydı bulunmamaktadır.</p>' }));
    $('#cd-f-cezaevi', panel).addEventListener('click', () => openDialog({ title: 'Kişi Cezaevi Bilgileri (Sentetik)', bodyHtml: `<p>${c.statu.includes('Tutuklu') ? '<strong>Durum:</strong> Örnek İl 1 Nolu Kapalı Ceza İnfaz Kurumu (Sentetik tutuklu kaydı).' : 'Bu dosyada cezaevi kaydı bulunmamaktadır.'}</p>` }));
    $('#cd-f-diger', panel).addEventListener('click', () => openDialog({ title: `Diğer Dosya Bilgileri — ${c.id}`, bodyHtml: `<p><strong>Dosya Türü:</strong> ${esc(c.tur)}</p><p><strong>C.B.S No:</strong> ${esc(c.cbsYil)}/${esc(c.cbsNo)}</p><p><strong>Hedef Süre:</strong> ${esc(c.gecenGun)} / ${esc(c.hedefGun)} gün</p>`, closedby: 'any' }));
    $('#cd-f-kapat', panel).addEventListener('click', () => closeTab('dosya_detay'));
    const saveDosyaNote = (silent = false) => {
      const rec = window.UyapPlugin657?.setNote(c.id, $('#cd-note-text', panel).value);
      $('#cd-note-meta', panel).textContent = rec && rec.updatedAt ? `Kayıt: ${rec.updatedAt}` : 'Not temizlendi';
      if (!silent) toast(`${c.id} dosya notu kaydedildi.`);
    };
    $('#cd-note-save', panel)?.addEventListener('click', () => saveDosyaNote(false));
    $('#cd-note-text', panel)?.addEventListener('blur', () => saveDosyaNote(true));
    $('#cd-note-all', panel)?.addEventListener('click', () => window.UyapPlugin657?.openRemindersDialog());
    $('#cd-note-calc', panel)?.addEventListener('click', () => window.UyapPlugin657?.openKesinlesmeDialog(
      { dateIso: c.kararTarihi || c.acilisTarihi }, `${c.id} · Karar/Açılış`
    ));
  }

  function showDocModal(c, docId) {
    const doc = c.docs[docId];
    if (!doc) { toast('Belge bulunamadı.'); return; }
    if (c.id === '2026/1' && doc.type.includes('Gerekçeli')) completeQuest('q-case', '2026/1 Dosyası ve Gerekçeli Karar');
    openDialog({
      title: `${doc.title} — ${c.id}`,
      bodyHtml: `<div class="doc-preview-sheet"><div class="dp-head">${esc(doc.title)}</div><div class="dp-meta"><strong>Dosya No:</strong> ${esc(c.id)} | <strong>Tarih:</strong> ${esc(doc.date)} | <strong>Tür:</strong> ${esc(doc.type)}</div><hr><pre>${esc(doc.body)}</pre></div>`,
      buttons: [
        { label: 'TXT İndir', value: 'dl', cls: 'uyap-btn', onClick: () => { downloadText(`${c.id.replace('/', '_')}_${docId}.txt`, doc.body); return false; } },
        { label: 'Yazdır', value: 'pr', cls: 'uyap-btn', onClick: () => { window.print(); return false; } },
        { label: 'Kapat', value: 'close', cls: 'uyap-btn uyap-btn-primary' }
      ],
      closedby: 'any'
    });
  }

  function showSafahatModal(c) {
    openDialog({
      title: `Safahat — ${c.id}`,
      bodyHtml: `<table class="uyap-table" style="min-width:480px"><thead><tr><th>Tarih</th><th>İşlem</th><th>Birim</th></tr></thead><tbody>${c.safahat.map(s => `<tr><td>${esc(s.tarih)}</td><td>${esc(s.islem)}</td><td>${esc(s.birim)}</td></tr>`).join('')}</tbody></table>`,
      closedby: 'any'
    });
  }

  function showYasaYoluModal(c) {
    openDialog({
      title: `Yasa Yolu Bilgileri — ${c.id}`,
      bodyHtml: `<p><strong>Statü:</strong> ${esc(c.statu)}</p><p><strong>İstinaf No:</strong> ${esc(c.istinafNo || 'Yok')}</p><p><strong>Temyiz No:</strong> ${esc(c.temyizNo || 'Yok')}</p><p><strong>Kanun Yararına Bozma:</strong> ${esc(c.kyb)}</p><p><strong>Yargıtay:</strong> ${esc(c.yargitayBilgi)}</p>`,
      closedby: 'any'
    });
  }

  // 3) PTT DEN TEBLİGAT/GÖNDERİ SORGULAMA (TBL_PTT_0011)
  function filteredPttRows() {
    const bq = state.pttBarcodeSearch.trim().toLocaleLowerCase('tr-TR');
    return state.pttRecords.filter(r => {
      if (bq) return r.barkod.toLocaleLowerCase('tr-TR').includes(bq);
      if (state.pttCaseFilter !== 'ALL' && r.caseId !== state.pttCaseFilter) return false;
      if (state.pttStatusFilter !== 'ALL') {
        if (state.pttStatusFilter === 'ETEB' && r.gonderiTipi !== 'E-TEBLİGAT') return false;
        else if (state.pttStatusFilter !== 'ETEB' && r.sonuc !== state.pttStatusFilter) return false;
      }
      return true;
    });
  }

  function renderPtt(panel) {
    const P = window.UyapPlugin657;
    if (!Array.isArray(state.pttSelectedIds)) state.pttSelectedIds = [];
    if (!state.pttCostDateByCase || typeof state.pttCostDateByCase !== 'object') state.pttCostDateByCase = {};
    const c = getCase(state.pttCaseFilter === 'ALL' ? state.activeCaseId : state.pttCaseFilter);
    const rows = filteredPttRows();
    const sel = rows.find(r => r.id === state.selectedPttId) || rows[0] || null;
    if (sel) state.selectedPttId = sel.id;

    // Gerçek tebligat tarifesi (tebligat-ucretleri.json 2026-12-04) — UYAP 300 TL sabit değeriyle kıyasla!
    const defaultCostIso = P?.trDateToIso(c.kararTarihi || c.acilisTarihi) || '2026-01-01';
    const costDateIso = state.pttCostDateByCase[c.id] || defaultCostIso;
    const acilisIso = P?.trDateToIso(c.acilisTarihi) || '';
    let realTotal = 0, uyapTotal = 0, kararSum = 0, kararCnt = 0, acilisSum = 0, acilisCnt = 0, selSum = 0, selCnt = 0;
    const rowMeta = rows.map(r => {
      const iso = P?.trDateToIso(r.tarih) || '';
      const realFee = P ? P.getTariffUnitFee(iso, r.gonderiTipi) : Number(r.tutar || 0);
      const uyapFee = Number(r.tutar || 0);
      const checked = state.pttSelectedIds.includes(r.id);
      realTotal += realFee;
      uyapTotal += uyapFee;
      if (iso && costDateIso && iso >= costDateIso) { kararSum += realFee; kararCnt++; }
      if (iso && acilisIso && iso >= acilisIso) { acilisSum += realFee; acilisCnt++; }
      if (checked) { selSum += realFee; selCnt++; }
      return { r, realFee, uyapFee, checked, differs: Math.abs(realFee - uyapFee) >= 0.01 };
    });
    const feeDiff = uyapTotal - realTotal;
    const allChecked = rows.length > 0 && rowMeta.every(m => m.checked);

    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('ptt')}
      <div class="ptt-wrap">
        <div class="ptt-top">
          <fieldset class="uyap-group">
            <legend>Dosya Bilgileri</legend>
            <div class="ptt-info-grid">
              <span class="form-lbl">Birim Adı</span><input class="uyap-input" readonly value="${esc(state.unit.name)}">
              <span class="form-lbl">Dosya No</span><div class="split-inputs"><input class="uyap-input yr" readonly value="${esc(c.esasYil)}"><span>/</span><input class="uyap-input no" readonly value="${esc(c.esasNo)}"></div>
              <span class="form-lbl">Açılış Tarihi</span><input class="uyap-input" readonly value="${esc(c.acilisTarihi)}">
              <span class="form-lbl">Dosya Türü</span><input class="uyap-input" readonly value="${esc(c.turKisa)}">
              <span class="form-lbl">Birleştirme Bilgisi</span><input class="uyap-input" readonly value="${esc(c.birlesme)}">
            </div>
          </fieldset>
          <fieldset class="uyap-group" style="display:flex;flex-direction:column;gap:5px">
            <legend>Taraf Bilgileri</legend>
            <div class="table-scroll" style="min-height:80px;max-height:110px">
              <table class="uyap-table" style="min-width:340px">
                <thead><tr><th>#</th><th>Sıfatı</th><th>Taraf Bilgisi</th><th>Vekilleri</th></tr></thead>
                <tbody>${c.parties.map((pt, i) => `<tr class="${i === 0 ? 'is-selected-strong' : ''}"><td>${i + 1}</td><td>${esc(pt.sifat)}</td><td>${esc(pt.ad)}</td><td>${esc(pt.vekil)}</td></tr>`).join('')}</tbody>
              </table>
            </div>
            <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap">
              <button type="button" class="uyap-btn" id="ptt-btn-evrak">Dosya Evrak Bilgileri</button>
              <button type="button" class="uyap-btn" id="ptt-btn-ayrinti">Dosya Ayrıntı Bilgileri</button>
              <button type="button" class="uyap-btn" id="ptt-btn-taraf">Taraf Ayrıntı Bilgileri</button>
            </div>
          </fieldset>
        </div>

        <fieldset class="uyap-group">
          <legend>Tebligat Statüsü</legend>
          <div class="ptt-filter-bar">
            <label for="ptt-case-sel" class="form-lbl">Dosya</label>
            <select id="ptt-case-sel" class="uyap-select">
              <option value="ALL"${state.pttCaseFilter === 'ALL' ? ' selected' : ''}>Tüm Dosyalar</option>
              ${state.cases.map(x => `<option value="${esc(x.id)}"${state.pttCaseFilter === x.id ? ' selected' : ''}>${esc(x.id)} — ${esc(x.turKisa)}</option>`).join('')}
            </select>
            <label for="ptt-barkod" class="form-lbl">Barkod <span style="color:#cc0000;font-size:9.5px">(Birim Bağımsız)</span></label>
            <input type="search" id="ptt-barkod" class="uyap-input" value="${esc(state.pttBarcodeSearch)}" placeholder="Örn: 4000000001001">
            <div style="display:flex;gap:6px;align-items:center">
              <select id="ptt-status-sel" class="uyap-select" aria-label="Tebligat Statüsü">
                <option value="ALL"${state.pttStatusFilter === 'ALL' ? ' selected' : ''}>Tüm Tebligatlar/Gönderiler</option>
                <option value="Tebliğ Edildi"${state.pttStatusFilter === 'Tebliğ Edildi' ? ' selected' : ''}>Tebliğ Edildi</option>
                <option value="Diğer"${state.pttStatusFilter === 'Diğer' ? ' selected' : ''}>Diğer</option>
                <option value="İade"${state.pttStatusFilter === 'İade' ? ' selected' : ''}>İade</option>
                <option value="Yolda/Beklemede"${state.pttStatusFilter === 'Yolda/Beklemede' ? ' selected' : ''}>Yolda / Beklemede</option>
                <option value="ETEB"${state.pttStatusFilter === 'ETEB' ? ' selected' : ''}>E-Tebligat (UETS)</option>
              </select>
              <button type="button" class="uyap-btn uyap-btn-primary" id="ptt-btn-sorgula">Sorgula</button>
            </div>
          </div>
        </fieldset>

        <div class="ptt-cost-strip" id="ptt-cost-strip" role="region" aria-label="Toplam Tebliğ Masrafları">
          <strong class="pc-title">Toplam Tebliğ Masrafları (Tarife ${esc(P?.getTariffVersion() || '')})</strong>
          <label for="ptt-cost-date" style="display:inline-flex;align-items:center;gap:4px">
            Karar/Baz Tarihi:
            <input type="date" id="ptt-cost-date" class="uyap-input" value="${esc(costDateIso)}">
          </label>
          <span class="ptt-cost-chip">Seçili Tarih Sonrası: <span class="pc-blue" id="ptt-cost-karar">${fmtMoney(kararSum)}</span> (${kararCnt})</span>
          <span class="ptt-cost-chip">Açılış Sonrası (${esc(c.acilisTarihi)}): <strong id="ptt-cost-acilis">${fmtMoney(acilisSum)}</strong> (${acilisCnt})</span>
          <span class="ptt-cost-chip">İşaretlenenler: <span class="pc-green" id="ptt-cost-selected">${fmtMoney(selSum)}</span> (<span id="ptt-cost-sel-cnt">${selCnt}</span>)</span>
          ${Math.abs(feeDiff) >= 0.01 ? `<span class="ptt-cost-chip"><span class="pc-red">UYAP Görünen ${fmtMoney(uyapTotal)} ≠ Gerçek ${fmtMoney(realTotal)} (${fmtMoney(feeDiff)} fark)</span></span>` : ''}
        </div>

        <div class="table-scroll" role="region" aria-label="PTT Tebligat Kayıtları" tabindex="0" style="min-height:130px;max-height:220px">
          <table class="uyap-table ptt-table" id="ptt-table">
            <caption class="sr-only">PTT Tebligat Listesi</caption>
            <thead>
              <tr>
                <th class="cell-center"><input type="checkbox" id="ptt-chk-all" aria-label="Tümünü seç"${allChecked ? ' checked' : ''}></th>
                <th>#</th><th>Dosya<br>No</th><th>Tebligat<br>Yapılan Kişi</th><th>Gönderi<br>Tipi</th><th>Tebligat<br>Türü</th><th>Tebligat<br>Tipi</th>
                <th class="col-addr">Tebligat<br>Adresi</th><th>Tebligat<br>Sonucu</th><th>Barkod<br>No</th><th>İlişkili<br>Barkod</th>
                <th class="cell-num">Tarife<br>(Gerçek)</th><th class="cell-num">UYAP<br>Tutarı</th><th>Oluşturma<br>Tarihi</th><th>Tebliğ Edilen<br>Evrak</th><th class="col-unit">Oluşturan<br>Birim Adı</th>
              </tr>
            </thead>
            <tbody>
              ${rowMeta.length ? rowMeta.map((m, i) => `
                <tr data-tid="${esc(m.r.id)}" class="${sel && sel.id === m.r.id ? 'is-selected' : ''}">
                  <td class="cell-center"><input type="checkbox" class="ptt-row-chk" data-chk-id="${esc(m.r.id)}" aria-label="${esc(m.r.barkod)} seç"${m.checked ? ' checked' : ''}></td>
                  <td>${i + 1}</td><td>${esc(m.r.dosyaNo)}</td><td>${esc(m.r.kisi)}</td><td>${esc(m.r.gonderiTipi)}</td>
                  <td>${esc(m.r.tebligatTuru)}</td><td>${esc(m.r.tebligatTipi)}</td><td class="col-addr">${esc(m.r.adres)}</td>
                  <td class="${m.r.sonuc === 'İade' ? 'cell-red' : m.r.sonuc === 'Tebliğ Edildi' ? 'cell-green' : ''}">${esc(m.r.sonuc)}</td>
                  <td class="cell-bold">${esc(m.r.barkod)}</td><td>${esc(m.r.iliskili)}</td>
                  <td class="cell-num uyap-real-fee">${fmtMoney(m.realFee)}</td>
                  <td class="cell-num${m.differs ? ' uyap-old-fee' : ''}">${fmtMoney(m.uyapFee)}</td>
                  <td>${esc(m.r.tarih)}</td><td>${esc(m.r.evrakTuru)}</td><td class="col-unit">${esc(m.r.birim)}</td>
                </tr>`).join('') : '<tr><td colspan="16" style="text-align:center;padding:16px;color:#6b7280">Kriterlere uygun tebligat kaydı bulunamadı.</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="ptt-summary-row">
          <strong>Taraf Tebligat Bilgileri :</strong>
          <div class="ptt-total"><span class="pc-green" style="color:#166534;font-weight:700">Gerçek Tarife Toplamı:</span> <strong id="ptt-real-total">${fmtMoney(realTotal)}</strong>${Math.abs(feeDiff) >= 0.01 ? ` &nbsp;|&nbsp; <span class="red">UYAP Görünen:</span> <s class="uyap-old-fee">${fmtMoney(uyapTotal)}</s>` : ''}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <button type="button" class="uyap-btn uyap-btn-primary" id="ptt-btn-live">PTT den Sorgula</button>
            <button type="button" class="uyap-btn" id="ptt-btn-657" style="color:#1d4ed8;font-weight:700">657 Kesinleşme Hesapla</button>
            <button type="button" class="uyap-btn" id="ptt-btn-show">Seçili Tebligat Bilgilerini Göster</button>
            <button type="button" class="uyap-btn" id="ptt-btn-new">+ Yeni Tebligat</button>
          </div>
        </div>

        <div class="table-scroll ptt-track-box" role="region" aria-label="PTT Barkod Hareketleri" tabindex="0">
          <table class="uyap-table" style="min-width:520px">
            <thead><tr><th>Tarih</th><th>İşlem Yeri</th><th>Açıklama</th></tr></thead>
            <tbody>
              ${sel && state.pttQueriedIds.includes(sel.id) ? sel.hareketler.map(h => `<tr><td>${esc(h.tarih)}</td><td>${esc(h.yer)}</td><td>${esc(h.aciklama)}</td></tr>`).join('')
                : '<tr><td colspan="3" style="text-align:center;padding:18px;color:#6b7280">Hareket geçmişini görmek için üstten bir satır seçip <strong>PTT den Sorgula</strong> butonuna basın.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="screen-footer">
        <span>Aranılan Kriterlere Uygun <strong>${rows.length}</strong> Adet Kayıt Bulunmuştur.</span>
        <div style="display:flex;gap:5px">
          <button type="button" class="uyap-btn" id="ptt-btn-report">Rapor Oluştur&amp;Kaydet</button>
          <button type="button" class="uyap-btn" id="ptt-btn-close">Kapat</button>
        </div>
      </div>
    </div>`;

    $('#ptt-case-sel', panel).addEventListener('change', (e) => { state.pttCaseFilter = e.target.value; if (e.target.value !== 'ALL') state.activeCaseId = e.target.value; saveState(); renderPanel('ptt'); });
    $('#ptt-status-sel', panel).addEventListener('change', (e) => { state.pttStatusFilter = e.target.value; saveState(); renderPanel('ptt'); });
    $('#ptt-btn-sorgula', panel).addEventListener('click', () => { state.pttBarcodeSearch = $('#ptt-barkod', panel).value.trim(); saveState(); renderPanel('ptt'); toast('Tebligat sorgulaması tamamlandı.'); });
    $('#ptt-barkod', panel).addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#ptt-btn-sorgula', panel).click(); });
    $('#ptt-cost-date', panel).addEventListener('change', (e) => {
      state.pttCostDateByCase[c.id] = e.target.value;
      saveState();
      renderPanel('ptt');
    });
    $('#ptt-chk-all', panel).addEventListener('change', (e) => {
      const ids = rows.map(r => r.id);
      if (e.target.checked) {
        state.pttSelectedIds = Array.from(new Set([...state.pttSelectedIds, ...ids]));
      } else {
        state.pttSelectedIds = state.pttSelectedIds.filter(id => !ids.includes(id));
      }
      saveState();
      renderPanel('ptt');
    });
    $$('.ptt-row-chk', panel).forEach(chk => {
      chk.addEventListener('click', (e) => e.stopPropagation());
      chk.addEventListener('change', () => {
        const id = chk.dataset.chkId;
        if (chk.checked) {
          if (!state.pttSelectedIds.includes(id)) state.pttSelectedIds.push(id);
        } else {
          state.pttSelectedIds = state.pttSelectedIds.filter(x => x !== id);
        }
        saveState();
        renderPanel('ptt');
      });
    });
    $$('#ptt-table tbody tr[data-tid]', panel).forEach(tr => tr.addEventListener('click', () => { state.selectedPttId = tr.dataset.tid; renderPanel('ptt'); }));
    $('#ptt-btn-live', panel).addEventListener('click', () => {
      if (!sel) { toast('Lütfen önce bir tebligat satırı seçin.'); return; }
      if (!state.pttQueriedIds.includes(sel.id)) state.pttQueriedIds.push(sel.id);
      saveState();

      // Otomatik tebliğ tarihi çıkarımı → Kesinleşme hesabı → En güncel hatırlatma kaydı
      let msgExtra = '';
      if (P) {
        const isUets = sel.gonderiTipi === 'E-TEBLİGAT';
        const hitMove = (sel.hareketler || []).find(h => /tebliğ edildi|muhtara teslim/i.test(h.aciklama)) || null;
        const baseIso = isUets
          ? P.trDateToIso(sel.tarih)
          : (hitMove ? P.trDateToIso(hitMove.tarih) : P.trDateToIso(sel.tarih));
        if (baseIso) {
          const res = P.calculate({ dateIso: baseIso, count: 2, unit: 'hafta', rejim: 'ceza', uets: isUets, adliIslesin: false });
          if (res) {
            const saved = P.saveReminder(sel.caseId, {
              kesinIso: res.kesinIso,
              sonIslemIso: res.sonIso,
              tebligIso: res.tebligIso,
              uets: isUets,
              kaynak: `PTT ${sel.barkod} (${sel.evrakTuru})`
            }, false);
            msgExtra = saved.updated
              ? ` · Hatırlatma kaydedildi: ${sel.caseId} → ${res.kesinFmt}`
              : ` · Daha güncel hatırlatma korundu: ${sel.caseId} → ${P.fmtDots(P.parseIso(saved.active.kesinIso))}`;
          }
        }
      }
      renderPanel('ptt');
      if (state.openTabs.includes('dosya_detay')) renderPanel('dosya_detay');
      completeQuest('q-ptt', 'PTT Barkod Sorgulama');
      toast(`PTT hareket sorgusu getirildi (sentetik): ${sel.barkod}${msgExtra}`);
    });
    $('#ptt-btn-657', panel).addEventListener('click', () => {
      if (!sel) { window.UyapPlugin657?.openKesinlesmeDialog(); return; }
      window.UyapPlugin657?.openKesinlesmeDialog(
        { dateIso: sel.tarih, uets: sel.gonderiTipi === 'E-TEBLİGAT' },
        `${sel.dosyaNo} · ${sel.kisi} · ${sel.barkod} (${sel.tarih})`
      );
    });
    $('#ptt-btn-show', panel).addEventListener('click', () => {
      if (!sel) return;
      openDialog({
        title: `Tebligat Detayı — ${sel.barkod}`,
        bodyHtml: `<p><strong>Dosya:</strong> ${esc(sel.dosyaNo)} | <strong>Muhatap:</strong> ${esc(sel.kisi)}</p><p><strong>Adres:</strong> ${esc(sel.adres)}</p><p><strong>Tür / Tutar:</strong> ${esc(sel.tebligatTuru)} — ${fmtMoney(sel.tutar)}</p><p><strong>Sonuç:</strong> ${esc(sel.sonuc || 'Beklemede')}</p><ul>${sel.hareketler.map(h => `<li><strong>${esc(h.tarih)}</strong> — ${esc(h.yer)}: ${esc(h.aciklama)}</li>`).join('')}</ul>`,
        closedby: 'any'
      });
    });
    $('#ptt-btn-new', panel).addEventListener('click', () => openTab('tebligat_yeni'));
    $('#ptt-btn-evrak', panel).addEventListener('click', () => { state.activeCaseId = c.id; openTab('dosya_detay'); });
    $('#ptt-btn-ayrinti', panel).addEventListener('click', () => { state.activeCaseId = c.id; openTab('dosya_detay'); });
    $('#ptt-btn-taraf', panel).addEventListener('click', () => openDialog({ title: `Taraf Ayrıntı — ${c.parties[0]?.ad || ''}`, bodyHtml: `<p><strong>Sıfatı:</strong> ${esc(c.parties[0]?.sifat)}</p><p><strong>Adres (Sentetik):</strong> ${esc(c.parties[0]?.adres)}</p><p><strong>Vekil:</strong> ${esc(c.parties[0]?.vekil || 'Yok')}</p>`, closedby: 'any' }));
    $('#ptt-btn-report', panel).addEventListener('click', () => exportCsv('uyap-ptt-rapor.csv', ['Dosya', 'Kisi', 'Barkod', 'Turu', 'Sonuc', 'Tutar', 'Tarih'], rows.map(r => [r.dosyaNo, r.kisi, r.barkod, r.tebligatTuru, r.sonuc, r.tutar, r.tarih])));
    $('#ptt-btn-close', panel).addEventListener('click', () => closeTab('ptt'));
  }

  // 4) CEZA DOSYA ARAMA
  function renderCezaArama(panel) {
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('ceza_arama')}
      <div class="panel-pad">
        <fieldset class="uyap-group">
          <legend>Arama Kriterleri</legend>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <input type="search" id="ca-q" class="uyap-input" placeholder="Esas No, Taraf Adı, Suç..." style="width:260px">
            <select id="ca-statu" class="uyap-select"><option value="">Tüm Statüler</option><option>Açık</option><option>Açık (Tutuklu)</option><option>İstinafta</option><option>Kapalı</option></select>
            <button type="button" class="uyap-btn uyap-btn-primary" id="ca-btn-go">Ara</button>
          </div>
        </fieldset>
        <div class="table-scroll" role="region" aria-label="Dosya Arama Sonuçları" tabindex="0">
          <table class="uyap-table" id="ca-table">
            <thead><tr><th>Esas No</th><th>Karar No</th><th>Statü</th><th>Dosya Türü</th><th>Taraf(lar)</th><th>Suç</th><th>Hedef Süre</th><th>İşlem</th></tr></thead>
            <tbody id="ca-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>`;
    const draw = () => {
      const q = $('#ca-q', panel).value.trim().toLocaleLowerCase('tr-TR');
      const st = $('#ca-statu', panel).value;
      const list = state.cases.filter(c => {
        if (st && c.statu !== st) return false;
        if (q && !(c.id + ' ' + c.suc + ' ' + c.parties.map(p => p.ad).join(' ')).toLocaleLowerCase('tr-TR').includes(q)) return false;
        return true;
      });
      $('#ca-tbody', panel).innerHTML = list.map(c => `<tr>
        <td class="cell-bold">${esc(c.id)}</td><td>${c.kararNo ? esc(c.kararYil + '/' + c.kararNo) : '-'}</td>
        <td>${esc(c.statu)}</td><td>${esc(c.tur)}</td><td>${esc(c.parties.map(p => `${p.sifat}: ${p.ad}`).join(', '))}</td>
        <td>${esc(c.suc)}</td><td>${c.gecenGun} / ${c.hedefGun} gün</td>
        <td><button type="button" class="uyap-btn" data-open="${esc(c.id)}">Dosyayı Aç</button> <button type="button" class="uyap-btn" data-ptto="${esc(c.id)}">PTT</button></td>
      </tr>`).join('');
      $$('[data-open]', panel).forEach(b => b.addEventListener('click', () => { state.activeCaseId = b.dataset.open; renderRecentCasesSelect(); openTab('dosya_detay'); }));
      $$('[data-ptto]', panel).forEach(b => b.addEventListener('click', () => { state.pttCaseFilter = b.dataset.ptto; state.activeCaseId = b.dataset.ptto; openTab('ptt'); }));
    };
    draw();
    $('#ca-btn-go', panel).addEventListener('click', draw);
    $('#ca-q', panel).addEventListener('input', draw);
    $('#ca-statu', panel).addEventListener('change', draw);
  }

  // 5) EVRAK ARAMA
  function renderEvrakArama(panel) {
    const allDocs = [];
    state.cases.forEach(c => Object.entries(c.docs).forEach(([id, d]) => allDocs.push({ caseId: c.id, docId: id, ...d })));
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('evrak_arama')}
      <div class="panel-pad">
        <div style="display:flex;gap:8px;align-items:center"><input type="search" id="ea-q" class="uyap-input" placeholder="Evrak adı, dosya no veya tür ara..." style="width:280px"><span id="ea-cnt" style="color:#525c68"></span></div>
        <div class="table-scroll"><table class="uyap-table"><thead><tr><th>Dosya No</th><th>Tarih</th><th>Tür</th><th>Evrak Başlığı</th><th>İşlem</th></tr></thead><tbody id="ea-tbody"></tbody></table></div>
      </div>
    </div>`;
    const draw = () => {
      const q = $('#ea-q', panel).value.trim().toLocaleLowerCase('tr-TR');
      const list = allDocs.filter(d => !q || (d.caseId + ' ' + d.type + ' ' + d.title + ' ' + d.body).toLocaleLowerCase('tr-TR').includes(q));
      $('#ea-cnt', panel).textContent = `${list.length} evrak bulundu`;
      $('#ea-tbody', panel).innerHTML = list.map((d, i) => `<tr><td class="cell-bold">${esc(d.caseId)}</td><td>${esc(d.date)}</td><td>${esc(d.type)}</td><td>${esc(d.title)}</td><td><button type="button" class="uyap-btn" data-di="${i}">Önizle</button></td></tr>`).join('');
      $$('[data-di]', panel).forEach(b => b.addEventListener('click', () => { const d = list[Number(b.dataset.di)]; showDocModal(getCase(d.caseId), d.docId); }));
    };
    draw();
    $('#ea-q', panel).addEventListener('input', draw);
  }

  // 6) GİDEN EVRAK OLUŞTURMA
  function renderEvrakOlustur(panel) {
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('evrak_olustur')}
      <div class="panel-pad">
        <fieldset class="uyap-group">
          <legend>Yeni Giden Evrak Taslağı (Onay Akışı Simülasyonu)</legend>
          <div style="display:grid;grid-template-columns:130px 1fr;gap:6px 8px;max-width:760px;align-items:center">
            <label for="eo-case">Dosya</label>
            <select id="eo-case" class="uyap-select">${state.cases.map(c => `<option value="${esc(c.id)}"${c.id === state.activeCaseId ? ' selected' : ''}>${esc(c.id)} — ${esc(c.suc)}</option>`).join('')}</select>
            <label for="eo-tpl">Evrak Şablonu</label>
            <select id="eo-tpl" class="uyap-select">${Object.keys(SEED.DOC_TEMPLATES).map(k => `<option>${esc(k)}</option>`).join('')}</select>
            <label for="eo-to">Alıcı Birim / Kişi</label>
            <input id="eo-to" class="uyap-input" value="Örnek İl Emniyet Müdürlüğü">
            <label for="eo-body" style="align-self:start;padding-top:4px">Evrak Metni</label>
            <textarea id="eo-body" class="uyap-textarea" rows="10"></textarea>
          </div>
          <div style="display:flex;gap:6px;margin-top:10px">
            <button type="button" class="uyap-btn uyap-btn-primary" id="eo-send">Kaydet ve Onaya Gönder</button>
            <button type="button" class="uyap-btn" id="eo-dl">TXT Olarak İndir</button>
          </div>
        </fieldset>
      </div>
    </div>`;
    const fillTpl = () => {
      const cId = $('#eo-case', panel).value;
      const tKey = $('#eo-tpl', panel).value;
      $('#eo-body', panel).value = (SEED.DOC_TEMPLATES[tKey] || '').replaceAll('{{DOSYA}}', cId + ' Esas');
    };
    fillTpl();
    $('#eo-case', panel).addEventListener('change', fillTpl);
    $('#eo-tpl', panel).addEventListener('change', fillTpl);
    $('#eo-dl', panel).addEventListener('click', () => downloadText('uyap_taslak_evrak.txt', $('#eo-body', panel).value));
    $('#eo-send', panel).addEventListener('click', () => {
      const c = getCase($('#eo-case', panel).value);
      const tKey = $('#eo-tpl', panel).value;
      const body = $('#eo-body', panel).value.trim();
      const docId = `d-u-${state.nextSeq++}`;
      const today = $('#hdr-clock').textContent.split(' ')[0];
      c.docs[docId] = { title: `${tKey.toLocaleUpperCase('tr-TR')} (SİMÜLASYON)`, date: today, type: tKey, body };
      c.tree[0].children.unshift({ name: `${tKey} (${today})`, docId });
      c.safahat.push({ tarih: today, islem: `${tKey} hazırlandı ve onaya gönderildi (${$('#eo-to', panel).value})`, birim: state.unit.name });
      state.workItems.unshift({
        id: `w-e-${state.nextSeq++}`, caseId: c.id, dosya: c.id,
        baslatanKurum: state.unit.name, baslatanKisi: state.unit.user,
        gonderenKurum: state.unit.name, gonderenKisi: state.unit.user,
        tarih: $('#hdr-clock').textContent, tarihGun: 'Bugün',
        baslik: `Giden Evrak Onayı (${tKey})`, detay: `Alıcı: ${$('#eo-to', panel).value}`,
        prio: 'flag', bucket: 'onaya', status: 'pending', docType: tKey
      });
      saveState();
      completeQuest('q-evrak', 'Giden Evrak Oluşturma');
      toast(`${tKey} kaydedildi, İş Listesi → Onaya Gelecekler klasörüne gönderildi.`);
      openTab('is_listesi');
    });
  }

  // 7) TEBLİGAT HAZIRLAMA
  function renderTebligatYeni(panel) {
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('tebligat_yeni')}
      <div class="panel-pad">
        <fieldset class="uyap-group">
          <legend>Yeni Sentetik Tebligat / UETS Gönderisi Oluştur</legend>
          <div style="display:grid;grid-template-columns:140px 1fr;gap:7px 8px;max-width:620px;align-items:center">
            <label for="ty-case">Dosya</label>
            <select id="ty-case" class="uyap-select">${state.cases.map(c => `<option value="${esc(c.id)}"${c.id === state.activeCaseId ? ' selected' : ''}>${esc(c.id)} — ${esc(c.suc)}</option>`).join('')}</select>
            <label for="ty-party">Muhatap Taraf</label>
            <select id="ty-party" class="uyap-select"></select>
            <label for="ty-kind">Gönderi Tipi</label>
            <select id="ty-kind" class="uyap-select"><option value="NORMAL">NORMAL — Kapalı Tebligat (Tarife: 300,00 TL)</option><option value="E-TEBLİGAT">E-TEBLİGAT — UETS (Tarife: 20,00 TL)</option></select>
            <label for="ty-evrak">Tebliğ Edilen Evrak</label>
            <select id="ty-evrak" class="uyap-select"><option>Gerekçeli Karar</option><option>İddianame-Genel Karar/Müzekkere</option><option>Duruşma Zaptı</option><option>Bilirkişi Raporu</option></select>
          </div>
          <div style="margin-top:10px"><button type="button" class="uyap-btn uyap-btn-primary" id="ty-create">Barkod Üret ve Tebligat Listesine Ekle</button></div>
        </fieldset>
      </div>
    </div>`;
    const syncParties = () => {
      const c = getCase($('#ty-case', panel).value);
      $('#ty-party', panel).innerHTML = c.parties.map((p, i) => `<option value="${i}">${esc(p.sifat.toLocaleUpperCase('tr-TR'))} ${esc(p.ad)} — ${esc(p.adres)}</option>`).join('');
    };
    syncParties();
    $('#ty-case', panel).addEventListener('change', syncParties);
    $('#ty-create', panel).addEventListener('click', () => {
      const c = getCase($('#ty-case', panel).value);
      const pt = c.parties[Number($('#ty-party', panel).value)] || c.parties[0];
      const kind = $('#ty-kind', panel).value;
      const seq = 4000000000000 + state.nextSeq++ * 7;
      const barkod = kind === 'E-TEBLİGAT' ? `UETS000${state.nextSeq}` : String(seq);
      const today = $('#hdr-clock').textContent.split(' ')[0];
      const tutar = window.UyapPlugin657 ? window.UyapPlugin657.getTariffUnitFee(today, kind) : (kind === 'E-TEBLİGAT' ? 20.0 : 300.0);
      state.pttRecords.unshift({
        id: `t-u-${state.nextSeq}`, caseId: c.id, dosyaNo: c.id,
        kisi: `${pt.sifat.toLocaleUpperCase('tr-TR')} ${pt.ad}`,
        gonderiTipi: kind, tebligatTuru: kind === 'E-TEBLİGAT' ? 'UETS' : 'Kapalı Tebligat',
        tebligatTipi: kind === 'E-TEBLİGAT' ? 'Elektronik Tebligat' : 'Normal Tebligat',
        adres: kind === 'E-TEBLİGAT' ? 'UETS: 10000-20000-99999 (Sentetik)' : pt.adres,
        sonuc: 'Yolda/Beklemede', barkod, iliskili: '', tutar, tarih: today,
        evrakTuru: $('#ty-evrak', panel).value, birim: state.unit.name,
        hareketler: [{ tarih: $('#hdr-clock').textContent, yer: kind === 'E-TEBLİGAT' ? 'UETS Merkezi' : 'Örnek İl Adliye PTT Şubesi', aciklama: 'Gönderi Oluşturuldu (Sentetik Kayıt)' }]
      });
      state.pttCaseFilter = c.id;
      state.activeCaseId = c.id;
      saveState();
      completeQuest('q-tebligat', 'Yeni Tebligat Oluşturma');
      toast(`Yeni tebligat eklendi: ${barkod} (${fmtMoney(tutar)})`);
      openTab('ptt');
    });
  }

  // 8) DURUŞMA LİSTESİ
  function renderDurusma(panel) {
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('durusma')}
      <div class="panel-pad">
        <div class="table-scroll">
          <table class="uyap-table">
            <thead><tr><th>Tarih</th><th>Saat</th><th>Dosya No</th><th>Celse</th><th>Tür / Öncelik</th><th>SEGBİS</th><th>Açıklama</th><th>İşlem</th></tr></thead>
            <tbody>${state.hearings.map(h => `<tr>
              <td class="cell-bold">${esc(h.tarih)}</td><td>${esc(h.saat)}</td><td>${esc(h.caseId)}</td><td>${esc(h.celse)}</td>
              <td class="${h.sifat.includes('Tutuklu') ? 'cell-red' : ''}">${esc(h.sifat)}</td><td>${esc(h.segbis)}</td><td>${esc(h.aciklama)}</td>
              <td><button type="button" class="uyap-btn" data-hc="${esc(h.caseId)}">Dosyayı Aç</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    </div>`;
    $$('[data-hc]', panel).forEach(b => b.addEventListener('click', () => { state.activeCaseId = b.dataset.hc; openTab('dosya_detay'); }));
  }

  // 9) KESİNLEŞME ŞERHİ SİHİRBAZI
  function renderKesinlesme(panel) {
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('kesinlesme')}
      <div class="panel-pad">
        <fieldset class="uyap-group">
          <legend>Kanun Yolu Süresi ve Kesinleşme Tarihi Simülatörü</legend>
          <div style="display:grid;grid-template-columns:160px 240px;gap:7px 8px;align-items:center">
            <label for="ks-date">Tebliğ / Tefhim Tarihi</label><input type="date" id="ks-date" class="uyap-input" value="2026-02-26">
            <label for="ks-rule">Kanun Yolu / Süre</label>
            <select id="ks-rule" class="uyap-select">
              <option value="14">2 Hafta (CMK / HMK İstinaf / Basit Yargılama İtiraz)</option>
              <option value="7">7 Gün (Eski / Özel Kısa Süre Örneği)</option>
              <option value="30">30 Gün (İYUK İstinaf / İdari Yargı)</option>
            </select>
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;align-items:center">
            <button type="button" class="uyap-btn uyap-btn-primary" id="ks-calc">Hesapla</button>
            <span id="ks-res" style="font-weight:700;color:#166534"></span>
          </div>
          <p style="margin-top:10px;color:#525c68;font-size:10.5px">Resmî tatil / adli tatil kontrollü gerçek hesap için <a href="https://657.com.tr/kesinlesme/" target="_blank" rel="noopener">657.com.tr/kesinlesme</a> aracını kullanabilirsiniz.</p>
        </fieldset>
      </div>
    </div>`;
    $('#ks-calc', panel).addEventListener('click', () => {
      const dStr = $('#ks-date', panel).value;
      const days = Number($('#ks-rule', panel).value);
      if (!dStr) return;
      const dt = new Date(dStr + 'T12:00:00');
      dt.setDate(dt.getDate() + days);
      while (dt.getDay() === 0 || dt.getDay() === 6) dt.setDate(dt.getDate() + 1);
      const out = dt.toLocaleDateString('tr-TR');
      $('#ks-res', panel).textContent = `Son gün: ${out} (hafta sonu atlandı — ertesi iş günü kesinleşme adayı)`;
    });
  }

  // 10) RAPORLAR / HEDEF SÜRE
  function renderRaporlar(panel) {
    const openCnt = state.cases.filter(c => c.statu.startsWith('Açık')).length;
    const closedCnt = state.cases.filter(c => c.statu === 'Kapalı').length;
    const totalPtt = state.pttRecords.reduce((s, r) => s + Number(r.tutar || 0), 0);
    const pendingWork = state.workItems.filter(w => w.status === 'pending').length;
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('raporlar')}
      <div class="panel-pad">
        <div class="kpi-row">
          <div class="kpi-card"><div class="k-lbl">Toplam Dosya</div><div class="k-val">${state.cases.length}</div></div>
          <div class="kpi-card red"><div class="k-lbl">Derdest (Açık) Dosya</div><div class="k-val">${openCnt}</div></div>
          <div class="kpi-card green"><div class="k-lbl">Karara Çıkan / Kapalı</div><div class="k-val">${closedCnt}</div></div>
          <div class="kpi-card"><div class="k-lbl">Bekleyen İş Listesi</div><div class="k-val">${pendingWork}</div></div>
          <div class="kpi-card red"><div class="k-lbl">Toplam Tebligat Gideri</div><div class="k-val">${fmtMoney(totalPtt)}</div></div>
        </div>
        <fieldset class="uyap-group">
          <legend>Dosya Bazlı Hedef Süre Kullanımı</legend>
          <div style="display:flex;flex-direction:column;gap:7px">
            ${state.cases.map(c => {
              const pct = Math.min(100, Math.round((c.gecenGun / c.hedefGun) * 100));
              const col = pct > 80 ? '#dc2626' : pct > 50 ? '#d97706' : '#15803d';
              return `<div style="display:grid;grid-template-columns:80px 1fr 110px;gap:10px;align-items:center">
                <strong>${esc(c.id)}</strong>
                <div style="background:#e5e7eb;height:14px;border:1px solid #9aa4b2"><div style="width:${pct}%;height:100%;background:${col}"></div></div>
                <span style="text-align:right">${c.gecenGun} / ${c.hedefGun} gün (%${pct})</span>
              </div>`;
            }).join('')}
          </div>
        </fieldset>
      </div>
    </div>`;
  }

  // 11) EĞİTİM SENARYOLARI
  function renderSenaryolar(panel) {
    const done = SEED.TRAINING_QUESTS.filter(q => state.questsDone[q.id]).length;
    panel.innerHTML = `<div class="ws-panel-inner">
      ${bannerHtml('senaryolar')}
      <div class="panel-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <strong>Adım Adım UYAP Eğitim Senaryoları — Tamamlanan: ${done}/${SEED.TRAINING_QUESTS.length}</strong>
          <button type="button" class="uyap-btn uyap-btn-danger" id="sn-reset">Tüm Demo Verilerini Sıfırla</button>
        </div>
        ${SEED.TRAINING_QUESTS.map(q => `<div class="quest-card${state.questsDone[q.id] ? ' done' : ''}">
          <div><strong>${esc(q.title)}</strong><div style="color:#475569;margin-top:2px">${esc(q.desc)}</div></div>
          <span class="quest-badge">${state.questsDone[q.id] ? '✓ TAMAMLANDI' : 'BEKLİYOR'}</span>
        </div>`).join('')}
      </div>
    </div>`;
    $('#sn-reset', panel).addEventListener('click', () => runAction('action:reset_demo'));
  }

  // ---------- Context Menu ----------
  const ctxMenu = $('#ctx-menu');
  function showCtxMenu(x, y, items) {
    ctxMenu.innerHTML = '';
    items.forEach(it => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mb-item';
      b.textContent = it.label;
      b.addEventListener('click', () => {
        if (supportsPopover && ctxMenu.matches(':popover-open')) ctxMenu.hidePopover();
        it.fn();
      });
      ctxMenu.appendChild(b);
    });
    if (supportsPopover) {
      ctxMenu.showPopover();
      ctxMenu.style.position = 'fixed';
      ctxMenu.style.left = Math.min(x, window.innerWidth - 200) + 'px';
      ctxMenu.style.top = Math.min(y, window.innerHeight - 140) + 'px';
    }
  }

  // ---------- Actions ----------
  function showHelpModal() {
    openDialog({
      title: 'UYAP Simülatörü — Yardım & Klavye Kısayolları',
      bodyHtml: `<p><strong>Önemli Bilgilendirme:</strong> Bu uygulama 657.com.tr tarafından hazırlanan <strong>%100 sentetik veriyle çalışan</strong> bağımsız bir eğitim simülatörüdür. Gerçek UYAP sistemine veya hiçbir kişisel veriye bağlı değildir.</p>
      <ul>
        <li><code>Ctrl+K</code> — Menü Arama kutusuna odaklanır</li>
        <li><code>F1</code> — Bu yardım penceresini açar</li>
        <li><code>← / → / ↓</code> — Ana menü çubuğu ve sekmelerde klavye ile gezinme</li>
        <li><strong>İş Listesi</strong> satırına çift tıklayarak evrakı önizleyip onay/red verebilirsiniz; sağ tık menüsü de aktiftir.</li>
        <li><strong>PTT den Tebligat/Gönderi Sorgulama</strong> ekranında satır seçip <em>PTT den Sorgula</em> butonuna basın.</li>
      </ul>`,
      closedby: 'any'
    });
  }

  function runAction(action, args) {
    if (!action) return;
    if (action.startsWith('tab:')) {
      const tab = action.slice(4);
      if (args?.folder) state.workFolder = args.folder;
      openTab(tab);
      return;
    }
    if (action.startsWith('screen:')) { openTab(action.slice(7)); return; }
    if (action.startsWith('ext:')) { window.open(action.slice(4), '_blank', 'noopener'); return; }
    if (action.startsWith('info:')) {
      const map = {
        dagitim: 'Dağıtım Planı Tanımlama ekranı bu eğitim sürümünde özet bilgilendirme olarak sunulmaktadır.',
        tarayici: 'Evrak Tarayıcı donanım bağlantısı gerektirmediği için simüle edilmemiştir; Yeni İşler ile sanal evrak ekleyebilirsiniz.',
        duzeltme: 'Düzeltme ve Tarih/Sayı işlemleri eğitim modunda Giden Evrak Oluşturma ekranı üzerinden denenebilir.',
        akis: 'İş Akışı Şablonu & Kural Tanımlama modülü yalnızca görsel eğitim amaçlı menüde yer almaktadır.',
        infaz: 'İlamat & Denetimli Serbestlik özeti için Ayrıntılı Ceza Dosya Bilgileri → İlam Dosya Bilgileri butonunu kullanabilirsiniz.',
        entegrasyon: 'Dış kurum sorgulamaları (MERNİS/TAKBİS/PTT) güvenlik gereği %100 sentetik veriyle simüle edilir.'
      };
      openDialog({ title: 'Bilgi', bodyHtml: `<p>${esc(map[action.slice(5)] || 'Eğitim simülatörü bilgilendirmesi.')}</p>`, closedby: 'any' });
      return;
    }
    switch (action) {
      case 'action:close_active_tab': closeTab(state.activeTab); break;
      case 'action:print': window.print(); break;
      case 'action:approve_selected': decideWork(state.selectedWorkId, 'approved'); break;
      case 'action:open_gerekceli': { const c = getCase(state.activeCaseId); showDocModal(c, Object.keys(c.docs)[0]); break; }
      case 'action:yasa_yolu_modal': showYasaYoluModal(getCase(state.activeCaseId)); break;
      case 'action:mernis_modal':
        openDialog({ title: 'MERNİS / KPS Adres Sorgulama (Sentetik)', bodyHtml: `<p><strong>Kayıtlı Adres (Sentetik):</strong> ${esc(getCase(state.activeCaseId).parties[0]?.adres || '-')}</p><p class="cell-sub">Gerçek MERNİS bağlantısı yoktur; tamamen kurgusal eğitim adresidir.</p>`, closedby: 'any' });
        break;
      case 'action:eimza_modal':
        openDialog({ title: 'E-İmza Doğrulama (Sentetik)', bodyHtml: '<p>Seçili sentetik evrak için örnek doğrulama durumu: <strong style="color:#166534">GEÇERLİ (Eğitim Simülasyonu)</strong></p><p>Gerçek e-imza / UDF işlemleri için <a href="https://udf.657.com.tr/" target="_blank" rel="noopener">udf.657.com.tr</a> aracını açabilirsiniz.</p>', closedby: 'any' });
        break;
      case 'action:role_modal':
        openDialog({
          title: 'Kullanıcı Rolü Değiştir',
          bodyHtml: `<select id="role-sel" class="uyap-select" style="width:100%"><option>Yazı İşleri Müdürü</option><option>Zabıt Kâtibi</option><option>Hâkim</option><option>Cumhuriyet Savcısı</option><option>Stajyer / Eğitim</option></select>`,
          buttons: [
            { label: 'İptal', value: 'cancel', cls: 'uyap-btn' },
            { label: 'Uygula', value: 'ok', cls: 'uyap-btn uyap-btn-primary', onClick: (d) => { state.unit.role = $('#role-sel', d).value; saveState(); applyPrefs(); if (state.activeTab === 'is_listesi') renderPanel('is_listesi'); toast(`Rol değiştirildi: ${state.unit.role}`); } }
          ]
        });
        break;
      case 'action:unit_modal':
        openDialog({
          title: 'Birim Değiştir (Sentetik)',
          bodyHtml: `<select id="unit-sel" class="uyap-select" style="width:100%"><option>Örnek İl 1. Asliye Ceza Mahkemesi</option><option>Örnek İl 2. Asliye Ceza Mahkemesi</option><option>Örnek İl 1. Ağır Ceza Mahkemesi</option><option>Örnek İl 1. Sulh Ceza Hâkimliği</option></select>`,
          buttons: [
            { label: 'İptal', value: 'cancel', cls: 'uyap-btn' },
            { label: 'Değiştir', value: 'ok', cls: 'uyap-btn uyap-btn-primary', onClick: (d) => { state.unit.name = $('#unit-sel', d).value; saveState(); applyPrefs(); renderTabs(); toast(`Birim değiştirildi: ${state.unit.name}`); } }
          ]
        });
        break;
      case 'action:toggle_font': state.largeFont = !state.largeFont; saveState(); applyPrefs(); toast(state.largeFont ? 'Büyük yazı boyutu açıldı.' : 'Normal yazı boyutuna dönüldü.'); break;
      case 'action:toggle_theme': state.theme = state.theme === 'hc' ? 'classic' : 'hc'; saveState(); applyPrefs(); toast(state.theme === 'hc' ? 'Yüksek kontrast teması açıldı.' : 'Klasik UYAP temasına dönüldü.'); break;
      case 'action:help_modal': showHelpModal(); break;
      case 'action:about_modal':
        openDialog({ title: 'Hakkında — UYAP Simülatörü v1.0', bodyHtml: '<p><strong>657.com.tr UYAP Masaüstü Eğitim Simülatörü</strong></p><p>Bu proje adliye personeli, avukat adayları ve GYS hazırlık öğrencilerinin UYAP ekranlarını risksiz bir ortamda tanıması amacıyla oluşturulmuştur. İçerdiği tüm veri <strong>%100 sentetiktir</strong>.</p>', closedby: 'any' });
        break;
      case 'action:plugin_kesinlesme': window.UyapPlugin657?.openKesinlesmeDialog(); break;
      case 'action:plugin_hatirlatmalar': window.UyapPlugin657?.openRemindersDialog(); break;
      case 'action:plugin_sureler': window.UyapPlugin657?.openSureTablosuDialog(); break;
      case 'action:plugin_harita': window.UyapPlugin657?.openEklentiHaritasiDialog(); break;
      case 'action:reset_demo':
        openDialog({
          title: 'Demo Verilerini Sıfırla',
          bodyHtml: '<p>Yaptığınız tüm onay, red, yeni evrak, tebligat ve görev ilerlemeleri temizlenip başlangıç verilerine dönülsün mü?</p>',
          buttons: [
            { label: 'Vazgeç', value: 'cancel', cls: 'uyap-btn', autofocus: true },
            { label: 'Sıfırla', value: 'ok', cls: 'uyap-btn uyap-btn-danger', onClick: () => { state = freshState(); saveState(); applyPrefs(); renderRecentCasesSelect(); renderTabs(); updateQuestBadge(); toast('Demo verileri sıfırlandı.'); } }
          ]
        });
        break;
    }
  }

  function downloadText(filename, content) {
    const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function exportCsv(filename, headers, rows) {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(q).join(';'), ...rows.map(r => r.map(q).join(';'))].join('\r\n');
    downloadText(filename, csv);
    toast(`Rapor indirildi: ${filename}`);
  }

  // ---------- Global Keyboard Shortcuts ----------
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      window.UyapPlugin657?.openKesinlesmeDialog();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('#menu-search-input').focus();
      $('#menu-search-input').select();
    } else if (e.key === 'F1') {
      e.preventDefault();
      showHelpModal();
    }
  });

  // ---------- Init ----------
  applyPrefs();
  updateClock();
  setInterval(updateClock, 30000);
  buildMenubar();
  buildToolbar();
  bindMenuSearch();
  renderRecentCasesSelect();
  updateQuestBadge();
  renderTabs();
})();
