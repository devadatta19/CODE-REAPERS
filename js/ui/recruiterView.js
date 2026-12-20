(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const SHORTLIST_KEY = 'skillpramaan_shortlist_v1';
  const TRACK_COLORS = ['#0284c7', '#059669', '#d97706', '#7c3aed'];

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderGrowthTimelineSvg(timeline, skillKeys, showSkillLines, isDark) {
    if (!timeline || !timeline.length) return '';

    const w = 520;
    const h = 230;
    const padL = 42;
    const padR = 24;
    const padT = 22;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const axisLabelColor = isDark ? '#cbd5e1' : '#64748b';
    const weekColor = isDark ? '#e2e8f0' : '#334155';
    const pointLabelColor = isDark ? '#f8fafc' : '#1e1b4b';
    const mainLineColor = isDark ? '#818cf8' : '#4338ca';

    const count = timeline.length;
    function xAt(idx) {
      if (count === 1) return padL + plotW / 2;
      return padL + (idx / (count - 1)) * plotW;
    }
    function yAt(score) {
      const clamped = Math.max(0, Math.min(100, Number(score) || 0));
      return padT + (1 - clamped / 100) * plotH;
    }

    const gridLines = [25, 50, 75, 100]
      .map((val) => {
        const y = yAt(val).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="${gridColor}" stroke-width="1" />
          <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="10.5" fill="${axisLabelColor}">${val}</text>
        `;
      })
      .join('');

    const xLabels = timeline
      .map((pt, idx) => {
        const x = xAt(idx).toFixed(1);
        return `<text x="${x}" y="${h - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="${weekColor}">${escapeHtml(pt.week)}</text>`;
      })
      .join('');

    function polylineFor(key, color, width, dash) {
      const pts = timeline
        .map((pt, idx) => `${xAt(idx).toFixed(1)},${yAt(pt[key] !== undefined ? pt[key] : pt.overall).toFixed(1)}`)
        .join(' ');
      return `<polyline fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" stroke-linejoin="round" points="${pts}" />`;
    }

    const areaPoints = [
      `${xAt(0).toFixed(1)},${yAt(0).toFixed(1)}`,
      ...timeline.map((pt, idx) => `${xAt(idx).toFixed(1)},${yAt(pt.overall).toFixed(1)}`),
      `${xAt(count - 1).toFixed(1)},${yAt(0).toFixed(1)}`
    ].join(' ');

    const subLines = showSkillLines
      ? skillKeys.map((k, idx) => polylineFor(k, TRACK_COLORS[idx % TRACK_COLORS.length], 1.6, '4 3')).join('')
      : '';

    const overallLine = polylineFor('overall', mainLineColor, 3, '');

    const dotsAndLabels = timeline
      .map((pt, idx) => {
        const x = xAt(idx).toFixed(1);
        const y = yAt(pt.overall).toFixed(1);
        const labelY = Math.max(14, Number(y) - 9);
        return `
          <circle cx="${x}" cy="${y}" r="5" fill="${mainLineColor}" stroke="#ffffff" stroke-width="2" />
          <text x="${x}" y="${labelY}" text-anchor="middle" font-size="11" font-weight="800" fill="${pointLabelColor}">${pt.overall}</text>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" class="timeline-svg" role="img" aria-label="Candidate skill growth timeline chart">
        ${gridLines}
        <polygon points="${areaPoints}" fill="rgba(99, 102, 241, 0.14)" />
        ${subLines}
        ${overallLine}
        ${dotsAndLabels}
        ${xLabels}
      </svg>
    `;
  }

  function createRecruiterView(container, appApi) {
    let viewMode = 'cards'; // 'cards' | 'leaderboard'
    let pathFilter = 'all'; // 'all' | 'nocode' | 'coding'
    let roleFilter = 'all';
    let minScoreFilter = 0;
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
        appApi.showToast(`Removed ${talentId} from shortlist.`, 'info');
      } else {
        shortlistedIds.push(talentId);
        appApi.showToast(`Shortlisted ${talentId} for blind interview!`, 'success');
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
        if (pathFilter !== 'all' && c.pathId !== pathFilter) return false;
        if (roleFilter !== 'all' && c.targetRoleId !== roleFilter) return false;
        if (c.overallScore < minScoreFilter) return false;
        if (shortlistOnly && !shortlistedIds.includes(c.talentId)) return false;
        if (q) {
          const projStr = (c.provenProjects || []).join(' ');
          const hay = `${c.talentId} ${c.verificationCode} ${c.blindTag} ${projStr}`.toLowerCase();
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
      const savedRole = appApi.loadStorage('skillpramaan_role_v1') || '';
      const pool = SP.MockTalent.getTalentPool(profile, savedRole);
      const filtered = filterAndSort(pool);

      let selected = filtered.find((c) => c.talentId === selectedTalentId) || filtered[0] || pool[0];
      if (selected) selectedTalentId = selected.talentId;

      const roleOptionsHtml = SP.JOB_ROLES
        .filter((r) => pathFilter === 'all' || r.path === pathFilter)
        .map((r) => `<option value="${escapeHtml(r.id)}" ${roleFilter === r.id ? 'selected' : ''}>${escapeHtml(r.title)}</option>`)
        .join('');

      const candidateCardsHtml = filtered.length
        ? filtered
            .map((c) => {
              const roleMeta = SP.JOB_ROLES.find((r) => r.id === c.targetRoleId);
              const isSelected = selected && c.talentId === selected.talentId;
              const isShortlisted = shortlistedIds.includes(c.talentId);
              const skillBadges = Object.keys(c.skills)
                .map((k) => {
                  const meta = SP.TRACK_META[k];
                  return `<span class="badge">${escapeHtml(meta ? meta.shortName : k)} ${c.skills[k]}</span>`;
                })
                .join('');

              const initials = escapeHtml(c.talentId.slice(-2));
              return `
                <div class="candidate-card ${isSelected ? 'selected' : ''} ${c.isCurrentUser ? 'candidate-self' : ''}" data-talent-id="${escapeHtml(c.talentId)}">
                  <div class="row-between">
                    <div class="row-wrap">
                      <span class="cand-avatar" aria-hidden="true">${initials}</span>
                      <strong class="small">${escapeHtml(c.talentId)}</strong>
                      <span class="badge ${c.pathId === 'nocode' ? 'badge-success' : 'badge-primary'}">
                        ${c.pathId === 'nocode' ? 'Non-Coding IT' : 'Coding Tech'}
                      </span>
                      ${c.isCurrentUser ? '<span class="badge badge-warning">You</span>' : ''}
                    </div>
                    <strong class="small" style="color:var(--primary);">${c.overallScore}/100</strong>
                  </div>

                  <div class="xs muted">${escapeHtml(c.blindTag)} · ${escapeHtml(roleMeta ? roleMeta.title : '')}</div>

                  <div class="row-wrap xs">
                    ${skillBadges}
                    <span class="badge badge-success">+${c.growthDelta} pts growth</span>
                  </div>

                  <div class="row-between" style="padding-top:4px;">
                    <button type="button" class="btn btn-sm btn-inspect-cand" data-talent-id="${escapeHtml(c.talentId)}">
                      ${isSelected ? 'Viewing Timeline' : 'View Growth & Projects →'}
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
            <button type="button" id="btn-reset-recruiter-filters" class="btn btn-sm" style="width:fit-content;">Reset Filters</button>
          </div>
        `;

      const leaderboardHtml = `
        <div class="card stack-md">
          <div class="row-between">
            <h3>Blind Performance Leaderboard</h3>
            <span class="xs muted">Ranked purely by verified score &amp; weekly growth (zero college bias)</span>
          </div>
          <div class="data-table-wrap">
            <table class="data-table leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Blind Talent ID</th>
                  <th>Career Path</th>
                  <th>Score</th>
                  <th>Growth</th>
                  <th>Integrity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((c, idx) => `
                  <tr class="${c.isCurrentUser ? 'leaderboard-self-row' : ''}">
                    <td><strong>#${idx + 1}</strong></td>
                    <td><strong>${escapeHtml(c.talentId)}</strong>${c.isCurrentUser ? ' <span class="badge badge-warning">You</span>' : ''}</td>
                    <td>${c.pathId === 'nocode' ? 'Non-Coding IT' : 'Coding Tech'}</td>
                    <td><strong>${c.overallScore}/100</strong></td>
                    <td><span class="badge badge-success">+${c.growthDelta} pts</span></td>
                    <td>${c.integrityScore}%</td>
                    <td>
                      <button type="button" class="btn btn-sm btn-inspect-lb" data-talent-id="${escapeHtml(c.talentId)}">View Timeline</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      let detailHtml = '';
      if (selected) {
        const roleMeta = SP.JOB_ROLES.find((r) => r.id === selected.targetRoleId);
        const isShortlisted = shortlistedIds.includes(selected.talentId);
        const verifyState = verifiedMap[selected.talentId];
        const skillKeys = Object.keys(selected.skills);

        const legendHtml = skillKeys
          .map((k, idx) => {
            const meta = SP.TRACK_META[k];
            return `<span class="legend-chip"><span class="legend-swatch" style="background:${TRACK_COLORS[idx % TRACK_COLORS.length]};"></span>${escapeHtml(meta ? meta.shortName : k)}</span>`;
          })
          .join('');

        const projectsHtml = (selected.provenProjects || []).length
          ? `<div class="row-wrap">${selected.provenProjects.map((p) => `<span class="badge badge-primary">${escapeHtml(p)}</span>`).join('')}</div>`
          : `<span class="xs muted">No verified tasks recorded yet.</span>`;

        const milestoneRows = selected.timeline
          .slice()
          .reverse()
          .map((m) => `
            <div class="milestone-item">
              <div class="row-between">
                <span class="badge badge-primary">${escapeHtml(m.week)}</span>
                <strong class="xs">Score: ${m.overall}/100</strong>
              </div>
              <p class="xs muted">${escapeHtml(m.milestone)}</p>
            </div>
          `)
          .join('');

        const isDark = typeof appApi.isDarkActive === 'function' ? appApi.isDarkActive() : false;
        detailHtml = `
          <div class="card stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:3px;">
                <div class="row-wrap">
                  <span class="eyebrow">Candidate Deep-Dive</span>
                  <span class="badge ${selected.pathId === 'nocode' ? 'badge-success' : 'badge-primary'}">
                    ${selected.pathId === 'nocode' ? 'Non-Coding IT' : 'Coding Tech'}
                  </span>
                </div>
                <h3>${escapeHtml(selected.talentId)}</h3>
                <span class="xs muted">${escapeHtml(selected.blindTag)} · ${escapeHtml(roleMeta ? roleMeta.title : '')}</span>
              </div>
              <button type="button" id="btn-detail-shortlist" class="btn btn-sm ${isShortlisted ? 'btn-success' : 'btn-primary'}" data-talent-id="${escapeHtml(selected.talentId)}">
                ${isShortlisted ? 'Shortlisted ✓' : 'Shortlist Candidate'}
              </button>
            </div>

            <div class="card-muted stack-sm">
              <div class="row-between">
                <strong class="small">Skill Growth Timeline (${selected.weeksActive} Weeks)</strong>
                <label class="xs" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                  <input type="checkbox" id="toggle-skill-lines" ${showSkillBreakdownLines ? 'checked' : ''} />
                  Show all 4 skills
                </label>
              </div>
              ${renderGrowthTimelineSvg(selected.timeline, skillKeys, showSkillBreakdownLines, isDark)}
              <div class="row-wrap xs muted" style="justify-content:center;">
                <span class="legend-chip"><span class="legend-swatch" style="background:#4338ca;"></span>Overall</span>
                ${showSkillBreakdownLines ? legendHtml : ''}
              </div>
            </div>

            <div class="stack-sm">
              <strong class="small">Verified Real-World Projects &amp; Tasks</strong>
              ${projectsHtml}
            </div>

            <div class="card-muted row-between">
              <div class="stack-sm" style="gap:2px;">
                <span class="xs muted">Proof Code: <strong>${escapeHtml(selected.verificationCode)}</strong></span>
                <span class="xs">
                  ${verifyState && verifyState.valid
                    ? 'SHA-256 Signature Verified Authentic'
                    : `College & Marks Hidden · Integrity ${selected.integrityScore}%`}
                </span>
              </div>
              <button type="button" id="btn-recruiter-verify" class="btn btn-sm">
                ${verifyState && verifyState.valid ? 'Verified ✓' : 'Verify Proof'}
              </button>
            </div>

            <div class="stack-sm">
              <strong class="small">Weekly Progress Milestones</strong>
              <div class="milestone-list">${milestoneRows}</div>
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="stack-lg">
          <div class="card stack-md">
            <div class="row-between">
              <div>
                <span class="eyebrow">Step 4 · Recruiter Discovery</span>
                <h2 style="margin-top:6px;">Find Talent by Proven Skills (Coding &amp; Non-Coding)</h2>
              </div>
              <div class="row-wrap">
                <span class="badge badge-success">Zero College / CGPA Filters</span>
                <button type="button" id="btn-view-cards" class="btn btn-sm ${viewMode === 'cards' ? 'btn-primary' : ''}">Candidate Cards</button>
                <button type="button" id="btn-view-lb" class="btn btn-sm ${viewMode === 'leaderboard' ? 'btn-primary' : ''}">Leaderboard</button>
              </div>
            </div>

            <div class="row-wrap" style="padding-bottom:4px;">
              <button type="button" class="btn btn-sm ${pathFilter === 'all' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="all">All Paths</button>
              <button type="button" class="btn btn-sm ${pathFilter === 'nocode' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="nocode">🛠️ Non-Coding IT</button>
              <button type="button" class="btn btn-sm ${pathFilter === 'coding' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="coding">💻 Coding Tech</button>
            </div>

            <div class="recruiter-filters-grid">
              <div class="stack-sm">
                <label for="rec-search" class="xs" style="font-weight:700;">Search ID / Project / Code</label>
                <input id="rec-search" type="search" class="text-input" placeholder="e.g. Helpdesk, SQL, SP-IND" value="${escapeHtml(searchQuery)}" />
              </div>
              <div class="stack-sm">
                <label for="rec-role" class="xs" style="font-weight:700;">Target Role</label>
                <select id="rec-role" class="select-input">
                  <option value="all" ${roleFilter === 'all' ? 'selected' : ''}>All Job Roles</option>
                  ${roleOptionsHtml}
                </select>
              </div>
              <div class="stack-sm">
                <label for="rec-min-score" class="xs" style="font-weight:700;">Minimum Score</label>
                <select id="rec-min-score" class="select-input">
                  <option value="0" ${minScoreFilter === 0 ? 'selected' : ''}>Any Score</option>
                  <option value="65" ${minScoreFilter === 65 ? 'selected' : ''}>65+ (Job-Ready)</option>
                  <option value="75" ${minScoreFilter === 75 ? 'selected' : ''}>75+ (Strong)</option>
                  <option value="80" ${minScoreFilter === 80 ? 'selected' : ''}>80+ (Pro Ready)</option>
                </select>
              </div>
              <div class="stack-sm">
                <label for="rec-sort" class="xs" style="font-weight:700;">Sort By</label>
                <select id="rec-sort" class="select-input">
                  <option value="score" ${sortBy === 'score' ? 'selected' : ''}>Highest Proven Score</option>
                  <option value="growth" ${sortBy === 'growth' ? 'selected' : ''}>Fastest Growth</option>
                  <option value="integrity" ${sortBy === 'integrity' ? 'selected' : ''}>Highest Integrity %</option>
                </select>
              </div>
            </div>

            <div class="row-between">
              <span class="xs muted">Showing <strong>${filtered.length}</strong> of ${pool.length} blind-verified profiles</span>
              <div class="row-wrap">
                <button type="button" id="btn-shortlist-filter" class="btn btn-sm ${shortlistOnly ? 'btn-primary' : ''}">
                  ${shortlistOnly ? `Shortlisted Only (${shortlistedIds.length})` : `Shortlisted (${shortlistedIds.length})`}
                </button>
                <button type="button" id="btn-clear-filters" class="btn btn-sm btn-ghost">Reset</button>
              </div>
            </div>
          </div>

          ${viewMode === 'leaderboard' ? leaderboardHtml : ''}

          <div class="recruiter-split">
            <div class="stack-sm">${candidateCardsHtml}</div>
            <div>${detailHtml}</div>
          </div>
        </div>
      `;

      container.querySelector('#btn-view-cards').addEventListener('click', () => {
        viewMode = 'cards';
        render();
      });
      container.querySelector('#btn-view-lb').addEventListener('click', () => {
        viewMode = 'leaderboard';
        render();
      });

      container.querySelector('#rec-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const el = container.querySelector('#rec-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });

      container.querySelectorAll('.btn-rec-path-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          pathFilter = btn.dataset.path;
          roleFilter = 'all';
          render();
        });
      });

      container.querySelector('#rec-role').addEventListener('change', (e) => {
        roleFilter = e.target.value;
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
        pathFilter = 'all';
        roleFilter = 'all';
        minScoreFilter = 0;
        sortBy = 'score';
        shortlistOnly = false;
        searchQuery = '';
        render();
      };
      container.querySelector('#btn-clear-filters').addEventListener('click', resetFn);
      const emptyReset = container.querySelector('#btn-reset-recruiter-filters');
      if (emptyReset) emptyReset.addEventListener('click', resetFn);

      container.querySelectorAll('.btn-inspect-cand, .btn-inspect-lb').forEach((btn) => {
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
