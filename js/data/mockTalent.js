(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const MOCK_CANDIDATES = [
    // NON-CODING IT, POLYTECHNIC & OFFICE OPS CANDIDATES
    {
      talentId: 'SP-IND-29A4-61C2',
      pathId: 'nocode',
      blindTag: 'ITI / Polytechnic Learner · IT Helpdesk & Soft Skills',
      targetRoleId: 'it_support',
      overallScore: 82,
      overallLevel: 'Pro Ready',
      integrityScore: 99,
      growthDelta: 34,
      weeksActive: 5,
      skills: { it_helpdesk: 88, data_audit: 76, qa_spotter: 78, soft_skills: 86 },
      provenProjects: [
        'Resolved Office DNS Network Outage Ticket',
        'Fixed Stuck Hospital Print Spooler Queue',
        'Handled High-Stress Support Escalation Calmly'
      ],
      timeline: [
        { week: 'W1', overall: 48, it_helpdesk: 52, data_audit: 42, qa_spotter: 46, soft_skills: 52, milestone: 'Baseline Check · Struggled on print spooler & phishing logs' },
        { week: 'W2', overall: 58, it_helpdesk: 64, data_audit: 51, qa_spotter: 54, soft_skills: 63, milestone: 'Finished Google IT Support DNS & Printer modules' },
        { week: 'W3', overall: 67, it_helpdesk: 74, data_audit: 60, qa_spotter: 63, soft_skills: 71, milestone: 'Completed NPTEL Soft Skills & Calm Escalation drills' },
        { week: 'W4', overall: 75, it_helpdesk: 82, data_audit: 69, qa_spotter: 71, soft_skills: 79, milestone: 'Solved 5-Ticket Helpdesk Simulation without hints' },
        { week: 'W5', overall: 82, it_helpdesk: 88, data_audit: 76, qa_spotter: 78, soft_skills: 86, milestone: 'Verified Tier 3 Phishing Triage · 99% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-61B8-34E9',
      pathId: 'nocode',
      blindTag: 'B.Com Graduate · Excel Billing & MIS Operations',
      targetRoleId: 'data_ops',
      overallScore: 78,
      overallLevel: 'Job-Ready Builder',
      integrityScore: 100,
      growthDelta: 37,
      weeksActive: 5,
      skills: { it_helpdesk: 68, data_audit: 90, qa_spotter: 72, soft_skills: 82 },
      provenProjects: [
        'Prevented Duplicate Stipend Payouts in Ops Sheet',
        'Reconciled Warehouse Inventory Discrepancy',
        'Demonstrated Integrity & Team Ownership Under Pressure'
      ],
      timeline: [
        { week: 'W1', overall: 41, it_helpdesk: 38, data_audit: 48, qa_spotter: 36, soft_skills: 42, milestone: 'Baseline Check · Missed negative rows & duplicate ref IDs' },
        { week: 'W2', overall: 52, it_helpdesk: 46, data_audit: 63, qa_spotter: 46, soft_skills: 54, milestone: 'Finished Google Sheets Data Validation & Formulas' },
        { week: 'W3', overall: 62, it_helpdesk: 54, data_audit: 75, qa_spotter: 56, soft_skills: 64, milestone: 'Completed Kevin Stratvert Excel Cleaning & Duplicates lab' },
        { week: 'W4', overall: 71, it_helpdesk: 61, data_audit: 84, qa_spotter: 64, soft_skills: 75, milestone: 'Built error-free billing audit sheet with validation guards' },
        { week: 'W5', overall: 78, it_helpdesk: 68, data_audit: 90, qa_spotter: 72, soft_skills: 82, milestone: 'Aced Tier 3 Warehouse Reconciliation · 100% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-44E2-90D7',
      pathId: 'nocode',
      blindTag: 'Polytechnic Diploma · Manual Mobile QA Specialist',
      targetRoleId: 'manual_qa',
      overallScore: 76,
      overallLevel: 'Job-Ready Builder',
      integrityScore: 97,
      growthDelta: 29,
      weeksActive: 4,
      skills: { it_helpdesk: 70, data_audit: 72, qa_spotter: 88, soft_skills: 76 },
      provenProjects: [
        'Completed Manual QA Sign-off on Fee Checkout Screen',
        'Prevented Production Payment UI Leak in QA Review',
        'Wrote Clear, Actionable Incident Escalation Report'
      ],
      timeline: [
        { week: 'W1', overall: 47, it_helpdesk: 46, data_audit: 44, qa_spotter: 52, soft_skills: 46, milestone: 'Baseline Check · Missed CVV security leak on status screen' },
        { week: 'W2', overall: 58, it_helpdesk: 55, data_audit: 55, qa_spotter: 66, soft_skills: 57, milestone: 'Completed Software Testing Basics (freeCodeCamp YouTube)' },
        { week: 'W3', overall: 68, it_helpdesk: 63, data_audit: 64, qa_spotter: 79, soft_skills: 67, milestone: 'Audited 3 mobile checkout forms at 320px width' },
        { week: 'W4', overall: 76, it_helpdesk: 70, data_audit: 72, qa_spotter: 88, soft_skills: 76, milestone: 'Verified Tier 3 QA Bug Spotter with zero false alarms' }
      ]
    },
    {
      talentId: 'SP-IND-85F1-12B4',
      pathId: 'nocode',
      blindTag: 'Tier-3 Town Learner · Frontline Support & Comms',
      targetRoleId: 'it_support',
      overallScore: 69,
      overallLevel: 'Job-Ready Builder',
      integrityScore: 95,
      growthDelta: 31,
      weeksActive: 4,
      skills: { it_helpdesk: 74, data_audit: 62, qa_spotter: 64, soft_skills: 78 },
      provenProjects: [
        'Resolved Office DNS Network Outage Ticket',
        'Handled High-Stress Support Escalation Calmly'
      ],
      timeline: [
        { week: 'W1', overall: 38, it_helpdesk: 40, data_audit: 34, qa_spotter: 35, soft_skills: 43, milestone: 'Baseline Diagnostic · New to structured IT ticket logs' },
        { week: 'W2', overall: 50, it_helpdesk: 53, data_audit: 44, qa_spotter: 45, soft_skills: 57, milestone: 'Studied NPTEL Soft Skills & DNS Networking Basics' },
        { week: 'W3', overall: 60, it_helpdesk: 65, data_audit: 53, qa_spotter: 55, soft_skills: 68, milestone: 'Practiced 4 support escalation playbooks' },
        { week: 'W4', overall: 69, it_helpdesk: 74, data_audit: 62, qa_spotter: 64, soft_skills: 78, milestone: 'Passed Tier 2 Helpdesk & Escalation tasks cleanly' }
      ]
    },

    // CODING & WEB BUILDER CANDIDATES
    {
      talentId: 'SP-IND-94B2-11E8',
      pathId: 'coding',
      blindTag: 'Self-Taught Builder · Non-CS Background',
      targetRoleId: 'jr_fullstack',
      overallScore: 81,
      overallLevel: 'Pro Ready',
      integrityScore: 98,
      growthDelta: 33,
      weeksActive: 5,
      skills: { js_debug: 86, data_sql: 78, ui_fix: 81, sys_logic: 74 },
      provenProjects: [
        'Repaired E-Commerce Cart & Coupon Engine',
        'Built Immutability-Safe Contest Leaderboard',
        'Fixed 320px Budget-Phone Responsive Layout'
      ],
      timeline: [
        { week: 'W1', overall: 48, js_debug: 50, data_sql: 42, ui_fix: 55, sys_logic: 45, milestone: 'Baseline Check · Tier 1/2 diagnostic' },
        { week: 'W2', overall: 58, js_debug: 62, data_sql: 55, ui_fix: 60, sys_logic: 54, milestone: 'Completed freeCodeCamp JS Loops & Guard exercises' },
        { week: 'W3', overall: 67, js_debug: 72, data_sql: 66, ui_fix: 68, sys_logic: 61, milestone: 'Finished SQLBolt filtering & Chai aur Code arrays lab' },
        { week: 'W4', overall: 74, js_debug: 79, data_sql: 72, ui_fix: 76, sys_logic: 68, milestone: 'Shipped 320px accessible mobile order tracker' },
        { week: 'W5', overall: 81, js_debug: 86, data_sql: 78, ui_fix: 81, sys_logic: 74, milestone: 'Re-verified at Tier 3 Pro · 98% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-71C4-88A3',
      pathId: 'coding',
      blindTag: 'B.Com Graduate → Data & SQL Switcher',
      targetRoleId: 'jr_data_analyst',
      overallScore: 76,
      overallLevel: 'Job-Ready Builder',
      integrityScore: 100,
      growthDelta: 39,
      weeksActive: 5,
      skills: { js_debug: 64, data_sql: 91, ui_fix: 54, sys_logic: 74 },
      provenProjects: [
        'Built Accurate City UPI Settlement SQL Rollup',
        'Fixed Clinic Medicine Low-Stock SQL Query'
      ],
      timeline: [
        { week: 'W1', overall: 37, js_debug: 35, data_sql: 44, ui_fix: 34, sys_logic: 35, milestone: 'Initial Assessment · Struggled on SQL precedence' },
        { week: 'W2', overall: 49, js_debug: 44, data_sql: 62, ui_fix: 40, sys_logic: 48, milestone: 'Completed SQLBolt interactive filtering lessons' },
        { week: 'W3', overall: 61, js_debug: 52, data_sql: 77, ui_fix: 46, sys_logic: 60, milestone: 'Completed freeCodeCamp Relational DB + GROUP BY labs' },
        { week: 'W4', overall: 69, js_debug: 58, data_sql: 85, ui_fix: 50, sys_logic: 68, milestone: 'Built UPI settlement audit query project (NPTEL DBMS)' },
        { week: 'W5', overall: 76, js_debug: 64, data_sql: 91, ui_fix: 54, sys_logic: 74, milestone: 'Aced Tier 3 SQL Aggregation · 100% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-38E7-64C9',
      pathId: 'coding',
      blindTag: 'Diploma Holder · Backend & Reliability Learner',
      targetRoleId: 'jr_backend',
      overallScore: 84,
      overallLevel: 'Pro Ready',
      integrityScore: 97,
      growthDelta: 35,
      weeksActive: 5,
      skills: { js_debug: 83, data_sql: 84, ui_fix: 62, sys_logic: 92 },
      provenProjects: [
        'Architected 10k-Concurrent Queue Spike Handling',
        'Designed Idempotent Double-Charge Payment Guard',
        'Built Accurate City UPI Settlement SQL Rollup'
      ],
      timeline: [
        { week: 'W1', overall: 49, js_debug: 54, data_sql: 48, ui_fix: 42, sys_logic: 52, milestone: 'Baseline Check · Identified concurrency gaps' },
        { week: 'W2', overall: 60, js_debug: 64, data_sql: 60, ui_fix: 48, sys_logic: 68, milestone: 'Studied MDN HTTP retries & idempotency patterns' },
        { week: 'W3', overall: 69, js_debug: 71, data_sql: 72, ui_fix: 54, sys_logic: 78, milestone: 'Completed ByteByteGo queues & backpressure guide' },
        { week: 'W4', overall: 77, js_debug: 78, data_sql: 79, ui_fix: 58, sys_logic: 86, milestone: 'Completed NPTEL Reliable Systems module' },
        { week: 'W5', overall: 84, js_debug: 83, data_sql: 84, ui_fix: 62, sys_logic: 92, milestone: 'Passed Tier 3 10k-burst exam queue task' }
      ]
    },
    {
      talentId: 'SP-IND-52D9-30F1',
      pathId: 'coding',
      blindTag: 'Part-Time Builder · Low-End Mobile Web',
      targetRoleId: 'jr_frontend',
      overallScore: 78,
      overallLevel: 'Job-Ready Builder',
      integrityScore: 96,
      growthDelta: 29,
      weeksActive: 4,
      skills: { js_debug: 79, data_sql: 56, ui_fix: 90, sys_logic: 68 },
      provenProjects: [
        'Fixed 320px Budget-Phone Responsive Layout',
        'Built Screen-Reader Friendly Mobile Signup Form',
        'Shipped Sunlight-Readable Accessible Pay Button'
      ],
      timeline: [
        { week: 'W1', overall: 49, js_debug: 52, data_sql: 42, ui_fix: 58, sys_logic: 44, milestone: 'Baseline Check · Failed contrast & 320px overflow' },
        { week: 'W2', overall: 61, js_debug: 63, data_sql: 48, ui_fix: 74, sys_logic: 54, milestone: 'Completed web.dev Accessibility & ARIA lab' },
        { week: 'W3', overall: 70, js_debug: 72, data_sql: 52, ui_fix: 83, sys_logic: 62, milestone: 'Built WCAG-compliant portal on 320px emulator' },
        { week: 'W4', overall: 78, js_debug: 79, data_sql: 56, ui_fix: 90, sys_logic: 68, milestone: 'Verified Tier 3 UI Overflow & Semantic A11y' }
      ]
    }
  ];

  function buildCandidateWithProof(raw) {
    const skillObj = {};
    Object.keys(raw.skills).forEach((k) => {
      skillObj[k] = { score: raw.skills[k] };
    });

    const fakeProfile = {
      completedAt: '2026-12-19T18:30:00.000Z',
      pathId: raw.pathId,
      overallScore: raw.overallScore,
      overallLevel: raw.overallLevel,
      integrityScore: raw.integrityScore,
      pasteAttempts: raw.integrityScore === 100 ? 0 : 1,
      tabSwitches: 0,
      journey: [1, 2, 3, 4, 5],
      provenProjects: raw.provenProjects,
      skills: skillObj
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
    const pathId = profile.pathId || 'coding';
    const trackKeys = Object.keys(profile.skills);
    const skillScores = {};
    trackKeys.forEach((k) => {
      skillScores[k] = profile.skills[k] ? profile.skills[k].score : 50;
    });

    const nowScore = profile.overallScore;
    const w1Overall = Math.max(25, nowScore - 26);
    const w2Overall = Math.max(32, nowScore - 16);
    const w3Overall = Math.max(40, nowScore - 7);

    function pointFor(offset) {
      const pt = { overall: Math.max(25, nowScore - offset) };
      trackKeys.forEach((k) => {
        pt[k] = Math.max(20, skillScores[k] - offset);
      });
      return pt;
    }

    const defaultRole = pathId === 'nocode' ? 'it_support' : 'jr_fullstack';

    return {
      talentId: cred ? cred.payload.talentId : 'SP-IND-YOUR-CARD',
      pathId,
      blindTag: `Your Live Blind Profile (${pathId === 'nocode' ? 'Non-Coding IT' : 'Coding Tech'})`,
      targetRoleId: selectedRoleId || defaultRole,
      overallScore: nowScore,
      overallLevel: profile.overallLevel,
      integrityScore: profile.integrityScore,
      growthDelta: Math.max(8, nowScore - w1Overall),
      weeksActive: 4,
      isCurrentUser: true,
      skills: skillScores,
      provenProjects: Array.isArray(profile.provenProjects) ? profile.provenProjects : [],
      verificationCode: cred ? cred.verificationCode : 'PRAMAAN-LIVE',
      proofHash: cred ? cred.proofHash : '',
      credential: cred,
      timeline: [
        Object.assign({ week: 'W1' }, pointFor(26), { milestone: 'Initial skill check before personalized study plan' }),
        Object.assign({ week: 'W2' }, pointFor(16), { milestone: 'Completed foundational free learning tasks' }),
        Object.assign({ week: 'W3' }, pointFor(7), { milestone: 'Practiced weak areas and mini-projects' }),
        Object.assign({ week: 'Today', overall: nowScore }, skillScores, {
          milestone: `Completed 5-round proctored assessment (${profile.integrityScore}% Integrity)`
        })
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
