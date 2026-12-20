(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderDataTable(rows, emptyText) {
    if (!rows || !rows.length) {
      return `<div class="card-muted xs muted">${escapeHtml(emptyText || 'No rows found.')}</div>`;
    }
    const cols = Object.keys(rows[0]);
    const head = cols.map((c) => `<th>${escapeHtml(c)}</th>`).join('');
    const body = rows
      .map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(String(r[c]))}</td>`).join('')}</tr>`)
      .join('');
    return `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    `;
  }

  const ACCENT_BY_TRACK = {
    it_helpdesk: 'accent-helpdesk',
    iti_hardware: 'accent-helpdesk',
    data_audit: 'accent-audit',
    commerce_ops: 'accent-audit',
    qa_spotter: 'accent-qa',
    soft_skills: 'accent-soft',
    js_debug: 'accent-js',
    data_sql: 'accent-sql',
    ui_fix: 'accent-ui',
    sys_logic: 'accent-sys'
  };

  function friendlyLevelLabel(score) {
    if (score >= 80) return { label: 'Strong ✓', badge: 'badge-success', fill: 'fill-high' };
    if (score >= 55) return { label: 'Good', badge: 'badge-primary', fill: 'fill-mid' };
    return { label: 'Needs Practice', badge: 'badge-warning', fill: 'fill-low' };
  }

  function createAssessView(container, appApi) {
    let audience = 'student'; // 'student' | 'family'
    let mode = appApi.getProfile() ? 'report' : 'intro'; // 'intro' | 'active' | 'report'
    let session = null;
    let hintRevealed = false;
    let lastEval = null;

    let editorDraft = '';
    let sysOrder = [];
    let sysGuardId = '';
    let hdCauseId = '';
    let hdActionId = '';
    let auditFlaggedRows = [];
    let auditRuleId = '';
    let qaSelectedDefects = [];
    let proctor = null;

    function syncHeaderIntegrity(snap) {
      if (!snap || !snap.active) return;
      const hudTimer = container.querySelector('#hud-timer');
      const hudIntegrity = container.querySelector('#hud-integrity');
      if (hudTimer) hudTimer.textContent = `Time: ${SP.Adaptive.formatDuration(snap.roundElapsedSec)}`;
      if (hudIntegrity) {
        hudIntegrity.textContent = snap.integrityScore >= 90 ? 'Honest Test ✓' : `Honest Mode: ${snap.integrityScore}%`;
        hudIntegrity.className = `badge ${snap.integrityScore >= 90 ? 'badge-success' : snap.integrityScore >= 75 ? 'badge-warning' : 'badge-danger'}`;
      }
    }

    proctor = SP.createProctor(syncHeaderIntegrity, (msg, kind) => {
      appApi.showToast(msg, kind);
    });

    function loadChallengeInputs(ch) {
      hintRevealed = false;
      lastEval = null;
      editorDraft = '';
      sysOrder = [];
      sysGuardId = '';
      hdCauseId = '';
      hdActionId = '';
      auditFlaggedRows = [];
      auditRuleId = '';
      qaSelectedDefects = [];

      if (!ch) return;
      if (ch.track === 'js_debug') editorDraft = ch.starterCode;
      else if (ch.track === 'data_sql') editorDraft = ch.starterQuery;
      else if (ch.track === 'ui_fix') editorDraft = ch.starterHtml;
      else if (ch.track === 'sys_logic' || ch.track === 'soft_skills') sysOrder = ch.steps.map((s) => s.id);
    }

    function startAssessment(pathId) {
      session = SP.Adaptive.createAdaptiveSession(pathId || 'nocode');
      loadChallengeInputs(session.getActiveChallenge());
      mode = 'active';
      render();
      proctor.startSession(container);
    }

    function abortAssessment() {
      proctor.stopSession();
      session = null;
      mode = appApi.getProfile() ? 'report' : 'intro';
      render();
    }

    function loadPreset(presetType) {
      proctor.stopSession();
      const report = SP.Adaptive.createPresetReport(presetType);
      appApi.saveProfile(report);
      mode = 'report';
      appApi.showToast('Sample report loaded.', 'success');
      render();
    }

    function runCurrentCheck() {
      const ch = session && session.getActiveChallenge();
      if (!ch) return null;

      if (ch.track === 'js_debug') {
        const ta = container.querySelector('#workbench-editor');
        if (ta) editorDraft = ta.value;
        lastEval = SP.Evaluator.evaluateJsChallenge(ch, editorDraft);
      } else if (ch.track === 'data_sql') {
        const ta = container.querySelector('#workbench-editor');
        if (ta) editorDraft = ta.value;
        lastEval = SP.Evaluator.evaluateSqlChallenge(ch, editorDraft);
      } else if (ch.track === 'ui_fix') {
        const ta = container.querySelector('#workbench-editor');
        if (ta) editorDraft = ta.value;
        const preview = container.querySelector('#ui-live-preview');
        if (preview) lastEval = SP.Evaluator.evaluateUiChallenge(ch, editorDraft, preview);
      } else if (ch.track === 'sys_logic' || ch.track === 'soft_skills') {
        lastEval = SP.Evaluator.evaluateSysChallenge(ch, sysOrder, sysGuardId);
      } else if (ch.track === 'it_helpdesk' || ch.track === 'iti_hardware') {
        lastEval = SP.Evaluator.evaluateHelpdeskChallenge(ch, hdCauseId, hdActionId);
      } else if (ch.track === 'data_audit' || ch.track === 'commerce_ops') {
        lastEval = SP.Evaluator.evaluateDataAuditChallenge(ch, auditFlaggedRows, auditRuleId);
      } else if (ch.track === 'qa_spotter') {
        lastEval = SP.Evaluator.evaluateQaSpotterChallenge(ch, qaSelectedDefects);
      }

      renderResultsConsole();
      return lastEval;
    }

    function submitAndAdvance() {
      const evalRes = runCurrentCheck();
      if (!evalRes) return;

      const elapsedSec = proctor.getRoundElapsedSec();
      const outcome = session.recordRoundAndAdvance(evalRes, elapsedSec, hintRevealed);

      if (outcome.done) {
        const snap = proctor.getSnapshot();
        proctor.stopSession();
        const report = session.buildExplainableReport(snap);
        appApi.saveProfile(report);
        mode = 'report';
        appApi.showToast('Finished! Your report and history are saved.', 'success');
        render();
        return;
      }

      loadChallengeInputs(outcome.nextChallenge);
      proctor.startRound();
      const gentleMsg = evalRes.allPassed
        ? 'Great job! Trying a slightly harder task next.'
        : 'Saved! Let’s try the next task.';
      appApi.showToast(gentleMsg, 'info');
      render();
    }

    function renderResultsConsole() {
      const consoleEl = container.querySelector('#test-console-box');
      if (!consoleEl) return;

      const ch = session && session.getActiveChallenge();
      if (!lastEval) {
        consoleEl.innerHTML = `<div class="muted small">Tap <strong>Check Answer</strong> to see if your answer works before going to the next step.</div>`;
        return;
      }

      const summaryBadge = lastEval.allPassed
        ? `<span class="badge badge-success">Great! All ${lastEval.totalCount} checks passed ✓</span>`
        : `<span class="badge badge-warning">${lastEval.passedCount} of ${lastEval.totalCount} checks passed</span>`;

      const rowsHtml = lastEval.results
        .map((r) => `
          <div class="test-row ${r.passed ? 'pass' : 'fail'}">
            <div>
              <div class="small" style="font-weight:700;">${r.passed ? '✓' : '✗'} ${escapeHtml(r.label)}</div>
              <div class="xs muted">${escapeHtml(r.detail)}</div>
            </div>
          </div>
        `)
        .join('');

      let sqlPreviewHtml = '';
      if (ch && ch.track === 'data_sql' && Array.isArray(lastEval.actualRows)) {
        sqlPreviewHtml = `
          <div class="stack-sm" style="margin-top:6px;">
            <div class="xs" style="font-weight:700;">Your Table Output (${lastEval.actualRows.length} rows):</div>
            ${renderDataTable(lastEval.actualRows, '0 rows found.')}
          </div>
        `;
      }

      consoleEl.innerHTML = `
        <div class="row-between">
          <strong class="small">Answer Check</strong>
          ${summaryBadge}
        </div>
        ${rowsHtml}
        ${sqlPreviewHtml}
      `;
    }

    function renderAudienceBar() {
      return `
        <div class="audience-switcher">
          <button type="button" class="audience-btn ${audience === 'student' ? 'active' : ''}" id="btn-aud-student">
            <span class="audience-icon" aria-hidden="true">🎓</span>
            <span class="stack-sm" style="gap:2px;">
              <strong>I Am a Student / Job Seeker</strong>
              <span class="xs muted">Test my real skills &amp; get a free study plan</span>
            </span>
          </button>
          <button type="button" class="audience-btn ${audience === 'family' ? 'active' : ''}" id="btn-aud-family">
            <span class="audience-icon" aria-hidden="true">👨‍👩‍👧</span>
            <span class="stack-sm" style="gap:2px;">
              <strong>I Am a Parent / Grandparent</strong>
              <span class="xs muted">See my child or ward’s progress in simple words</span>
            </span>
          </button>
        </div>
      `;
    }

    function renderFamilyDashboard() {
      const activeAcc = appApi.getActiveAccount();
      const profile = appApi.getProfile();
      const historyLog = appApi.getHistoryLog();

      let wardName = activeAcc ? activeAcc.username : 'Current Student';
      let summaryHtml = '';

      if (!profile) {
        summaryHtml = `
          <div class="card stack-md">
            <h3>Check Your Ward’s Skill Progress</h3>
            <p class="muted">
              Choose a student profile below (or sign in with your child’s handle &amp; 4-digit PIN) to read their progress in plain language.
            </p>
            <div class="row-wrap">
              <button type="button" id="fam-load-pradeep" class="btn btn-primary">View Pradeep (ITI Student)</button>
              <button type="button" id="fam-load-ananya" class="btn">View Ananya (B.Com Student)</button>
              <button type="button" id="fam-open-login" class="btn">Sign In With Handle &amp; PIN</button>
            </div>
          </div>
        `;
      } else {
        const assessments = historyLog.filter((h) => h.type === 'assessment');
        const firstScore = assessments.length ? assessments[0].overallScore : profile.overallScore;
        const delta = profile.overallScore - firstScore;
        const growthSentence = delta > 0
          ? `They improved by +${delta} points since their first test!`
          : 'They completed a fresh skill check.';

        const skillRows = Object.values(profile.skills)
          .map((s) => {
            const fl = friendlyLevelLabel(s.score);
            return `
              <div class="plain-skill-row">
                <div class="row-between">
                  <strong class="small">${escapeHtml(s.name)}</strong>
                  <span class="badge ${fl.badge}">${s.score}/100 · ${fl.label}</span>
                </div>
                <div class="progress-track"><div class="progress-fill ${fl.fill}" style="width:${s.score}%;"></div></div>
              </div>
            `;
          })
          .join('');

        const historyItems = historyLog
          .slice()
          .reverse()
          .slice(0, 5)
          .map((h) => {
            const dt = new Date(h.timestamp).toLocaleDateString([], { dateStyle: 'medium' });
            return `<li><strong>${escapeHtml(dt)}:</strong> ${escapeHtml(h.label)} (${h.overallScore}/100)</li>`;
          })
          .join('');

        summaryHtml = `
          <div class="card stack-lg">
            <div class="family-summary-box stack-sm">
              <div class="row-between">
                <span class="eyebrow">Simple Guardian Report</span>
                <span class="badge badge-success">${profile.integrityScore >= 90 ? 'Honest Test ✓' : `${profile.integrityScore}% Honest`}</span>
              </div>
              <h2>How ${escapeHtml(wardName)} Is Doing: ${profile.overallScore} out of 100</h2>
              <p>
                <strong>${escapeHtml(wardName)}</strong> is at the <strong>${escapeHtml(profile.overallLevel)}</strong> level.
                ${escapeHtml(growthSentence)}
              </p>
            </div>

            <div class="stack-sm">
              <h3>What They Are Good At</h3>
              <div class="stack-sm">${skillRows}</div>
            </div>

            ${(profile.provenProjects || []).length ? `
              <div class="card-muted stack-sm">
                <strong>Real Tasks They Successfully Completed</strong>
                <ul class="spec-list small">
                  ${profile.provenProjects.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
                </ul>
              </div>
            ` : ''}

            ${historyItems ? `
              <div class="card-muted stack-sm">
                <strong>Recent Activity History</strong>
                <ul class="spec-list small muted">${historyItems}</ul>
              </div>
            ` : ''}

            <div class="row-between">
              <div class="row-wrap">
                <button type="button" id="fam-load-pradeep" class="btn btn-sm">Switch: Pradeep (ITI)</button>
                <button type="button" id="fam-load-ananya" class="btn btn-sm">Switch: Ananya (B.Com)</button>
                <button type="button" id="fam-open-login" class="btn btn-sm">Sign In Another Ward</button>
              </div>
              <button type="button" id="fam-goto-plan" class="btn btn-primary">See Free Study Plan →</button>
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="stack-lg">
          ${renderAudienceBar()}
          ${summaryHtml}
        </div>
      `;

      bindAudienceButtons();
      const pBtn = container.querySelector('#fam-load-pradeep');
      if (pBtn) {
        pBtn.addEventListener('click', () => {
          appApi.quickDemoAccount('pradeep_iti');
        });
      }
      const aBtn = container.querySelector('#fam-load-ananya');
      if (aBtn) {
        aBtn.addEventListener('click', () => {
          appApi.quickDemoAccount('ananya_bcom');
        });
      }
      const lBtn = container.querySelector('#fam-open-login');
      if (lBtn) lBtn.addEventListener('click', () => appApi.openAuthModal('signin'));
      const gBtn = container.querySelector('#fam-goto-plan');
      if (gBtn) gBtn.addEventListener('click', () => appApi.switchTab('roadmap'));
    }

    function bindAudienceButtons() {
      const sBtn = container.querySelector('#btn-aud-student');
      const fBtn = container.querySelector('#btn-aud-family');
      if (sBtn) sBtn.addEventListener('click', () => { audience = 'student'; render(); });
      if (fBtn) fBtn.addEventListener('click', () => { audience = 'family'; render(); });
    }

    function renderHistoryCard(historyLog) {
      if (!historyLog || !historyLog.length) return '';

      const rows = historyLog
        .slice()
        .reverse()
        .map((item) => {
          const dt = new Date(item.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
          const isStudy = item.type === 'study';
          return `
            <div class="history-item">
              <div class="row-between">
                <div class="row-wrap">
                  <span class="badge ${isStudy ? 'badge-success' : 'badge-primary'}">${isStudy ? 'Lesson Done' : 'Skill Test'}</span>
                  <strong class="small">${escapeHtml(item.label)}</strong>
                </div>
                <strong class="small" style="color:var(--primary);">${item.overallScore !== undefined ? `${item.overallScore}/100` : ''}</strong>
              </div>
              <div class="xs muted">${escapeHtml(dt)}</div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="card stack-md">
          <div class="row-between">
            <div>
              <h3>📜 Past Progress History (${historyLog.length})</h3>
              <span class="xs muted">Saved automatically every time you take a test or finish a lesson.</span>
            </div>
            <button type="button" id="btn-open-backup-modal" class="btn btn-sm">Save / Load Backup</button>
          </div>
          <div class="stack-sm">${rows}</div>
        </div>
      `;
    }

    function renderIntro() {
      if (audience === 'family') {
        renderFamilyDashboard();
        return;
      }

      const existing = appApi.getProfile();
      const activeAcc = appApi.getActiveAccount();
      const historyLog = appApi.getHistoryLog();

      container.innerHTML = `
        <div class="stack-lg">
          ${renderAudienceBar()}

          <div class="card card-hero-tint stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:4px;">
                <h1>Choose Your Skill Category</h1>
                <p class="muted">
                  ${activeAcc ? `Signed in as <strong>${escapeHtml(activeAcc.username)}</strong> · ` : ''}Pick 1 box below to answer 5 short practical tasks. No school marks required.
                </p>
              </div>
              ${existing ? `<button id="btn-view-last" type="button" class="btn btn-primary">View My Last Score (${existing.overallScore}/100)</button>` : ''}
            </div>

            <div class="path-picker-grid">
              <div class="path-card path-card-highlight stack-sm">
                <h3>⚙️ Machines &amp; Hardware</h3>
                <p class="small muted">For ITI &amp; Polytechnic students: power plugs, safety switches, cables &amp; basic IT.</p>
                <button id="btn-start-iti" type="button" class="btn btn-primary" style="width:100%;">Start 5-Task Check →</button>
              </div>

              <div class="path-card stack-sm" style="border-top-color:#d97706;">
                <h3>📊 Commerce &amp; Billing</h3>
                <p class="small muted">For B.Com &amp; office learners: GST bills, daily shop cash tally, and finding sheet mistakes.</p>
                <button id="btn-start-bcom" type="button" class="btn" style="width:100%;">Start 5-Task Check →</button>
              </div>

              <div class="path-card stack-sm" style="border-top-color:#0284c7;">
                <h3>🛠️ Office &amp; IT Support</h3>
                <p class="small muted">No coding needed: Wi-Fi &amp; printer fixes, spotting app mistakes &amp; talking politely to users.</p>
                <button id="btn-start-nocode" type="button" class="btn" style="width:100%;">Start 5-Task Check →</button>
              </div>

              <div class="path-card stack-sm" style="border-top-color:#4338ca;">
                <h3>💻 Computer Coding</h3>
                <p class="small muted">For Engineering &amp; coders: fix small JavaScript bugs, database queries &amp; mobile screens.</p>
                <button id="btn-start-coding" type="button" class="btn" style="width:100%;">Start 5-Task Check →</button>
              </div>
            </div>

            <details class="details-drawer">
              <summary>Quick Sample Demos (Tap here if presenting to judges)</summary>
              <div class="row-wrap" style="padding-top:10px;">
                <button id="btn-preset-nocode" type="button" class="btn btn-sm">Sample: Non-Coding IT</button>
                <button id="btn-preset-beginner" type="button" class="btn btn-sm">Sample: Coding Learner</button>
                <button id="btn-preset-strong" type="button" class="btn btn-sm">Sample: Coding Pro</button>
              </div>
            </details>
          </div>

          ${renderHistoryCard(historyLog)}
        </div>
      `;

      bindAudienceButtons();
      container.querySelector('#btn-start-iti').addEventListener('click', () => startAssessment('iti_poly'));
      container.querySelector('#btn-start-bcom').addEventListener('click', () => startAssessment('bcom'));
      container.querySelector('#btn-start-nocode').addEventListener('click', () => startAssessment('nocode'));
      container.querySelector('#btn-start-coding').addEventListener('click', () => startAssessment('coding'));

      const viewLast = container.querySelector('#btn-view-last');
      if (viewLast) viewLast.addEventListener('click', () => { mode = 'report'; render(); });

      container.querySelector('#btn-preset-nocode').addEventListener('click', () => loadPreset('nocode'));
      container.querySelector('#btn-preset-beginner').addEventListener('click', () => loadPreset('beginner'));
      container.querySelector('#btn-preset-strong').addEventListener('click', () => loadPreset('strong'));

      const backupBtn = container.querySelector('#btn-open-backup-modal');
      if (backupBtn) backupBtn.addEventListener('click', () => appApi.openAuthModal('backup'));
    }

    function renderActive() {
      const ch = session.getActiveChallenge();
      const roundNum = session.getCurrentRoundNumber();
      const trackMeta = SP.TRACK_META[ch.track];
      const history = session.getHistory();
      const snap = proctor.getSnapshot();

      const stepsBar = Array.from({ length: session.TOTAL_ROUNDS }, (_, i) => {
        const past = history[i];
        let cls = '';
        if (past) cls = past.allPassed ? 'done-pass' : past.ratio >= 0.5 ? 'done-partial' : 'done-fail';
        else if (i === roundNum - 1) cls = 'active';
        return `<div class="round-step ${cls}"></div>`;
      }).join('');

      let leftExtraHtml = '';
      if (ch.track === 'data_sql') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">Sample Table (${ch.rows.length} rows)</div>
            ${renderDataTable(ch.rows)}
            <div class="xs" style="font-weight:700;margin-top:4px;">Goal Result (${ch.expectedRows.length} rows):</div>
            ${renderDataTable(ch.expectedRows)}
          </div>
        `;
      } else if (ch.track === 'ui_fix') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">Live Phone Screen</div>
            <div class="ui-preview-frame">
              <div id="ui-live-preview" class="ui-preview-viewport ${escapeHtml(ch.viewportClass || '')}">${editorDraft}</div>
            </div>
          </div>
        `;
      } else if (ch.track === 'it_helpdesk' || ch.track === 'iti_hardware') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">Clues &amp; Readings</div>
            <div class="log-box">${ch.logs.map((line) => `<div>${escapeHtml(line)}</div>`).join('')}</div>
          </div>
        `;
      } else if (ch.track === 'qa_spotter') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">Look at This Phone Screen</div>
            <div class="ui-preview-frame">${ch.previewHtml}</div>
          </div>
        `;
      }

      let rightEditorHtml = '';
      if (ch.track === 'sys_logic' || ch.track === 'soft_skills') {
        const stepCards = sysOrder
          .map((stepId, idx) => {
            const stepObj = ch.steps.find((s) => s.id === stepId);
            return `
              <div class="pipeline-item">
                <div class="row-wrap" style="flex:1;min-width:0;">
                  <span class="pipeline-step-num">${idx + 1}</span>
                  <span class="small" style="flex:1;">${escapeHtml(stepObj ? stepObj.text : stepId)}</span>
                </div>
                <div class="pipeline-controls">
                  <button type="button" class="btn btn-sm btn-move-up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="btn btn-sm btn-move-down" data-idx="${idx}" ${idx === sysOrder.length - 1 ? 'disabled' : ''}>↓</button>
                </div>
              </div>
            `;
          })
          .join('');

        const guardCards = ch.guardOptions
          .map((opt) => `
            <label class="guard-option ${sysGuardId === opt.id ? 'selected' : ''}">
              <input type="radio" name="sys-guard" value="${escapeHtml(opt.id)}" ${sysGuardId === opt.id ? 'checked' : ''} />
              <span>${escapeHtml(opt.label)}</span>
            </label>
          `)
          .join('');

        rightEditorHtml = `
          <div class="card stack-md protected-editor">
            <div class="stack-sm">
              <div class="row-between"><strong>1. Put Steps in the Best Order</strong><span class="xs muted">Tap ↑ / ↓</span></div>
              <div class="pipeline-list">${stepCards}</div>
            </div>
            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;">
              <strong>2. Pick the Best Decision</strong>
              <p class="small muted">${escapeHtml(ch.guardQuestion)}</p>
              <div class="guard-options">${guardCards}</div>
            </div>
            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">${roundNum === session.TOTAL_ROUNDS ? 'Finish &amp; See Score →' : 'Next Task →'}</button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      } else if (ch.track === 'it_helpdesk' || ch.track === 'iti_hardware') {
        const causeHtml = ch.causes
          .map((opt) => `
            <label class="guard-option ${hdCauseId === opt.id ? 'selected' : ''}">
              <input type="radio" name="hd-cause" value="${escapeHtml(opt.id)}" ${hdCauseId === opt.id ? 'checked' : ''} />
              <span>${escapeHtml(opt.label)}</span>
            </label>
          `)
          .join('');

        const actionHtml = ch.actions
          .map((opt) => `
            <label class="guard-option ${hdActionId === opt.id ? 'selected' : ''}">
              <input type="radio" name="hd-action" value="${escapeHtml(opt.id)}" ${hdActionId === opt.id ? 'checked' : ''} />
              <span>${escapeHtml(opt.label)}</span>
            </label>
          `)
          .join('');

        rightEditorHtml = `
          <div class="card stack-md protected-editor">
            <div class="stack-sm"><strong>1. Why did this happen?</strong><div class="guard-options">${causeHtml}</div></div>
            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;"><strong>2. What should you do first?</strong><div class="guard-options">${actionHtml}</div></div>
            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">${roundNum === session.TOTAL_ROUNDS ? 'Finish &amp; See Score →' : 'Next Task →'}</button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      } else if (ch.track === 'data_audit' || ch.track === 'commerce_ops') {
        const headHtml = ch.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('') + '<th>Mark Error</th>';
        const bodyHtml = ch.rows
          .map((r) => {
            const flagged = auditFlaggedRows.includes(r.id);
            return `
              <tr class="audit-row ${flagged ? 'flagged' : ''}" data-row-id="${escapeHtml(r.id)}">
                ${r.values.map((v) => `<td>${escapeHtml(v)}</td>`).join('')}
                <td><span class="badge ${flagged ? 'badge-warning' : ''}">${flagged ? 'Marked ✓' : 'Tap if wrong'}</span></td>
              </tr>
            `;
          })
          .join('');

        const ruleHtml = ch.ruleOptions
          .map((opt) => `
            <label class="guard-option ${auditRuleId === opt.id ? 'selected' : ''}">
              <input type="radio" name="da-rule" value="${escapeHtml(opt.id)}" ${auditRuleId === opt.id ? 'checked' : ''} />
              <span>${escapeHtml(opt.label)}</span>
            </label>
          `)
          .join('');

        rightEditorHtml = `
          <div class="card stack-md protected-editor">
            <div class="stack-sm">
              <div class="row-between"><strong>1. Tap Every Row With a Mistake</strong><span class="xs muted">${auditFlaggedRows.length} marked</span></div>
              <div class="data-table-wrap"><table class="data-table audit-table"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>
            </div>
            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;">
              <strong>2. How to stop this mistake next time?</strong>
              <div class="guard-options">${ruleHtml}</div>
            </div>
            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">${roundNum === session.TOTAL_ROUNDS ? 'Finish &amp; See Score →' : 'Next Task →'}</button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      } else if (ch.track === 'qa_spotter') {
        const defectHtml = ch.defects
          .map((def) => {
            const checked = qaSelectedDefects.includes(def.id);
            return `
              <label class="guard-option ${checked ? 'selected' : ''}">
                <input type="checkbox" class="qa-defect-cb" value="${escapeHtml(def.id)}" ${checked ? 'checked' : ''} />
                <span>${escapeHtml(def.label)}</span>
              </label>
            `;
          })
          .join('');

        rightEditorHtml = `
          <div class="card stack-md protected-editor">
            <div class="stack-sm">
              <div class="row-between"><strong>Tick ONLY the Real Mistakes on That Screen</strong><span class="xs muted">${qaSelectedDefects.length} ticked</span></div>
              <div class="guard-options">${defectHtml}</div>
            </div>
            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">${roundNum === session.TOTAL_ROUNDS ? 'Finish &amp; See Score →' : 'Next Task →'}</button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      } else {
        const editorTitle = ch.track === 'js_debug' ? `${ch.fnName}.js` : ch.track === 'data_sql' ? 'query.sql' : 'screen.html';
        rightEditorHtml = `
          <div class="card stack-md protected-editor">
            <div class="editor-shell">
              <div class="editor-header">
                <span>${escapeHtml(editorTitle)}</span>
                <button id="btn-reset-code" type="button" class="btn btn-sm" style="min-height:28px;padding:3px 10px;">Start Over</button>
              </div>
              <textarea id="workbench-editor" class="code-editor" spellcheck="false" autocapitalize="off" autocomplete="off">${escapeHtml(editorDraft)}</textarea>
            </div>
            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">${roundNum === session.TOTAL_ROUNDS ? 'Finish &amp; See Score →' : 'Next Task →'}</button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="stack-md">
          <div class="hud-bar">
            <div class="hud-top">
              <div class="row-wrap">
                <strong>Task ${roundNum} of ${session.TOTAL_ROUNDS}</strong>
                <span class="badge">${escapeHtml(trackMeta.shortName)}</span>
              </div>
              <div class="hud-metrics">
                <span id="hud-timer" class="badge">Time: ${SP.Adaptive.formatDuration(snap.roundElapsedSec)}</span>
                <span id="hud-integrity" class="badge badge-success">Honest Test ✓</span>
                <button id="btn-abort-assess" type="button" class="btn btn-sm btn-ghost">Stop</button>
              </div>
            </div>
            <div class="round-track">${stepsBar}</div>
          </div>

          <div class="workbench-grid">
            <div class="card ${ACCENT_BY_TRACK[ch.track] || ''} stack-md no-copy-zone">
              <h2>${escapeHtml(ch.title)}</h2>
              <p class="small muted">${escapeHtml(ch.scenario)}</p>
              <div class="stack-sm">
                <strong class="small">Steps:</strong>
                <ol class="spec-list">${ch.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ol>
              </div>
              ${leftExtraHtml}
              <div class="stack-sm">
                <button id="btn-toggle-hint" type="button" class="btn btn-sm" style="width:fit-content;">${hintRevealed ? 'Help Shown' : 'Need Help? (Show Tip)'}</button>
                ${hintRevealed ? `<div class="hint-box"><strong>Tip:</strong> ${escapeHtml(ch.hint)}</div>` : ''}
              </div>
            </div>
            ${rightEditorHtml}
          </div>
        </div>
      `;

      container.querySelector('#btn-abort-assess').addEventListener('click', abortAssessment);
      container.querySelector('#btn-toggle-hint').addEventListener('click', () => {
        if (!hintRevealed) {
          hintRevealed = true;
          const ta = container.querySelector('#workbench-editor');
          if (ta) editorDraft = ta.value;
          render();
        }
      });

      const editorEl = container.querySelector('#workbench-editor');
      if (editorEl) {
        editorEl.addEventListener('input', (e) => { editorDraft = e.target.value; });
        editorEl.addEventListener('keydown', (e) => {
          if (e.key === 'Tab') {
            e.preventDefault();
            const start = editorEl.selectionStart;
            const end = editorEl.selectionEnd;
            editorEl.value = `${editorEl.value.slice(0, start)}  ${editorEl.value.slice(end)}`;
            editorEl.selectionStart = editorEl.selectionEnd = start + 2;
            editorDraft = editorEl.value;
          }
        });
      }

      const resetBtn = container.querySelector('#btn-reset-code');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          editorDraft = ch.track === 'js_debug' ? ch.starterCode : ch.track === 'data_sql' ? ch.starterQuery : ch.starterHtml;
          lastEval = null;
          render();
        });
      }

      container.querySelectorAll('.btn-move-up').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          if (i > 0) { const t = sysOrder[i - 1]; sysOrder[i - 1] = sysOrder[i]; sysOrder[i] = t; render(); }
        });
      });

      container.querySelectorAll('.btn-move-down').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          if (i < sysOrder.length - 1) { const t = sysOrder[i + 1]; sysOrder[i + 1] = sysOrder[i]; sysOrder[i] = t; render(); }
        });
      });

      container.querySelectorAll('input[name="sys-guard"]').forEach((r) => { r.addEventListener('change', (e) => { sysGuardId = e.target.value; render(); }); });
      container.querySelectorAll('input[name="hd-cause"]').forEach((r) => { r.addEventListener('change', (e) => { hdCauseId = e.target.value; render(); }); });
      container.querySelectorAll('input[name="hd-action"]').forEach((r) => { r.addEventListener('change', (e) => { hdActionId = e.target.value; render(); }); });

      container.querySelectorAll('.audit-row').forEach((row) => {
        row.addEventListener('click', () => {
          const rid = row.dataset.rowId;
          const idx = auditFlaggedRows.indexOf(rid);
          if (idx >= 0) auditFlaggedRows.splice(idx, 1); else auditFlaggedRows.push(rid);
          render();
        });
      });

      container.querySelectorAll('input[name="da-rule"]').forEach((r) => { r.addEventListener('change', (e) => { auditRuleId = e.target.value; render(); }); });
      container.querySelectorAll('.qa-defect-cb').forEach((cb) => {
        cb.addEventListener('change', (e) => {
          const val = e.target.value;
          const idx = qaSelectedDefects.indexOf(val);
          if (e.target.checked && idx < 0) qaSelectedDefects.push(val);
          else if (!e.target.checked && idx >= 0) qaSelectedDefects.splice(idx, 1);
          render();
        });
      });

      container.querySelector('#btn-run-tests').addEventListener('click', runCurrentCheck);
      container.querySelector('#btn-submit-round').addEventListener('click', submitAndAdvance);
      renderResultsConsole();
    }

    function renderReport() {
      const report = appApi.getProfile();
      if (!report) {
        mode = 'intro';
        renderIntro();
        return;
      }

      if (audience === 'family') {
        renderFamilyDashboard();
        return;
      }

      const activeAcc = appApi.getActiveAccount();
      const historyLog = appApi.getHistoryLog();

      const skillCards = Object.values(report.skills)
        .map((s) => {
          const fl = friendlyLevelLabel(s.score);
          return `
            <div class="card ${ACCENT_BY_TRACK[s.track] || ''} stack-sm">
              <div class="row-between">
                <strong>${escapeHtml(s.name)}</strong>
                <span class="badge ${fl.badge}">${s.score}/100 · ${fl.label}</span>
              </div>
              <div class="progress-track"><div class="progress-fill ${fl.fill}" style="width:${s.score}%;"></div></div>
              <p class="small muted">${escapeHtml(s.explanation)}</p>
            </div>
          `;
        })
        .join('');

      const journeyCards = report.journey
        .map((j) => {
          const trackShort = SP.TRACK_META[j.track] ? SP.TRACK_META[j.track].shortName : j.track;
          return `
            <div class="card-muted stack-sm">
              <div class="row-between"><span class="xs" style="font-weight:800;">Task ${j.roundNumber}</span><span class="badge">Level ${j.tier}</span></div>
              <div class="small" style="font-weight:700;">${escapeHtml(trackShort)}</div>
              <div class="xs muted">${j.passedCount}/${j.totalCount} right · ${j.elapsedSec}s</div>
              <div class="xs" style="font-weight:700;">Score: ${j.roundScore}/100</div>
            </div>
          `;
        })
        .join('');

      const projectsList = (report.provenProjects || []).length
        ? `<ul class="spec-list small">${report.provenProjects.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`
        : `<p class="xs muted">Finish tasks cleanly to list real accomplishments here.</p>`;

      container.innerHTML = `
        <div class="stack-lg">
          ${renderAudienceBar()}

          <div class="report-hero">
            <div class="row-between" style="align-items:center;">
              <div class="row-wrap" style="gap:18px;">
                <div class="score-ring" style="--pct:${report.overallScore};">
                  <div class="score-ring-inner">
                    <span class="score-ring-val">${report.overallScore}</span>
                    <span class="xs muted">/ 100</span>
                  </div>
                </div>
                <div class="stack-sm">
                  <div class="row-wrap">
                    <span class="eyebrow">${escapeHtml(report.pathLabel || 'Your Result')}</span>
                    <span class="badge badge-success">${report.integrityScore >= 90 ? 'Honest Test ✓' : `${report.integrityScore}% Honest`}</span>
                    ${activeAcc ? `<span class="badge">${escapeHtml(activeAcc.username)}</span>` : ''}
                  </div>
                  <h2>${escapeHtml(report.overallLevel)}</h2>
                  <span class="xs muted">Finished in ${SP.Adaptive.formatDuration(report.totalElapsedSec)}</span>
                </div>
              </div>

              <div class="row-wrap">
                <button id="btn-back-intro" type="button" class="btn">Take Another Test</button>
                <button id="btn-next-roadmap" type="button" class="btn btn-primary">See Free Study Plan →</button>
              </div>
            </div>
          </div>

          <div class="stack-sm">
            <h3>Your Skill Results (Why You Got This Score)</h3>
            <div class="skill-cards-grid">${skillCards}</div>
          </div>

          <div class="card stack-sm">
            <strong>Real Tasks You Completed</strong>
            ${projectsList}
          </div>

          ${renderHistoryCard(historyLog)}

          <details class="details-drawer">
            <summary>See How All 5 Tasks Adapted (${report.journey.length} rounds)</summary>
            <div class="journey-grid" style="padding-top:12px;">${journeyCards}</div>
          </details>
        </div>
      `;

      bindAudienceButtons();
      container.querySelector('#btn-back-intro').addEventListener('click', () => { mode = 'intro'; render(); });
      container.querySelector('#btn-next-roadmap').addEventListener('click', () => appApi.switchTab('roadmap'));

      const backupBtn = container.querySelector('#btn-open-backup-modal');
      if (backupBtn) backupBtn.addEventListener('click', () => appApi.openAuthModal('backup'));
    }

    function render() {
      const profile = appApi.getProfile();
      if (mode === 'active') {
        renderActive();
      } else if (mode === 'report' && profile) {
        renderReport();
      } else {
        mode = profile && mode === 'report' ? 'report' : 'intro';
        renderIntro();
      }
    }

    function syncAfterAccountChange() {
      proctor.stopSession();
      session = null;
      mode = appApi.getProfile() ? 'report' : 'intro';
      render();
    }

    return {
      render,
      syncAfterAccountChange,
      isAssessmentActive: () => Boolean(session && mode === 'active')
    };
  }

  SP.createAssessView = createAssessView;
})(window);
