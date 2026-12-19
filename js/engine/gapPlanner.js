(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const TRACK_ORDER = ['js_debug', 'data_sql', 'ui_fix', 'sys_logic'];

  function getBaseScores(profile) {
    if (profile && profile.skills) {
      const out = {};
      TRACK_ORDER.forEach((t) => {
        out[t] = profile.skills[t] ? profile.skills[t].score : 40;
      });
      return out;
    }
    return {
      js_debug: 45,
      data_sql: 40,
      ui_fix: 50,
      sys_logic: 35
    };
  }

  function analyzeRoleGap(profile, roleId, completedModuleIds) {
    const role = SP.JOB_ROLES.find((r) => r.id === roleId) || SP.JOB_ROLES[0];
    const baseScores = getBaseScores(profile);
    const doneSet = new Set(Array.isArray(completedModuleIds) ? completedModuleIds : []);

    // Compute projected gains from checked-off roadmap modules
    const gains = { js_debug: 0, data_sql: 0, ui_fix: 0, sys_logic: 0 };
    SP.LEARNING_MODULES.forEach((mod) => {
      if (doneSet.has(mod.id)) {
        gains[mod.track] = (gains[mod.track] || 0) + mod.skillGain;
      }
    });

    const trackGaps = TRACK_ORDER.map((track) => {
      const meta = SP.TRACK_META[track];
      const current = baseScores[track];
      const projected = Math.min(100, current + (gains[track] || 0));
      const target = role.targets[track];
      const gap = Math.max(0, target - current);
      const remainingGap = Math.max(0, target - projected);

      let status = 'Ready';
      let badgeClass = 'badge-success';
      if (gap >= 20) {
        status = 'Priority Gap';
        badgeClass = 'badge-danger';
      } else if (gap > 0) {
        status = 'Quick Win';
        badgeClass = 'badge-warning';
      }

      return {
        track,
        name: meta.name,
        shortName: meta.shortName,
        current,
        projected,
        target,
        gap,
        remainingGap,
        status,
        badgeClass
      };
    });

    // Weighted role readiness: tracks with higher target weight matter more
    const totalTargetWeight = trackGaps.reduce((s, g) => s + g.target, 0) || 1;
    const currentWeighted = trackGaps.reduce((s, g) => s + Math.min(g.current, g.target), 0);
    const projectedWeighted = trackGaps.reduce((s, g) => s + Math.min(g.projected, g.target), 0);

    const readinessPct = Math.round((currentWeighted / totalTargetWeight) * 100);
    const projectedReadinessPct = Math.round((projectedWeighted / totalTargetWeight) * 100);

    return {
      role,
      hasLiveProfile: Boolean(profile && profile.skills),
      trackGaps,
      readinessPct,
      projectedReadinessPct,
      totalGapPoints: trackGaps.reduce((s, g) => s + g.gap, 0),
      remainingGapPoints: trackGaps.reduce((s, g) => s + g.remainingGap, 0)
    };
  }

  function generateWeeklyRoadmap(gapAnalysis, hoursPerWeek) {
    const weeklyBudget = Math.max(4, Math.min(24, Number(hoursPerWeek) || 10));

    // Order tracks by largest skill gap first, keeping at least 1 capstone polish item for top priority gaps
    const prioritizedTracks = gapAnalysis.trackGaps
      .slice()
      .sort((a, b) => b.gap - a.gap);

    const selectedModules = [];
    prioritizedTracks.forEach((tg) => {
      const pool = SP.LEARNING_MODULES.filter((m) => m.track === tg.track);
      if (tg.gap >= 22) {
        // Large gap: foundation + bridge + capstone
        selectedModules.push(...pool);
      } else if (tg.gap > 0) {
        // Moderate / small gap: bridge + capstone (or foundation if score < 55)
        if (tg.current < 55) {
          selectedModules.push(pool[0], pool[1]);
        } else {
          selectedModules.push(pool[1], pool[2]);
        }
      } else {
        // Already meets target: add 1 capstone stretch refresher if role has high target (>= 75)
        if (tg.target >= 75 && pool[2]) {
          selectedModules.push(pool[2]);
        }
      }
    });

    // Deduplicate safely
    const seen = new Set();
    const queue = selectedModules.filter((m) => {
      if (!m || seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });

    // Pack modules into weeks according to hoursPerWeek slider
    const weeks = [];
    let currentWeekModules = [];
    let currentHours = 0;

    queue.forEach((mod) => {
      if (currentWeekModules.length > 0 && currentHours + mod.estHours > weeklyBudget) {
        weeks.push({
          weekNumber: weeks.length + 1,
          totalHours: currentHours,
          modules: currentWeekModules
        });
        currentWeekModules = [];
        currentHours = 0;
      }
      currentWeekModules.push(mod);
      currentHours += mod.estHours;
    });

    if (currentWeekModules.length > 0) {
      weeks.push({
        weekNumber: weeks.length + 1,
        totalHours: currentHours,
        modules: currentWeekModules
      });
    }

    // Add final Capstone Practice & Re-Assessment Week
    weeks.push({
      weekNumber: weeks.length + 1,
      totalHours: Math.min(weeklyBudget, 6),
      isCapstoneWeek: true,
      modules: [
        {
          id: `capstone_${gapAnalysis.role.id}`,
          track: prioritizedTracks[0] ? prioritizedTracks[0].track : 'js_debug',
          level: 'capstone',
          title: gapAnalysis.role.capstoneTitle,
          provider: 'SkillPramaan Capstone + Retake',
          format: 'Portfolio Build',
          estHours: Math.min(weeklyBudget, 6),
          skillGain: 0,
          miniProject: `${gapAnalysis.role.capstoneBrief} Then retake Tab 1 to upgrade your verified Blind Proof Card.`,
          url: ''
        }
      ]
    });

    // Give each week a clear focus summary
    const enrichedWeeks = weeks.map((w) => {
      const trackNames = Array.from(
        new Set(w.modules.map((m) => (SP.TRACK_META[m.track] ? SP.TRACK_META[m.track].shortName : m.track)))
      );
      return {
        weekNumber: w.weekNumber,
        totalHours: w.totalHours,
        isCapstoneWeek: Boolean(w.isCapstoneWeek),
        focusLabel: w.isCapstoneWeek
          ? 'Capstone Project & Re-Verification'
          : trackNames.join(' + '),
        modules: w.modules
      };
    });

    const totalHours = enrichedWeeks.reduce((s, w) => s + w.totalHours, 0);
    return {
      hoursPerWeek: weeklyBudget,
      totalWeeks: enrichedWeeks.length,
      totalHours,
      weeks: enrichedWeeks
    };
  }

  SP.GapPlanner = {
    TRACK_ORDER,
    analyzeRoleGap,
    generateWeeklyRoadmap
  };
})(window);
