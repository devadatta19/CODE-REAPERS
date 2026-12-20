(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  function getTrackOrderForRole(role) {
    if (role && role.path && SP.PATH_META && SP.PATH_META[role.path]) {
      return SP.PATH_META[role.path].tracks.slice();
    }
    return ['js_debug', 'data_sql', 'ui_fix', 'sys_logic'];
  }

  function getBaseScores(profile, trackOrder) {
    const out = {};
    trackOrder.forEach((t, idx) => {
      if (profile && profile.skills && profile.skills[t]) {
        out[t] = profile.skills[t].score;
      } else {
        out[t] = [45, 42, 48, 40][idx] || 42;
      }
    });
    return out;
  }

  function getDefaultRoleForProfile(profile) {
    const pathId = profile && profile.pathId ? profile.pathId : 'nocode';
    const match = SP.JOB_ROLES.find((r) => r.path === pathId)
      || (pathId === 'iti_poly' ? SP.JOB_ROLES.find((r) => r.id === 'iti_hardware_tech') : null)
      || (pathId === 'bcom' ? SP.JOB_ROLES.find((r) => r.id === 'accounts_gst_ops') : null);
    return match ? match.id : SP.JOB_ROLES[0].id;
  }

  function analyzeRoleGap(profile, roleId, completedModuleIds) {
    const fallbackId = getDefaultRoleForProfile(profile);
    const role = SP.JOB_ROLES.find((r) => r.id === roleId)
      || SP.JOB_ROLES.find((r) => r.id === fallbackId)
      || SP.JOB_ROLES[0];

    const trackOrder = getTrackOrderForRole(role);
    const baseScores = getBaseScores(profile, trackOrder);
    const doneSet = new Set(Array.isArray(completedModuleIds) ? completedModuleIds : []);

    const gains = {};
    trackOrder.forEach((t) => {
      gains[t] = 0;
    });
    SP.LEARNING_MODULES.forEach((mod) => {
      if (doneSet.has(mod.id) && Object.prototype.hasOwnProperty.call(gains, mod.track)) {
        gains[mod.track] += mod.skillGain;
      }
    });

    const hasExactPathMatch = Boolean(
      profile && profile.skills && trackOrder.some((t) => Boolean(profile.skills[t]))
    );

    const trackGaps = trackOrder.map((track) => {
      const meta = SP.TRACK_META[track];
      const current = baseScores[track];
      const projected = Math.min(100, current + (gains[track] || 0));
      const target = role.targets[track] || 70;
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
        name: meta ? meta.name : track,
        shortName: meta ? meta.shortName : track,
        current,
        projected,
        target,
        gap,
        remainingGap,
        status,
        badgeClass
      };
    });

    const totalTargetWeight = trackGaps.reduce((s, g) => s + g.target, 0) || 1;
    const currentWeighted = trackGaps.reduce((s, g) => s + Math.min(g.current, g.target), 0);
    const projectedWeighted = trackGaps.reduce((s, g) => s + Math.min(g.projected, g.target), 0);

    const readinessPct = Math.round((currentWeighted / totalTargetWeight) * 100);
    const projectedReadinessPct = Math.round((projectedWeighted / totalTargetWeight) * 100);

    return {
      role,
      hasLiveProfile: hasExactPathMatch,
      trackGaps,
      readinessPct,
      projectedReadinessPct,
      totalGapPoints: trackGaps.reduce((s, g) => s + g.gap, 0),
      remainingGapPoints: trackGaps.reduce((s, g) => s + g.remainingGap, 0)
    };
  }

  function generateWeeklyRoadmap(gapAnalysis, hoursPerWeek) {
    const weeklyBudget = Math.max(4, Math.min(24, Number(hoursPerWeek) || 10));

    const prioritizedTracks = gapAnalysis.trackGaps
      .slice()
      .sort((a, b) => b.gap - a.gap);

    const selectedModules = [];
    prioritizedTracks.forEach((tg) => {
      const pool = SP.LEARNING_MODULES.filter((m) => m.track === tg.track);
      if (tg.gap >= 22) {
        selectedModules.push(...pool);
      } else if (tg.gap > 0) {
        if (tg.current < 55) {
          selectedModules.push(pool[0], pool[1]);
        } else {
          selectedModules.push(pool[1], pool[2]);
        }
      } else if (tg.target >= 75 && pool[2]) {
        selectedModules.push(pool[2]);
      }
    });

    const seen = new Set();
    const queue = selectedModules.filter((m) => {
      if (!m || seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });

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

    weeks.push({
      weekNumber: weeks.length + 1,
      totalHours: Math.min(weeklyBudget, 6),
      isCapstoneWeek: true,
      modules: [
        {
          id: `capstone_${gapAnalysis.role.id}`,
          track: prioritizedTracks[0] ? prioritizedTracks[0].track : 'it_helpdesk',
          level: 'capstone',
          title: gapAnalysis.role.capstoneTitle,
          provider: 'SkillPramaan Practice + Retake',
          format: 'Real Project',
          estHours: Math.min(weeklyBudget, 6),
          skillGain: 0,
          miniProject: `${gapAnalysis.role.capstoneBrief} Then retake Tab 1 to upgrade your Blind Proof Card.`,
          url: ''
        }
      ]
    });

    const enrichedWeeks = weeks.map((w) => {
      const trackNames = Array.from(
        new Set(w.modules.map((m) => (SP.TRACK_META[m.track] ? SP.TRACK_META[m.track].shortName : m.track)))
      );
      return {
        weekNumber: w.weekNumber,
        totalHours: w.totalHours,
        isCapstoneWeek: Boolean(w.isCapstoneWeek),
        focusLabel: w.isCapstoneWeek
          ? 'Practice Project & Re-Check'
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
    TRACK_ORDER: ['js_debug', 'data_sql', 'ui_fix', 'sys_logic'],
    getDefaultRoleForProfile,
    analyzeRoleGap,
    generateWeeklyRoadmap
  };
})(window);
