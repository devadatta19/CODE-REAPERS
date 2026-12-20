(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});
  const LOW_DATA_KEY = 'skillpramaan_lowdata_v1';
  const THEME_KEY = 'skillpramaan_theme_v1';
  const TEXT_SIZE_KEY = 'skillpramaan_textsize_v1';

  let assessController = null;
  let roadmapController = null;
  let proofController = null;
  let recruiterController = null;
  let accountStore = null;
  let authModal = null;

  function loadStorage(key) {
    try {
      const raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveStorage(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota errors gracefully
    }
  }

  function showToast(message, variant) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    while (region.children.length >= 2) {
      region.firstChild.remove();
    }
    const toast = document.createElement('div');
    toast.className = `toast ${variant ? `toast-${variant}` : ''}`;
    toast.textContent = message;
    region.appendChild(toast);
    global.setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function setIntegrityPill(text, level) {
    // Kept as no-op or lightweight toast status since header stays clutter-free for families
    return { text, level };
  }

  function updateAccountButton() {
    const btn = document.getElementById('btn-account-header');
    if (!btn || !accountStore) return;
    const acc = accountStore.getActiveAccount();
    if (acc) {
      btn.textContent = `👤 ${acc.username}`;
      btn.classList.add('active');
    } else {
      btn.textContent = '👤 Sign In';
      btn.classList.remove('active');
    }
  }

  function isDarkActive() {
    return document.body.dataset.theme === 'dark' && !document.body.classList.contains('low-data');
  }

  function refreshActiveCharts() {
    if (roadmapController) roadmapController.render();
    if (recruiterController) recruiterController.render();
  }

  function syncAllViewsOnAccountChange() {
    updateAccountButton();
    if (assessController) assessController.syncAfterAccountChange();
    if (roadmapController) roadmapController.render();
    if (proofController) {
      proofController.syncFromProfile(true);
      proofController.render();
    }
    if (recruiterController) recruiterController.render();
  }

  function switchTab(tabName) {
    const panels = document.querySelectorAll('.tab-panel');
    panels.forEach((p) => {
      const isMatch = p.id === `view-${tabName}`;
      p.hidden = !isMatch;
      p.classList.toggle('active', isMatch);
    });

    document.querySelectorAll('.nav-tab, .nav-mobile-btn').forEach((btn) => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isMatch);
      if (isMatch) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (tabName === 'roadmap' && roadmapController) roadmapController.render();
    if (tabName === 'proof' && proofController) proofController.render();
    if (tabName === 'recruiter' && recruiterController) recruiterController.render();
  }

  function initThemeAndAccessibility() {
    const lowDataBtn = document.getElementById('low-data-toggle');
    const lowDataLabel = document.getElementById('low-data-label');
    const customizeBtn = document.getElementById('btn-customize-toggle');
    const customizeBar = document.getElementById('customize-bar');
    const textSizeBtn = document.getElementById('btn-text-size');
    const themeChips = document.querySelectorAll('.theme-chip[data-theme]');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const THEME_COLORS = {
      indigo: '#4338ca',
      bharat: '#c2410c',
      emerald: '#047857',
      dark: '#131c31'
    };

    function applyTheme(themeName) {
      const valid = THEME_COLORS[themeName] ? themeName : 'indigo';
      document.body.dataset.theme = valid;
      if (themeMeta) themeMeta.setAttribute('content', THEME_COLORS[valid]);
      themeChips.forEach((chip) => {
        chip.classList.toggle('active', chip.dataset.theme === valid);
      });
    }

    function applyLowData(enabled) {
      document.body.classList.toggle('low-data', enabled);
      if (lowDataBtn) {
        lowDataBtn.setAttribute('aria-pressed', String(enabled));
        lowDataBtn.classList.toggle('active', enabled);
        lowDataBtn.textContent = enabled ? '⚡ Fast Phone: ON' : '⚡ Fast Phone Mode';
      }
    }

    function applyTextSize(isLarge) {
      document.body.classList.toggle('text-large', isLarge);
      if (textSizeBtn) {
        textSizeBtn.setAttribute('aria-pressed', String(isLarge));
        textSizeBtn.classList.toggle('active', isLarge);
        textSizeBtn.textContent = isLarge ? 'Aa · Big Text (ON)' : 'Aa · Big Text';
      }
    }

    applyTheme(loadStorage(THEME_KEY) || 'indigo');
    applyLowData(Boolean(loadStorage(LOW_DATA_KEY)));
    applyTextSize(Boolean(loadStorage(TEXT_SIZE_KEY)));

    if (customizeBtn && customizeBar) {
      customizeBtn.addEventListener('click', () => {
        const opening = customizeBar.hidden;
        customizeBar.hidden = !opening;
        customizeBtn.setAttribute('aria-expanded', String(opening));
        customizeBtn.setAttribute('aria-pressed', String(opening));
      });
    }

    themeChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const nextTheme = chip.dataset.theme;
        applyTheme(nextTheme);
        saveStorage(THEME_KEY, nextTheme);
        if (document.body.classList.contains('low-data')) {
          applyLowData(false);
          saveStorage(LOW_DATA_KEY, false);
        }
        refreshActiveCharts();
        showToast(`Theme switched to ${chip.textContent.trim()}.`, 'info');
      });
    });

    if (textSizeBtn) {
      textSizeBtn.addEventListener('click', () => {
        const next = !document.body.classList.contains('text-large');
        applyTextSize(next);
        saveStorage(TEXT_SIZE_KEY, next);
        showToast(next ? 'Large readable text enabled.' : 'Normal text size restored.', 'info');
      });
    }

    if (lowDataBtn) {
      lowDataBtn.addEventListener('click', () => {
        const next = !document.body.classList.contains('low-data');
        applyLowData(next);
        saveStorage(LOW_DATA_KEY, next);
        refreshActiveCharts();
        showToast(next ? 'Low-Data High-Contrast mode enabled.' : 'Standard visual mode restored.', 'info');
      });
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (global.location.protocol === 'http:' || global.location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function initInstallPrompt() {
    const installBtn = document.getElementById('btn-install-app');
    if (!installBtn) return;
    let deferredPrompt = null;

    global.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      installBtn.hidden = false;
    });

    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showToast('Installing SkillPramaan to your home screen!', 'success');
        }
      } catch (_) {}
      deferredPrompt = null;
      installBtn.hidden = true;
    });

    global.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      installBtn.hidden = true;
      showToast('SkillPramaan installed!', 'success');
    });
  }

  function init() {
    initThemeAndAccessibility();
    registerServiceWorker();
    initInstallPrompt();

    accountStore = SP.AccountStore.createAccountStore();
    const modalRoot = document.getElementById('auth-modal-root');
    authModal = SP.createAuthModal(modalRoot, accountStore, syncAllViewsOnAccountChange, showToast);

    const accountHeaderBtn = document.getElementById('btn-account-header');
    if (accountHeaderBtn) {
      accountHeaderBtn.addEventListener('click', () => authModal.open('signin'));
    }
    updateAccountButton();

    document.querySelectorAll('.nav-tab, .nav-mobile-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    const appApi = {
      loadStorage,
      saveStorage,
      getActiveAccount: () => accountStore.getActiveAccount(),
      getProfile: () => accountStore.getProfile(),
      saveProfile: (profile) => {
        accountStore.saveProfile(profile);
        if (roadmapController) roadmapController.render();
        if (proofController) {
          proofController.syncFromProfile(true);
          proofController.render();
        }
        if (recruiterController) recruiterController.render();
      },
      getHistoryLog: () => accountStore.getHistoryLog(),
      logStudyMilestone: (title, score) => accountStore.logStudyMilestone(title, score),
      getAccountPref: (key, fallback) => accountStore.getAccountPref(key, fallback),
      setAccountPref: (key, val) => accountStore.setAccountPref(key, val),
      openAuthModal: (tab) => authModal.open(tab),
      quickDemoAccount: (username) => {
        const res = accountStore.quickSignInDemo(username);
        if (res.ok) {
          syncAllViewsOnAccountChange();
          showToast(`Showing ${res.account.username}'s progress.`, 'success');
        }
      },
      showToast,
      setIntegrityPill,
      switchTab,
      isDarkActive
    };

    const assessEl = document.getElementById('view-assess');
    assessController = SP.createAssessView(assessEl, appApi);
    assessController.render();

    const roadmapEl = document.getElementById('view-roadmap');
    roadmapController = SP.createRoadmapView(roadmapEl, appApi);
    roadmapController.render();

    const proofEl = document.getElementById('view-proof');
    proofController = SP.createProofView(proofEl, appApi);
    proofController.render();

    const recruiterEl = document.getElementById('view-recruiter');
    recruiterController = SP.createRecruiterView(recruiterEl, appApi);
    recruiterController.render();

    const existing = accountStore.getProfile();
    if (existing) {
      const level = existing.integrityScore >= 90 ? 'neutral' : existing.integrityScore >= 75 ? 'warning' : 'danger';
      setIntegrityPill(`Verified · ${existing.integrityScore}% Integrity`, level);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
