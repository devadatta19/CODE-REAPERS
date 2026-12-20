(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const ACCOUNTS_KEY = 'skillpramaan_accounts_v2';
  const ACTIVE_USER_KEY = 'skillpramaan_active_user_v2';
  const LEGACY_PROFILE_KEY = 'skillpramaan_profile_v1';

  const STREAMS = {
    engineering: { id: 'engineering', label: 'Engineering / CS', icon: '💻', defaultPath: 'coding' },
    iti_poly: { id: 'iti_poly', label: 'ITI / Polytechnic', icon: '⚙️', defaultPath: 'iti_poly' },
    bcom: { id: 'bcom', label: 'B.Com / Commerce', icon: '📊', defaultPath: 'bcom' },
    self_taught: { id: 'self_taught', label: 'BA / Self-Taught', icon: '🛠️', defaultPath: 'nocode' }
  };

  function hashPin(username, pin) {
    const cleanUser = String(username || '').trim().toLowerCase();
    const cleanPin = String(pin || '').trim();
    if (SP.ProofEngine && typeof SP.ProofEngine.sha256Sync === 'function') {
      return SP.ProofEngine.sha256Sync(`sp-pin:${cleanUser}:${cleanPin}`);
    }
    return `pin_${cleanUser}_${cleanPin}`;
  }

  function clone(obj) {
    return obj == null ? obj : JSON.parse(JSON.stringify(obj));
  }

  function loadJson(key) {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(key) : null;
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveJson(key, val) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(key, JSON.stringify(val));
      }
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function buildSeedAccounts() {
    return {
      pradeep_iti: {
        username: 'pradeep_iti',
        displayName: 'pradeep_iti',
        stream: 'iti_poly',
        pinHash: hashPin('pradeep_iti', '1234'),
        createdAt: '2026-11-28T09:00:00.000Z',
        selectedRoleId: 'iti_hardware_tech',
        hoursPerWeek: 10,
        completedModules: ['mod_iti_1', 'mod_hd_1'],
        latestProfile: {
          completedAt: '2026-12-19T14:20:00.000Z',
          pathId: 'iti_poly',
          pathLabel: 'ITI & Polytechnic',
          trackOrder: ['iti_hardware', 'it_helpdesk', 'qa_spotter', 'soft_skills'],
          overallScore: 79,
          rawSkillAvg: 79,
          overallLevel: 'Job-Ready Builder',
          integrityScore: 100,
          totalElapsedSec: 235,
          pasteAttempts: 0,
          tabSwitches: 0,
          proctorEvents: [],
          skills: {
            iti_hardware: { track: 'iti_hardware', name: 'Hardware, Power & Safety Triage', shortName: 'Hardware & Safety', score: 86, level: 'Pro Ready', tierReached: 3, explanation: 'Verified at Tier 3 (Pro): solved UPS & workshop earthing faults in 44s, 0 hints.', attemptsCount: 1 },
            it_helpdesk: { track: 'it_helpdesk', name: 'IT Helpdesk & Troubleshooting', shortName: 'IT Helpdesk', score: 78, level: 'Job-Ready', tierReached: 2, explanation: 'Verified at Tier 2: cleared printer spooler jam cleanly in 51s.', attemptsCount: 1 },
            qa_spotter: { track: 'qa_spotter', name: 'Manual QA Bug Spotter', shortName: 'Manual QA', score: 72, level: 'Job-Ready', tierReached: 2, explanation: 'Verified at Tier 2: caught 3 mobile UX blockers with 0 false flags.', attemptsCount: 1 },
            soft_skills: { track: 'soft_skills', name: 'Workplace Soft Skills', shortName: 'Soft Skills', score: 80, level: 'Pro Ready', tierReached: 2, explanation: 'Verified at Tier 2: structured incident escalation cleanly.', attemptsCount: 1 }
          },
          provenProjects: [
            'Diagnosed Workshop MCB Trip & Earthing Hazard',
            'Fixed Stuck Hospital Print Spooler Queue',
            'Caught Critical UX Blockers on Scholarship Form'
          ],
          journey: [
            { roundNumber: 1, challengeId: 'iti_t2_mcb_earth', title: 'Diagnose Workshop MCB Trip & Earthing Hazard', track: 'iti_hardware', tier: 2, elapsedSec: 44, parSec: 85, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 86 },
            { roundNumber: 2, challengeId: 'hd_t2_printer_spool', title: 'Unblock Stuck Hospital Billing Printer Queue', track: 'it_helpdesk', tier: 2, elapsedSec: 51, parSec: 85, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 78 },
            { roundNumber: 3, challengeId: 'qa_t2_form_ux', title: 'Audit Rural Scholarship Form Before Launch', track: 'qa_spotter', tier: 2, elapsedSec: 64, parSec: 90, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 72 },
            { roundNumber: 4, challengeId: 'ss_t2_bug_escalation', title: 'Escalate a Critical Login Outage to Senior Team', track: 'soft_skills', tier: 2, elapsedSec: 41, parSec: 85, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 80 },
            { roundNumber: 5, challengeId: 'iti_t3_lan_switch', title: 'Trace Dead Lab Ethernet Port & Crimping Fault', track: 'iti_hardware', tier: 3, elapsedSec: 58, parSec: 100, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 88 }
          ]
        },
        historyLog: [
          {
            id: 'hist_p1',
            type: 'assessment',
            timestamp: '2026-12-02T10:15:00.000Z',
            label: 'Attempt #1 · ITI & Polytechnic',
            pathId: 'iti_poly',
            overallScore: 49,
            overallLevel: 'Emerging Starter',
            integrityScore: 95,
            skills: { iti_hardware: 54, it_helpdesk: 46, qa_spotter: 44, soft_skills: 52 },
            provenProjects: ['Checked UPS Battery & Overload Load Fault']
          },
          {
            id: 'hist_p2',
            type: 'study',
            timestamp: '2026-12-09T18:30:00.000Z',
            label: 'Completed NPTEL Electrical Safety + Google IT Networking Modules',
            overallScore: 63
          },
          {
            id: 'hist_p3',
            type: 'assessment',
            timestamp: '2026-12-12T11:05:00.000Z',
            label: 'Attempt #2 · ITI & Polytechnic',
            pathId: 'iti_poly',
            overallScore: 66,
            overallLevel: 'Job-Ready Builder',
            integrityScore: 100,
            skills: { iti_hardware: 74, it_helpdesk: 64, qa_spotter: 60, soft_skills: 66 },
            provenProjects: ['Diagnosed Workshop MCB Trip & Earthing Hazard']
          },
          {
            id: 'hist_p4',
            type: 'assessment',
            timestamp: '2026-12-19T14:20:00.000Z',
            label: 'Attempt #3 · ITI & Polytechnic',
            pathId: 'iti_poly',
            overallScore: 79,
            overallLevel: 'Job-Ready Builder',
            integrityScore: 100,
            skills: { iti_hardware: 86, it_helpdesk: 78, qa_spotter: 72, soft_skills: 80 },
            provenProjects: [
              'Diagnosed Workshop MCB Trip & Earthing Hazard',
              'Fixed Stuck Hospital Print Spooler Queue',
              'Caught Critical UX Blockers on Scholarship Form'
            ]
          }
        ]
      },

      ananya_bcom: {
        username: 'ananya_bcom',
        displayName: 'ananya_bcom',
        stream: 'bcom',
        pinHash: hashPin('ananya_bcom', '1234'),
        createdAt: '2026-12-01T10:00:00.000Z',
        selectedRoleId: 'accounts_gst_ops',
        hoursPerWeek: 8,
        completedModules: ['mod_da_1', 'mod_com_1'],
        latestProfile: {
          completedAt: '2026-12-19T16:40:00.000Z',
          pathId: 'bcom',
          pathLabel: 'B.Com & Billing Ops',
          trackOrder: ['commerce_ops', 'data_audit', 'qa_spotter', 'soft_skills'],
          overallScore: 81,
          rawSkillAvg: 81,
          overallLevel: 'Pro Ready',
          integrityScore: 100,
          totalElapsedSec: 228,
          pasteAttempts: 0,
          tabSwitches: 0,
          proctorEvents: [],
          skills: {
            commerce_ops: { track: 'commerce_ops', name: 'GST, Billing & Ledger Audit', shortName: 'GST & Billing', score: 88, level: 'Pro Ready', tierReached: 3, explanation: 'Verified at Tier 3 (Pro): caught vendor TDS/credit-note mismatches in 49s.', attemptsCount: 1 },
            data_audit: { track: 'data_audit', name: 'Spreadsheet & Data Audit', shortName: 'Data Audit', score: 84, level: 'Pro Ready', tierReached: 3, explanation: 'Verified at Tier 3: reconciled warehouse stock ledger accurately.', attemptsCount: 1 },
            qa_spotter: { track: 'qa_spotter', name: 'Manual QA Bug Spotter', shortName: 'Manual QA', score: 74, level: 'Job-Ready', tierReached: 2, explanation: 'Verified at Tier 2: spotted checkout math & form bugs cleanly.', attemptsCount: 1 },
            soft_skills: { track: 'soft_skills', name: 'Workplace Soft Skills', shortName: 'Soft Skills', score: 78, level: 'Job-Ready', tierReached: 2, explanation: 'Verified at Tier 2: handled customer fee receipt stress calmly.', attemptsCount: 1 }
          },
          provenProjects: [
            'Reconciled Month-End Vendor Ledger & TDS Entries',
            'Audited 18% GST Invoice Tax Breakdown',
            'Reconciled Warehouse Inventory Discrepancy'
          ],
          journey: [
            { roundNumber: 1, challengeId: 'com_t2_cash_tally', title: 'Reconcile Daily Cash & UPI Counter Closing Sheet', track: 'commerce_ops', tier: 2, elapsedSec: 52, parSec: 90, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 84 },
            { roundNumber: 2, challengeId: 'da_t3_reconcile', title: 'Reconcile Mismatched Warehouse Stock Ledger', track: 'data_audit', tier: 3, elapsedSec: 63, parSec: 105, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 84 },
            { roundNumber: 3, challengeId: 'qa_t2_form_ux', title: 'Audit Rural Scholarship Form Before Launch', track: 'qa_spotter', tier: 2, elapsedSec: 58, parSec: 90, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 74 },
            { roundNumber: 4, challengeId: 'ss_t2_bug_escalation', title: 'Escalate a Critical Login Outage to Senior Team', track: 'soft_skills', tier: 2, elapsedSec: 45, parSec: 85, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 78 },
            { roundNumber: 5, challengeId: 'com_t3_vendor_tds', title: 'Audit Vendor Credit Note & TDS Deduction Sheet', track: 'commerce_ops', tier: 3, elapsedSec: 49, parSec: 105, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 88 }
          ]
        },
        historyLog: [
          {
            id: 'hist_b1',
            type: 'assessment',
            timestamp: '2026-12-05T12:00:00.000Z',
            label: 'Attempt #1 · B.Com & Billing Ops',
            pathId: 'bcom',
            overallScore: 54,
            overallLevel: 'Emerging Starter',
            integrityScore: 95,
            skills: { commerce_ops: 58, data_audit: 55, qa_spotter: 49, soft_skills: 54 },
            provenProjects: ['Checked 18% GST Invoice Tax Breakdown']
          },
          {
            id: 'hist_b2',
            type: 'study',
            timestamp: '2026-12-12T17:15:00.000Z',
            label: 'Completed GST & Excel Validation Practice Modules',
            overallScore: 68
          },
          {
            id: 'hist_b3',
            type: 'assessment',
            timestamp: '2026-12-19T16:40:00.000Z',
            label: 'Attempt #2 · B.Com & Billing Ops',
            pathId: 'bcom',
            overallScore: 81,
            overallLevel: 'Pro Ready',
            integrityScore: 100,
            skills: { commerce_ops: 88, data_audit: 84, qa_spotter: 74, soft_skills: 78 },
            provenProjects: [
              'Reconciled Month-End Vendor Ledger & TDS Entries',
              'Audited 18% GST Invoice Tax Breakdown',
              'Reconciled Warehouse Inventory Discrepancy'
            ]
          }
        ]
      }
    };
  }

  function createAccountStore() {
    let accounts = loadJson(ACCOUNTS_KEY);
    if (!accounts || typeof accounts !== 'object' || !accounts.pradeep_iti) {
      accounts = Object.assign({}, buildSeedAccounts(), accounts || {});
      saveJson(ACCOUNTS_KEY, accounts);
    }

    let activeUsername = loadJson(ACTIVE_USER_KEY) || '';
    if (activeUsername && !accounts[activeUsername]) {
      activeUsername = '';
      saveJson(ACTIVE_USER_KEY, '');
    }

    function persist() {
      saveJson(ACCOUNTS_KEY, accounts);
      saveJson(ACTIVE_USER_KEY, activeUsername);
    }

    function getActiveAccount() {
      return activeUsername && accounts[activeUsername] ? accounts[activeUsername] : null;
    }

    function getActiveStream() {
      const acc = getActiveAccount();
      return acc ? acc.stream : 'engineering';
    }

    function registerOrLogin(usernameRaw, pinRaw, streamId, isRegisterMode) {
      const username = String(usernameRaw || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
      const pin = String(pinRaw || '').trim();

      if (username.length < 2) {
        return { ok: false, error: 'Handle must be at least 2 letters or numbers.' };
      }
      if (!/^\d{4}$/.test(pin)) {
        return { ok: false, error: 'PIN must be exactly 4 digits (e.g., 1234).' };
      }

      const existing = accounts[username];
      const hashed = hashPin(username, pin);

      if (existing && isRegisterMode) {
        return { ok: false, error: `Handle "${username}" already exists. Switch to Sign In instead.` };
      }

      if (existing) {
        if (existing.pinHash !== hashed) {
          return { ok: false, error: 'Wrong 4-digit PIN for this handle.' };
        }
        activeUsername = username;
        persist();
        return { ok: true, account: clone(existing), isNew: false };
      }

      const cleanStream = STREAMS[streamId] ? streamId : 'engineering';
      const newAcc = {
        username,
        displayName: username,
        stream: cleanStream,
        pinHash: hashed,
        createdAt: new Date().toISOString(),
        selectedRoleId: '',
        hoursPerWeek: 10,
        completedModules: [],
        latestProfile: null,
        historyLog: []
      };
      accounts[username] = newAcc;
      activeUsername = username;
      persist();
      return { ok: true, account: clone(newAcc), isNew: true };
    }

    function quickSignInDemo(username) {
      const acc = accounts[username];
      if (!acc) return { ok: false, error: 'Demo account not found.' };
      activeUsername = username;
      persist();
      return { ok: true, account: clone(acc) };
    }

    function logout() {
      activeUsername = '';
      persist();
    }

    function getProfile() {
      const acc = getActiveAccount();
      if (acc) return acc.latestProfile ? clone(acc.latestProfile) : null;
      return loadJson(LEGACY_PROFILE_KEY);
    }

    function saveProfile(profile) {
      const cleanProfile = clone(profile);
      const acc = getActiveAccount();
      const timestamp = cleanProfile.completedAt || new Date().toISOString();
      const skillNums = {};
      Object.keys(cleanProfile.skills || {}).forEach((k) => {
        skillNums[k] = cleanProfile.skills[k].score;
      });

      if (acc) {
        acc.latestProfile = cleanProfile;
        const attemptNum = acc.historyLog.filter((h) => h.type === 'assessment').length + 1;
        acc.historyLog.push({
          id: `hist_${Date.now()}`,
          type: 'assessment',
          timestamp,
          label: `Attempt #${attemptNum} · ${cleanProfile.pathLabel || cleanProfile.pathId}`,
          pathId: cleanProfile.pathId,
          overallScore: cleanProfile.overallScore,
          overallLevel: cleanProfile.overallLevel,
          integrityScore: cleanProfile.integrityScore,
          skills: skillNums,
          provenProjects: clone(cleanProfile.provenProjects || [])
        });
        persist();
      } else {
        saveJson(LEGACY_PROFILE_KEY, cleanProfile);
        const guestHist = loadJson('skillpramaan_guest_history_v2') || [];
        guestHist.push({
          id: `hist_${Date.now()}`,
          type: 'assessment',
          timestamp,
          label: `Attempt #${guestHist.filter((h) => h.type === 'assessment').length + 1} · ${cleanProfile.pathLabel || cleanProfile.pathId}`,
          pathId: cleanProfile.pathId,
          overallScore: cleanProfile.overallScore,
          overallLevel: cleanProfile.overallLevel,
          integrityScore: cleanProfile.integrityScore,
          skills: skillNums,
          provenProjects: clone(cleanProfile.provenProjects || [])
        });
        saveJson('skillpramaan_guest_history_v2', guestHist);
      }
    }

    function getHistoryLog() {
      const acc = getActiveAccount();
      if (acc) return clone(acc.historyLog || []);
      return loadJson('skillpramaan_guest_history_v2') || [];
    }

    function logStudyMilestone(modTitle, projectedScore) {
      const entry = {
        id: `study_${Date.now()}`,
        type: 'study',
        timestamp: new Date().toISOString(),
        label: `Completed lesson: ${modTitle}`,
        overallScore: projectedScore
      };
      const acc = getActiveAccount();
      if (acc) {
        acc.historyLog.push(entry);
        persist();
      } else {
        const guestHist = loadJson('skillpramaan_guest_history_v2') || [];
        guestHist.push(entry);
        saveJson('skillpramaan_guest_history_v2', guestHist);
      }
    }

    function getAccountPref(key, fallback) {
      const acc = getActiveAccount();
      if (acc && Object.prototype.hasOwnProperty.call(acc, key) && acc[key] !== undefined && acc[key] !== '') {
        return clone(acc[key]);
      }
      const val = loadJson(`skillpramaan_guest_${key}`);
      return val !== null && val !== undefined ? val : fallback;
    }

    function setAccountPref(key, val) {
      const acc = getActiveAccount();
      if (acc) {
        acc[key] = clone(val);
        persist();
      } else {
        saveJson(`skillpramaan_guest_${key}`, val);
      }
    }

    function exportBackupJson() {
      const acc = getActiveAccount();
      const data = acc
        ? { format: 'SkillPramaan-AccountBackup-v1', account: clone(acc) }
        : {
            format: 'SkillPramaan-GuestBackup-v1',
            latestProfile: getProfile(),
            historyLog: getHistoryLog()
          };
      return JSON.stringify(data, null, 2);
    }

    function importBackupJson(rawText) {
      try {
        const parsed = JSON.parse(rawText);
        if (parsed && parsed.account && parsed.account.username) {
          const uname = parsed.account.username;
          accounts[uname] = parsed.account;
          activeUsername = uname;
          persist();
          return { ok: true, username: uname };
        }
        return { ok: false, error: 'Backup JSON is missing a valid SkillPramaan account.' };
      } catch (_) {
        return { ok: false, error: 'Invalid JSON backup text.' };
      }
    }

    function listAllAccounts() {
      return Object.values(accounts).map((a) => ({
        username: a.username,
        stream: a.stream,
        streamLabel: STREAMS[a.stream] ? STREAMS[a.stream].label : a.stream,
        attempts: (a.historyLog || []).filter((h) => h.type === 'assessment').length,
        latestScore: a.latestProfile ? a.latestProfile.overallScore : null
      }));
    }

    return {
      STREAMS,
      getActiveAccount,
      getActiveStream,
      registerOrLogin,
      quickSignInDemo,
      logout,
      getProfile,
      saveProfile,
      getHistoryLog,
      logStudyMilestone,
      getAccountPref,
      setAccountPref,
      exportBackupJson,
      importBackupJson,
      listAllAccounts
    };
  }

  SP.AccountStore = {
    STREAMS,
    hashPin,
    createAccountStore
  };
})(window);
