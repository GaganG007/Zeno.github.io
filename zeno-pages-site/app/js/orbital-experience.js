/* ZENO ORBITAL — lightweight space experience layer. No data or storage schema changes. */
(function () {
  'use strict';
  if (window.ZENO_ALLOW_WORKSPACE !== true) return;
  var body = document.body;
  body.classList.add('zeno-orbital');
  document.documentElement.classList.add('zeno-orbital');
  function safeGet(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function setThemeLabel() {
    var dark = body.dataset.theme !== 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    var toggle = document.getElementById('themeToggle');
    if (toggle) { toggle.textContent = dark ? 'Light mode' : 'Dark mode'; toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'; }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#07101d' : '#e9f0f6';
  }
  if (safeGet('zeno.theme') === null) body.dataset.theme = 'dark';
  setThemeLabel();
  new MutationObserver(setThemeLabel).observe(body, { attributes: true, attributeFilter: ['data-theme'] });
  document.title = 'ZENO ORBITAL — Personal operating system';

  var brand = document.querySelector('.brand-copy .brand-sub');
  if (brand) brand.textContent = 'ORBITAL / PERSONAL OPERATING SYSTEM';
  var primaryLabel = document.querySelector('.nav > .nav-label');
  if (primaryLabel) primaryLabel.textContent = 'MISSION SYSTEMS';
  var secondaryLabel = document.querySelector('.nav-label-secondary');
  if (secondaryLabel) secondaryLabel.textContent = 'FLIGHT LOG';
  var brandMark = document.querySelector('.brand-mark');
  if (brandMark) brandMark.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="7.5"/><ellipse cx="16" cy="16" rx="14" ry="5.2" transform="rotate(-28 16 16)"/><circle cx="24.5" cy="9" r="1.8"/></svg>';

  var navIcons = {
    home: '<circle cx="12" cy="12" r="7.2"/><ellipse cx="12" cy="12" rx="10.5" ry="4.1" transform="rotate(-28 12 12)"/><circle cx="18.4" cy="7.7" r="1.25"/>',
    projects: '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M8 7.1 10.8 16M16 7.1 13.2 16M8.3 6h7.4"/>',
    planner: '<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M7.5 2.8v3.5m9-3.5v3.5M3.5 9h17M7.5 13h3m2.5 0h3m-8.5 4h3"/>',
    focus: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.1"/><path d="M12 1.8v3m0 14.4v3M1.8 12h3m14.4 0h3"/>',
    insights: '<path d="M3 18.5V5.5M3 18.5h18"/><path d="m6 15 3.2-3.4 2.8 1.8 5.5-7"/><circle cx="17.5" cy="6.4" r="1.3"/>',
    notes: '<path d="M6 3.5h8l4 4v13H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M14 3.5v4h4M8 12h7M8 16h5"/>',
    journey: '<circle cx="12" cy="12" r="2.1"/><ellipse cx="12" cy="12" rx="10" ry="4.3" transform="rotate(42 12 12)"/><path d="m17.8 4.5 1.2-2 1.2 2 2 1.2-2 1.2-1.2 2-1.2-2-2-1.2Z"/>',
    activity: '<path d="M2.5 13h4l2.2-7 4.1 12 2.4-7h6.3"/>',
    review: '<path d="M4 19V5m0 14h16"/><path d="m7 15 3-4 3 2 5-7"/><path d="m15.5 6 2.5 0 0 2.5"/>'
  };
  document.querySelectorAll('.nav-btn[data-view]').forEach(function (button) {
    var icon = button.querySelector('.nav-ico'), markup = navIcons[button.dataset.view];
    if (icon && markup) icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + markup + '</svg>';
  });
  var pageEyebrows = {
    projects: 'MISSION ARCHIVE / PROJECT SYSTEMS', planner: 'FLIGHT PLAN / TIME NAVIGATION',
    focus: 'DEEP SPACE / ATTENTION CONTROL', insights: 'TELEMETRY / PERFORMANCE DATA',
    notes: 'MISSION LOG / FIELD NOTES', journey: 'ORBITAL MAP / LONG-RANGE TRAJECTORY',
    activity: 'FLIGHT RECORDER / ACTIVITY LOG', review: 'MISSION DEBRIEF / WEEKLY REVIEW'
  };
  Object.keys(pageEyebrows).forEach(function (view) {
    var section = document.getElementById('view-' + view), label = section && section.querySelector('.page-head .eyebrow');
    if (label) label.textContent = pageEyebrows[view];
  });
  var heroEyebrow = document.querySelector('.hero-kanji');
  if (heroEyebrow) heroEyebrow.textContent = 'ORBITAL / MISSION CONTROL';

  var hero = document.querySelector('#view-home .hero');
  if (hero && !hero.querySelector('.orbital-hero-scene')) {
    var scene = document.createElement('div');
    scene.className = 'orbital-hero-scene';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = '<div class="orbital-world-shadow"></div><div class="orbital-orbit secondary"></div><div class="orbital-planet"></div><div class="orbital-orbit"></div><div class="orbital-scene-label">EARTH / LOW ORBIT</div>';
    hero.appendChild(scene);
    hero.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var rect = hero.getBoundingClientRect(), x = (event.clientX - rect.left) / rect.width - .5, y = (event.clientY - rect.top) / rect.height - .5;
      scene.style.setProperty('--orbital-tilt-x', (x * 7).toFixed(2) + 'deg');
      scene.style.setProperty('--orbital-tilt-y', (-y * 5).toFixed(2) + 'deg');
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { scene.style.setProperty('--orbital-tilt-x', '0deg'); scene.style.setProperty('--orbital-tilt-y', '0deg'); });
  }

  var topbar = document.querySelector('.topbar');
  if (topbar && !topbar.querySelector('.orbital-status')) {
    var status = document.createElement('div');
    status.className = 'orbital-status';
    status.innerHTML = '<span class="orbital-status-dot" aria-hidden="true"></span><span>LOCAL WORKSPACE</span>';
    var actions = topbar.querySelector('.top-actions');
    if (actions) topbar.insertBefore(status, actions);
  }

  var orbitalLink = document.querySelector('link[data-orbital-theme]');
  var orbitalHeadObserver = null;
  function moveOrbitalStylesLast() {
    var workspaceTheme = document.getElementById('project-workspace-v12-theme');
    if (!workspaceTheme || !orbitalLink) return;

    // Keep the ORBITAL stylesheet directly after the asynchronously injected
    // workspace stylesheet. The loader's script element may follow both.
    if (workspaceTheme.nextElementSibling !== orbitalLink) {
      document.head.insertBefore(orbitalLink, workspaceTheme.nextElementSibling);
    }

    // The stylesheet order is now correct. Disconnect so later head changes
    // cannot repeatedly move the same link and retrigger this observer.
    if (workspaceTheme.nextElementSibling === orbitalLink && orbitalHeadObserver) {
      orbitalHeadObserver.disconnect();
      orbitalHeadObserver = null;
    }
  }
  if (orbitalLink) {
    orbitalHeadObserver = new MutationObserver(moveOrbitalStylesLast);
    orbitalHeadObserver.observe(document.head, { childList: true });
    moveOrbitalStylesLast();
  }

  // Keep the visual identity and hero scene in browser mode, but skip continuous
  // canvas animation and pointer-driven effects on lower-powered desktop hardware.
  if (!window.ZENO_BROWSER_MODE) {
  var canvas = document.createElement('canvas');
  canvas.id = 'orbital-starfield';
  canvas.setAttribute('aria-hidden', 'true');
  var app = document.getElementById('app');
  if (app) app.insertBefore(canvas, app.firstChild);
  var ctx = canvas.getContext && canvas.getContext('2d', { alpha: true });
  var stars = [], width = 0, height = 0, frame = 0, running = false;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches, pointerX = 0, pointerY = 0;
  function drawField(time) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    var tick = (time || 0) / 1000, light = body.dataset.theme === 'light';
    stars.forEach(function (star) {
      var x = (star.x + pointerX * star.drift * 13 + width) % width;
      var y = (star.y + pointerY * star.drift * 10 + (reduced ? 0 : tick * star.drift * 2) + height) % height;
      var alpha = star.a * (reduced ? 1 : .72 + Math.sin(tick * .7 + star.phase) * .18);
      ctx.beginPath(); ctx.arc(x, y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = light ? 'rgba(47,91,126,' + (alpha * .5) + ')' : 'rgba(190,226,250,' + alpha + ')';
      ctx.fill();
    });
  }
  function resizeField() {
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(115, Math.max(48, Math.round(width * height / 14500)));
    stars = Array.from({ length: count }, function () {
      return { x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.05 + .25, a: Math.random() * .48 + .12, drift: Math.random() * .11 + .025, phase: Math.random() * 6.28 };
    });
    drawField();
  }
  function animateField(time) {
    if (!running || reduced || document.hidden) { running = false; drawField(time); return; }
    drawField(time); frame = window.requestAnimationFrame(animateField);
  }
  function startField() { if (!ctx || reduced || running || document.hidden) return; running = true; frame = window.requestAnimationFrame(animateField); }
  if (ctx) {
    resizeField(); startField();
    window.addEventListener('resize', resizeField, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { running = false; window.cancelAnimationFrame(frame); }
      else startField();
    });
    window.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      pointerX = (event.clientX / Math.max(1, width) - .5) * 2; pointerY = (event.clientY / Math.max(1, height) - .5) * 2;
    }, { passive: true });
  }

  var activeTilt = null;
  document.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var target = event.target && event.target.closest && event.target.closest('.project-card,.goal-card,.v12-work-card,.quick-action,.metric-box');
    if (!target) return;
    var rect = target.getBoundingClientRect(), x = (event.clientX - rect.left) / Math.max(1, rect.width) - .5, y = (event.clientY - rect.top) / Math.max(1, rect.height) - .5;
    target.classList.add('orbital-tilt');
    target.style.transform = 'perspective(850px) rotateX(' + (-y * 2.6).toFixed(2) + 'deg) rotateY(' + (x * 2.8).toFixed(2) + 'deg) translateY(-1px)';
    activeTilt = target;
  }, { passive: true });
  document.addEventListener('pointerout', function (event) {
    if (!activeTilt || (event.relatedTarget && activeTilt.contains(event.relatedTarget))) return;
    activeTilt.style.transform = ''; activeTilt.classList.remove('orbital-tilt'); activeTilt = null;
  }, { passive: true });
  document.addEventListener('click', function (event) {
    var action = event.target && event.target.closest && event.target.closest('.task-check,.btn.primary');
    if (!action || action.disabled) return;
    action.classList.remove('orbital-pulse'); void action.offsetWidth; action.classList.add('orbital-pulse');
    window.setTimeout(function () { action.classList.remove('orbital-pulse'); }, 520);
  });
  }
})();