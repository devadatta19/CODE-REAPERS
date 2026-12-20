(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const MOCK_CANDIDATES = [
    // ITI & POLYTECHNIC HARDWARE / SAFETY CANDIDATE
    {
      talentId: 'SP-IND-77A1-44E0',
      pathId: 'iti_poly',
      streamLabel: 'ITI / Polytechnic',
      blindTag: 'ITI Electrical & Polytechnic · Hardware & Safety',
      targetRoleId: 'iti_hardware_tech',
      overallScore: 83,
      overallLevel: 'Pro Ready',
      integrityScore: 100,
      growthDelta: 34,
      weeksActive: 5,
      skills: { iti_hardware: 89, it_helpdesk: 82, qa_spotter: 76, soft_skills: 85 },
      provenProjects: [
        'Diagnosed Workshop MCB Trip & Earthing Hazard',
        'Fixed Lab Cat6 Ethernet Pinout & Port Fault',
        'Solved Lab UPS Overload & Power Fault'
      ],
      timeline: [
        { week: 'W1', overall: 49, iti_hardware: 54, it_helpdesk: 46, qa_spotter: 44, soft_skills: 52, milestone: 'Attempt #1 · Identified UPS wattage overload basics' },
        { week: 'W2', overall: 60, iti_hardware: 68, it_helpdesk: 58, qa_spotter: 52, soft_skills: 62, milestone: 'Completed NPTEL Earthing & LOTO Safety module' },
        { week: 'W3', overall: 71, iti_hardware: 78, it_helpdesk: 69, qa_spotter: 62, soft_skills: 73, milestone: 'Finished Google IT Support LAN Cabling drills' },
        { week: 'W4', overall: 83, iti_hardware: 89, it_helpdesk: 82, qa_spotter: 76, soft_skills: 85, milestone: 'Aced Tier 3 Cat6 T568B Switch Port Diagnostics' }
      ]
    },

    // B.COM COMMERCE / GST / LEDGER CANDIDATE
    {
      talentId: 'SP-IND-55C9-18B2',
      pathId: 'bcom',
      streamLabel: 'B.Com / Commerce',
      blindTag: 'B.Com Graduate · GST, Billing & Ledger Audit',
      targetRoleId: 'accounts_gst_ops',
      overallScore: 81,
      overallLevel: 'Pro Ready',
      integrityScore: 100,
      growthDelta: 31,
      weeksActive: 4,
      skills: { commerce_ops: 88, data_audit: 84, qa_spotter: 74, soft_skills: 78 },
      provenProjects: [
        'Reconciled Month-End Vendor Ledger & TDS Entries',
        'Audited 18% GST Invoice Tax Breakdown',
        'Reconciled Daily Cash & UPI Counter Sheet'
      ],
      timeline: [
        { week: 'W1', overall: 50, commerce_ops: 54, data_audit: 52, qa_spotter: 45, soft_skills: 50, milestone: 'Attempt #1 · Caught basic 18% GST invoice errors' },
        { week: 'W2', overall: 62, commerce_ops: 67, data_audit: 65, qa_spotter: 56, soft_skills: 61, milestone: 'Completed NPTEL GST & Tally Excel formulas' },
        { week: 'W3', overall: 72, commerce_ops: 78, data_audit: 75, qa_spotter: 65, soft_skills: 70, milestone: 'Audited 200 daily cash/UPI closing rows cleanly' },
        { week: 'W4', overall: 81, commerce_ops: 88, data_audit: 84, qa_spotter: 74, soft_skills: 78, milestone: 'Verified Tier 3 Vendor TDS & Credit Note Ledger' }
      ]
    },

    // NON-CODING IT & OFFICE OPS CANDIDATES
    {
      talentId: 'SP-IND-29A4-61C2',
      pathId: 'nocode',
      streamLabel: 'ITI / Polytechnic',
      blindTag: 'IT Helpdesk & Frontline Support Specialist',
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
        { week: 'W1', overall: 48, it_helpdesk: 52, data_audit: 42, qa_spotter: 46, soft_skills: 52, milestone: 'Baseline Check · Struggled on print spooler logs' },
        { week: 'W2', overall: 58, it_helpdesk: 64, data_audit: 51, qa_spotter: 54, soft_skills: 63, milestone: 'Finished Google IT Support DNS & Printer modules' },
        { week: 'W3', overall: 67, it_helpdesk: 74, data_audit: 60, qa_spotter: 63, soft_skills: 71, milestone: 'Completed NPTEL Soft Skills & Escalation drills' },
        { week: 'W4', overall: 75, it_helpdesk: 82, data_audit: 69, qa_spotter: 71, soft_skills: 79, milestone: 'Solved 5-Ticket Helpdesk Simulation without hints' },
        { week: 'W5', overall: 82, it_helpdesk: 88, data_audit: 76, qa_spotter: 78, soft_skills: 86, milestone: 'Verified Tier 3 Phishing Triage · 99% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-61B8-34E9',
      pathId: 'nocode',
      streamLabel: 'B.Com / Commerce',
      blindTag: 'Excel Billing & MIS Operations Analyst',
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
        { week: 'W1', overall: 41, it_helpdesk: 38, data_audit: 48, qa_spotter: 36, soft_skills: 42, milestone: 'Baseline Check · Missed negative rows & duplicates' },
        { week: 'W2', overall: 52, it_helpdesk: 46, data_audit: 63, qa_spotter: 46, soft_skills: 54, milestone: 'Finished Google Sheets Data Validation' },
        { week: 'W3', overall: 62, it_helpdesk: 54, data_audit: 75, qa_spotter: 56, soft_skills: 64, milestone: 'Completed Excel Cleaning & Duplicates lab' },
        { week: 'W4', overall: 71, it_helpdesk: 61, data_audit: 84, qa_spotter: 64, soft_skills: 75, milestone: 'Built error-free billing audit sheet' },
        { week: 'W5', overall: 78, it_helpdesk: 68, data_audit: 90, qa_spotter: 72, soft_skills: 82, milestone: 'Aced Tier 3 Warehouse Reconciliation · 100% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-44E2-90D7',
      pathId: 'nocode',
      streamLabel: 'ITI / Polytechnic',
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
        { week: 'W1', overall: 47, it_helpdesk: 46, data_audit: 44, qa_spotter: 52, soft_skills: 46, milestone: 'Baseline Check · Missed CVV leak on status screen' },
        { week: 'W2', overall: 58, it_helpdesk: 55, data_audit: 55, qa_spotter: 66, soft_skills: 57, milestone: 'Completed Software Testing Basics' },
        { week: 'W3', overall: 68, it_helpdesk: 63, data_audit: 64, qa_spotter: 79, soft_skills: 67, milestone: 'Audited 3 mobile checkout forms at 320px width' },
        { week: 'W4', overall: 76, it_helpdesk: 70, data_audit: 72, qa_spotter: 88, soft_skills: 76, milestone: 'Verified Tier 3 QA Bug Spotter cleanly' }
      ]
    },
    {
      talentId: 'SP-IND-85F1-12B4',
      pathId: 'nocode',
      streamLabel: 'BA / Self-Taught',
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
        { week: 'W1', overall: 38, it_helpdesk: 40, data_audit: 34, qa_spotter: 35, soft_skills: 43, milestone: 'Baseline Diagnostic · New to IT ticket logs' },
        { week: 'W2', overall: 50, it_helpdesk: 53, data_audit: 44, qa_spotter: 45, soft_skills: 57, milestone: 'Studied NPTEL Soft Skills & DNS Basics' },
        { week: 'W3', overall: 60, it_helpdesk: 65, data_audit: 53, qa_spotter: 55, soft_skills: 68, milestone: 'Practiced 4 support escalation playbooks' },
        { week: 'W4', overall: 69, it_helpdesk: 74, data_audit: 62, qa_spotter: 64, soft_skills: 78, milestone: 'Passed Tier 2 Helpdesk & Escalation tasks' }
      ]
    },

    // ENGINEERING & CODING CANDIDATES
    {
      talentId: 'SP-IND-94B2-11E8',
      pathId: 'coding',
      streamLabel: 'BA / Self-Taught',
      blindTag: 'Self-Taught Builder · Full-Stack Web',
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
        { week: 'W2', overall: 58, js_debug: 62, data_sql: 55, ui_fix: 60, sys_logic: 54, milestone: 'Completed freeCodeCamp JS Loops & Guards' },
        { week: 'W3', overall: 67, js_debug: 72, data_sql: 66, ui_fix: 68, sys_logic: 61, milestone: 'Finished SQLBolt & Chai aur Code labs' },
        { week: 'W4', overall: 74, js_debug: 79, data_sql: 72, ui_fix: 76, sys_logic: 68, milestone: 'Shipped 320px accessible order tracker' },
        { week: 'W5', overall: 81, js_debug: 86, data_sql: 78, ui_fix: 81, sys_logic: 74, milestone: 'Re-verified at Tier 3 Pro · 98% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-71C4-88A3',
      pathId: 'coding',
      streamLabel: 'B.Com / Commerce',
      blindTag: 'B.Com Switcher → Data & SQL Analyst',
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
        { week: 'W1', overall: 37, js_debug: 35, data_sql: 44, ui_fix: 34, sys_logic: 35, milestone: 'Initial Assessment · SQL precedence bugs' },
        { week: 'W2', overall: 49, js_debug: 44, data_sql: 62, ui_fix: 40, sys_logic: 48, milestone: 'Completed SQLBolt interactive filtering' },
        { week: 'W3', overall: 61, js_debug: 52, data_sql: 77, ui_fix: 46, sys_logic: 60, milestone: 'Completed Relational DB + GROUP BY labs' },
        { week: 'W4', overall: 69, js_debug: 58, data_sql: 85, ui_fix: 50, sys_logic: 68, milestone: 'Built UPI settlement audit report (NPTEL)' },
        { week: 'W5', overall: 76, js_debug: 64, data_sql: 91, ui_fix: 54, sys_logic: 74, milestone: 'Aced Tier 3 SQL Aggregation · 100% Integrity' }
      ]
    },
    {
      talentId: 'SP-IND-38E7-64C9',
      pathId: 'coding',
      streamLabel: 'Engineering / CS',
      blindTag: 'Engineering Undergrad · Backend Reliability',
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
        { week: 'W1', overall: 49, js_debug: 54, data_sql: 48, ui_fix: 42, sys_logic: 52, milestone: 'Baseline Check · Concurrency gaps' },
        { week: 'W2', overall: 60, js_debug: 64, data_sql: 60, ui_fix: 48, sys_logic: 68, milestone: 'Studied MDN HTTP retries & idempotency' },
        { week: 'W3', overall: 69, js_debug: 71, data_sql: 72, ui_fix: 54, sys_logic: 78, milestone: 'Completed ByteByteGo queues & spikes' },
        { week: 'W4', overall: 77, js_debug: 78, data_sql: 79, ui_fix: 58, sys_logic: 86, milestone: 'Completed NPTEL Reliable Systems' },
        { week: 'W5', overall: 84, js_debug: 83, data_sql: 84, ui_fix: 62, sys_logic: 92, milestone: 'Passed Tier 3 10k-burst exam queue task' }
      ]
    },
    {
      talentId: 'SP-IND-52D9-30F1',
      pathId: 'coding',
      streamLabel: 'Engineering / CS',
      blindTag: 'Engineering Undergrad · Mobile Web & A11y',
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
        { week: 'W1', overall: 49, js_debug: 52, data_sql: 42, ui_fix: 58, sys_logic: 44, milestone: 'Baseline Check · Contrast & overflow' },
        { week: 'W2', overall: 61, js_debug: 63, data_sql: 48, ui_fix: 74, sys_logic: 54, milestone: 'Completed web.dev Accessibility lab' },
        { week: 'W3', overall: 70, js_debug: 72, data_sql: 52, ui_fix: 83, sys_logic: 62, milestone: 'Built WCAG portal on 320px emulator' },
        { week: 'W4', overall: 78, js_debug: 79, data_sql: 56, ui_fix: 90, sys_logic: 68, milestone: 'Verified Tier 3 UI Overflow & A11y' }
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

  function buildUserCandidateFromProfile(profile, selectedRoleId, historyLog, activeAccount) {
    if (!profile || !profile.skills) return null;
    const cred = SP.ProofEngine ? SP.ProofEngine.buildCredentialFromProfile(profile) : null;
    const pathId = profile.pathId || 'coding';
    const trackKeys = Object.keys(profile.skills);
    const skillScores = {};
    trackKeys.forEach((k) => {
      skillScores[k] = profile.skills[k] ? profile.skills[k].score : 50;
    });

    const nowScore = profile.overallScore;
    let timeline = [];
    let growthDelta = 0;

    // Use REAL user history log whenever 2+ entries exist!
    const validHist = Array.isArray(historyLog)
      ? historyLog.filter((h) => h && typeof h.overallScore === 'number')
      : [];

    if (validHist.length >= 2) {
      let attemptCounter = 0;
      timeline = validHist.slice(-6).map((h, idx) => {
        if (h.type === 'assessment') attemptCounter += 1;
        const wkLabel = h.type === 'study' ? 'Study' : idx === validHist.length - 1 ? 'Latest' : `#${attemptCounter}`;
        const pt = {
          week: wkLabel,
          overall: h.overallScore,
          milestone: h.label
        };
        trackKeys.forEach((k) => {
          pt[k] = h.skills && h.skills[k] !== undefined ? h.skills[k] : h.overallScore;
        });
        return pt;
      });
      growthDelta = Math.max(0, timeline[timeline.length - 1].overall - timeline[0].overall);
    } else {
      const w1Overall = Math.max(25, nowScore - 26);
      growthDelta = Math.max(8, nowScore - w1Overall);
      function pointFor(offset) {
        const pt = { overall: Math.max(25, nowScore - offset) };
        trackKeys.forEach((k) => {
          pt[k] = Math.max(20, skillScores[k] - offset);
        });
        return pt;
      }
      timeline = [
        Object.assign({ week: 'W1' }, pointFor(26), { milestone: 'Initial baseline before personalized study plan' }),
        Object.assign({ week: 'W2' }, pointFor(16), { milestone: 'Completed foundational learning modules' }),
        Object.assign({ week: 'W3' }, pointFor(7), { milestone: 'Practiced weak areas and mini-projects' }),
        Object.assign({ week: 'Today', overall: nowScore }, skillScores, {
          milestone: `Completed 5-round proctored assessment (${profile.integrityScore}% Integrity)`
        })
      ];
    }

    const defaultRole = pathId === 'iti_poly'
      ? 'iti_hardware_tech'
      : pathId === 'bcom'
        ? 'accounts_gst_ops'
        : pathId === 'nocode'
          ? 'it_support'
          : 'jr_fullstack';

    const streamInfo = activeAccount && SP.AccountStore && SP.AccountStore.STREAMS[activeAccount.stream]
      ? SP.AccountStore.STREAMS[activeAccount.stream].label
      : (pathId === 'iti_poly' ? 'ITI / Polytechnic' : pathId === 'bcom' ? 'B.Com / Commerce' : 'Your Session');

    return {
      talentId: cred ? cred.payload.talentId : 'SP-IND-YOUR-CARD',
      pathId,
      streamLabel: streamInfo,
      blindTag: activeAccount
        ? `Your Live Profile (${activeAccount.username} · ${streamInfo})`
        : `Your Live Blind Profile (${SP.PATH_META && SP.PATH_META[pathId] ? SP.PATH_META[pathId].shortName : pathId})`,
      targetRoleId: selectedRoleId || defaultRole,
      overallScore: nowScore,
      overallLevel: profile.overallLevel,
      integrityScore: profile.integrityScore,
      growthDelta,
      weeksActive: timeline.length,
      isCurrentUser: true,
      skills: skillScores,
      provenProjects: Array.isArray(profile.provenProjects) ? profile.provenProjects : [],
      verificationCode: cred ? cred.verificationCode : 'PRAMAAN-LIVE',
      proofHash: cred ? cred.proofHash : '',
      credential: cred,
      timeline
    };
  }

  function getTalentPool(userProfile, selectedRoleId, historyLog, activeAccount) {
    const list = MOCK_CANDIDATES.map(buildCandidateWithProof);
    const userCand = buildUserCandidateFromProfile(userProfile, selectedRoleId, historyLog, activeAccount);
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
