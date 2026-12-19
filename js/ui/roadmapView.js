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

  function renderRadarSvg(trackGaps, showProjected) {
    const cx = 190;
    const cy = 140;
    const maxR = 82;
    // Angles: Top (-90deg), Right (0deg), Bottom (90deg), Left (180deg)
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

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
      .map((pct) => `<polygon points="${polyPoints([pct, pct, pct, pct])}" fill="none" stroke="#cbd5e1" stroke-width="1" />`)
      .join('');

    const axes = angles
      .map((a) => {
        const endX = cx + maxR * Math.cos(a);
        const endY = cy + maxR * Math.sin(a);
        return `<line x1="${cx}" y1="${cy}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="#cbd5e1" stroke-width="1" />`;
      })
      .join('');

    const targetVals = trackGaps.map((g) => g.target);
    const currentVals = trackGaps.map((g) => g.current);
    const projectedVals = trackGaps.map((g) => g.projected);

    const targetPoly = `<polygon points="${polyPoints(targetVals)}" fill="rgba(71, 85, 105, 0.08)" stroke="#475569" stroke-width="2" stroke-dasharray="5 4" />`;
    const projectedPoly = showProjected
      ? `<polygon points="${polyPoints(projectedVals)}" fill="rgba(4, 120, 87, 0.14)" stroke="#047857" stroke-width="2" />`
      : '';
    const currentPoly = `<polygon points="${polyPoints(currentVals)}" fill="rgba(67, 56, 202, 0.24)" stroke="#4338ca" stroke-width="2.5" />`;

    const currentDots = currentVals
      .map((v, idx) => {
        const p = pt(v, idx);
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#4338ca" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('');

    // Crisp corner labels with generous side margins so text never clips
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
          <text x="${pos.x}" y="${pos.y}" text-anchor="${pos.anchor}" font-size="11.5" font-weight="700" fill="#0f172a">${escapeHtml(g.shortName)}</text>
          <text x="${pos.x}" y="${subY}" text-anchor="${pos.anchor}" font-size="10.5" font-weight="600" fill="#475569">${escapeHtml(scoreTxt)}</text>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 380 278" class="radar-svg" role="img" aria-label="Skill gap radar comparing your proven scores against target job role benchmarks">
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
    let selectedRoleId = appApi.loadStorage(ROLE_KEY) || SP.JOB_ROLES[0].id;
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
      if (idx >= 0) {
        completedModules.splice(idx, 1);
      } else {
        completedModules.push(modId);
      }
      savePrefs();
      render();
    }

    function render() {
      const profile = appApi.getProfile();
      const gapAnalysis = SP.GapPlanner.analyzeRoleGap(profile, selectedRoleId, completedModules);
      const roadmap = SP.GapPlanner.generateWeeklyRoadmap(gapAnalysis, hoursPerWeek);
      const hasProjectedGain = gapAnalysis.projectedReadinessPct > gapAnalysis.readinessPct;

      const noticeHtml = gapAnalysis.hasLiveProfile
        ? `
          <div class="card-muted row-between">
            <div class="row-wrap">
              <span class="badge badge-success">Using Your Verified Tab 1 Scores</span>
              <span class="small muted">Overall: <strong>${profile.overallScore}/100</strong> · Integrity: <strong>${profile.integrityScore}%</strong></span>
            </div>
            <button type="button" class="btn btn-sm" id="btn-goto-proof">Generate Blind Proof Card →</button>
          </div>
        `
        : `
          <div class="card-muted row-between" style="border-color:var(--warning-border);background:var(--warning-soft);">
            <div class="stack-sm" style="gap:3px;">
              <strong class="small">Showing Starter Baseline (No Assessment Saved Yet)</strong>
              <span class="xs muted">Complete Tab 1 or load a Demo Profile to generate your real personalized gap plan.</span>
            </div>
            <div class="row-wrap">
              <button type="button" class="btn btn-sm btn-primary" id="btn-goto-assess">Take Tab 1 Assessment</button>
              <button type="button" class="btn btn-sm" id="btn-load-demo-roadmap">Load Demo Scores</button>
            </div>
          </div>
        `;

      const roleButtonsHtml = SP.JOB_ROLES.map((role) => {
        const previewGap = SP.GapPlanner.analyzeRoleGap(profile, role.id, completedModules);
        const isSelected = role.id === gapAnalysis.role.id;
        return `
          <button
            type="button"
            class="role-card ${isSelected ? 'selected' : ''}"
            data-role-id="${escapeHtml(role.id)}"
            aria-pressed="${isSelected}"
          >
            <div class="row-between" style="width:100%;">
              <strong class="small">${escapeHtml(role.title)}</strong>
              <span class="badge ${previewGap.readinessPct >= 80 ? 'badge-success' : 'badge-primary'}">${previewGap.readinessPct}% Match</span>
            </div>
            <div class="xs muted">${escapeHtml(role.salaryBand)} · ${escapeHtml(role.demand)}</div>
          </button>
        `;
      }).join('');

      const gapBarsHtml = gapAnalysis.trackGaps
        .map((tg) => {
          const fillClass = tg.gap === 0 ? 'fill-high' : tg.gap < 20 ? 'fill-mid' : 'fill-low';
          return `
            <div class="gap-row">
              <div class="row-between">
                <strong class="small">${escapeHtml(tg.name)}</strong>
                <div class="row-wrap">
                  <span class="xs muted">You: <strong>${tg.current}</strong>${tg.projected > tg.current ? ` → <strong style="color:var(--success);">${tg.projected}</strong>` : ''} / Target: <strong>${tg.target}</strong></span>
                  <span class="badge ${tg.badgeClass}">${tg.gap === 0 ? 'Target Met' : `-${tg.gap} pts gap`}</span>
                </div>
              </div>
              <div class="gap-bar-track" aria-label="${escapeHtml(tg.name)} score ${tg.current} vs target ${tg.target}">
                ${tg.projected > tg.current ? `<div class="gap-bar-projected" style="width:${tg.projected}%;"></div>` : ''}
                <div class="gap-bar-current ${fillClass}" style="width:${tg.current}%;"></div>
                <div class="gap-bar-target" style="left:${tg.target}%;" title="Role target: ${tg.target}"></div>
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
                        <span class="xs muted">${escapeHtml(mod.provider)} · ${escapeHtml(mod.format)} · ${mod.estHours} hrs${mod.skillGain ? ` · Est. +${mod.skillGain} pts` : ''}</span>
                      </span>
                    </label>
                    <span class="badge">${escapeHtml(trackName)}</span>
                  </div>
                  <p class="xs muted" style="padding-left:26px;"><strong>Hands-on task:</strong> ${escapeHtml(mod.miniProject)}</p>
                  ${mod.url ? `
                    <div style="padding-left:26px;">
                      <a href="${escapeHtml(mod.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
                        Open Free Resource ↗
                      </a>
                    </div>
                  ` : `
                    <div style="padding-left:26px;">
                      <button type="button" class="btn btn-sm btn-primary btn-retake-from-capstone">
                        Retake Assessment When Ready →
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
                <span class="xs muted">~${week.totalHours} hrs this week</span>
              </div>
              <div class="stack-sm">${modulesHtml}</div>
            </div>
          `;
        })
        .join('');

      container.innerHTML = `
        <div class="stack-lg">
          ${noticeHtml}

          <!-- Step A: Role Target Selector -->
          <div class="card stack-md">
            <div class="row-between">
              <div>
                <span class="eyebrow">Tab 2 · Role Gap &amp; Free Roadmap</span>
                <h2 style="margin-top:6px;">Choose Your Target Job Role</h2>
              </div>
              <div class="row-wrap">
                <span class="badge badge-primary">Role Match: ${gapAnalysis.readinessPct}%</span>
                ${hasProjectedGain ? `<span class="badge badge-success">With Checked Modules: ${gapAnalysis.projectedReadinessPct}%</span>` : ''}
              </div>
            </div>
            <div class="role-grid">${roleButtonsHtml}</div>
          </div>

          <!-- Step B: Skill Radar + Gap Breakdown -->
          <div class="workbench-grid">
            <div class="card stack-md">
              <div class="row-between">
                <h3>Skill-Gap Radar</h3>
                <span class="xs muted">${escapeHtml(gapAnalysis.role.title)}</span>
              </div>
              <div class="radar-wrap">
                ${renderRadarSvg(gapAnalysis.trackGaps, hasProjectedGain)}
              </div>
              <div class="row-wrap xs muted" style="justify-content:center;">
                <span class="legend-chip"><span class="legend-swatch swatch-you"></span>Your Proven Skill</span>
                <span class="legend-chip"><span class="legend-swatch swatch-target"></span>Role Benchmark</span>
                ${hasProjectedGain ? `<span class="legend-chip"><span class="legend-swatch swatch-proj"></span>Projected After Study</span>` : ''}
              </div>
            </div>

            <div class="card stack-md">
              <div class="row-between">
                <h3>Exact Skill Gaps to Close</h3>
                <span class="badge ${gapAnalysis.totalGapPoints === 0 ? 'badge-success' : 'badge-warning'}">
                  ${gapAnalysis.totalGapPoints === 0 ? 'Role Ready Now!' : `${gapAnalysis.totalGapPoints} gap pts left`}
                </span>
              </div>
              <p class="small muted">${escapeHtml(gapAnalysis.role.summary)}</p>
              <div class="stack-md">${gapBarsHtml}</div>
            </div>
          </div>

          <!-- Step C: Dynamic Week-by-Week Roadmap -->
          <div class="card stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:2px;">
                <h3>Your Custom Week-by-Week Free Roadmap</h3>
                <span class="small muted">Curated from NPTEL (IIT), freeCodeCamp, SQLBolt, web.dev &amp; YouTube. Check modules off to preview readiness growth.</span>
              </div>
              <div class="badge badge-primary">${roadmap.totalWeeks} Weeks · ${roadmap.totalHours} Total Hrs</div>
            </div>

            <div class="slider-panel">
              <div class="row-between">
                <label for="study-hours-slider" class="small" style="font-weight:700;">
                  Weekly Study Time Available: <span id="study-hours-readout" style="color:var(--primary);">${hoursPerWeek} hrs / week</span>
                </label>
                <span class="xs muted">Slide to resize your weekly schedule live</span>
              </div>
              <input
                id="study-hours-slider"
                type="range"
                min="4"
                max="24"
                step="2"
                value="${hoursPerWeek}"
                class="hours-slider"
              />
              <div class="row-between xs muted">
                <span>4 hrs/wk (Busy college exams)</span>
                <span>12 hrs/wk (Balanced)</span>
                <span>24 hrs/wk (Full sprint)</span>
              </div>
            </div>

            <div class="stack-md">${weeksHtml}</div>
          </div>
        </div>
      `;

      // Bind interactions
      const gotoAssess = container.querySelector('#btn-goto-assess');
      if (gotoAssess) {
        gotoAssess.addEventListener('click', () => appApi.switchTab('assess'));
      }
      const loadDemoBtn = container.querySelector('#btn-load-demo-roadmap');
      if (loadDemoBtn) {
        loadDemoBtn.addEventListener('click', () => {
          const demo = SP.Adaptive.createPresetReport('beginner');
          appApi.saveProfile(demo);
          appApi.showToast('Loaded Emerging Learner scores to personalize your gaps.', 'success');
          render();
        });
      }
      const gotoProof = container.querySelector('#btn-goto-proof');
      if (gotoProof) {
        gotoProof.addEventListener('click', () => appApi.switchTab('proof'));
      }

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
