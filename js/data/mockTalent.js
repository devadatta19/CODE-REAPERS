(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const MOCK_CANDIDATES = [
    {
      talentId: 'SP-IND-94B2-11E8',
      blindTag: 'Self-taught · Non-CS Background · Blind Verified',
      targetRoleId: 'jr_fullstack',
      overallScore: 81,
      overallLevel: 'Production Ready',
      integrityScore: 98,
      growthDelta: 33,
      weeksActive: 5,
      skills: { js_debug: 86, data_sql: 78, ui_fix: 81, sys_logic: 74 },
      timeline: [
        { week: 'W1', overall: 48, js_debug: 50, data_sql: 42, ui_fix: 55, sys_logic: 45, milestone: 'Baseline Adaptive Check · Tier 1/2 diagnostic' },
        { week: 'W2', overall: 58, js_debug: 62, data_sql: 55, ui_fix: 60, sys_logic: 54, milestone: 'Completed freeCodeCamp JS Loops & Guard exercises' },
        { week: 'W3', overall: 67, js_debug: 72, data_sql: 66, ui_fix: 68, sys_logic: 61, milestone: 'Finished SQLBolt filtering & Chai aur Code arrays lab' },
        { week: 'W4', overall: 74, js_debug: 79, data_sql: 72, ui_fix: 76, sys_logic: 68, milestone: 'Shipped 320px accessible mobile order tracker' },
        { week: 'W5', overall: 81, js_debug: 86, data_sql: 78, ui_fix: 81, sys_logic: 74, milestone: 'Re-verified at Tier 3 Production · 98% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-71C4-88A3',
      blindTag: 'B.Com Graduate → Data & SQL Switcher',
      targetRoleId: 'jr_data_analyst',
      overallScore: 76,
      overallLevel: 'Applied Builder',
      integrityScore: 100,
      growthDelta: 39,
      weeksActive: 5,
      skills: { js_debug: 64, data_sql: 91, ui_fix: 54, sys_logic: 74 },
      timeline: [
        { week: 'W1', overall: 37, js_debug: 35, data_sql: 44, ui_fix: 34, sys_logic: 35, milestone: 'Initial Assessment · Struggled on SQL operator precedence' },
        { week: 'W2', overall: 49, js_debug: 44, data_sql: 62, ui_fix: 40, sys_logic: 48, milestone: 'Completed SQLBolt interactive filtering lessons' },
        { week: 'W3', overall: 61, js_debug: 52, data_sql: 77, ui_fix: 46, sys_logic: 60, milestone: 'Completed freeCodeCamp Relational DB + GROUP BY labs' },
        { week: 'W4', overall: 69, js_debug: 58, data_sql: 85, ui_fix: 50, sys_logic: 68, milestone: 'Built UPI settlement audit query project (NPTEL DBMS)' },
        { week: 'W5', overall: 76, js_debug: 64, data_sql: 91, ui_fix: 54, sys_logic: 74, milestone: 'Aced Tier 3 SQL Aggregation challenge · 100% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-38E7-64C9',
      blindTag: 'Diploma Holder · Reliability & API Learner',
      targetRoleId: 'jr_backend',
      overallScore: 84,
      overallLevel: 'Production Ready',
      integrityScore: 97,
      growthDelta: 35,
      weeksActive: 5,
      skills: { js_debug: 83, data_sql: 84, ui_fix: 62, sys_logic: 92 },
      timeline: [
        { week: 'W1', overall: 49, js_debug: 54, data_sql: 48, ui_fix: 42, sys_logic: 52, milestone: 'Baseline Adaptive Check · Identified concurrency gaps' },
        { week: 'W2', overall: 60, js_debug: 64, data_sql: 60, ui_fix: 48, sys_logic: 68, milestone: 'Studied MDN HTTP retries & idempotency patterns' },
        { week: 'W3', overall: 69, js_debug: 71, data_sql: 72, ui_fix: 54, sys_logic: 78, milestone: 'Completed ByteByteGo queues & backpressure walkthrough' },
        { week: 'W4', overall: 77, js_debug: 78, data_sql: 79, ui_fix: 58, sys_logic: 86, milestone: 'Completed NPTEL Reliable Systems module' },
        { week: 'W5', overall: 84, js_debug: 83, data_sql: 84, ui_fix: 62, sys_logic: 92, milestone: 'Passed Tier 3 10k-burst exam queue challenge' }
      ]
    },
    {
      talentId: 'SP-IND-52D9-30F1',
      blindTag: 'Part-Time Builder · Low-End Mobile Specialist',
      targetRoleId: 'jr_frontend',
      overallScore: 78,
      overallLevel: 'Applied Builder',
      integrityScore: 96,
      growthDelta: 29,
      weeksActive: 4,
      skills: { js_debug: 79, data_sql: 56, ui_fix: 90, sys_logic: 68 },
      timeline: [
        { week: 'W1', overall: 49, js_debug: 52, data_sql: 42, ui_fix: 58, sys_logic: 44, milestone: 'Baseline Adaptive Check · Failed contrast & 320px overflow' },
        { week: 'W2', overall: 61, js_debug: 63, data_sql: 48, ui_fix: 74, sys_logic: 54, milestone: 'Completed web.dev Accessibility & ARIA lab' },
        { week: 'W3', overall: 70, js_debug: 72, data_sql: 52, ui_fix: 83, sys_logic: 62, milestone: 'Built WCAG-compliant course portal on 320px emulator' },
        { week: 'W4', overall: 78, js_debug: 79, data_sql: 56, ui_fix: 90, sys_logic: 68, milestone: 'Verified Tier 3 UI Overflow & Semantic A11y' }
      ]
    },
    {
      talentId: 'SP-IND-66A1-45D2',
      blindTag: 'Career Switcher · QA & Edge-Case Focused',
      targetRoleId: 'jr_qa_automation',
      overallScore: 77,
      overallLevel: 'Applied Builder',
      integrityScore: 100,
      growthDelta: 28,
      weeksActive: 5,
      skills: { js_debug: 74, data_sql: 72, ui_fix: 82, sys_logic: 78 },
      timeline: [
        { week: 'W1', overall: 49, js_debug: 48, data_sql: 46, ui_fix: 54, sys_logic: 48, milestone: 'Baseline Assessment · Strong attention to test cases' },
        { week: 'W2', overall: 58, js_debug: 56, data_sql: 55, ui_fix: 64, sys_logic: 57, milestone: 'Practiced cart & boundary edge-case unit assertions' },
        { week: 'W3', overall: 65, js_debug: 62, data_sql: 63, ui_fix: 71, sys_logic: 64, milestone: 'Audited signup forms with screen-reader checklists' },
        { week: 'W4', overall: 71, js_debug: 68, data_sql: 67, ui_fix: 77, sys_logic: 72, milestone: 'Built regression suite for SQL + UI flows' },
        { week: 'W5', overall: 77, js_debug: 74, data_sql: 72, ui_fix: 82, sys_logic: 78, milestone: 'Verified 100% Integrity across all 5 adaptive rounds' }
      ]
    },
    {
      talentId: 'SP-IND-19F3-77B0',
      blindTag: '1st-Year Undergrad · Rapid Weekly Climber',
      targetRoleId: 'jr_fullstack',
      overallScore: 71,
      overallLevel: 'Applied Builder',
      integrityScore: 95,
      growthDelta: 36,
      weeksActive: 4,
      skills: { js_debug: 76, data_sql: 68, ui_fix: 74, sys_logic: 65 },
      timeline: [
        { week: 'W1', overall: 35, js_debug: 36, data_sql: 30, ui_fix: 42, sys_logic: 32, milestone: 'First Diagnostic · Foundational JS & SQL gaps mapped' },
        { week: 'W2', overall: 48, js_debug: 52, data_sql: 44, ui_fix: 54, sys_logic: 42, milestone: 'Completed freeCodeCamp JS Fundamentals (4 hrs)' },
        { week: 'W3', overall: 60, js_debug: 65, data_sql: 58, ui_fix: 64, sys_logic: 53, milestone: 'Finished SQLBolt & Chai aur Code debugging labs' },
        { week: 'W4', overall: 71, js_debug: 76, data_sql: 68, ui_fix: 74, sys_logic: 65, milestone: 'Stepped up from Tier 1 to Tier 2 across 4 tracks' }
      ]
    },
    {
      talentId: 'SP-IND-83D5-09E4',
      blindTag: 'Self-Taught Rural Builder · Offline-First Focus',
      targetRoleId: 'jr_frontend',
      overallScore: 69,
      overallLevel: 'Applied Builder',
      integrityScore: 94,
      growthDelta: 25,
      weeksActive: 4,
      skills: { js_debug: 71, data_sql: 50, ui_fix: 86, sys_logic: 69 },
      timeline: [
        { week: 'W1', overall: 44, js_debug: 46, data_sql: 36, ui_fix: 56, sys_logic: 40, milestone: 'Baseline Assessment on 320px low-data mobile' },
        { week: 'W2', overall: 54, js_debug: 56, data_sql: 41, ui_fix: 68, sys_logic: 51, milestone: 'Built responsive cards & high-contrast buttons' },
        { week: 'W3', overall: 62, js_debug: 64, data_sql: 46, ui_fix: 78, sys_logic: 60, milestone: 'Studied MDN offline sync & Service Worker caching' },
        { week: 'W4', overall: 69, js_debug: 71, data_sql: 50, ui_fix: 86, sys_logic: 69, milestone: 'Passed Tier 2 UI & 2G offline sync labs' }
      ]
    },
    {
      talentId: 'SP-IND-47C8-92A6',
      blindTag: 'Operations Coordinator → SQL Automation',
      targetRoleId: 'jr_data_analyst',
      overallScore: 65,
      overallLevel: 'Applied Builder',
      integrityScore: 92,
      growthDelta: 27,
      weeksActive: 4,
      skills: { js_debug: 58, data_sql: 79, ui_fix: 55, sys_logic: 66 },
      timeline: [
        { week: 'W1', overall: 38, js_debug: 34, data_sql: 45, ui_fix: 36, sys_logic: 37, milestone: 'Baseline Diagnostic · Zero prior coding background' },
        { week: 'W2', overall: 48, js_debug: 42, data_sql: 58, ui_fix: 43, sys_logic: 48, milestone: 'Completed SQLBolt WHERE + ORDER BY drills' },
        { week: 'W3', overall: 57, js_debug: 50, data_sql: 69, ui_fix: 49, sys_logic: 58, milestone: 'Practiced inventory alert queries & NULL safety' },
        { week: 'W4', overall: 65, js_debug: 58, data_sql: 79, ui_fix: 55, sys_logic: 66, milestone: 'Verified Tier 2 Clinic Stock SQL accuracy' }
      ]
    }
  ];

  function buildCandidateWithProof(raw) {
    const fakeProfile = {
      completedAt: '2026-12-19T18:30:00.000Z',
      overallScore: raw.overallScore,
      overallLevel: raw.overallLevel,
      integrityScore: raw.integrityScore,
      pasteAttempts: raw.integrityScore === 100 ? 0 : 1,
      tabSwitches: 0,
      journey: [1, 2, 3, 4, 5],
      skills: {
        js_debug: { score: raw.skills.js_debug },
        data_sql: { score: raw.skills.data_sql },
        ui_fix: { score: raw.skills.ui_fix },
        sys_logic: { score: raw.skills.sys_logic }
      }
    };
    const cred = SP.ProofEngine ? SP.ProofEngine.buildCredentialFromProfile(fakeProfile) : null;
    return Object.assign({}, raw, {
      isCurrentUser: false,
      verificationCode: cred ? cred.verificationCode : 'PRAMAAN-VERIFIED',
      proofHash: cred ? cred.proofHash : '',
      credential: cred
    });
  }

  function buildUserCandidateFromProfile(profile, selectedRoleId) {
    if (!profile || !profile.skills) return null;
    const cred = SP.ProofEngine ? SP.ProofEngine.buildCredentialFromProfile(profile) : null;
    const js = profile.skills.js_debug ? profile.skills.js_debug.score : 50;
    const sql = profile.skills.data_sql ? profile.skills.data_sql.score : 50;
    const ui = profile.skills.ui_fix ? profile.skills.ui_fix.score : 50;
    const sys = profile.skills.sys_logic ? profile.skills.sys_logic.score : 50;
    const nowScore = profile.overallScore;

    // Derive realistic growth arc ending at the user's actual Tab 1 verified scores
    const w1Overall = Math.max(25, nowScore - 26);
    const w2Overall = Math.max(32, nowScore - 16);
    const w3Overall = Math.max(40, nowScore - 7);

    return {
      talentId: cred ? cred.payload.talentId : 'SP-IND-YOUR-CARD',
      blindTag: 'Your Live Verified Blind Profile · Current Session',
      targetRoleId: selectedRoleId || 'jr_fullstack',
      overallScore: nowScore,
      overallLevel: profile.overallLevel,
      integrityScore: profile.integrityScore,
      growthDelta: Math.max(8, nowScore - w1Overall),
      weeksActive: 4,
      isCurrentUser: true,
      skills: { js_debug: js, data_sql: sql, ui_fix: ui, sys_logic: sys },
      verificationCode: cred ? cred.verificationCode : 'PRAMAAN-LIVE',
      proofHash: cred ? cred.proofHash : '',
      credential: cred,
      timeline: [
        {
          week: 'W1',
          overall: w1Overall,
          js_debug: Math.max(20, js - 28),
          data_sql: Math.max(20, sql - 26),
          ui_fix: Math.max(20, ui - 24),
          sys_logic: Math.max(20, sys - 26),
          milestone: 'Initial baseline diagnostic before SkillPramaan roadmap'
        },
        {
          week: 'W2',
          overall: w2Overall,
          js_debug: Math.max(28, js - 18),
          data_sql: Math.max(28, sql - 17),
          ui_fix: Math.max(28, ui - 15),
          sys_logic: Math.max(28, sys - 16),
          milestone: 'Practiced foundational modules & edge-case checks'
        },
        {
          week: 'W3',
          overall: w3Overall,
          js_debug: Math.max(34, js - 9),
          data_sql: Math.max(34, sql - 8),
          ui_fix: Math.max(34, ui - 7),
          sys_logic: Math.max(34, sys - 8),
          milestone: 'Completed bridge projects & weak-track drills'
        },
        {
          week: 'Today',
          overall: nowScore,
          js_debug: js,
          data_sql: sql,
          ui_fix: ui,
          sys_logic: sys,
          milestone: `Completed 5-round proctored adaptive assessment (${profile.integrityScore}% Integrity)`
        }
      ]
    };
  }

  function getTalentPool(userProfile, selectedRoleId) {
    const list = MOCK_CANDIDATES.map(buildCandidateWithProof);
    const userCand = buildUserCandidateFromProfile(userProfile, selectedRoleId);
    if (userCand) {
      list.unshift(userCand);
    }
    return list;
  }

  SP.MockTalent = {
    MOCK_CANDIDATES,
    getTalentPool
  };
})(window);
