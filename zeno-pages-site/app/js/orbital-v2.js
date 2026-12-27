/* ZENO ORBITAL OS v2.0 — Progressive visual enhancement layer v2.2.7 (no storage/route changes). */
(function () {
  'use strict';
  if (window.ZENO_ALLOW_WORKSPACE !== true) return;
  var doc = document;

  function ready(fn) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  function injectSpaceBackdrop() {
    if (doc.querySelector('.v2-space-backdrop')) return;
    var bg = doc.createElement('div');
    bg.className = 'v2-space-backdrop';
    bg.setAttribute('aria-hidden', 'true');
    doc.body.insertBefore(bg, doc.body.firstChild);
  }

  function enhanceBrand() {
    var brandMark = doc.querySelector('.brand-mark');
    if (brandMark) {
      var planet = brandMark.querySelector('img');
      if (!planet) {
        planet = doc.createElement('img');
        brandMark.insertBefore(planet, brandMark.firstChild);
      }
      planet.className = 'v2-brand-planet';
      planet.src = 'assets/images/orbital-brand-planet.webp';
      planet.alt = '';
      planet.setAttribute('aria-hidden', 'true');
    }
    var brandSub = doc.querySelector('.brand-sub');
    if (brandSub) {
      brandSub.textContent = '';
      brandSub.hidden = true;
    }
    var labels = doc.querySelectorAll('.sidebar .nav-label');
    if (labels[0]) labels[0].textContent = 'WORKSPACE';
    if (labels[1]) labels[1].textContent = 'FLIGHT LOG';
    var secondary = doc.querySelector('.nav-label-secondary');
    if (secondary) secondary.textContent = 'FLIGHT LOG';
  }

  function enhanceSidebarIndicator() {
    var nav = doc.querySelector('.sidebar .nav');
    if (!nav || nav.querySelector('.v2-nav-indicator')) return;
    var indicator = doc.createElement('div');
    indicator.className = 'v2-nav-indicator';
    nav.prepend(indicator);

    function move() {
      var active = nav.querySelector('.nav-btn.active');
      if (!active) { indicator.style.opacity = '0'; return; }
      indicator.style.opacity = '1';
      indicator.style.height = active.offsetHeight + 'px';
      indicator.style.transform = 'translateY(' + active.offsetTop + 'px)';
    }

    move();
    nav.addEventListener('click', function () {
      setTimeout(move, 20);
      setTimeout(move, 180);
    });
    window.addEventListener('resize', move, { passive: true });
    new MutationObserver(move).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  function getOrCreatePopover() {
    var pop = doc.getElementById('v2SettingsPopover');
    if (pop) return pop;
    pop = doc.createElement('div');
    pop.id = 'v2SettingsPopover';
    pop.className = 'v2-popover';
    pop.hidden = true;
    pop.innerHTML =
      '<button type="button" data-v2-act="export">↓ Export backup (.json)</button>' +
      '<button type="button" data-v2-act="restore">↥ Restore backup</button>' +
      '<button type="button" data-v2-act="install">⬡ Install Zeno</button>';
    doc.body.appendChild(pop);

    pop.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-v2-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-v2-act');
      if (act === 'export') {
        var b = doc.getElementById('backupBtn');
        if (b && b.dataset.v2OriginalClick !== '1') b.click();
        else if (window.ZENO_EXPORT_BACKUP) window.ZENO_EXPORT_BACKUP();
        else {
          var backupEvt = new CustomEvent('zeno:export-backup');
          doc.dispatchEvent(backupEvt);
          if (b) {
            b.dataset.v2Bypass = '1';
            b.click();
            delete b.dataset.v2Bypass;
          }
        }
      }
      if (act === 'restore') { var rs = doc.getElementById('restoreBtn'); if (rs) rs.click(); }
      if (act === 'install') {
        var ins = doc.getElementById('installAppButton');
        var help = doc.getElementById('installAppHelp');
        if (ins && !ins.hidden) ins.click();
        else if (help) help.hidden = false;
      }
      pop.hidden = true;
    });
    doc.addEventListener('click', function () { pop.hidden = true; });
    return pop;
  }

  function enhanceProfileDock() {
    var dock = doc.querySelector('.orbital-profile-dock');
    if (!dock || dock.dataset.v2 === 'ready') return;
    dock.dataset.v2 = 'ready';
    dock.innerHTML =
      '<div class="v2-profile-left">' +
        '<span class="orbital-profile-mark">U</span>' +
        '<div class="orbital-profile-copy"><strong>User Profile</strong><span>● Active</span></div>' +
      '</div>' +
      '<button class="v2-settings-btn" id="v2SettingsBtn" type="button" title="Settings &amp; Backup" aria-label="Settings and Backup">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
          '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' +
        '</svg>' +
      '</button>';

    var popover = getOrCreatePopover();
    var btn = doc.getElementById('v2SettingsBtn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var r = btn.getBoundingClientRect();
      popover.style.left = Math.max(12, r.left - 18) + 'px';
      popover.style.right = 'auto';
      popover.style.top = 'auto';
      popover.style.bottom = (window.innerHeight - r.top + 8) + 'px';
      popover.hidden = !popover.hidden;
    });
  }

  function enhanceTopBar() {
    var crumb = doc.querySelector('.topbar .crumb');
    if (crumb && !crumb.querySelector('.v2-crumb-radio')) {
      var activeName = (doc.getElementById('crumb') && doc.getElementById('crumb').textContent) || 'HOME';
      crumb.innerHTML =
        '<span class="v2-crumb-radio" aria-hidden="true">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>' +
        '</span>' +
        '<span class="v2-crumb-stack"><strong>ZENO / <span id="crumb">' + activeName + '</span> •</strong><small>MISSION CONTROL</small></span>';
    }

    var dateEl = doc.getElementById('topDate');
    if (dateEl && !dateEl.querySelector('svg')) {
      var dateText = dateEl.textContent.trim();
      dateEl.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.8;flex-shrink:0"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>' +
        '<span>' + dateText + '</span>';
    }

    var themeBtn = doc.getElementById('themeToggle');
    if (themeBtn && !themeBtn.querySelector('svg')) {
      themeBtn.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>' +
        '</svg>';
    }

    var actions = doc.querySelector('.topbar .top-actions');
    var backupBtn = doc.getElementById('backupBtn');
    if (actions && !doc.getElementById('v2SyncBtn')) {
      var syncBtn = doc.createElement('button');
      syncBtn.id = 'v2SyncBtn';
      syncBtn.type = 'button';
      syncBtn.title = 'Refresh telemetry';
      syncBtn.setAttribute('aria-label', 'Refresh telemetry');
      syncBtn.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>' +
        '</svg>';
      syncBtn.addEventListener('click', function () {
        var svg = syncBtn.querySelector('svg');
        if (svg) {
          svg.classList.remove('v2-spin-once');
          void svg.offsetWidth;
          svg.classList.add('v2-spin-once');
        }
        enhanceWeekSpline();
      });
      if (backupBtn) actions.insertBefore(syncBtn, backupBtn);
      else actions.appendChild(syncBtn);
    }

    /* Update command bar copy dot separator */
    var cmdSmall = doc.querySelector('.orbital-command-copy small');
    if (cmdSmall && cmdSmall.textContent.indexOf('•') === -1) {
      cmdSmall.textContent = '• ' + cmdSmall.textContent.trim();
    }

    /* Backup button opens popover directly (Export/Restore/Install inside) */
    if (backupBtn && !backupBtn.dataset.v2PopoverWired) {
      backupBtn.dataset.v2PopoverWired = '1';
      backupBtn.dataset.v2OriginalClick = '1';
      backupBtn.addEventListener('click', function (e) {
        if (backupBtn.dataset.v2Bypass === '1') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var pop = getOrCreatePopover();
        var r = backupBtn.getBoundingClientRect();
        pop.style.left = 'auto';
        pop.style.right = Math.max(12, window.innerWidth - r.right) + 'px';
        pop.style.bottom = 'auto';
        pop.style.top = (r.bottom + 8) + 'px';
        pop.hidden = !pop.hidden;
      }, true);
    }
  }

  function enhanceHeroEarth() {
    var scene = doc.querySelector('.orbital-hero-scene');
    if (!scene || scene.querySelector('.v2-earth-wrap')) return;
    scene.innerHTML =
      '<div class="v2-earth-wrap">' +
        '<img class="v2-earth-img" src="assets/images/orbital-earth-sphere.webp" alt="Earth from orbit">' +
        '<svg class="v2-earth-orbits" viewBox="0 0 400 400" aria-hidden="true">' +
          '<ellipse class="v2-orbit-track" cx="200" cy="200" rx="184" ry="74" transform="rotate(-18 200 200)"/>' +
          '<ellipse class="v2-orbit-track" cx="200" cy="200" rx="176" ry="68" transform="rotate(24 200 200)" stroke-dasharray="6 4"/>' +
          '<g class="v2-sat-group v2-sat-a">' +
            '<circle cx="364" cy="168" r="4" fill="#8ef5f7"/>' +
            '<rect x="357" y="164" width="14" height="8" rx="2" fill="none" stroke="#8ef5f7" stroke-width="1.2"/>' +
          '</g>' +
          '<g class="v2-sat-group v2-sat-b">' +
            '<circle cx="62" cy="248" r="3.5" fill="#5be0e5"/>' +
            '<line x1="54" y1="248" x2="70" y2="248" stroke="#5be0e5" stroke-width="1.6"/>' +
          '</g>' +
        '</svg>' +
      '</div>';

    var hero = doc.querySelector('.hero');
    if (hero && !hero.dataset.v2Parallax) {
      hero.dataset.v2Parallax = '1';
      hero.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = hero.getBoundingClientRect();
        var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        scene.style.setProperty('--orbital-tilt-x', (nx * 4.5).toFixed(2) + 'deg');
        scene.style.setProperty('--orbital-tilt-y', (-ny * 4.5).toFixed(2) + 'deg');
      }, { passive: true });
      hero.addEventListener('pointerleave', function () {
        scene.style.setProperty('--orbital-tilt-x', '0deg');
        scene.style.setProperty('--orbital-tilt-y', '0deg');
      });
    }
  }

  function enhanceStatRings() {
    doc.querySelectorAll('.hero-stat').forEach(function (stat, idx) {
      if (stat.querySelector('.v2-stat-ring-wrap')) return;
      var num = stat.querySelector('strong');
      var lbl = stat.querySelector('small');
      if (!num) return;
      var wrap = doc.createElement('div');
      wrap.className = 'v2-stat-ring-wrap';
      var stroke = idx === 0 ? '#5be0e5' : 'rgba(152, 170, 185, 0.34)';
      var dash = idx === 0 ? '118 160' : '151 160';
      wrap.innerHTML =
        '<svg viewBox="0 0 60 60" aria-hidden="true">' +
          '<circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="4"/>' +
          '<circle cx="30" cy="30" r="24" fill="none" stroke="' + stroke + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + dash + '"/>' +
        '</svg>';
      wrap.appendChild(num);
      var inner = stat.querySelector('div') || stat;
      inner.innerHTML = '';
      inner.appendChild(wrap);
      if (lbl) {
        lbl.textContent = idx === 0 ? 'Day Streak' : 'Longest Streak';
        inner.appendChild(lbl);
      }
    });
  }

  function enhanceBentoHeadersAndTelemetry() {
    /* Left bento card kicker */
    var pHead = doc.querySelector('.orbital-priority-deck .panel-head > div');
    if (pHead && !pHead.querySelector('.v2-bento-kicker')) {
      var k1 = doc.createElement('span');
      k1.className = 'v2-bento-kicker';
      k1.textContent = "01 / PRIORITY DECK — Today's Mission";
      pHead.insertBefore(k1, pHead.firstChild);
    }

    /* Right bento card full-width header with Open planner -> button */
    var flight = doc.querySelector('.orbital-flight-console');
    if (flight && !flight.querySelector('.v2-flight-head')) {
      var fh = doc.createElement('div');
      fh.className = 'v2-flight-head';
      fh.innerHTML =
        '<div>' +
          '<span class="v2-bento-kicker">02 / FLIGHT SYSTEMS — Mission Telemetry</span>' +
          '<h2>Coming up</h2>' +
        '</div>' +
        '<button type="button" class="v2-open-planner-btn" data-go="planner">Open planner →</button>';
      flight.insertBefore(fh, flight.firstChild);
    }

    /* Focus telemetry card: clicking ring toggles focus timer */
    var focusTile = doc.querySelector('.orbital-focus-tile');
    if (focusTile) {
      var ring = focusTile.querySelector('.home-focus-ring');
      if (ring && !ring.dataset.v2Click) {
        ring.dataset.v2Click = '1';
        ring.setAttribute('title', 'Click to start or pause focus session');
        ring.addEventListener('click', function () {
          var act = doc.getElementById('homeTimerAction');
          if (act) act.click();
        });
      }
      var modeEl = doc.getElementById('homeTimerMode');
      if (modeEl && modeEl.textContent.trim().toUpperCase() === 'READY') {
        modeEl.textContent = 'Session Active';
      }
      var titleEl = focusTile.querySelector('.panel-title');
      if (titleEl) titleEl.textContent = 'Focus Telemetry';
    }

    /* System controls: split cleanly into 2 mini glass cards */
    var sys = doc.querySelector('.orbital-system-telemetry');
    if (sys && !sys.querySelector('.v2-sys-status-card')) {
      var rows = Array.from(sys.querySelectorAll('.orbital-setting-row'));
      var statusCard = doc.createElement('div');
      statusCard.className = 'v2-sys-card v2-sys-status-card';
      statusCard.innerHTML =
        '<div class="v2-sys-signal-ico" aria-hidden="true">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>' +
        '</div>' +
        '<div class="v2-sys-status-copy">' +
          '<small>SYS TELEMETRY</small>' +
          '<strong>100% Synced</strong>' +
          '<span>Connected</span>' +
        '</div>';

      var togglesCard = doc.createElement('div');
      togglesCard.className = 'v2-sys-card v2-sys-toggles-card';
      rows.forEach(function (r) { togglesCard.appendChild(r); });

      sys.innerHTML = '';
      sys.appendChild(statusCard);
      sys.appendChild(togglesCard);
    }
  }

  function enhanceWeekSpline() {
    var svg = doc.querySelector('.orbital-week-chart');
    if (!svg) return;
    var ns = 'http://www.w3.org/2000/svg';
    var circles = Array.from(svg.querySelectorAll('circle'));
    var pts = circles.map(function (c) {
      return { x: parseFloat(c.getAttribute('cx')), y: parseFloat(c.getAttribute('cy')) };
    });

    /* Subtle default wave matching reference when all 0 tasks */
    var allFlat = pts.length === 7 && pts.every(function (p) { return Math.abs(p.y - pts[0].y) < 1; });
    if (allFlat || pts.length < 7) {
      pts = [
        { x: 10, y: 60 },
        { x: 57, y: 46 },
        { x: 103, y: 52 },
        { x: 150, y: 58 },
        { x: 197, y: 40 },
        { x: 243, y: 27 },
        { x: 290, y: 38 }
      ];
    }

    function smoothPath(points) {
      var d = 'M ' + points[0].x + ' ' + points[0].y;
      for (var i = 0; i < points.length - 1; i++) {
        var p0 = points[i];
        var p1 = points[i + 1];
        var mx = (p0.x + p1.x) / 2;
        d += ' C ' + mx + ' ' + p0.y + ', ' + mx + ' ' + p1.y + ', ' + p1.x + ' ' + p1.y;
      }
      return d;
    }

    var lineD = smoothPath(pts);
    var areaD = lineD + ' L ' + pts[pts.length - 1].x + ' 78 L ' + pts[0].x + ' 78 Z';

    svg.setAttribute('viewBox', '0 0 300 80');
    svg.innerHTML =
      '<defs>' +
        '<linearGradient id="v2WeekGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#5be0e5" stop-opacity="0.28"/>' +
          '<stop offset="100%" stop-color="#5be0e5" stop-opacity="0.0"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<line class="chart-grid" x1="0" y1="20" x2="300" y2="20"/>' +
      '<line class="chart-grid" x1="0" y1="44" x2="300" y2="44"/>' +
      '<line class="chart-grid" x1="0" y1="68" x2="300" y2="68"/>' +
      pts.map(function (p) {
        return '<line class="chart-grid" x1="' + p.x + '" y1="0" x2="' + p.x + '" y2="78"/>';
      }).join('') +
      '<path class="chart-area" d="' + areaD + '" fill="url(#v2WeekGrad)"/>' +
      '<path class="chart-line" d="' + lineD + '"/>' +
      pts.map(function (p) {
        return '<circle class="chart-dot" cx="' + p.x + '" cy="' + p.y + '" r="3.2"/>';
      }).join('');
    void ns;
  }

  function enhanceFocusTerrarium() {
    var timerContent = doc.querySelector('#view-focus .timer-content');
    if (!timerContent || timerContent.querySelector('.v2-terrarium')) return;
    var box = doc.createElement('div');
    box.className = 'v2-terrarium';
    box.innerHTML =
      '<div class="v2-terrarium-dome" aria-hidden="true">' +
        '<svg width="44" height="44" viewBox="0 0 42 42" fill="none">' +
          '<ellipse cx="21" cy="36" rx="14" ry="3.5" fill="rgba(68,226,168,0.22)"/>' +
          '<path d="M21 35V18" stroke="#44e2a8" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M21 24C14 23 12 16 14 13C18 14 21 18 21 24Z" fill="rgba(91,224,229,0.55)" stroke="#8ef5f7" stroke-width="1"/>' +
          '<path d="M21 20C28 19 30 13 28 10C24 11 21 15 21 20Z" fill="rgba(68,226,168,0.65)" stroke="#44e2a8" stroke-width="1"/>' +
        '</svg>' +
      '</div>' +
      '<span class="v2-terrarium-label">ORBITAL TERRARIUM</span>';
    timerContent.appendChild(box);
  }

  function enhanceSpotlights() {
    doc.querySelectorAll('.card, .orbital-priority-deck, .orbital-flight-console, .hero').forEach(function (el) {
      el.classList.add('v2-spotlight');
      if (el.dataset.v2Spot) return;
      el.dataset.v2Spot = '1';
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  ready(function () {
    injectSpaceBackdrop();
    enhanceBrand();
    enhanceSidebarIndicator();
    enhanceProfileDock();
    enhanceTopBar();
    enhanceHeroEarth();
    enhanceStatRings();
    enhanceBentoHeadersAndTelemetry();
    enhanceWeekSpline();
    enhanceFocusTerrarium();
    enhanceSpotlights();
    /* Keep spline refreshed if upcoming list re-renders */
    var up = doc.getElementById('homeUpcomingList');
    if (up) {
      new MutationObserver(function () {
        setTimeout(enhanceWeekSpline, 40);
      }).observe(up, { childList: true, subtree: true });
    }
  });
})();
