(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const ROLE_KEY = 'skillpramaan_role_v1';
  const HOURS_KEY = 'skillpramaan_hours_v1';
  const DONE_KEY = 'skillpramaan_roadmap_done_v1';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const ROLE_ICONS = {
    it_support: '🛠️',
    data_ops: '📊',
    manual_qa: '🔍',
    jr_fullstack: '💻',
    jr_data_analyst: '📈',
    jr_frontend: '📱',
    jr_backend: '⚡'
  };

  function renderRadarSvg(trackGaps, showProjected, isDark) {
    const cx = 190;
    const cy = 140;
    const maxR = 82;
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

    const gridStroke = isDark ? '#334155' : '#cbd5e1';
    const labelColor = isDark ? '#f1f5f9' : '#0f172a';
    const subLabelColor = isDark ? '#cbd5e1' : '#475569';
    const targetStroke = isDark ? '#94a3b8' : '#475569';
    const youStroke = isDark ? '#818cf8' : '#4338ca';

    function pt(val, idx) {
      const r = (Math.max(0, Math.min(100, val)) / 100) * maxR;
      return {
        x: cx + r * Math.cos(angles[idx]),
        y: cy + r * Math.sin(angles[idx])
      };
    }

    function polyPoints(values) {
      return values
        .map((v, idx) => {
          const p = pt(v, idx);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');
    }

    const rings = [25, 50, 75, 100]
      .map((pct) => `<polygon points="${polyPoints([pct, pct, pct, pct])}" fill="none" stroke="${gridStroke}" stroke-width="1" />`)
      .join('');

    const axes = angles
      .map((a) => {
        const endX = cx + maxR * Math.cos(a);
        const endY = cy + maxR * Math.sin(a);
        return `<line x1="${cx}" y1="${cy}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="${gridStroke}" stroke-width="1" />`;
      })
      .join('');

    const targetVals = trackGaps.map((g) => g.target);
    const currentVals = trackGaps.map((g) => g.current);
    const projectedVals = trackGaps.map((g) => g.projected);

    const targetPoly = `<polygon points="${polyPoints(targetVals)}" fill="rgba(148, 163, 184, 0.12)" stroke="${targetStroke}" stroke-width="2" stroke-dasharray="5 4" />`;
    const projectedPoly = showProjected
      ? `<polygon points="${polyPoints(projectedVals)}" fill="rgba(16, 185, 129, 0.18)" stroke="#10b981" stroke-width="2" />`
      : '';
    const currentPoly = `<polygon points="${polyPoints(currentVals)}" fill="rgba(99, 102, 241, 0.28)" stroke="${youStroke}" stroke-width="2.5" />`;

    const currentDots = currentVals
      .map((v, idx) => {
        const p = pt(v, idx);
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${youStroke}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('');

    const labelCoords = [
      { x: cx, y: 20, anchor: 'middle' },
      { x: 282, y: cy - 6, anchor: 'start' },
      { x: cx, y: 250, anchor: 'middle' },
      { x: 98, y: cy - 6, anchor: 'end' }
    ];

    const labels = trackGaps
      .map((g, idx) => {
        const pos = labelCoords[idx];
        const subY = pos.y + 14;
        const scoreTxt = showProjected && g.projected > g.current
          ? `${g.current}→${g.projected} / ${g.target}`
          : `${g.current} / ${g.target}`;
        return `
          <text x="${pos.x}" y="${pos.y}" text-anchor="${pos.anchor}" font-size="11.5" font-weight="700" fill="${labelColor}">${escapeHtml(g.shortName)}</text>
          <text x="${pos.x}" y="${subY}" text-anchor="${pos.anchor}" font-size="10.5" font-weight="600" fill="${subLabelColor}">${escapeHtml(scoreTxt)}</text>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 380 278" class="radar-svg" role="img" aria-label="Skill gap radar comparing your proven scores against job role benchmarks">
        ${rings}
        ${axes}
        ${targetPoly}
        ${projectedPoly}
        ${currentPoly}
        ${currentDots}
        ${labels}
      </svg>
    `;
  }

  function createRoadmapView(container, appApi) {
    let selectedRoleId = appApi.loadStorage(ROLE_KEY) || '';
    let rolePathFilter = ''; // '' means auto-match profile path
    let hoursPerWeek = Number(appApi.loadStorage(HOURS_KEY)) || 10;
    let completedModules = Array.isArray(appApi.loadStorage(DONE_KEY))
      ? appApi.loadStorage(DONE_KEY)
      : [];

    function savePrefs() {
      appApi.saveStorage(ROLE_KEY, selectedRoleId);
      appApi.saveStorage(HOURS_KEY, hoursPerWeek);
      appApi.saveStorage(DONE_KEY, completedModules);
    }

    function toggleModule(modId) {
      const idx = completedModules.indexOf(modId);
      if (idx >= 0) completedModules.splice(idx, 1);
      else completedModules.push(modId);
      savePrefs();
      render();
    }

    function render() {
      const profile = appApi.getProfile();
      const activePathFilter = rolePathFilter || (profile && profile.pathId) || 'nocode';

      // Ensure selected role matches visible path filter when auto-switching
      const rolesInPath = SP.JOB_ROLES.filter((r) => r.path === activePathFilter);
      if (!selectedRoleId || !rolesInPath.some((r) => r.id === selectedRoleId)) {
        selectedRoleId = rolesInPath[0] ? rolesInPath[0].id : SP.JOB_ROLES[0].id;
      }

      const gapAnalysis = SP.GapPlanner.analyzeRoleGap(profile, selectedRoleId, completedModules);
      const roadmap = SP.GapPlanner.generateWeeklyRoadmap(gapAnalysis, hoursPerWeek);
      const hasProjectedGain = gapAnalysis.projectedReadinessPct > gapAnalysis.readinessPct;

      const noticeHtml = gapAnalysis.hasLiveProfile
        ? `
          <div class="card-muted row-between">
            <div class="row-wrap">
              <span class="badge badge-success">Using Your ${escapeHtml(profile.pathLabel || 'Tab 1')} Scores (${profile.overallScore}/100)</span>
            </div>
            <button type="button" class="btn btn-sm" id="btn-goto-proof">See Blind Proof Card →</button>
          </div>
        `
        : `
          <div class="card-muted row-between" style="border-color:var(--warning-border);background:var(--warning-soft);">
            <span class="small">Showing starter baseline—take Tab 1 (or load a Demo) for this career path to personalize your plan.</span>
            <div class="row-wrap">
              <button type="button" class="btn btn-sm btn-primary" id="btn-goto-assess">Take Skill Check</button>
              <button type="button" class="btn btn-sm" id="btn-load-demo-roadmap">Load ${activePathFilter === 'nocode' ? 'Non-Coding' : 'Coding'} Demo</button>
            </div>
          </div>
        `;

      const roleButtonsHtml = rolesInPath.map((role) => {
        const previewGap = SP.GapPlanner.analyzeRoleGap(profile, role.id, completedModules);
        const isSelected = role.id === gapAnalysis.role.id;
        const icon = ROLE_ICONS[role.id] || '💼';
        return `
          <button
            type="button"
            class="role-card ${isSelected ? 'selected' : ''}"
            data-role-id="${escapeHtml(role.id)}"
            aria-pressed="${isSelected}"
          >
            <div class="row-between" style="width:100%;">
              <strong class="small">${icon} ${escapeHtml(role.title)}</strong>
              <span class="badge ${previewGap.readinessPct >= 80 ? 'badge-success' : 'badge-primary'}">${previewGap.readinessPct}% Match</span>
            </div>
            <div class="xs muted">${escapeHtml(role.salaryBand)} · ${escapeHtml(role.demand)}</div>
          </button>
        `;
      }).join('');

      const totalLessonsCount = roadmap.weeks.reduce((sum, w) => sum + w.modules.length, 0);
      const doneLessonsCount = roadmap.weeks.reduce(
        (sum, w) => sum + w.modules.filter((m) => completedModules.includes(m.id)).length,
        0
      );
      const doneLessonsPct = totalLessonsCount ? Math.round((doneLessonsCount / totalLessonsCount) * 100) : 0;
      const isDark = typeof appApi.isDarkActive === 'function' ? appApi.isDarkActive() : false;

      const gapBarsHtml = gapAnalysis.trackGaps
        .map((tg) => {
          const fillClass = tg.gap === 0 ? 'fill-high' : tg.gap < 20 ? 'fill-mid' : 'fill-low';
          return `
            <div class="gap-row">
              <div class="row-between">
                <strong class="small">${escapeHtml(tg.name)}</strong>
                <div class="row-wrap">
                  <span class="xs muted">You: <strong>${tg.current}</strong>${tg.projected > tg.current ? ` → <strong style="color:var(--success);">${tg.projected}</strong>` : ''} / Need: <strong>${tg.target}</strong></span>
                  <span class="badge ${tg.badgeClass}">${tg.gap === 0 ? 'Ready' : `-${tg.gap} pts`}</span>
                </div>
              </div>
              <div class="gap-bar-track">
                ${tg.projected > tg.current ? `<div class="gap-bar-projected" style="width:${tg.projected}%;"></div>` : ''}
                <div class="gap-bar-current ${fillClass}" style="width:${tg.current}%;"></div>
                <div class="gap-bar-target" style="left:${tg.target}%;"></div>
              </div>
            </div>
          `;
        })
        .join('');

      const weeksHtml = roadmap.weeks
        .map((week) => {
          const modulesHtml = week.modules
            .map((mod) => {
              const checked = completedModules.includes(mod.id);
              const trackName = SP.TRACK_META[mod.track] ? SP.TRACK_META[mod.track].shortName : mod.track;
              return `
                <div class="roadmap-module ${checked ? 'completed' : ''}">
                  <div class="row-between" style="align-items:flex-start;">
                    <label class="module-check-label">
                      <input
                        type="checkbox"
                        class="module-checkbox"
                        data-mod-id="${escapeHtml(mod.id)}"
                        ${checked ? 'checked' : ''}
                      />
                      <span class="stack-sm" style="gap:2px;">
                        <strong class="small">${escapeHtml(mod.title)}</strong>
                        <span class="xs muted">${escapeHtml(mod.provider)} · ${mod.estHours} hrs${mod.skillGain ? ` · +${mod.skillGain} pts` : ''}</span>
                      </span>
                    </label>
                    <span class="badge">${escapeHtml(trackName)}</span>
                  </div>
                  <p class="xs muted" style="padding-left:26px;"><strong>Task:</strong> ${escapeHtml(mod.miniProject)}</p>
                  ${mod.url ? `
                    <div style="padding-left:26px;">
                      <a href="${escapeHtml(mod.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
                        Open Free Course ↗
                      </a>
                    </div>
                  ` : `
                    <div style="padding-left:26px;">
                      <button type="button" class="btn btn-sm btn-primary btn-retake-from-capstone">
                        Retake Skill Check →
                      </button>
                    </div>
                  `}
                </div>
              `;
            })
            .join('');

          return `
            <div class="card week-card stack-md ${week.isCapstoneWeek ? 'week-capstone' : ''}">
              <div class="row-between">
                <div class="row-wrap">
                  <span class="badge ${week.isCapstoneWeek ? 'badge-success' : 'badge-primary'}">Week ${week.weekNumber}</span>
                  <strong>${escapeHtml(week.focusLabel)}</strong>
                </div>
                <span class="xs muted">~${week.totalHours} hrs</span>
              </div>
              <div class="stack-sm">${modulesHtml}</div>
            </div>
          `;
        })
        .join('');

      container.innerHTML = `
        <div class="stack-lg">
          ${noticeHtml}

          <div class="card stack-md">
            <div class="row-between">
              <div>
                <span class="eyebrow">Step 2 · Skill Gap &amp; Free Plan</span>
                <h2 style="margin-top:6px;">1. Pick Your Target Job</h2>
              </div>
              <div class="row-wrap">
                <button type="button" class="btn btn-sm ${activePathFilter === 'nocode' ? 'btn-primary' : ''} btn-switch-role-path" data-path="nocode">
                  Non-Coding IT Jobs
                </button>
                <button type="button" class="btn btn-sm ${activePathFilter === 'coding' ? 'btn-primary' : ''} btn-switch-role-path" data-path="coding">
                  Coding Tech Jobs
                </button>
              </div>
            </div>
            <div class="role-grid">${roleButtonsHtml}</div>
          </div>

          <div class="workbench-grid">
            <div class="card stack-md">
              <div class="row-between">
                <h3>2. Where You Stand</h3>
                <span class="badge badge-primary">Match: ${gapAnalysis.readinessPct}%${hasProjectedGain ? ` → ${gapAnalysis.projectedReadinessPct}%` : ''}</span>
              </div>
              <div class="radar-wrap">
                ${renderRadarSvg(gapAnalysis.trackGaps, hasProjectedGain, isDark)}
              </div>
              <div class="row-wrap xs muted" style="justify-content:center;">
                <span class="legend-chip"><span class="legend-swatch swatch-you"></span>You Now</span>
                <span class="legend-chip"><span class="legend-swatch swatch-target"></span>Job Needs</span>
                ${hasProjectedGain ? `<span class="legend-chip"><span class="legend-swatch swatch-proj"></span>After Study</span>` : ''}
              </div>
            </div>

            <div class="card stack-md">
              <div class="row-between">
                <h3>Exact Gaps to Fix</h3>
                <span class="badge ${gapAnalysis.totalGapPoints === 0 ? 'badge-success' : 'badge-warning'}">
                  ${gapAnalysis.totalGapPoints === 0 ? 'Ready Now!' : `${gapAnalysis.totalGapPoints} pts to close`}
                </span>
              </div>
              <p class="small muted">${escapeHtml(gapAnalysis.role.summary)}</p>
              <div class="stack-md">${gapBarsHtml}</div>
            </div>
          </div>

          <div class="card stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:2px;">
                <h3>3. Your Free Week-by-Week Study Plan</h3>
                <span class="small muted">Tick boxes as you finish free NPTEL, freeCodeCamp, Google &amp; YouTube lessons.</span>
              </div>
              <div class="badge badge-primary">${roadmap.totalWeeks} Weeks · ${roadmap.totalHours} Hrs</div>
            </div>

            <div class="slider-panel">
              <div class="row-between">
                <label for="study-hours-slider" class="small" style="font-weight:700;">
                  Study Time Available: <span style="color:var(--primary);">${hoursPerWeek} hrs / week</span>
                </label>
                <span class="xs muted">${doneLessonsCount} of ${totalLessonsCount} tasks checked (${doneLessonsPct}%)</span>
              </div>
              <div class="progress-track" aria-label="Roadmap progress">
                <div class="progress-fill fill-high" style="width:${doneLessonsPct}%;"></div>
              </div>
              <input id="study-hours-slider" type="range" min="4" max="24" step="2" value="${hoursPerWeek}" class="hours-slider" />
            </div>

            <div class="stack-md">${weeksHtml}</div>
          </div>
        </div>
      `;

      const gotoAssess = container.querySelector('#btn-goto-assess');
      if (gotoAssess) gotoAssess.addEventListener('click', () => appApi.switchTab('assess'));

      const loadDemoBtn = container.querySelector('#btn-load-demo-roadmap');
      if (loadDemoBtn) {
        loadDemoBtn.addEventListener('click', () => {
          const demo = SP.Adaptive.createPresetReport(activePathFilter === 'nocode' ? 'nocode' : 'beginner');
          appApi.saveProfile(demo);
          appApi.showToast('Demo scores loaded for your gap plan!', 'success');
          render();
        });
      }

      const gotoProof = container.querySelector('#btn-goto-proof');
      if (gotoProof) gotoProof.addEventListener('click', () => appApi.switchTab('proof'));

      container.querySelectorAll('.btn-switch-role-path').forEach((btn) => {
        btn.addEventListener('click', () => {
          rolePathFilter = btn.dataset.path;
          selectedRoleId = '';
          savePrefs();
          render();
        });
      });

      container.querySelectorAll('.role-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedRoleId = btn.dataset.roleId;
          savePrefs();
          render();
        });
      });

      const slider = container.querySelector('#study-hours-slider');
      if (slider) {
        slider.addEventListener('input', (e) => {
          hoursPerWeek = Number(e.target.value);
          savePrefs();
          render();
        });
      }

      container.querySelectorAll('.module-checkbox').forEach((cb) => {
        cb.addEventListener('change', () => toggleModule(cb.dataset.modId));
      });

      container.querySelectorAll('.btn-retake-from-capstone').forEach((btn) => {
        btn.addEventListener('click', () => appApi.switchTab('assess'));
      });
    }

    return { render };
  }

  SP.createRoadmapView = createRoadmapView;
})(window);
