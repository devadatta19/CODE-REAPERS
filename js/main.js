(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});
  const PROFILE_KEY = 'skillpramaan_profile_v1';
  const LOW_DATA_KEY = 'skillpramaan_lowdata_v1';

  let currentTab = 'assess';
  let assessController = null;
  let roadmapController = null;
  let proofController = null;
  let recruiterController = null;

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

  function getProfile() {
    return loadStorage(PROFILE_KEY);
  }

  function saveProfile(profile) {
    saveStorage(PROFILE_KEY, profile);
    if (roadmapController) roadmapController.render();
    if (proofController) {
      proofController.syncFromProfile(true);
      proofController.render();
    }
    if (recruiterController) recruiterController.render();
  }

  function showToast(message, variant) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = `toast ${variant ? `toast-${variant}` : ''}`;
    toast.textContent = message;
    region.appendChild(toast);
    global.setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function setIntegrityPill(text, level) {
    const pill = document.getElementById('global-integrity-pill');
    const label = document.getElementById('global-integrity-label');
    if (!pill || !label) return;
    pill.className = `status-pill status-${level || 'neutral'}`;
    label.textContent = text;
  }

  function switchTab(tabName) {
    currentTab = tabName;
    const panels = document.querySelectorAll('.tab-panel');
    panels.forEach((p) => {
      const isMatch = p.id === `view-${tabName}`;
      p.hidden = !isMatch;
      p.classList.toggle('active', isMatch);
    });

    document.querySelectorAll('.nav-tab, .nav-mobile-btn').forEach((btn) => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isMatch);
      if (isMatch) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (tabName === 'roadmap' && roadmapController) {
      roadmapController.render();
    }
    if (tabName === 'proof' && proofController) {
      proofController.render();
    }
    if (tabName === 'recruiter' && recruiterController) {
      recruiterController.render();
    }
  }

  function initLowDataMode() {
    const btn = document.getElementById('low-data-toggle');
    const label = document.getElementById('low-data-label');
    if (!btn) return;

    function applyState(enabled) {
      document.body.classList.toggle('low-data', enabled);
      btn.setAttribute('aria-pressed', String(enabled));
      if (label) label.textContent = enabled ? 'Low-Data: ON' : 'Low-Data Mode';
    }

    const saved = Boolean(loadStorage(LOW_DATA_KEY));
    applyState(saved);

    btn.addEventListener('click', () => {
      const next = !document.body.classList.contains('low-data');
      applyState(next);
      saveStorage(LOW_DATA_KEY, next);
      showToast(next ? 'Low-Data High-Contrast mode enabled.' : 'Standard visual mode restored.', 'info');
    });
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
    initLowDataMode();
    registerServiceWorker();
    initInstallPrompt();

    document.querySelectorAll('.nav-tab, .nav-mobile-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
      });
    });

    const appApi = {
      loadStorage,
      saveStorage,
      getProfile,
      saveProfile,
      showToast,
      setIntegrityPill,
      switchTab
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

    const existing = getProfile();
    if (existing) {
      const level = existing.integrityScore >= 90 ? 'neutral' : existing.integrityScore >= 75 ? 'warning' : 'danger';
      setIntegrityPill(`Verified · ${existing.integrityScore}% Integrity`, level);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
