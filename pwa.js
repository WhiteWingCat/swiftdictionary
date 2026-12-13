(() => {
  'use strict';

  const installButton = document.getElementById('pwaInstallButton');
  const installStatus = document.getElementById('pwaStatus');
  const helpDialog = document.getElementById('pwaHelpDialog');
  const helpClose = document.getElementById('pwaHelpClose');
  const updateNotice = document.getElementById('pwaUpdateNotice');
  const updateButton = document.getElementById('pwaUpdateButton');

  if (!installButton || !installStatus || !helpDialog) return;

  let deferredInstallPrompt = null;
  let registration = null;
  let waitingWorker = null;
  let reloadAfterControllerChange = false;

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    window.navigator.standalone === true;

  const setStatus = (message) => {
    installStatus.textContent = message;
  };

  const closeHelp = () => {
    helpDialog.hidden = true;
    installButton.focus();
  };

  const showHelp = () => {
    helpDialog.hidden = false;
    helpClose?.focus();
  };

  const trapHelpFocus = (event) => {
    if (event.key !== 'Tab' || helpDialog.hidden) return;
    const focusable = Array.from(helpDialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const showUpdate = (worker) => {
    waitingWorker = worker;
    if (updateNotice) updateNotice.hidden = false;
  };

  const inspectWaitingWorker = () => {
    if (registration?.waiting && navigator.serviceWorker.controller) {
      showUpdate(registration.waiting);
    }
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (!isStandalone()) setStatus('Installation is available in this browser.');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installButton.hidden = true;
    setStatus('SwiftDictionary is installed on this device.');
  });

  installButton.addEventListener('click', async () => {
    if (isStandalone()) {
      setStatus('SwiftDictionary is already installed.');
      installButton.hidden = true;
      return;
    }

    if (!deferredInstallPrompt) {
      showHelp();
      return;
    }

    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') {
        setStatus('SwiftDictionary installation was accepted.');
      } else {
        setStatus('Installation was cancelled. You can install later from your browser menu.');
      }
    } catch {
      setStatus('The browser could not open its install prompt. Use the browser instructions instead.');
      showHelp();
    }
  });

  helpClose?.addEventListener('click', closeHelp);
  helpDialog.addEventListener('click', (event) => {
    if (event.target === helpDialog) closeHelp();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !helpDialog.hidden) closeHelp();
    trapHelpFocus(event);
  });

  updateButton?.addEventListener('click', () => {
    if (!waitingWorker) return;
    reloadAfterControllerChange = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    updateButton.disabled = true;
    updateButton.textContent = 'Updating…';
  });

  if (isStandalone()) {
    installButton.hidden = true;
    setStatus('Installed app mode');
  } else {
    setStatus('Install SwiftDictionary on Windows from Edge or Chrome.');
  }

  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    setStatus('App installation may be available, but offline fallback is not supported in this browser context.');
    return;
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadAfterControllerChange) window.location.reload();
  });

  navigator.serviceWorker.register('/service-worker.js', { scope: '/', updateViaCache: 'none' })
    .then((value) => {
      registration = value;
      inspectWaitingWorker();
      const watchInstallingWorker = (worker) => {
        if (!worker) return;
        const inspectState = () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            inspectWaitingWorker();
          }
        };
        worker.addEventListener('statechange', inspectState);
        // The worker may finish installing before this listener is attached.
        inspectState();
      };
      // updatefound can fire while register() is still resolving. Observe an
      // already-installing worker as well as any worker found afterward.
      watchInstallingWorker(registration.installing);
      registration.addEventListener('updatefound', () => {
        watchInstallingWorker(registration.installing);
      });
    })
    .catch(() => {
      setStatus('The website is available, but offline fallback could not be prepared.');
    });
})();