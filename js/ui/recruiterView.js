(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const SHORTLIST_KEY = 'skillpramaan_shortlist_v1';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderGrowthTimelineSvg(timeline, showSkillLines) {
    if (!timeline || !timeline.length) return '';

    const w = 520;
    const h = 230;
    const padL = 42;
    const padR = 24;
    const padT = 22;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const count = timeline.length;
    function xAt(idx) {
      if (count === 1) return padL + plotW / 2;
      return padL + (idx / (count - 1)) * plotW;
    }
    function yAt(score) {
      const clamped = Math.max(0, Math.min(100, Number(score) || 0));
      return padT + (1 - clamped / 100) * plotH;
    }

    // Horizontal grid lines at 25, 50, 75, 100
    const gridLines = [25, 50, 75, 100]
      .map((val) => {
        const y = yAt(val).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1" />
          <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="10.5" fill="#64748b">${val}</text>
        `;
      })
      .join('');

    const xLabels = timeline
      .map((pt, idx) => {
        const x = xAt(idx).toFixed(1);
        return `<text x="${x}" y="${h - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${escapeHtml(pt.week)}</text>`;
      })
      .join('');

    function polylineFor(key, color, width, dash) {
      const pts = timeline
        .map((pt, idx) => `${xAt(idx).toFixed(1)},${yAt(pt[key]).toFixed(1)}`)
        .join(' ');
      return `<polyline fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" stroke-linejoin="round" points="${pts}" />`;
    }

    // Shaded area under overall growth curve
    const areaPoints = [
      `${xAt(0).toFixed(1)},${yAt(0).toFixed(1)}`,
      ...timeline.map((pt, idx) => `${xAt(idx).toFixed(1)},${yAt(pt.overall).toFixed(1)}`),
      `${xAt(count - 1).toFixed(1)},${yAt(0).toFixed(1)}`
    ].join(' ');

    const subLines = showSkillLines
      ? [
          polylineFor('js_debug', '#0284c7', 1.6, '4 3'),
          polylineFor('data_sql', '#059669', 1.6, '4 3'),
          polylineFor('ui_fix', '#d97706', 1.6, '4 3'),
          polylineFor('sys_logic', '#7c3aed', 1.6, '4 3')
        ].join('')
      : '';

    const overallLine = polylineFor('overall', '#4338ca', 3, '');

    const dotsAndLabels = timeline
      .map((pt, idx) => {
        const x = xAt(idx).toFixed(1);
        const y = yAt(pt.overall).toFixed(1);
        const labelY = Math.max(14, Number(y) - 9);
        return `
          <circle cx="${x}" cy="${y}" r="5" fill="#4338ca" stroke="#ffffff" stroke-width="2" />
          <text x="${x}" y="${labelY}" text-anchor="middle" font-size="11" font-weight="800" fill="#1e1b4b">${pt.overall}</text>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" class="timeline-svg" role="img" aria-label="Candidate skill growth timeline chart">
        ${gridLines}
        <polygon points="${areaPoints}" fill="rgba(67, 56, 202, 0.10)" />
        ${subLines}
        ${overallLine}
        ${dotsAndLabels}
        ${xLabels}
      </svg>
    `;
  }

  function createRecruiterView(container, appApi) {
    let roleFilter = 'all';
    let minScoreFilter = 0;
    let skillFocusFilter = 'all';
    let sortBy = 'score'; // 'score' | 'growth' | 'integrity'
    let shortlistOnly = false;
    let searchQuery = '';
    let selectedTalentId = '';
    let showSkillBreakdownLines = true;
    let verifiedMap = {};

    let shortlistedIds = Array.isArray(appApi.loadStorage(SHORTLIST_KEY))
      ? appApi.loadStorage(SHORTLIST_KEY)
      : [];

    function saveShortlist() {
      appApi.saveStorage(SHORTLIST_KEY, shortlistedIds);
    }

    function toggleShortlist(talentId) {
      const idx = shortlistedIds.indexOf(talentId);
      if (idx >= 0) {
        shortlistedIds.splice(idx, 1);
        appApi.showToast(`Removed ${talentId} from blind shortlist.`, 'info');
      } else {
        shortlistedIds.push(talentId);
        appApi.showToast(`Shortlisted ${talentId} for skill-first interview!`, 'success');
      }
      saveShortlist();
      render();
    }

    async function verifyCandidateCard(candidate) {
      if (!candidate || !candidate.credential || !SP.ProofEngine) return;
      const res = await SP.ProofEngine.verifyCredential(candidate.credential);
      verifiedMap[candidate.talentId] = res;
      appApi.showToast(
        res.valid
          ? `Verified ${candidate.talentId} (${candidate.verificationCode})`
          : `Verification mismatch on ${candidate.talentId}`,
        res.valid ? 'success' : 'danger'
      );
      render();
    }

    function filterAndSort(pool) {
      const q = searchQuery.trim().toLowerCase();
      const filtered = pool.filter((c) => {
        if (roleFilter !== 'all' && c.targetRoleId !== roleFilter) return false;
        if (c.overallScore < minScoreFilter) return false;
        if (skillFocusFilter !== 'all' && (c.skills[skillFocusFilter] || 0) < 75) return false;
        if (shortlistOnly && !shortlistedIds.includes(c.talentId)) return false;
        if (q) {
          const hay = `${c.talentId} ${c.verificationCode} ${c.blindTag}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      filtered.sort((a, b) => {
        if (sortBy === 'growth') return b.growthDelta - a.growthDelta || b.overallScore - a.overallScore;
        if (sortBy === 'integrity') return b.integrityScore - a.integrityScore || b.overallScore - a.overallScore;
        return b.overallScore - a.overallScore || b.growthDelta - a.growthDelta;
      });

      return filtered;
    }

    function render() {
      const profile = appApi.getProfile();
      const savedRole = appApi.loadStorage('skillpramaan_role_v1') || 'jr_fullstack';
      const pool = SP.MockTalent.getTalentPool(profile, savedRole);
      const filtered = filterAndSort(pool);

      let selected = filtered.find((c) => c.talentId === selectedTalentId) || filtered[0] || pool[0];
      if (selected) selectedTalentId = selected.talentId;

      const roleOptionsHtml = SP.JOB_ROLES
        .map((r) => `<option value="${escapeHtml(r.id)}" ${roleFilter === r.id ? 'selected' : ''}>${escapeHtml(r.title)}</option>`)
        .join('');

      const candidateCardsHtml = filtered.length
        ? filtered
            .map((c) => {
              const roleMeta = SP.JOB_ROLES.find((r) => r.id === c.targetRoleId);
              const isSelected = selected && c.talentId === selected.talentId;
              const isShortlisted = shortlistedIds.includes(c.talentId);
              return `
                <div class="candidate-card ${isSelected ? 'selected' : ''} ${c.isCurrentUser ? 'candidate-self' : ''}" data-talent-id="${escapeHtml(c.talentId)}">
                  <div class="row-between">
                    <div class="row-wrap">
                      <strong class="small">${escapeHtml(c.talentId)}</strong>
                      ${c.isCurrentUser ? '<span class="badge badge-primary">You (Live Session)</span>' : ''}
                      <span class="badge badge-success">+${c.growthDelta} pts growth</span>
                    </div>
                    <strong class="small" style="color:var(--primary);">${c.overallScore}/100</strong>
                  </div>

                  <div class="xs muted">${escapeHtml(c.blindTag)} · Target: ${escapeHtml(roleMeta ? roleMeta.title : c.targetRoleId)}</div>

                  <div class="row-wrap xs">
                    <span class="badge">JS ${c.skills.js_debug}</span>
                    <span class="badge">SQL ${c.skills.data_sql}</span>
                    <span class="badge">UI ${c.skills.ui_fix}</span>
                    <span class="badge">Sys ${c.skills.sys_logic}</span>
                    <span class="badge badge-success">Integrity ${c.integrityScore}%</span>
                  </div>

                  <div class="row-between" style="padding-top:4px;">
                    <button type="button" class="btn btn-sm btn-inspect-cand" data-talent-id="${escapeHtml(c.talentId)}">
                      ${isSelected ? 'Viewing Timeline' : 'Inspect Growth →'}
                    </button>
                    <button type="button" class="btn btn-sm ${isShortlisted ? 'btn-success' : ''} btn-shortlist-cand" data-talent-id="${escapeHtml(c.talentId)}">
                      ${isShortlisted ? 'Shortlisted ✓' : '+ Shortlist'}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')
        : `
          <div class="card-muted stack-sm">
            <strong class="small">No candidates match those filters.</strong>
            <p class="xs muted">Try lowering the minimum score or clearing the search filter.</p>
            <button type="button" id="btn-reset-recruiter-filters" class="btn btn-sm" style="width:fit-content;">Reset Filters</button>
          </div>
        `;

      let detailHtml = '';
      if (selected) {
        const roleMeta = SP.JOB_ROLES.find((r) => r.id === selected.targetRoleId);
        const isShortlisted = shortlistedIds.includes(selected.talentId);
        const verifyState = verifiedMap[selected.talentId];

        const milestoneRows = selected.timeline
          .slice()
          .reverse()
          .map((m) => `
            <div class="milestone-item">
              <div class="row-between">
                <span class="badge badge-primary">${escapeHtml(m.week)}</span>
                <strong class="xs">Overall: ${m.overall}/100</strong>
              </div>
              <p class="xs muted">${escapeHtml(m.milestone)}</p>
            </div>
          `)
          .join('');

        detailHtml = `
          <div class="card stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:3px;">
                <div class="row-wrap">
                  <span class="eyebrow">Blind Candidate Deep-Dive</span>
                  ${selected.isCurrentUser ? '<span class="badge badge-success">Your Live Profile</span>' : ''}
                </div>
                <h3>${escapeHtml(selected.talentId)}</h3>
                <span class="xs muted">
                  ${escapeHtml(selected.blindTag)} · ${escapeHtml(roleMeta ? roleMeta.title : '')}
                </span>
              </div>
              <button type="button" id="btn-detail-shortlist" class="btn btn-sm ${isShortlisted ? 'btn-success' : 'btn-primary'}" data-talent-id="${escapeHtml(selected.talentId)}">
                ${isShortlisted ? 'Shortlisted for Interview ✓' : 'Shortlist Candidate'}
              </button>
            </div>

            <!-- Skill Growth Timeline SVG -->
            <div class="card-muted stack-sm">
              <div class="row-between">
                <strong class="small">Visual Skill Growth Timeline (${selected.weeksActive} Weeks)</strong>
                <label class="xs" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                  <input type="checkbox" id="toggle-skill-lines" ${showSkillBreakdownLines ? 'checked' : ''} />
                  Show all 4 skill tracks
                </label>
              </div>
              ${renderGrowthTimelineSvg(selected.timeline, showSkillBreakdownLines)}
              <div class="row-wrap xs muted" style="justify-content:center;">
                <span class="legend-chip"><span class="legend-swatch" style="background:#4338ca;"></span>Overall</span>
                ${showSkillBreakdownLines ? `
                  <span class="legend-chip"><span class="legend-swatch" style="background:#0284c7;"></span>JS</span>
                  <span class="legend-chip"><span class="legend-swatch" style="background:#059669;"></span>SQL</span>
                  <span class="legend-chip"><span class="legend-swatch" style="background:#d97706;"></span>UI</span>
                  <span class="legend-chip"><span class="legend-swatch" style="background:#7c3aed;"></span>System</span>
                ` : ''}
              </div>
            </div>

            <!-- Credential Quick-Verify inside Recruiter Inspector -->
            <div class="card-muted row-between">
              <div class="stack-sm" style="gap:2px;">
                <span class="xs muted">Blind Proof Code: <strong>${escapeHtml(selected.verificationCode)}</strong></span>
                <span class="xs ${verifyState && verifyState.valid ? 'badge-success' : ''}">
                  ${verifyState && verifyState.valid
                    ? 'SHA-256 Signature Verified Authentic'
                    : `College & Marks Hidden · Integrity ${selected.integrityScore}%`}
                </span>
              </div>
              <button type="button" id="btn-recruiter-verify" class="btn btn-sm">
                ${verifyState && verifyState.valid ? 'Verified ✓' : 'Verify Proof Hash'}
              </button>
            </div>

            <div class="stack-sm">
              <strong class="small">Verified Weekly Learning Milestones</strong>
              <div class="milestone-list">${milestoneRows}</div>
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="stack-lg">
          <!-- Recruiter Header & Bias-Free Banner -->
          <div class="card stack-md">
            <div class="row-between">
              <div>
                <span class="eyebrow">Tab 4 · Bias-Free Recruiter Discovery</span>
                <h2 style="margin-top:6px;">Discover Talent by Proven Skills &amp; Growth Velocity</h2>
              </div>
              <div class="row-wrap">
                <span class="badge badge-success">Zero College / CGPA Filters</span>
                <span class="badge badge-primary">Shortlisted: ${shortlistedIds.length}</span>
              </div>
            </div>

            <!-- Filter Bar -->
            <div class="recruiter-filters-grid">
              <div class="stack-sm">
                <label for="rec-search" class="xs" style="font-weight:700;">Search Talent ID / Proof Code</label>
                <input id="rec-search" type="search" class="text-input" placeholder="e.g. SP-IND-94B2 or PRAMAAN" value="${escapeHtml(searchQuery)}" />
              </div>
              <div class="stack-sm">
                <label for="rec-role" class="xs" style="font-weight:700;">Target Role</label>
                <select id="rec-role" class="select-input">
                  <option value="all" ${roleFilter === 'all' ? 'selected' : ''}>All Job Roles</option>
                  ${roleOptionsHtml}
                </select>
              </div>
              <div class="stack-sm">
                <label for="rec-skill" class="xs" style="font-weight:700;">Skill Specialty (&gt;= 75)</label>
                <select id="rec-skill" class="select-input">
                  <option value="all" ${skillFocusFilter === 'all' ? 'selected' : ''}>All Verified Skills</option>
                  <option value="js_debug" ${skillFocusFilter === 'js_debug' ? 'selected' : ''}>JS &amp; Logic Debugging (75+)</option>
                  <option value="data_sql" ${skillFocusFilter === 'data_sql' ? 'selected' : ''}>Data &amp; SQL Thinking (75+)</option>
                  <option value="ui_fix" ${skillFocusFilter === 'ui_fix' ? 'selected' : ''}>UI &amp; Accessibility (75+)</option>
                  <option value="sys_logic" ${skillFocusFilter === 'sys_logic' ? 'selected' : ''}>System &amp; Edge Cases (75+)</option>
                </select>
              </div>
              <div class="stack-sm">
                <label for="rec-min-score" class="xs" style="font-weight:700;">Minimum Overall Score</label>
                <select id="rec-min-score" class="select-input">
                  <option value="0" ${minScoreFilter === 0 ? 'selected' : ''}>Any Score</option>
                  <option value="65" ${minScoreFilter === 65 ? 'selected' : ''}>65+ (Applied Builder)</option>
                  <option value="75" ${minScoreFilter === 75 ? 'selected' : ''}>75+ (Strong)</option>
                  <option value="80" ${minScoreFilter === 80 ? 'selected' : ''}>80+ (Production Ready)</option>
                </select>
              </div>
              <div class="stack-sm">
                <label for="rec-sort" class="xs" style="font-weight:700;">Rank Candidates By</label>
                <select id="rec-sort" class="select-input">
                  <option value="score" ${sortBy === 'score' ? 'selected' : ''}>Highest Proven Score</option>
                  <option value="growth" ${sortBy === 'growth' ? 'selected' : ''}>Fastest Growth Velocity</option>
                  <option value="integrity" ${sortBy === 'integrity' ? 'selected' : ''}>Highest Integrity %</option>
                </select>
              </div>
            </div>

            <div class="row-between">
              <span class="xs muted">Showing <strong>${filtered.length}</strong> of ${pool.length} blind-verified profiles</span>
              <div class="row-wrap">
                <button type="button" id="btn-shortlist-filter" class="btn btn-sm ${shortlistOnly ? 'btn-primary' : ''}">
                  ${shortlistOnly ? `Showing Shortlisted (${shortlistedIds.length})` : `Shortlisted Only (${shortlistedIds.length})`}
                </button>
                <button type="button" id="btn-clear-filters" class="btn btn-sm btn-ghost">Reset</button>
              </div>
            </div>
          </div>

          <!-- Split Discovery List + Visual Timeline Inspector -->
          <div class="recruiter-split">
            <div class="stack-sm">${candidateCardsHtml}</div>
            <div>${detailHtml}</div>
          </div>
        </div>
      `;

      // Bind filter controls
      container.querySelector('#rec-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const el = container.querySelector('#rec-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });

      container.querySelector('#rec-role').addEventListener('change', (e) => {
        roleFilter = e.target.value;
        render();
      });

      container.querySelector('#rec-skill').addEventListener('change', (e) => {
        skillFocusFilter = e.target.value;
        render();
      });

      container.querySelector('#rec-min-score').addEventListener('change', (e) => {
        minScoreFilter = Number(e.target.value);
        render();
      });

      container.querySelector('#rec-sort').addEventListener('change', (e) => {
        sortBy = e.target.value;
        render();
      });

      container.querySelector('#btn-shortlist-filter').addEventListener('click', () => {
        shortlistOnly = !shortlistOnly;
        render();
      });

      const resetFn = () => {
        roleFilter = 'all';
        minScoreFilter = 0;
        skillFocusFilter = 'all';
        sortBy = 'score';
        shortlistOnly = false;
        searchQuery = '';
        render();
      };
      container.querySelector('#btn-clear-filters').addEventListener('click', resetFn);
      const emptyReset = container.querySelector('#btn-reset-recruiter-filters');
      if (emptyReset) emptyReset.addEventListener('click', resetFn);

      // Candidate selection & shortlist buttons
      container.querySelectorAll('.btn-inspect-cand').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedTalentId = btn.dataset.talentId;
          render();
        });
      });

      container.querySelectorAll('.btn-shortlist-cand').forEach((btn) => {
        btn.addEventListener('click', () => toggleShortlist(btn.dataset.talentId));
      });

      const detailShort = container.querySelector('#btn-detail-shortlist');
      if (detailShort) {
        detailShort.addEventListener('click', () => toggleShortlist(detailShort.dataset.talentId));
      }

      const toggleLines = container.querySelector('#toggle-skill-lines');
      if (toggleLines) {
        toggleLines.addEventListener('change', (e) => {
          showSkillBreakdownLines = e.target.checked;
          render();
        });
      }

      const recVerify = container.querySelector('#btn-recruiter-verify');
      if (recVerify && selected) {
        recVerify.addEventListener('click', () => verifyCandidateCard(selected));
      }
    }

    return { render };
  }

  SP.createRecruiterView = createRecruiterView;
})(window);
