/* ZENO ORBITAL OS v2.0 — Progressive visual enhancement layer (no storage/route changes). */
(function () {
  'use strict';
  if (window.ZENO_ALLOW_WORKSPACE !== true) return;
  var doc = document;

  function ready(fn) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  function enhanceBrand() {
    var brandMark = doc.querySelector('.brand-mark');
    if (brandMark && !brandMark.querySelector('.v2-brand-planet')) {
      brandMark.innerHTML = '<img class="v2-brand-planet" src="assets/images/orbital-brand-planet.jpg" alt="ZENO ringed planet">';
    }
    var primaryLabel = doc.querySelector('.nav > .nav-label');
    if (primaryLabel) primaryLabel.textContent = 'WORKSPACE';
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
      setTimeout(move, 160);
    });
    window.addEventListener('resize', move, { passive: true });
    new MutationObserver(move).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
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

    var popover = doc.createElement('div');
    popover.className = 'v2-popover';
    popover.hidden = true;
    popover.innerHTML =
      '<button type="button" data-v2-act="export">↓ Export backup (.json)</button>' +
      '<button type="button" data-v2-act="restore">↥ Restore backup</button>' +
      '<button type="button" data-v2-act="install">⬡ Install Zeno</button>';
    doc.body.appendChild(popover);

    var btn = doc.getElementById('v2SettingsBtn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var r = btn.getBoundingClientRect();
      popover.style.left = Math.max(12, r.left - 20) + 'px';
      popover.style.bottom = (window.innerHeight - r.top + 8) + 'px';
      popover.hidden = !popover.hidden;
    });
    popover.addEventListener('click', function (e) {
      var act = e.target.getAttribute('data-v2-act');
      if (act === 'export') { var b = doc.getElementById('backupBtn'); if (b) b.click(); }
      if (act === 'restore') { var rs = doc.getElementById('restoreBtn'); if (rs) rs.click(); }
      if (act === 'install') { var ins = doc.getElementById('installAppButton'); if (ins) ins.click(); }
      popover.hidden = true;
    });
    doc.addEventListener('click', function () { popover.hidden = true; });
  }

  function enhanceTopCrumb() {
    var crumb = doc.querySelector('.topbar .crumb');
    if (!crumb || crumb.querySelector('.v2-crumb-radio')) return;
    var activeName = (doc.getElementById('crumb') && doc.getElementById('crumb').textContent) || 'HOME';
    crumb.innerHTML =
      '<span class="v2-crumb-radio" aria-hidden="true">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>' +
      '</span>' +
      '<span class="v2-crumb-stack"><strong>ZENO / <span id="crumb">' + activeName + '</span> •</strong><small>MISSION CONTROL</small></span>';
  }

  function enhanceHeroEarth() {
    var scene = doc.querySelector('.orbital-hero-scene');
    if (!scene || scene.querySelector('.v2-earth-wrap')) return;
    scene.innerHTML =
      '<div class="v2-earth-wrap">' +
        '<img class="v2-earth-img" src="assets/images/orbital-earth-sphere.jpg" alt="Earth from orbit">' +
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
  }

  function enhanceStatRings() {
    doc.querySelectorAll('.hero-stat').forEach(function (stat, idx) {
      if (stat.querySelector('.v2-stat-ring-wrap')) return;
      var num = stat.querySelector('strong');
      var lbl = stat.querySelector('small');
      if (!num) return;
      var wrap = doc.createElement('div');
      wrap.className = 'v2-stat-ring-wrap';
      var stroke = idx === 0 ? '#5be0e5' : 'rgba(152, 170, 185, 0.35)';
      var dash = idx === 0 ? '118 160' : '150 160';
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

  function enhanceFocusTerrarium() {
    var timerContent = doc.querySelector('#view-focus .timer-content');
    if (!timerContent || timerContent.querySelector('.v2-terrarium')) return;
    var box = doc.createElement('div');
    box.className = 'v2-terrarium';
    box.innerHTML =
      '<div class="v2-terrarium-dome" aria-hidden="true">' +
        '<svg width="42" height="42" viewBox="0 0 42 42" fill="none">' +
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
    enhanceBrand();
    enhanceSidebarIndicator();
    enhanceProfileDock();
    enhanceTopCrumb();
    enhanceHeroEarth();
    enhanceStatRings();
    enhanceFocusTerrarium();
    enhanceSpotlights();
  });
})();
