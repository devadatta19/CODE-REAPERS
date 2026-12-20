(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const DEFAULT_TRACK_SEQUENCE = ['js_debug', 'data_sql', 'ui_fix', 'sys_logic'];
  const TOTAL_ROUNDS = 5;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
  }

  function getTracksForPath(pathId) {
    if (SP.PATH_META && SP.PATH_META[pathId]) {
      return SP.PATH_META[pathId].tracks.slice();
    }
    return DEFAULT_TRACK_SEQUENCE.slice();
  }

  function createAdaptiveSession(pathId) {
    const activePath = (SP.PATH_META && SP.PATH_META[pathId]) ? pathId : 'coding';
    const trackSeq = getTracksForPath(activePath);
    let roundIndex = 0; // 0 to 4
    let currentTier = 2; // Start at Tier 2 (Job-Ready)
    const usedIds = new Set();
    const history = [];
    let lastAdaptiveReason = 'Starting at Tier 2 (Job-Ready). Solve fast without hints to jump to Tier 3, or step down smoothly if you hit a blocker.';

    function pickChallengeForRound(idx, tier) {
      let targetTrack;
      if (idx < trackSeq.length) {
        targetTrack = trackSeq[idx];
      } else {
        const weakest = history
          .slice()
          .sort((a, b) => a.roundScore - b.roundScore)[0];
        targetTrack = weakest ? weakest.track : trackSeq[0];
      }

      const candidates = SP.CHALLENGES.filter((c) => c.track === targetTrack && !usedIds.has(c.id));
      let chosen = candidates.find((c) => c.tier === tier);
      if (!chosen) {
        candidates.sort((a, b) => Math.abs(a.tier - tier) - Math.abs(b.tier - tier));
        chosen = candidates[0];
      }
      if (!chosen) {
        chosen = SP.CHALLENGES.find((c) => trackSeq.includes(c.track) && !usedIds.has(c.id)) || SP.CHALLENGES[0];
      }
      usedIds.add(chosen.id);
      return chosen;
    }

    let activeChallenge = pickChallengeForRound(0, currentTier);

    function scoreRoundOutcome(challenge, evalResult, elapsedSec, hintUsed) {
      const ratio = typeof evalResult.partialRatio === 'number'
        ? evalResult.partialRatio
        : (evalResult.totalCount > 0 ? evalResult.passedCount / evalResult.totalCount : 0);

      const tierCeiling = challenge.tier === 1 ? 66 : challenge.tier === 2 ? 84 : 100;
      const tierFloor = challenge.tier === 1 ? 18 : challenge.tier === 2 ? 22 : 28;
      const raw = tierFloor + ratio * (tierCeiling - tierFloor);

      const withinPar = elapsedSec <= challenge.parSec;
      const speedBonus = evalResult.allPassed && withinPar ? 4 : 0;
      const hintPenalty = hintUsed ? 10 : 0;

      const finalScore = clamp(Math.round(raw + speedBonus - hintPenalty), 10, 100);

      return {
        ratio,
        withinPar,
        speedBonus,
        hintPenalty,
        roundScore: finalScore
      };
    }

    function recordRoundAndAdvance(evalResult, elapsedSec, hintUsed) {
      const challenge = activeChallenge;
      const metrics = scoreRoundOutcome(challenge, evalResult, elapsedSec, hintUsed);

      const entry = {
        roundNumber: roundIndex + 1,
        challengeId: challenge.id,
        title: challenge.title,
        projectBadge: challenge.projectBadge || challenge.title,
        track: challenge.track,
        tier: challenge.tier,
        parSec: challenge.parSec,
        elapsedSec,
        hintUsed,
        passedCount: evalResult.passedCount,
        totalCount: evalResult.totalCount,
        allPassed: evalResult.allPassed,
        ratio: metrics.ratio,
        speedBonus: metrics.speedBonus,
        hintPenalty: metrics.hintPenalty,
        roundScore: metrics.roundScore
      };
      history.push(entry);

      const prevTier = currentTier;
      if (evalResult.allPassed && !hintUsed && elapsedSec <= challenge.parSec * 1.25) {
        currentTier = Math.min(3, currentTier + 1);
        lastAdaptiveReason = currentTier > prevTier
          ? `Round ${entry.roundNumber} passed (${entry.passedCount}/${entry.totalCount} in ${elapsedSec}s, 0 hints) → Escalated to Tier ${currentTier}!`
          : `Round ${entry.roundNumber} aced at Tier 3 (${elapsedSec}s) → Staying at Tier 3 Pro!`;
      } else if (evalResult.allPassed || metrics.ratio >= 0.6) {
        lastAdaptiveReason = `Round ${entry.roundNumber} scored ${Math.round(metrics.ratio * 100)}% (${hintUsed ? 'hint used' : `${elapsedSec}s`}) → Holding at Tier ${currentTier}.`;
      } else {
        currentTier = Math.max(1, currentTier - 1);
        lastAdaptiveReason = currentTier < prevTier
          ? `Round ${entry.roundNumber} had gaps (${entry.passedCount}/${entry.totalCount}) → Adapted down to Tier ${currentTier} to check fundamentals.`
          : `Round ${entry.roundNumber} struggled at Tier 1 → Assigning targeted recovery check.`;
      }

      roundIndex += 1;
      if (roundIndex >= TOTAL_ROUNDS) {
        activeChallenge = null;
        return { done: true, entry, reason: lastAdaptiveReason };
      }

      activeChallenge = pickChallengeForRound(roundIndex, currentTier);
      return { done: false, entry, nextChallenge: activeChallenge, reason: lastAdaptiveReason };
    }

    function buildExplainableReport(proctorSnapshot) {
      const skillBreakdown = {};

      trackSeq.forEach((trackKey) => {
        const meta = SP.TRACK_META[trackKey];
        const attempts = history.filter((h) => h.track === trackKey);
        const latest = attempts[attempts.length - 1];
        const bestScore = attempts.length
          ? Math.round(attempts.reduce((max, a) => Math.max(max, a.roundScore), 0))
          : 0;

        const score = attempts.length > 1
          ? Math.round(attempts[0].roundScore * 0.35 + attempts[1].roundScore * 0.65)
          : bestScore;

        const level = score >= 80 ? 'Pro Ready' : score >= 55 ? 'Job-Ready' : 'Starter';

        let explanation = 'Not tested in this session.';
        if (latest) {
          const tierName = SP.TIER_LABELS[latest.tier].short;
          const speedNote = latest.elapsedSec <= latest.parSec
            ? `finished in ${formatDuration(latest.elapsedSec)} (under ${latest.parSec}s target)`
            : `took ${formatDuration(latest.elapsedSec)}`;
          const hintNote = latest.hintUsed ? 'used 1 hint (-10 pts)' : '0 hints used';
          const statusNote = latest.allPassed
            ? `passed all ${latest.totalCount}/${latest.totalCount} checks`
            : `passed ${latest.passedCount}/${latest.totalCount} checks`;

          if (attempts.length > 1) {
            explanation = `Tested twice for accuracy: scored ${attempts[0].roundScore} on Tier ${attempts[0].tier}, then re-checked on Tier ${latest.tier} (${tierName}) where you ${statusNote}, ${speedNote}, ${hintNote}.`;
          } else {
            explanation = `Verified at Tier ${latest.tier} (${tierName}): ${statusNote}, ${speedNote}, ${hintNote}.`;
          }
        }

        skillBreakdown[trackKey] = {
          track: trackKey,
          name: meta.name,
          shortName: meta.shortName,
          score,
          level,
          tierReached: latest ? latest.tier : 1,
          explanation,
          attemptsCount: attempts.length
        };
      });

      const trackScores = Object.values(skillBreakdown).map((s) => s.score);
      const rawSkillAvg = Math.round(trackScores.reduce((a, b) => a + b, 0) / trackScores.length);

      const integrity = proctorSnapshot.integrityScore;
      const overallScore = clamp(Math.round(rawSkillAvg * (0.85 + 0.15 * (integrity / 100))), 0, 100);
      const overallLevel = overallScore >= 80
        ? 'Pro Ready'
        : overallScore >= 55
          ? 'Job-Ready Builder'
          : 'Emerging Starter';

      const provenProjects = Array.from(
        new Set(history.filter((h) => h.roundScore >= 50).map((h) => h.projectBadge))
      );

      const pathMeta = SP.PATH_META[activePath];

      return {
        completedAt: new Date().toISOString(),
        pathId: activePath,
        pathLabel: pathMeta ? pathMeta.shortName : activePath,
        trackOrder: trackSeq,
        overallScore,
        rawSkillAvg,
        overallLevel,
        integrityScore: integrity,
        totalElapsedSec: proctorSnapshot.totalElapsedSec,
        pasteAttempts: proctorSnapshot.pasteAttempts,
        tabSwitches: proctorSnapshot.tabSwitches,
        proctorEvents: proctorSnapshot.events,
        skills: skillBreakdown,
        provenProjects,
        journey: history.slice()
      };
    }

    return {
      TOTAL_ROUNDS,
      pathId: activePath,
      getCurrentRoundNumber: () => roundIndex + 1,
      getCurrentTier: () => currentTier,
      getActiveChallenge: () => activeChallenge,
      getLastReason: () => lastAdaptiveReason,
      getHistory: () => history.slice(),
      recordRoundAndAdvance,
      buildExplainableReport
    };
  }

  function createPresetReport(presetType) {
    if (presetType === 'nocode') {
      const skills = {
        it_helpdesk: {
          track: 'it_helpdesk',
          name: 'IT Helpdesk & Troubleshooting',
          shortName: 'IT Helpdesk',
          score: 84,
          level: 'Pro Ready',
          tierReached: 3,
          explanation: 'Verified at Tier 3 (Pro): passed 2/2 phishing & account lockout triage checks in 52s, 0 hints used.',
          attemptsCount: 1
        },
        data_audit: {
          track: 'data_audit',
          name: 'Spreadsheet & Data Audit',
          shortName: 'Data Audit',
          score: 58,
          level: 'Job-Ready',
          tierReached: 1,
          explanation: 'Tested twice: missed duplicate payout row on Tier 2, adapted to Tier 1 and caught all wrong billing totals.',
          attemptsCount: 2
        },
        qa_spotter: {
          track: 'qa_spotter',
          name: 'Manual QA Bug Spotter',
          shortName: 'Manual QA',
          score: 76,
          level: 'Job-Ready',
          tierReached: 2,
          explanation: 'Verified at Tier 2 (Job-Ready): spotted all 3 mobile form defects with 0 false alarms in 61s.',
          attemptsCount: 1
        },
        soft_skills: {
          track: 'soft_skills',
          name: 'Workplace Soft Skills',
          shortName: 'Soft Skills',
          score: 88,
          level: 'Pro Ready',
          tierReached: 3,
          explanation: 'Verified at Tier 3 (Pro): handled data-deletion ownership and recovery communication cleanly in 42s.',
          attemptsCount: 1
        }
      };

      return {
        completedAt: new Date().toISOString(),
        pathId: 'nocode',
        pathLabel: 'Non-Coding IT',
        trackOrder: ['it_helpdesk', 'data_audit', 'qa_spotter', 'soft_skills'],
        overallScore: 77,
        rawSkillAvg: 77,
        overallLevel: 'Job-Ready Builder',
        integrityScore: 100,
        totalElapsedSec: 248,
        pasteAttempts: 0,
        tabSwitches: 0,
        proctorEvents: [],
        skills,
        provenProjects: [
          'Contained Phishing Account Lockout Incident',
          'Audited Store Sales Sheet for Billing Accuracy',
          'Caught Critical UX Blockers on Scholarship Form',
          'Demonstrated Integrity & Team Ownership Under Pressure'
        ],
        journey: [
          { roundNumber: 1, challengeId: 'hd_t2_printer_spool', title: 'Unblock Stuck Hospital Billing Printer Queue', track: 'it_helpdesk', tier: 2, elapsedSec: 46, parSec: 85, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 84 },
          { roundNumber: 2, challengeId: 'da_t2_duplicates', title: 'Catch Duplicate Payouts & Impossible Dates in Sheet', track: 'data_audit', tier: 2, elapsedSec: 74, parSec: 90, hintUsed: false, passedCount: 1, totalCount: 2, allPassed: false, roundScore: 48 },
          { roundNumber: 3, challengeId: 'qa_t2_form_ux', title: 'Audit Rural Scholarship Form Before Launch', track: 'qa_spotter', tier: 2, elapsedSec: 61, parSec: 90, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 76 },
          { roundNumber: 4, challengeId: 'ss_t3_own_mistake', title: 'Own Up & Fix an Accidental Data Deletion at Work', track: 'soft_skills', tier: 3, elapsedSec: 42, parSec: 95, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 88 },
          { roundNumber: 5, challengeId: 'da_t1_invoice_math', title: 'Spot Wrong Totals & Missing IDs in Store Sheet', track: 'data_audit', tier: 1, elapsedSec: 39, parSec: 75, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 68 }
        ]
      };
    }

    const isStrong = presetType === 'strong';
    const skills = isStrong
      ? {
          js_debug: {
            track: 'js_debug',
            name: 'JS & Logic Debugging',
            shortName: 'JS Debugging',
            score: 88,
            level: 'Pro Ready',
            tierReached: 3,
            explanation: 'Verified at Tier 3 (Pro): passed 3/3 checks including array non-mutation & deduplication in 46s, 0 hints used.',
            attemptsCount: 1
          },
          data_sql: {
            track: 'data_sql',
            name: 'Data & SQL Thinking',
            shortName: 'Data & SQL',
            score: 82,
            level: 'Pro Ready',
            tierReached: 3,
            explanation: 'Verified at Tier 3 (Pro): passed 3/3 GROUP BY & HAVING checks in 62s, 0 hints used.',
            attemptsCount: 1
          },
          ui_fix: {
            track: 'ui_fix',
            name: 'UI & Mobile Accessibility',
            shortName: 'UI & Mobile',
            score: 64,
            level: 'Job-Ready',
            tierReached: 2,
            explanation: 'Tested twice: scored 58 on Tier 3 (missed 320px wrap), then verified at Tier 2 passing 4/4 accessibility checks.',
            attemptsCount: 2
          },
          sys_logic: {
            track: 'sys_logic',
            name: 'System & Edge-Case Design',
            shortName: 'System Logic',
            score: 86,
            level: 'Pro Ready',
            tierReached: 3,
            explanation: 'Verified at Tier 3 (Pro): passed 2/2 burst queue & backpressure checks in 48s, 0 hints used.',
            attemptsCount: 1
          }
        }
      : {
          js_debug: {
            track: 'js_debug',
            name: 'JS & Logic Debugging',
            shortName: 'JS Debugging',
            score: 62,
            level: 'Job-Ready',
            tierReached: 1,
            explanation: 'Tested twice: missed empty-cart guard on Tier 2, stepped down to Tier 1 and passed 5/5 checks in 41s.',
            attemptsCount: 2
          },
          data_sql: {
            track: 'data_sql',
            name: 'Data & SQL Thinking',
            shortName: 'Data & SQL',
            score: 48,
            level: 'Starter',
            tierReached: 1,
            explanation: 'Verified at Tier 1 (Starter): passed 2/3 checks (missed descending sort), used 1 hint (-10 pts).',
            attemptsCount: 1
          },
          ui_fix: {
            track: 'ui_fix',
            name: 'UI & Mobile Accessibility',
            shortName: 'UI & Mobile',
            score: 74,
            level: 'Job-Ready',
            tierReached: 2,
            explanation: 'Verified at Tier 2 (Job-Ready): passed 4/4 screen-reader label checks in 58s, 0 hints used.',
            attemptsCount: 1
          },
          sys_logic: {
            track: 'sys_logic',
            name: 'System & Edge-Case Design',
            shortName: 'System Logic',
            score: 58,
            level: 'Job-Ready',
            tierReached: 1,
            explanation: 'Verified at Tier 1 (Starter): passed 2/2 offline sync safety checks in 44s, 0 hints used.',
            attemptsCount: 1
          }
        };

    const journey = isStrong
      ? [
          { roundNumber: 1, challengeId: 'js_t2_cart', title: 'Repair the Checkout Payable Calculator', track: 'js_debug', tier: 2, elapsedSec: 44, parSec: 95, hintUsed: false, passedCount: 4, totalCount: 4, allPassed: true, roundScore: 88 },
          { roundNumber: 2, challengeId: 'sql_t3_aggregation', title: 'Fix City Payout Aggregation & Threshold Filter', track: 'data_sql', tier: 3, elapsedSec: 62, parSec: 115, hintUsed: false, passedCount: 3, totalCount: 3, allPassed: true, roundScore: 82 },
          { roundNumber: 3, challengeId: 'ui_t3_overflow', title: 'Stop 320px Low-End Phone Horizontal Overflow', track: 'ui_fix', tier: 3, elapsedSec: 88, parSec: 110, hintUsed: false, passedCount: 2, totalCount: 3, allPassed: false, roundScore: 58 },
          { roundNumber: 4, challengeId: 'sys_t3_exam_burst', title: 'Survive 10,000 Simultaneous National Exam Submissions', track: 'sys_logic', tier: 3, elapsedSec: 48, parSec: 115, hintUsed: false, passedCount: 2, totalCount: 2, allPassed: true, roundScore: 86 },
          { roundNumber: 5, challengeId: 'ui_t2_form_a11y', title: 'Make Mobile Signup Accessible for Screen Readers', track: 'ui_fix', tier: 2, elapsedSec: 52, parSec: 95, hintUsed: false, passedCount: 4, totalCount: 4, allPassed: true, roundScore: 68 }
        ]
      : [
          { roundNumber: 1, challengeId: 'js_t2_cart', title: 'Repair the Checkout Payable Calculator', track: 'js_debug', tier: 2, elapsedSec: 79, parSec: 95, hintUsed: false, passedCount: 2, totalCount: 4, allPassed: false, roundScore: 46 },
          { roundNumber: 2, challengeId: 'sql_t1_orders', title: 'Fix the Paid High-Value Orders Query', track: 'data_sql', tier: 1, elapsedSec: 68, parSec: 70, hintUsed: true, passedCount: 2, totalCount: 3, allPassed: false, roundScore: 48 },
          { roundNumber: 3, challengeId: 'ui_t1_contrast', title: 'Fix Unreadable Contrast & Non-Semantic Button', track: 'ui_fix', tier: 1, elapsedSec: 45, parSec: 75, hintUsed: false, passedCount: 4, totalCount: 4, allPassed: true, roundScore: 70 },
          { roundNumber: 4, challengeId: 'sys_t2_upi_idempotency', title: 'Prevent Double UPI Charges on Slow 3G Networks', track: 'sys_logic', tier: 2, elapsedSec: 64, parSec: 95, hintUsed: false, passedCount: 1, totalCount: 2, allPassed: false, roundScore: 58 },
          { roundNumber: 5, challengeId: 'js_t1_cashback', title: 'Fix the UPI Cashback Rounding Bug', track: 'js_debug', tier: 1, elapsedSec: 41, parSec: 75, hintUsed: false, passedCount: 5, totalCount: 5, allPassed: true, roundScore: 70 }
        ];

    const scores = Object.values(skills).map((s) => s.score);
    const overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

    return {
      completedAt: new Date().toISOString(),
      pathId: 'coding',
      pathLabel: 'Coding Tech',
      trackOrder: DEFAULT_TRACK_SEQUENCE.slice(),
      overallScore,
      rawSkillAvg: overallScore,
      overallLevel: overallScore >= 80 ? 'Pro Ready' : overallScore >= 55 ? 'Job-Ready Builder' : 'Emerging Starter',
      integrityScore: isStrong ? 100 : 95,
      totalElapsedSec: isStrong ? 294 : 297,
      pasteAttempts: isStrong ? 0 : 1,
      tabSwitches: 0,
      proctorEvents: isStrong
        ? []
        : [{ time: '02:14:19', type: 'CLIPBOARD_BLOCKED', detail: 'Anti-cheat blocked PASTE inside assessment workspace', penalty: 5 }],
      skills,
      provenProjects: isStrong
        ? [
            'Repaired E-Commerce Cart & Coupon Engine',
            'Built Accurate City UPI Settlement SQL Rollup',
            'Built Screen-Reader Friendly Mobile Signup Form',
            'Architected 10k-Concurrent Queue Spike Handling'
          ]
        : [
            'Fixed UPI Cashback Edge Cases with Unit Tests',
            'Shipped Sunlight-Readable Accessible Pay Button',
            'Designed Idempotent Double-Charge Payment Guard'
          ],
      journey
    };
  }

  SP.Adaptive = {
    TRACK_SEQUENCE: DEFAULT_TRACK_SEQUENCE,
    TOTAL_ROUNDS,
    getTracksForPath,
    formatDuration,
    createAdaptiveSession,
    createPresetReport
  };
})(window);
