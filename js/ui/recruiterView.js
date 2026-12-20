(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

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
    function xAt(idx) { return count === 1 ? padL + plotW / 2 : padL + (idx / (count - 1)) * plotW; }
    function yAt(score) { return padT + (1 - Math.max(0, Math.min(100, Number(score) || 0)) / 100) * plotH; }

    const gridLines = [25, 50, 75, 100].map((val) => {
      const y = yAt(val).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="${gridColor}" stroke-width="1" /><text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="10.5" fill="${axisLabelColor}">${val}</text>`;
    }).join('');

    const xLabels = timeline.map((pt, idx) => `<text x="${xAt(idx).toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="${weekColor}">${escapeHtml(pt.week)}</text>`).join('');

    function polylineFor(key, color, width, dash) {
      const pts = timeline.map((pt, idx) => `${xAt(idx).toFixed(1)},${yAt(pt[key] !== undefined ? pt[key] : pt.overall).toFixed(1)}`).join(' ');
      return `<polyline fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" stroke-linejoin="round" points="${pts}" />`;
    }

    const areaPoints = [
      `${xAt(0).toFixed(1)},${yAt(0).toFixed(1)}`,
      ...timeline.map((pt, idx) => `${xAt(idx).toFixed(1)},${yAt(pt.overall).toFixed(1)}`),
      `${xAt(count - 1).toFixed(1)},${yAt(0).toFixed(1)}`
    ].join(' ');

    const subLines = showSkillLines ? skillKeys.map((k, idx) => polylineFor(k, TRACK_COLORS[idx % TRACK_COLORS.length], 1.6, '4 3')).join('') : '';
    const overallLine = polylineFor('overall', mainLineColor, 3, '');

    const dotsAndLabels = timeline.map((pt, idx) => {
      const x = xAt(idx).toFixed(1);
      const y = yAt(pt.overall).toFixed(1);
      return `<circle cx="${x}" cy="${y}" r="5" fill="${mainLineColor}" stroke="#ffffff" stroke-width="2" /><text x="${x}" y="${Math.max(14, Number(y) - 9)}" text-anchor="middle" font-size="11" font-weight="800" fill="${pointLabelColor}">${pt.overall}</text>`;
    }).join('');

    return `<svg viewBox="0 0 ${w} ${h}" class="timeline-svg" role="img" aria-label="Skill improvement over time">${gridLines}<polygon points="${areaPoints}" fill="rgba(99, 102, 241, 0.14)" />${subLines}${overallLine}${dotsAndLabels}${xLabels}</svg>`;
  }

  function createRecruiterView(container, appApi) {
    let viewMode = 'cards'; // 'cards' | 'leaderboard'
    let pathFilter = 'all';
    let sortBy = 'score';
    let leaderboardMetric = 'overall';
    let searchQuery = '';
    let selectedTalentId = '';
    let showSkillBreakdownLines = false;
    let verifiedMap = {};

    function getShortlist() {
      const list = appApi.getAccountPref('shortlistedIds', []);
      return Array.isArray(list) ? list : [];
    }

    function toggleShortlist(talentId) {
      const list = getShortlist().slice();
      const idx = list.indexOf(talentId);
      if (idx >= 0) {
        list.splice(idx, 1);
        appApi.showToast(`Removed ${talentId} from saved list.`, 'info');
      } else {
        list.push(talentId);
        appApi.showToast(`Saved ${talentId} for interview!`, 'success');
      }
      appApi.setAccountPref('shortlistedIds', list);
      render();
    }

    async function verifyCandidateCard(candidate) {
      if (!candidate || !candidate.credential || !SP.ProofEngine) return;
      const res = await SP.ProofEngine.verifyCredential(candidate.credential);
      verifiedMap[candidate.talentId] = res;
      appApi.showToast(
        res.valid ? '✓ Card verified genuine!' : 'Warning: Card mismatch!',
        res.valid ? 'success' : 'danger'
      );
      render();
    }

    function filterAndSort(pool) {
      const q = searchQuery.trim().toLowerCase();
      const filtered = pool.filter((c) => {
        if (pathFilter !== 'all' && c.pathId !== pathFilter) return false;
        if (q) {
          const projStr = (c.provenProjects || []).join(' ');
          const hay = `${c.talentId} ${c.blindTag} ${c.streamLabel || ''} ${projStr}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      filtered.sort((a, b) => {
        if (sortBy === 'growth') return b.growthDelta - a.growthDelta || b.overallScore - a.overallScore;
        return b.overallScore - a.overallScore || b.growthDelta - a.growthDelta;
      });

      return filtered;
    }

    function buildLeaderboardRows(pool) {
      const metric = leaderboardMetric;
      let rows = pool.slice();
      if (metric !== 'overall' && metric !== 'growth') {
        rows = rows.filter((c) => c.skills && typeof c.skills[metric] === 'number');
        rows.sort((a, b) => b.skills[metric] - a.skills[metric] || b.overallScore - a.overallScore);
      } else if (metric === 'growth') {
        rows.sort((a, b) => b.growthDelta - a.growthDelta || b.overallScore - a.overallScore);
      } else {
        rows.sort((a, b) => b.overallScore - a.overallScore || b.growthDelta - a.growthDelta);
      }
      return rows;
    }

    function topStrengthFor(c) {
      const keys = Object.keys(c.skills || {});
      if (!keys.length) return '';
      const bestKey = keys.slice().sort((a, b) => c.skills[b] - c.skills[a])[0];
      const meta = SP.TRACK_META[bestKey];
      return `${meta ? meta.shortName : bestKey} (${c.skills[bestKey]})`;
    }

    function render() {
      const profile = appApi.getProfile();
      const activeAcc = appApi.getActiveAccount();
      const historyLog = appApi.getHistoryLog();
      const savedRole = appApi.getAccountPref('selectedRoleId', '');
      const shortlistedIds = getShortlist();

      const pool = SP.MockTalent.getTalentPool(profile, savedRole, historyLog, activeAcc);
      const filtered = filterAndSort(pool);
      const leaderboardRows = buildLeaderboardRows(filtered);

      let selected = filtered.find((c) => c.talentId === selectedTalentId) || filtered[0] || pool[0];
      if (selected) selectedTalentId = selected.talentId;

      const pathBadgeInfo = (pid) => {
        if (pid === 'iti_poly') return { label: '⚙️ ITI / Hardware', cls: 'badge-success' };
        if (pid === 'bcom') return { label: '📊 B.Com / Billing', cls: 'badge-warning' };
        if (pid === 'nocode') return { label: '🛠️ Office IT', cls: 'badge-primary' };
        return { label: '💻 Coding', cls: 'badge-primary' };
      };

      const candidateCardsHtml = filtered.length
        ? filtered.map((c) => {
            const isSelected = selected && c.talentId === selected.talentId;
            const isShortlisted = shortlistedIds.includes(c.talentId);
            const pb = pathBadgeInfo(c.pathId);
            const initials = escapeHtml(c.talentId.slice(-2));
            return `
              <div class="candidate-card ${isSelected ? 'selected' : ''} ${c.isCurrentUser ? 'candidate-self' : ''}">
                <div class="row-between">
                  <div class="row-wrap">
                    <span class="cand-avatar" aria-hidden="true">${initials}</span>
                    <div class="stack-sm" style="gap:2px;">
                      <strong class="small">${escapeHtml(c.talentId)}${c.isCurrentUser ? ' (You)' : ''}</strong>
                      <span class="xs muted">${escapeHtml(c.streamLabel || '')} · +${c.growthDelta} pts growth</span>
                    </div>
                  </div>
                  <div style="text-align:right;">
                    <strong style="color:var(--primary);font-size:1.1rem;">${c.overallScore}</strong><span class="xs muted">/100</span>
                  </div>
                </div>

                <div class="row-between">
                  <span class="badge ${pb.cls}">${pb.label}</span>
                  <div class="row-wrap">
                    <button type="button" class="btn btn-sm btn-inspect-cand" data-talent-id="${escapeHtml(c.talentId)}">
                      ${isSelected ? 'Viewing' : 'See Progress'}
                    </button>
                    <button type="button" class="btn btn-sm ${isShortlisted ? 'btn-success' : ''} btn-shortlist-cand" data-talent-id="${escapeHtml(c.talentId)}">
                      ${isShortlisted ? 'Saved ✓' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('')
        : `<div class="card-muted stack-sm"><strong class="small">No people found.</strong><button type="button" id="btn-reset-recruiter-filters" class="btn btn-sm" style="width:fit-content;">Show All</button></div>`;

      const skillMetricOpts = Object.keys(SP.TRACK_META)
        .map((k) => `<option value="${escapeHtml(k)}" ${leaderboardMetric === k ? 'selected' : ''}>Best at ${escapeHtml(SP.TRACK_META[k].shortName)}</option>`)
        .join('');

      const totalLb = leaderboardRows.length || 1;
      const leaderboardHtml = `
        <div class="card stack-md">
          <div class="row-between">
            <div>
              <h3>🏆 Top Performers</h3>
              <span class="xs muted">Ranked fairly by real skills—college &amp; marks hidden.</span>
            </div>
            <div style="min-width:210px;">
              <select id="lb-metric-select" class="select-input" aria-label="Choose skill to rank by" style="min-height:38px;">
                <option value="overall" ${leaderboardMetric === 'overall' ? 'selected' : ''}>Best Overall Score</option>
                <option value="growth" ${leaderboardMetric === 'growth' ? 'selected' : ''}>Most Improved (+pts)</option>
                ${skillMetricOpts}
              </select>
            </div>
          </div>
          <div class="data-table-wrap">
            <table class="data-table leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>ID</th>
                  <th>Field</th>
                  <th>Best Skill</th>
                  <th>Score</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${leaderboardRows.length ? leaderboardRows.map((c, idx) => {
                  const medal = idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`;
                  const pctTop = Math.max(5, Math.ceil(((idx + 1) / totalLb) * 100));
                  const metricVal = leaderboardMetric === 'overall' ? `${c.overallScore}/100` : leaderboardMetric === 'growth' ? `+${c.growthDelta} pts` : `${c.skills[leaderboardMetric]}/100`;
                  return `
                    <tr class="${c.isCurrentUser ? 'leaderboard-self-row' : ''}">
                      <td><strong>${medal}</strong></td>
                      <td><strong>${escapeHtml(c.talentId)}</strong>${c.isCurrentUser ? ' <span class="badge badge-warning">You</span>' : ''}</td>
                      <td>${escapeHtml(c.streamLabel || c.pathId)}</td>
                      <td><span class="badge badge-primary">${escapeHtml(topStrengthFor(c))}</span></td>
                      <td><strong>${escapeHtml(metricVal)}</strong> <span class="xs muted">(Top ${pctTop}%)</span></td>
                      <td><button type="button" class="btn btn-sm btn-inspect-lb" data-talent-id="${escapeHtml(c.talentId)}">View</button></td>
                    </tr>
                  `;
                }).join('') : `<tr><td colspan="6" class="muted">Select "All Categories" above to see everyone in this skill.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      `;

      let detailHtml = '';
      if (selected) {
        const isShortlisted = shortlistedIds.includes(selected.talentId);
        const verifyState = verifiedMap[selected.talentId];
        const skillKeys = Object.keys(selected.skills);
        const pb = pathBadgeInfo(selected.pathId);
        const isDark = typeof appApi.isDarkActive === 'function' ? appApi.isDarkActive() : false;

        const projectsHtml = (selected.provenProjects || []).length
          ? `<ul class="spec-list small">${selected.provenProjects.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`
          : `<span class="xs muted">Completed tasks will appear here.</span>`;

        const milestoneRows = selected.timeline
          .slice()
          .reverse()
          .map((m) => `
            <div class="milestone-item">
              <div class="row-between">
                <span class="badge badge-primary">${escapeHtml(m.week)}</span>
                <strong class="xs">${m.overall}/100</strong>
              </div>
              <p class="xs muted">${escapeHtml(m.milestone)}</p>
            </div>
          `)
          .join('');

        detailHtml = `
          <div class="card stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:3px;">
                <span class="badge ${pb.cls}" style="width:fit-content;">${pb.label}</span>
                <h3>${escapeHtml(selected.talentId)}</h3>
                <span class="xs muted">${escapeHtml(selected.blindTag)}</span>
              </div>
              <button type="button" id="btn-detail-shortlist" class="btn btn-sm ${isShortlisted ? 'btn-success' : 'btn-primary'}" data-talent-id="${escapeHtml(selected.talentId)}">
                ${isShortlisted ? 'Saved for Interview ✓' : 'Save for Interview'}
              </button>
            </div>

            <div class="card-muted stack-sm">
              <div class="row-between">
                <strong class="small">How Their Score Grew Over Time</strong>
                <label class="xs" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                  <input type="checkbox" id="toggle-skill-lines" ${showSkillBreakdownLines ? 'checked' : ''} />
                  Show each skill line
                </label>
              </div>
              ${renderGrowthTimelineSvg(selected.timeline, skillKeys, showSkillBreakdownLines, isDark)}
            </div>

            <div class="stack-sm">
              <strong class="small">Tasks They Completed</strong>
              ${projectsHtml}
            </div>

            <div class="card-muted row-between">
              <span class="xs">${verifyState && verifyState.valid ? '✓ Card Verified Genuine' : `Honest Test · ${selected.integrityScore}%`}</span>
              <button type="button" id="btn-recruiter-verify" class="btn btn-sm">${verifyState && verifyState.valid ? 'Verified ✓' : 'Verify Card'}</button>
            </div>

            <div class="stack-sm">
              <strong class="small">Step-by-Step History</strong>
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
                <h2>Find People by Real Skill</h2>
                <p class="small muted">College names and school marks are hidden—discover talent fairly across every stream.</p>
              </div>
              <div class="row-wrap">
                <button type="button" id="btn-view-cards" class="btn btn-sm ${viewMode === 'cards' ? 'btn-primary' : ''}">People List</button>
                <button type="button" id="btn-view-lb" class="btn btn-sm ${viewMode === 'leaderboard' ? 'btn-primary' : ''}">🏆 Top Performers</button>
              </div>
            </div>

            <div class="row-wrap">
              <button type="button" class="btn btn-sm ${pathFilter === 'all' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="all">All Categories</button>
              <button type="button" class="btn btn-sm ${pathFilter === 'iti_poly' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="iti_poly">⚙️ Hardware / ITI</button>
              <button type="button" class="btn btn-sm ${pathFilter === 'bcom' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="bcom">📊 Accounts / B.Com</button>
              <button type="button" class="btn btn-sm ${pathFilter === 'nocode' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="nocode">🛠️ Office IT</button>
              <button type="button" class="btn btn-sm ${pathFilter === 'coding' ? 'btn-primary' : ''} btn-rec-path-pill" data-path="coding">💻 Coding</button>
            </div>

            <div class="row-between">
              <input id="rec-search" type="search" class="text-input" style="max-width:340px;" placeholder="Search skill, stream, or ID..." value="${escapeHtml(searchQuery)}" />
              <div class="row-wrap">
                <select id="rec-sort" class="select-input" style="width:auto;min-height:42px;" aria-label="Sort list">
                  <option value="score" ${sortBy === 'score' ? 'selected' : ''}>Highest Score First</option>
                  <option value="growth" ${sortBy === 'growth' ? 'selected' : ''}>Most Improved First</option>
                </select>
                <span class="xs muted">${filtered.length} people · ${shortlistedIds.length} saved</span>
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

      container.querySelector('#btn-view-cards').addEventListener('click', () => { viewMode = 'cards'; render(); });
      container.querySelector('#btn-view-lb').addEventListener('click', () => { viewMode = 'leaderboard'; render(); });

      const lbSelect = container.querySelector('#lb-metric-select');
      if (lbSelect) lbSelect.addEventListener('change', (e) => { leaderboardMetric = e.target.value; render(); });

      container.querySelector('#rec-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const el = container.querySelector('#rec-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });

      container.querySelectorAll('.btn-rec-path-pill').forEach((btn) => {
        btn.addEventListener('click', () => { pathFilter = btn.dataset.path; render(); });
      });

      container.querySelector('#rec-sort').addEventListener('change', (e) => { sortBy = e.target.value; render(); });

      const emptyReset = container.querySelector('#btn-reset-recruiter-filters');
      if (emptyReset) emptyReset.addEventListener('click', () => { pathFilter = 'all'; searchQuery = ''; render(); });

      container.querySelectorAll('.btn-inspect-cand, .btn-inspect-lb').forEach((btn) => {
        btn.addEventListener('click', () => { selectedTalentId = btn.dataset.talentId; render(); });
      });
      container.querySelectorAll('.btn-shortlist-cand').forEach((btn) => {
        btn.addEventListener('click', () => toggleShortlist(btn.dataset.talentId));
      });
      const detailShort = container.querySelector('#btn-detail-shortlist');
      if (detailShort) detailShort.addEventListener('click', () => toggleShortlist(detailShort.dataset.talentId));

      const toggleLines = container.querySelector('#toggle-skill-lines');
      if (toggleLines) toggleLines.addEventListener('change', (e) => { showSkillBreakdownLines = e.target.checked; render(); });

      const recVerify = container.querySelector('#btn-recruiter-verify');
      if (recVerify && selected) recVerify.addEventListener('click', () => verifyCandidateCard(selected));
    }

    return { render };
  }

  SP.createRecruiterView = createRecruiterView;
})(window);
