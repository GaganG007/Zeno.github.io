import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";

const root = path.resolve("zeno-pages-site");
const app = path.join(root, "app");
const read = (file) => fs.readFileSync(file, "utf8");
const fail = (message) => { console.error("FAIL:", message); process.exitCode = 1; };
const pass = (message) => console.log("PASS:", message);

try {
  const html = read(path.join(app, "index.html"));
  const sw = read(path.join(app, "sw.js"));
  const manifest = JSON.parse(read(path.join(app, "manifest.webmanifest")));
  const installGate = read(path.join(app, "js", "install-gate.js"));
  const appJs = read(path.join(app, "js", "app.js"));

  const requiredIds = [
    "app", "view-home", "view-projects", "view-planner", "view-focus",
    "view-insights", "taskPriority", "insightChart", "zenoUpdateNow"
  ];
  for (const id of requiredIds) {
    if (!html.includes('id="' + id + '"')) fail("Required app element missing: " + id);
  }
  pass("Required app and release-control elements exist.");
  if (!html.includes('id="zenoUpdateNotice"') || !html.includes('id="zenoUpdateNow"') || !html.includes('id="zenoUpdateLater"')) fail("In-app update notice controls are missing from the HTML.");
  if (!installGate.includes("registration.waiting") || !installGate.includes("ZENO_SKIP_WAITING") || !installGate.includes("controllerchange") || !installGate.includes("registration.update()")) fail("Service-worker update detection and activation flow is incomplete.");
  pass("In-app update notice markup and service-worker activation flow are present.");

  const cssLinks = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((m) => m[1]);
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+\.js)(?:\?[^"]*)?"/g)].map((m) => m[1]);
  for (const asset of [...cssLinks, ...scripts]) {
    if (!fs.existsSync(path.join(app, asset))) fail("Referenced app asset missing: " + asset);
  }
  pass("All linked application CSS and JavaScript files exist.");

  const shellBlock = sw.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  if (!shellBlock) fail("Service-worker APP_SHELL list not found.");
  else {
    const assets = [...shellBlock[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    if (new Set(assets).size !== assets.length) fail("Service-worker precache list contains duplicate URLs.");
    for (const asset of assets) {
      const clean = asset.replace(/^\.\//, "").split("?")[0];
      if (!fs.existsSync(path.join(app, clean))) fail("Precache asset missing: " + asset);
    }
    pass("Every service-worker precache asset exists.");
  }

  if (!String(manifest.version || "").includes("orbital-home-dashboard")) fail("Manifest release identifier was not updated.");
  if (!String(manifest.theme_color || "").toLowerCase().includes("07101d")) fail("Manifest theme colour is not the new light theme.");
  if (!sw.includes("zeno-app-shell-v44-update-prompt-restored")) fail("Service-worker cache key was not bumped.");
  if (!html.includes('class="zeno-ember zeno-orbital"')) fail("Light theme body class missing.");
  if (!html.includes('href="css/ember-theme.css"')) fail("New theme stylesheet not linked.");
  if (!html.includes('src="js/app-experience.js?v=1.5.9"')) fail("Experience layer script not linked.");
  if (!html.includes('src="js/app.js?v=1.6.2"') ||
      !appJs.includes("window.ZENO_APP_SCRIPT_STARTED=true;") ||
      !appJs.includes("window.ZENO_APP_WIRED=true;") ||
      !appJs.includes("window.ZENO_APP_BOOT_PHASE='wiring';")) {
    fail("Core startup status markers or versioned app script are missing.");
  }
  if (!html.includes('id="zenoRuntimeDiagnostic"') ||
      !installGate.includes("window.addEventListener('error'") ||
      !installGate.includes("window.addEventListener('unhandledrejection'")) {
    fail("On-screen startup diagnostics are missing.");
  }
  pass("Core app startup and click-wiring failures are surfaced visibly.");

  if (!html.includes('src="js/task-schedule.js"')) fail("Task schedule helper script not linked.");
  pass("Release metadata and update shell are versioned consistently.");

  if (!installGate.includes("const workspaceAllowed = isDesktopPlatform || isStandalone;") ||
      !installGate.includes("window.ZENO_ALLOW_WORKSPACE = workspaceAllowed;") ||
      !installGate.includes("if (!workspaceAllowed || !updateNotice || !updateButton) return;") ||
      installGate.includes("window.ZENO_ALLOW_WORKSPACE = isStandalone;")) {
    fail("Desktop browser fallback or shared update controls are missing from the install gate.");
  }
  if (!html.includes('src="js/install-gate.js?v=1.5.8"') ||
      !sw.includes("./js/install-gate.js?v=1.5.8")) {
    fail("Versioned install-gate cache bypass is missing.");
  }
  if (!html.includes('id="installAppButton"') ||
      !html.includes('id="installAppHelp"') ||
      !installGate.includes("appInstallButton?.addEventListener('click'") ||
      !installGate.includes("promptEvent.prompt()") ||
      !installGate.includes("Chrome has not provided a one-click install prompt")) {
    fail("Browser-mode PWA install button or Chrome-menu fallback is missing.");
  }
  pass("Desktop browser mode exposes a direct PWA install control and menu fallback.");

  const appExperience = read(path.join(app, "js", "app-experience.js"));
  const orbitalExperience = read(path.join(app, "js", "orbital-experience.js"));
  const orbitalLayout = read(path.join(app, "js", "orbital-layout.js"));
  if (!installGate.includes("window.ZENO_BROWSER_MODE = isDesktopPlatform && !isStandalone;") ||
      appExperience.includes("window.ZENO_BROWSER_MODE === true) return;") ||
      orbitalExperience.includes("window.ZENO_BROWSER_MODE === true) return;") ||
      orbitalLayout.includes("window.ZENO_BROWSER_MODE===true")) {
    fail("The browser fallback must retain the core orbital theme and structural cockpit.");
  }
  if (!orbitalExperience.includes("if (!window.ZENO_BROWSER_MODE) {") ||
      !orbitalLayout.includes("Compose the screen structure once") ||
      orbitalLayout.includes("new MutationObserver(run)")) {
    fail("Browser-mode motion reduction or one-time cockpit composition is missing.");
  }
  if (!html.includes('src="js/install-gate.js?v=1.5.8"') ||
      !html.includes('src="js/app-experience.js?v=1.5.9"') ||
      !html.includes('src="js/orbital-experience.js?v=1.5.9"') ||
      !html.includes('src="js/orbital-layout.js?v=2.0.1"')) {
    fail("Versioned cockpit-restoration scripts are not linked.");
  }
  pass("Browser mode retains the Orbital theme, planner enhancements and structural cockpit while reducing continuous effects.");


  const taskSchedule = read(path.join(app, "js", "task-schedule.js"));
  if (!taskSchedule.includes("planGoalTaskEdit") || !appJs.includes("ZenoTaskSchedule.planGoalTaskEdit")) fail("Task occurrence edit integrity logic is missing.");
  if (!appJs.includes("ZenoTaskSchedule.dedupeOccurrences(d.occurrences, d.tasks)")) fail("One-time task duplicate cleanup is missing.");
  pass("Task occurrence date-boundary and duplicate-prevention logic exists.");

  if (!html.includes('id="taskRepeatWrap"') ||
      !html.includes('id="taskRepeatSummary"') ||
      !html.includes('value="daily"') ||
      !html.includes('value="weekly"') ||
      !html.includes('id="taskWeekdaysWrap"') ||
      !html.includes("Repeat on")) {
    fail("Unified goal-task repeat selector or weekday controls are missing.");
  }
  if (appJs.includes("＋ Add weekly task") ||
      appJs.includes("add-weekly-goal-task") ||
      appJs.includes("openWeeklyGoalTaskEditor") ||
      !appJs.includes("ZenoTaskSchedule.resolveGoalSchedule")) {
    fail("Goal tasks still use a separate weekly shortcut or do not inherit the parent goal dates.");
  }
  if (!taskSchedule.includes("function resolveGoalSchedule")) {
    fail("Parent-goal schedule resolver is missing.");
  }
  pass("Daily/weekly repeat settings are integrated into Add goal task and bounded by the parent goal.");

  const experience = read(path.join(app, "js", "app-experience.js"));
  if (!experience.includes("data-planner-mode") || !experience.includes("ember-week-visible")) {
    // The class is assigned programmatically; verify the planner mode hooks are present.
    if (!experience.includes("zeno-week-visible")) fail("Planner week/day mode logic missing.");
  }
  if (!experience.includes("ember-point-active") || !experience.includes("chart-point")) fail("Hover-only chart marker logic missing.");
  if (!experience.includes("ember-select-option") || !experience.includes("taskPriority")) {
    // Priority control is discovered through the shared .select class at runtime.
    if (!experience.includes("select.select")) fail("Custom select enhancement logic missing.");
  }
  pass("Planner, rounded-select and hover-chart enhancement hooks exist.");

  const themeCss = read(path.join(app, "css", "ember-theme.css"));
  if (!themeCss.includes("body.zeno-ember #view-home .home-focus-ring::before") ||
      !themeCss.includes("display:none!important;") ||
      !themeCss.includes("body.zeno-ember #app .quick-capture")) {
    fail("Home timer / task capture polish rules are missing.");
  }
  if (!themeCss.includes("body.zeno-ember #app #quickCaptureTitle") ||
      !themeCss.includes("body.zeno-ember #app .note-title-input") ||
      !themeCss.includes("body.zeno-ember #app button:focus-visible")) {
    fail("Borderless writing surfaces or neutral focus states are missing.");
  }
  if (!themeCss.includes("body.zeno-ember #app *") ||
      !themeCss.includes("backdrop-filter:none!important") ||
      !themeCss.includes("zenoSharpEnter")) {
    fail("Crisp, no-blur rendering rules are missing.");
  }
  if (themeCss.includes("filter:blur(2px)")) fail("Blur is still enabled in the page-entry animation.");
  pass("Home timer, clean writing surfaces, neutral interactions and crisp rendering rules exist.");

  if (!themeCss.includes("weekly-schedule-head") ||
      !themeCss.includes(".weekday-picker input:checked+span")) {
    fail("Goal repeat weekday choices are missing their Forest Sage styling.");
  }
  pass("Goal repeat weekday choices have responsive Forest Sage styling.");

  if (!html.includes('content="ZENO-V2.2.8-IN-APP-UPDATE-RESTORE"')) fail("App build tag does not match the sidebar alignment release.");
  if (!appJs.includes("function renderPlannerWithFiltersV120") ||
      !appJs.includes("plannerQueryV120") ||
      !appJs.includes("plannerScopeV120") ||
      !appJs.includes("plannerPriorityV120")) {
    fail("Planner search, task-type and priority filters are not applied to the selected date.");
  }
  if (!appJs.includes("closest('#taskWeekdays')") || !appJs.includes("taskRepeatSummary")) fail("Goal repeat summary is not updated when weekdays change.");

  if (!experience.includes("function getDisplayedMonthV120") ||
      !experience.includes("function jumpToDateV120") ||
      experience.includes("new Date(label.textContent + ' 1')")) {
    fail("Planner month/week/day navigation is not using locale-safe date keys.");
  }
  if (!themeCss.includes("body.zeno-ember #view-planner .planner-filters") ||
      !themeCss.includes("z-index:80!important") ||
      !themeCss.includes("overflow:visible!important")) {
    fail("Planner filter dropdown stacking protection is missing.");
  }
  if (!themeCss.includes("body.zeno-ember #app .task-row") ||
      !themeCss.includes("background:var(--zeno-task)!important") ||
      !themeCss.includes("color:var(--zeno-text)!important")) {
    fail("Light/dark task-row contrast overrides are missing.");
  }
  if (!themeCss.includes(".task-check::after") ||
      !themeCss.includes(".task-check.checked::after") ||
      !themeCss.includes("text-decoration:line-through!important")) {
    fail("Visible task completion checkmark and completed-text styling are missing.");
  }
  if (!appJs.includes("zenoStreakOuter") || !appJs.includes("zenoStreakInner")) {
    fail("Independent warm streak flame gradients are missing.");
  }
  if (!appJs.includes("const maxTicks=width<380?3:width<560?4:5;") ||
      !appJs.includes('text-anchor="${i===0?')) {
    fail("Insights x-axis label density or edge anchoring is missing.");
  }
  if (!themeCss.includes("z-index:9999!important") || !themeCss.includes("z-index:10001!important")) {
    fail("Planner dropdown stacking fix is missing.");
  }
  pass("Planner layering, task contrast/checkmark, streak flame and compact graph labels are covered.");

  if (!html.includes('goal-task-form') ||
      !html.includes('class="task-form-grid"') ||
      !html.includes('for="taskDeadline">Repeat until') ||
      !html.includes('Choose one or more days. The end date limits the schedule window.')) {
    fail("Goal task form structure, repeat-until field, or weekday helper text is missing.");
  }
  if (!["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].every(day => html.includes("<span>" + day + "</span>"))) {
    fail("All seven weekday toggle pills are not present.");
  }
  if (!appJs.includes('taskEndDate:$(\'taskDeadline\').value') ||
      !appJs.includes("function updateTaskScheduleFieldsV140") ||
      !appJs.includes("toggleOccurrenceV140")) {
    fail("Repeat-until state binding or completion re-render handling is missing.");
  }
  if (!themeCss.includes('#dailyPriorityList .priority-item') ||
      !themeCss.includes('#homeUpcomingList .upcoming-item') ||
      !themeCss.includes('background:#FFFFFF!important') ||
      !themeCss.includes('background:#232E28!important') ||
      !themeCss.includes('backdrop-filter:none!important')) {
    fail("Explicit opaque Light/Dark priority and upcoming card overrides are missing.");
  }
  if (!appJs.includes('class="task-check-icon"') ||
      !themeCss.includes('.task-check .task-check-icon') ||
      !themeCss.includes('#dailyPriorityList .task-check.checked')) {
    fail("SVG checkbox checkmarks are not wired for the task list and priority cards.");
  }
  if (!themeCss.includes('body.zeno-ember #view-home .streak-flame {animation:none!important;')) {
    fail("The legacy grayscale flame animation is still enabled.");
  }
  pass("ZENO 1.4.0 form layout, bounded repeat-until, card contrast and checkbox behavior are covered.");

  if (appJs.includes("renderHome=function(){renderHomeBeforeUnified();renderHomePreviews();};") ||
      appJs.includes("renderCommandCentre();\n    renderFocusTarget();\n    renderHomePreviews();")) {
    fail("Home preview and Focus target startup refreshes must not be duplicated.");
  }
  const v12Loader = read(path.join(app, "js", "project-workspace-v12-loader.js"));
  if (!v12Loader.includes("const alreadyMigrated=") ||
      !v12Loader.includes("if(!alreadyMigrated)") ||
      !v12Loader.includes("window.renderProjects();") ||
      v12Loader.includes("await window.commit(()=>{},'',window.renderProjects);\n    window.renderProjects();")) {
    fail("V1.2 must skip repeat full-snapshot commits on already-migrated launches and render Projects once.");
  }
  if (!experience.includes("var maxAttempts = Math.min(24,") ||
      !experience.includes("if (currentMonth === previousMonth) return false;")) {
    fail("Planner date jumps must be bounded and stop on a no-progress month navigation.");
  }
  pass("V1.2 migration is one-time, Projects is not rendered twice, and planner jumps are bounded.");

  const workspaceJs = gunzipSync(fs.readFileSync(path.join(app, "js", "project-workspace-v12.js.gz"))).toString("utf8");
  const workspaceCss = gunzipSync(fs.readFileSync(path.join(app, "css", "project-workspace-v12.css.gz"))).toString("utf8");
  if (!html.includes('id="taskWorkspaceFields"') ||
      !html.includes('src="js/project-workspace-v12-loader.js?v=1.5.8"') ||
      !appJs.includes("window.__ZENO_READY__") ||
      !appJs.includes("boardStatus:scope==='goal'") ||
      !appJs.includes("milestones:[]") ||
      !appJs.includes("[5,6,7,8,9].includes(parsed.version)") ||
      !workspaceJs.includes("function renderProjectBoardV12") ||
      !workspaceJs.includes("function renderProjectMilestonesV12") ||
      !workspaceJs.includes("function v12WouldCycle") ||
      !workspaceCss.includes(".v12-kanban-board") ||
      !workspaceCss.includes(".v12-milestone-list")) {
    fail("V1.2 workspace, board/checklist/dependency persistence, milestones or backup compatibility is missing.");
  }
  pass("ZENO V1.2 Project Workspace, task workflow, milestones and backup compatibility are covered.");




  if (orbitalExperience.includes("document.head.appendChild(orbitalLink)") ||
      !orbitalExperience.includes("document.head.insertBefore(orbitalLink, workspaceTheme.nextElementSibling)") ||
      !orbitalExperience.includes("orbitalHeadObserver.disconnect()")) {
    fail("ORBITAL head observer must place its stylesheet adjacent to the workspace theme and disconnect.");
  }
  pass("ORBITAL head observer reorders its stylesheet once and cannot retrigger itself indefinitely.");

  const orbitalCss = read(path.join(app, "css", "orbital-theme.css"));
  const orbitalJs = read(path.join(app, "js", "orbital-experience.js"));
  const orbitalSpec = read(path.resolve("ORBITAL-DESIGN-SYSTEM.md"));
  if (!html.includes('href="css/orbital-theme.css"') ||
      !html.includes('src="js/orbital-experience.js?v=1.5.9"') ||
      !sw.includes("./css/orbital-theme.css") ||
      !sw.includes("./js/orbital-experience.js?v=1.5.9")) {
    fail("ORBITAL theme assets are not linked and precached.");
  }
  if (!orbitalCss.includes("--o-accent:#86d9ff") ||
      !orbitalCss.includes(".orbital-hero-scene") ||
      !orbitalCss.includes("prefers-reduced-motion")) {
    fail("ORBITAL visual tokens, 3D hero or reduced-motion rules are missing.");
  }
  if (!orbitalJs.includes("orbital-starfield") ||
      !orbitalJs.includes("ORBITAL / MISSION CONTROL") ||
      !orbitalJs.includes("project-workspace-v12-theme")) {
    fail("ORBITAL scene, navigation identity or async workspace cascade integration is missing.");
  }
  if (!orbitalSpec.includes("## 1. Brand foundation") ||
      !orbitalSpec.includes("## 6. Motion language") ||
      !orbitalSpec.includes("## 9. Accessibility and performance")) {
    fail("ORBITAL design system specification is incomplete.");
  }
  pass("ORBITAL colour system, space identity, 3D motion layer, accessibility and PWA assets are covered.");

  const homeCss = read(path.join(app, "css", "orbital-home.css"));
  const layoutCss = read(path.join(app, "css", "orbital-layout.css"));
  const layoutJs = read(path.join(app, "js", "orbital-layout.js"));
  if (!html.includes('href="css/orbital-layout.css"') ||
      !html.includes('src="js/orbital-layout.js?v=2.0.1"') ||
      !sw.includes("./css/orbital-layout.css") ||
      !sw.includes("./js/orbital-layout.js?v=2.0.1")) fail("ORBITAL cockpit assets are not linked and precached.");
  for (const feature of ["orbital-dashboard-grid","orbital-support-grid","orbital-project-system","orbital-planner-console","orbital-focus-instrument"]) {
    if (!layoutJs.includes(feature) && !layoutCss.includes(feature)) fail("Missing structural screen design: " + feature);
  }
  if (!layoutCss.includes("grid-template-columns:minmax(0,1.42fr) minmax(320px,.88fr)") ||
      !layoutCss.includes(".orbital-project-workspace") ||
      !layoutCss.includes(".orbital-focus-atmosphere") ||
      !layoutCss.includes("@media(max-width:720px)")) fail("Desktop composition, project workspace, 3D focus scene or responsive layout is missing.");
  pass("ORBITAL 1.5.1 structural screen composition and responsive cockpit layouts are covered.");
  if (!html.includes('href="css/orbital-home.css?v=2.0.1"') || !sw.includes("./css/orbital-home.css?v=2.0.1") || !homeCss.includes("--z-glass:") || !homeCss.includes("--z-emerald:") || !homeCss.includes(".orbital-dynamic-island") || !layoutJs.includes("orbital-week-preview") || !layoutJs.includes("Command Center")) fail("ORBITAL OS 2.0 global tokens, Dynamic Island or Home telemetry composition is missing.");
  pass("ORBITAL OS 2.0 tokens, Dynamic Island and Home dashboard composition are linked.");

  if (!homeCss.includes("#app{") ||
      !homeCss.includes("display:flex!important") ||
      !homeCss.includes("position:sticky!important") ||
      !homeCss.includes("#app[hidden]{display:none!important}") ||
      !homeCss.includes("width:240px") ||
      !homeCss.includes("height:calc(100vh - 24px)") ||
      !homeCss.includes("rgba(11,18,28,.55)") ||
      !homeCss.includes("backdrop-filter:blur(22px)") ||
      !homeCss.includes(".orbital-earth-sphere") ||
      !homeCss.includes("min-height:188px") ||
      !layoutJs.includes("orbital-earth-sphere") ||
      !appJs.includes("zeno.sidebar.layout.version")) {
    fail("ORBITAL shell flow, expanded sidebar default, CSS Earth, focus clearance or glass transparency fix is missing.");
  }
  pass("ORBITAL shell flow, expanded sidebar default, atmospheric Earth, focus clearance and glass tokens are covered.");

  const orbitalV2Css = read(path.join(app, "css", "orbital-v2.css"));
  if (!experience.includes("applyTheme('dark')") ||
      experience.includes("themeButton.addEventListener('click'") ||
      !orbitalV2Css.includes("#themeToggle{display:none!important}") ||
      !orbitalV2Css.includes("#app.collapsed .sidebar") ||
      !orbitalV2Css.includes("cubic-bezier(.22,1,.36,1)") ||
      !orbitalV2Css.includes("prefers-reduced-motion:reduce")) {
    fail("Dark-only mode or animated, accessible collapsible sidebar is missing.");
  }
  pass("Dark-only theme lock and spring-animated collapsible sidebar are covered.");

  if (!orbitalV2Css.includes("width 300ms cubic-bezier(.2,0,0,1)") ||
      !orbitalV2Css.includes("#app.collapsed .sidebar{") ||
      !orbitalV2Css.includes("width:68px!important;min-width:68px!important;max-width:68px!important") ||
      !orbitalV2Css.includes("opacity 120ms ease,transform 160ms ease") ||
      !orbitalV2Css.includes("transition-delay:300ms") ||
      !orbitalV2Css.includes("width:44px!important;height:44px!important") ||
      !orbitalV2Css.includes("flex-direction:column-reverse!important") ||
      !orbitalV2Css.includes("v2-sidebar-planet-pulse") ||
      !orbitalV2Css.includes("prefers-reduced-motion:reduce") ||
      !appJs.includes("v2-sidebar-planet-pulse")) {
    fail("Fluid sidebar morph, staggered captions, fixed icon rail, footer stack or reduced-motion support is missing.");
  }
  pass("Fluid sidebar morph, tactile planet toggle, fixed icon rail and animated profile stack are covered.");

  const orbitalV2Js = read(path.join(app, "js", "orbital-v2.js"));
  if (!html.includes('class="sidebar-nav-scroll"') ||
      !orbitalV2Css.includes(".sidebar-nav-scroll{") ||
      !orbitalV2Css.includes("overflow-y:auto!important") ||
      !orbitalV2Css.includes("min-height:0!important") ||
      !orbitalV2Css.includes("gap:4px!important") ||
      !orbitalV2Css.includes("gap:12px!important") ||
      !orbitalV2Css.includes("position:static!important") ||
      !orbitalV2Css.includes("flex:0 0 20px!important") ||
      !orbitalV2Css.includes("display:none!important;width:0!important") ||
      !orbitalV2Css.includes("gap:12px!important;padding:12px 0 2px!important") ||
      orbitalV2Js.includes("brandSub.textContent = 'ORBITAL OS v2.0'") ||
      !html.includes('ZENO-V2.2.8-IN-APP-UPDATE-RESTORE') ||
      !html.includes('orbital-v2.css?v=2.2.10') ||
      !sw.includes("zeno-app-shell-v44-update-prompt-restored")) {
    fail("Sidebar icon/text alignment, readable brand, bounded nav scrolling or compact footer alignment is missing.");
  }
  pass("ZENO 2.2.3 sidebar alignment, header identity, full navigation scroll and centered collapsed controls are covered.");

  if (!html.includes('class="brand-mark sidebar-logo-toggle collapse-btn" id="collapseBtn"') ||
      !html.includes('data-tooltip="Open sidebar"') ||
      !html.includes('class="sidebar-logo-toggle-icon"') ||
      !html.includes('path d="m8 5 7 7-7 7"') ||
      !orbitalV2Css.includes('opacity:1!important;transform:scale(1)!important') ||
      !orbitalV2Css.includes('opacity:0!important;transform:scale(.85)!important') ||
      !orbitalV2Css.includes('transition:opacity 160ms ease,transform 180ms cubic-bezier(.22,1,.36,1)!important') ||
      !orbitalV2Css.includes('background:transparent!important;background-color:transparent!important') ||
      !orbitalV2Css.includes('backdrop-filter:none!important;-webkit-backdrop-filter:none!important') ||
      !orbitalV2Css.includes('content:attr(data-tooltip)') ||
      !orbitalV2Css.includes('width:68px!important;min-width:68px!important;max-width:68px!important') ||
      !orbitalV2Css.includes('width 300ms cubic-bezier(.2,0,0,1)') ||
      !orbitalV2Css.includes('z-index:9999!important') ||
      !orbitalV2Css.includes('pointer-events:auto') && !orbitalV2Css.includes('cursor:pointer!important') ||
      !sw.includes('zeno-app-shell-v44-update-prompt-restored')) {
    fail("Collapsed planet-to-bare-toggle crossfade, transparent icon surface or Open sidebar tooltip is missing.");
  }
  pass("Collapsed planet and bare sidebar-toggle crossfade, transparent hit area and floating tooltip are covered.");

  if (!orbitalV2Css.includes(".sidebar-logo-toggle:hover .sidebar-logo-toggle-icon") ||
      !orbitalV2Css.includes("pointer-events:auto!important;cursor:pointer!important") ||
      !orbitalV2Css.includes("stroke:#e2e8f0!important;z-index:2!important") ||
      !orbitalV2Css.includes("display:block!important;visibility:visible!important;overflow:visible!important") ||
      !orbitalV2Css.includes("opacity:1!important;") ||
      !orbitalV2Css.includes("width:68px!important;min-width:68px!important;max-width:68px!important") ||
      !orbitalV2Css.includes("z-index:9999!important")) {
    fail("Collapsed logo toggle hit target, visible hover SVG, 68px rail or tooltip stacking is broken.");
  }
  pass("ZENO 2.2.6 shared logo-toggle hit target and hover-visible PanelLeftOpen icon are covered.");

  if (!orbitalV2Js.includes("planet.className = 'v2-brand-planet'") ||
      !orbitalV2Js.includes("brandSub.hidden = true") ||
      !orbitalV2Css.includes("#app.collapsed .sidebar .brand-mark:hover") ||
      !orbitalV2Css.includes("background:transparent!important;background-color:transparent!important") ||
      !orbitalV2Css.includes("width:44px!important;height:44px!important") ||
      !orbitalV2Css.includes("width:22px!important;height:22px!important;display:block!important") ||
      !html.includes('src="assets/images/orbital-brand-planet.webp" class="v2-brand-planet"') ||
      !html.includes('js/orbital-v2.js?v=2.2.2') ||
      !sw.includes("zeno-app-shell-v44-update-prompt-restored")) {
    fail("Clean centered collapsed planet, removed ORBITAL subtitle, no-square hover surface or preserved SVG toggle is missing.");
  }
  pass("ZENO 2.2.7 clean collapsed planet centering and subtitle removal are covered.");


} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
