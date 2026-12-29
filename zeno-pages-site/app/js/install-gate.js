(() => {
  'use strict';

  const app = document.getElementById('app');
  const gate = document.getElementById('installGate');
  const installButton = document.getElementById('installZenoButton');
  const appInstallButton = document.getElementById('installAppButton');
  const appInstallHelp = document.getElementById('installAppHelp');
  const appInstallHelpStatus = document.getElementById('installAppHelpStatus');
  const closeInstallAppHelp = document.getElementById('closeInstallAppHelp');
  const runtimeDiagnostic = document.getElementById('zenoRuntimeDiagnostic');
  const runtimeDiagnosticTitle = document.getElementById('zenoRuntimeDiagnosticTitle');
  const runtimeDiagnosticMessage = document.getElementById('zenoRuntimeDiagnosticMessage');
  const runtimeDiagnosticReload = document.getElementById('zenoRuntimeDiagnosticReload');
  const status = document.getElementById('installGateStatus');
  const manualSteps = document.getElementById('installManualSteps');
  const updateNotice = document.getElementById('zenoUpdateNotice');
  const updateButton = document.getElementById('zenoUpdateNow');
  const laterButton = document.getElementById('zenoUpdateLater');

  const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
  const userAgent = navigator.userAgent || '';
  const isMobilePlatform = /Android|iPhone|iPad|iPod/i.test(userAgent);
  const isDesktopPlatform = !isMobilePlatform && (
    window.matchMedia?.('(pointer: fine)').matches ||
    /Windows NT|Macintosh|Mac OS X|X11; Linux|CrOS/i.test(userAgent)
  );
  const isStandalone = isDesktopPlatform && Boolean(
    standaloneQuery?.matches || window.navigator.standalone === true
  );

  // A desktop browser tab and an installed PWA are two launch modes for the
  // same origin and the same local workspace. Do not block a desktop browser
  // when Chrome suppresses beforeinstallprompt because the app is already installed.
  const workspaceAllowed = isDesktopPlatform || isStandalone;
  window.ZENO_BROWSER_MODE = isDesktopPlatform && !isStandalone;
  window.ZENO_ALLOW_WORKSPACE = workspaceAllowed;
  if (appInstallButton) appInstallButton.hidden = !isDesktopPlatform || isStandalone;
  if (workspaceAllowed) {
    if (app) app.hidden = false;
    if (gate) gate.hidden = true;
    document.body.classList.add(isStandalone ? 'zeno-installed' : 'zeno-browser-mode');
  } else {
    if (app) app.hidden = true;
    if (gate) gate.hidden = false;
    document.body.classList.add('install-required');
    if (installButton) installButton.hidden = true;
    if (status) status.textContent = 'Zeno’s desktop workspace is available on a PC. Open this page in Chrome or Edge on your computer.';
  }

  function showRuntimeDiagnostic(title, message) {
    if (!runtimeDiagnostic) return;
    if (runtimeDiagnosticTitle) runtimeDiagnosticTitle.textContent = title || 'Zeno could not finish starting.';
    if (runtimeDiagnosticMessage) runtimeDiagnosticMessage.textContent = message || 'A startup error prevented the controls from being connected.';
    runtimeDiagnostic.hidden = false;
    console.error('[ZENO startup diagnostic]', title, message);
  }
  runtimeDiagnosticReload?.addEventListener('click', () => window.location.reload());
  window.addEventListener('error', event => {
    if (!workspaceAllowed) return;
    const source = String(event.filename || '').split('/').pop();
    const location = source ? ' (' + source + (event.lineno ? ':' + event.lineno : '') + ')' : '';
    showRuntimeDiagnostic('Zeno encountered a JavaScript error.', String(event.message || 'Unknown script error') + location);
  });
  window.addEventListener('unhandledrejection', event => {
    if (!workspaceAllowed) return;
    const reason = event.reason;
    const message = reason && reason.message ? reason.message : String(reason || 'Unknown asynchronous error');
    showRuntimeDiagnostic('Zeno failed while loading your workspace.', message.slice(0, 220));
  });
  window.addEventListener('load', () => {
    window.setTimeout(() => {
      if (!workspaceAllowed || runtimeDiagnostic && !runtimeDiagnostic.hidden) return;
      if (!window.ZENO_APP_SCRIPT_STARTED) {
        showRuntimeDiagnostic('Zeno’s core script did not start.', 'Chrome loaded the page, but js/app.js did not execute. This is usually a cached or blocked script response.');
      } else if (!window.ZENO_APP_WIRED) {
        showRuntimeDiagnostic('Zeno could not connect its controls.', window.ZENO_APP_BOOT_ERROR || 'The app script started but stopped before its click and form handlers were connected.');
      }
    }, 1800);
  }, { once: true });

  let deferredInstallPrompt = null;
  function showInstallHelp(message) {
    if (appInstallHelpStatus && message) appInstallHelpStatus.textContent = message;
    if (appInstallHelp) appInstallHelp.hidden = false;
  }
  closeInstallAppHelp?.addEventListener('click', () => {
    if (appInstallHelp) appInstallHelp.hidden = true;
  });
  appInstallButton?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      showInstallHelp('Chrome has not provided a one-click install prompt in this tab. In the browser menu, choose “Open in ZENO” if it is already installed; otherwise choose “Install ZENO” or “Install this site as an app”. A browser may suppress a duplicate install when ZENO is already installed in this browser profile.');
      return;
    }
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    appInstallButton.disabled = true;
    try {
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') {
        showInstallHelp('ZENO is being installed. When Chrome finishes, open it from the browser’s installed-apps list or app launcher.');
        appInstallButton.textContent = 'Installing…';
      } else {
        showInstallHelp("Installation was cancelled. You can try again from Chrome's app-install option in the browser menu.");
        appInstallButton.textContent = 'Install Zeno';
      }
    } catch (error) {
      console.warn('Zeno install prompt could not be opened:', error);
      showInstallHelp("Use Chrome's three-dot menu → Cast, save and share → Install page as app.");
    } finally {
      appInstallButton.disabled = false;
    }
  });
  window.addEventListener('beforeinstallprompt', event => {
    if (!isDesktopPlatform) return;
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installButton) {
      installButton.disabled = false;
      installButton.textContent = 'Install Zeno on this PC';
    }
    if (status) status.textContent = 'Zeno is ready to install. Select the button to add it to your PC.';
    if (appInstallButton) { appInstallButton.hidden = false; appInstallButton.disabled = false; appInstallButton.textContent = 'Install Zeno'; }
  });

  installButton?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      if (manualSteps) manualSteps.hidden = false;
      if (status) status.textContent = 'Your browser has not opened the install prompt. Use the browser menu and choose its install-app option.';
      return;
    }
    installButton.disabled = true;
    try {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (status) status.textContent = choice?.outcome === 'accepted'
        ? 'Zeno is installing. When it finishes, open it from your desktop or installed-apps menu.'
        : 'Installation was not completed. You can try again from your browser menu.';
    } catch (error) {
      console.warn('Zeno install prompt could not be opened:', error);
      if (manualSteps) manualSteps.hidden = false;
      if (status) status.textContent = 'Use the browser menu to install Zeno on this PC.';
    } finally {
      deferredInstallPrompt = null;
      installButton.disabled = false;
    }
  });

  window.addEventListener('appinstalled', () => {
    if (status) status.textContent = 'ZENO has been installed. Open it from your browser’s installed-apps list or app launcher.';
    if (appInstallButton) appInstallButton.hidden = true;
    showInstallHelp('ZENO has been installed. Close this tab and open ZENO from your browser’s installed-apps list or app launcher.');
    if (installButton) {
      installButton.textContent = 'Zeno installed';
      installButton.disabled = true;
    }
  });

  function setupInAppUpdates(registration) {
    if (!workspaceAllowed || !updateNotice || !updateButton) return;

    let applyingUpdate = false;
    let reloadRequested = false;

    const showUpdate = () => {
      if (registration.waiting && navigator.serviceWorker.controller) {
        updateNotice.hidden = false;
        updateButton.disabled = false;
        updateButton.textContent = 'Update now';
      }
    };

    const watchInstallingWorker = worker => {
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') showUpdate();
      });
    };

    // An update may already be waiting when the installed app opens.
    showUpdate();

    registration.addEventListener('updatefound', () => {
      watchInstallingWorker(registration.installing);
    });

    if (registration.installing) watchInstallingWorker(registration.installing);

    updateButton.addEventListener('click', () => {
      const waitingWorker = registration.waiting;
      if (!waitingWorker) {
        updateButton.disabled = true;
        updateButton.textContent = 'Checking…';
        registration.update().catch(() => {}).finally(() => {
          showUpdate();
          if (!registration.waiting) {
            updateButton.disabled = false;
            updateButton.textContent = 'Update now';
          }
        });
        return;
      }

      applyingUpdate = true;
      updateButton.disabled = true;
      updateButton.textContent = 'Updating…';
      waitingWorker.postMessage({ type: 'ZENO_SKIP_WAITING' });
    });

    laterButton?.addEventListener('click', () => {
      updateNotice.hidden = true;
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!applyingUpdate || reloadRequested) return;
      reloadRequested = true;
      window.location.reload();
    });

    // Check on launch, when returning to the app, after reconnecting,
    // and periodically while the app remains open.
    const checkForUpdate = () => {
      if (document.visibilityState === 'hidden' || !navigator.onLine) return;
      registration.update().catch(() => {});
    };

    checkForUpdate();
    document.addEventListener('visibilitychange', checkForUpdate);
    window.addEventListener('online', checkForUpdate);
    window.setInterval(checkForUpdate, 30 * 60 * 1000);
  }

  // Register on desktop browser and installed-app launches so both modes stay
  // installable and can apply the same service-worker updates.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then(registration => {
          setupInAppUpdates(registration);
          // Explicit first check; the browser also checks during registration.
          registration.update().catch(() => {});
        })
        .catch(error => {
          console.warn('Zeno app shell registration failed:', error);
        });
    }, { once: true });
  }
})();
