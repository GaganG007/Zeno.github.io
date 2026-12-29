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

  if (!String(manifest.version || "").includes("pre-orbital-interface-theme-restored")) fail("Manifest release identifier was not updated.");
  if (!String(manifest.theme_color || "").toLowerCase().includes("07101d")) fail("Manifest theme colour is not the new light theme.");
  if (!sw.includes("zeno-app-shell-v45-pre-orbital-interface-theme-restored")) fail("Service-worker cache key was not bumped.");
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
      !html.includes('src="js/orbital-layout.js?v=1.5.5"')) {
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

  if (!html.includes('content="ZENO-V2.3.0-PRE-ORBITAL-INTERFACE-THEME-RESTORE"')) fail("App build tag does not match the sidebar alignment release.");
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

  const layoutCss = read(path.join(app, "css", "orbital-layout.css"));
  const layoutJs = read(path.join(app, "js", "orbital-layout.js"));
  const sidebarMotionCss = read(path.join(app, "css", "sidebar-motion.css"));
  if (!html.includes('href="css/orbital-layout.css"') ||
      !html.includes('src="js/orbital-layout.js?v=1.5.5"') ||
      !sw.includes("./css/orbital-layout.css") ||
      !sw.includes("./js/orbital-layout.js?v=1.5.5") ||
      !layoutJs.includes("orbital-dashboard-grid") ||
      !layoutJs.includes("orbital-project-system") ||
      !layoutCss.includes(".orbital-project-workspace") ||
      layoutJs.includes("Command Center") ||
      html.includes("orbital-home.css") ||
      html.includes("orbital-v2.css") ||
      html.includes("orbital-v2.js")) {
    fail("Pre-ORBITAL OS 2.0 interface composition or its PWA assets are not restored.");
  }
  if (!experience.includes("var savedTheme = safeStorageGet('zeno.theme', 'light')") ||
      !experience.includes("themeButton.addEventListener('click'") ||
      !sidebarMotionCss.includes("cubic-bezier(.22,1,.36,1)") ||
      !sidebarMotionCss.includes("#app.collapsed .sidebar") ||
      !sidebarMotionCss.includes("prefers-reduced-motion:reduce") ||
      sidebarMotionCss.includes("#themeToggle{display:none!important}") ||
      !appJs.includes("sidebarToggle?.addEventListener('click'")) {
    fail("Light/dark theme switching or accessible animated sidebar is missing.");
  }
  if (!html.includes('class="brand-mark" aria-label="ZENO logo"') ||
      !html.includes('id="themeToggle"') ||
      !html.includes('id="zenoUpdateNotice"') ||
      !sidebarMotionCss.includes(".zeno-update-notice[hidden]") ||
      !sw.includes("zeno-app-shell-v45-pre-orbital-interface-theme-restored")) {
    fail("Classic ZENO branding, theme control, update prompt or new app-shell cache is missing.");
  }
  pass("Pre-ORBITAL OS 2.0 interface, original light/dark theme, animated sidebar and PWA update flow are covered.");

} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
