(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  function createProctor(onUpdate, onViolationToast) {
    let active = false;
    let sessionStartMs = 0;
    let roundStartMs = 0;
    let pasteAttempts = 0;
    let tabSwitches = 0;
    let integrityScore = 100;
    let events = [];
    let lastBlurAt = 0;
    let protectedRoot = null;
    let timerInterval = null;

    function nowLabel() {
      const d = new Date();
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }

    function recordPenalty(type, detail, penalty) {
      if (!active) return;
      integrityScore = Math.max(0, integrityScore - penalty);
      events.push({
        time: nowLabel(),
        type,
        detail,
        penalty
      });
      if (typeof onViolationToast === 'function') {
        onViolationToast(`${detail} (-${penalty}% Integrity)`, 'warning');
      }
      if (typeof onUpdate === 'function') {
        onUpdate(getSnapshot());
      }
    }

    function isInsideProtectedZone(target) {
      if (!protectedRoot || !target) return false;
      if (!(target instanceof Node)) return false;
      return Boolean(
        target.closest &&
          (target.closest('.no-copy-zone') || target.closest('.protected-editor'))
      );
    }

    function handleClipboardEvent(e) {
      if (!active) return;
      if (isInsideProtectedZone(e.target)) {
        e.preventDefault();
        pasteAttempts += 1;
        const actionName = e.type.toUpperCase();
        recordPenalty(
          'CLIPBOARD_BLOCKED',
          `Anti-cheat blocked ${actionName} inside assessment workspace`,
          5
        );
      }
    }

    function handleContextMenu(e) {
      if (!active) return;
      if (isInsideProtectedZone(e.target)) {
        e.preventDefault();
        if (typeof onViolationToast === 'function') {
          onViolationToast('Right-click is disabled inside the assessment workspace.', 'warning');
        }
      }
    }

    function handleVisibilityChange() {
      if (!active) return;
      if (document.hidden) {
        tabSwitches += 1;
        recordPenalty('TAB_SWITCH', 'Tab switched / left assessment screen', 8);
      }
    }

    function handleWindowBlur() {
      if (!active || document.hidden) return;
      const now = Date.now();
      if (now - lastBlurAt < 1500) return;
      lastBlurAt = now;
      tabSwitches += 1;
      recordPenalty('FOCUS_LOST', 'Window lost focus during active challenge', 8);
    }

    function startSession(rootEl) {
      stopSession();
      active = true;
      protectedRoot = rootEl;
      sessionStartMs = Date.now();
      roundStartMs = Date.now();
      pasteAttempts = 0;
      tabSwitches = 0;
      integrityScore = 100;
      events = [];

      document.addEventListener('copy', handleClipboardEvent, true);
      document.addEventListener('cut', handleClipboardEvent, true);
      document.addEventListener('paste', handleClipboardEvent, true);
      document.addEventListener('contextmenu', handleContextMenu, true);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      global.addEventListener('blur', handleWindowBlur);

      timerInterval = global.setInterval(() => {
        if (active && typeof onUpdate === 'function') {
          onUpdate(getSnapshot());
        }
      }, 1000);

      if (typeof onUpdate === 'function') onUpdate(getSnapshot());
    }

    function startRound() {
      roundStartMs = Date.now();
      if (typeof onUpdate === 'function') onUpdate(getSnapshot());
    }

    function getRoundElapsedSec() {
      if (!roundStartMs) return 0;
      return Math.max(1, Math.round((Date.now() - roundStartMs) / 1000));
    }

    function getTotalElapsedSec() {
      if (!sessionStartMs) return 0;
      return Math.max(1, Math.round((Date.now() - sessionStartMs) / 1000));
    }

    function stopSession() {
      active = false;
      if (timerInterval) {
        global.clearInterval(timerInterval);
        timerInterval = null;
      }
      document.removeEventListener('copy', handleClipboardEvent, true);
      document.removeEventListener('cut', handleClipboardEvent, true);
      document.removeEventListener('paste', handleClipboardEvent, true);
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      global.removeEventListener('blur', handleWindowBlur);
      if (typeof onUpdate === 'function') onUpdate(getSnapshot());
    }

    function getSnapshot() {
      return {
        active,
        integrityScore,
        pasteAttempts,
        tabSwitches,
        roundElapsedSec: active ? getRoundElapsedSec() : 0,
        totalElapsedSec: sessionStartMs ? getTotalElapsedSec() : 0,
        events: events.slice()
      };
    }

    return {
      startSession,
      startRound,
      stopSession,
      getRoundElapsedSec,
      getTotalElapsedSec,
      getSnapshot
    };
  }

  SP.createProctor = createProctor;
})(window);
