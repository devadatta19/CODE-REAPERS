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
      return `<div class="card-muted xs muted">${escapeHtml(emptyText || '0 rows returned.')}</div>`;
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

  function createAssessView(container, appApi) {
    let mode = appApi.getProfile() ? 'report' : 'intro'; // 'intro' | 'active' | 'report'
    let session = null;
    let hintRevealed = false;
    let lastEval = null;

    // Track-specific draft state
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
      if (!snap || !snap.active) {
        const profile = appApi.getProfile();
        if (profile) {
          const level = profile.integrityScore >= 90 ? 'neutral' : profile.integrityScore >= 75 ? 'warning' : 'danger';
          appApi.setIntegrityPill(`Verified · ${profile.integrityScore}% Integrity`, level);
        } else {
          appApi.setIntegrityPill('Ready · 100% Integrity', 'neutral');
        }
        return;
      }
      const level = snap.integrityScore >= 90 ? 'neutral' : snap.integrityScore >= 75 ? 'warning' : 'danger';
      appApi.setIntegrityPill(`Live · ${snap.integrityScore}% Integrity`, level);

      const hudTimer = container.querySelector('#hud-timer');
      const hudIntegrity = container.querySelector('#hud-integrity');
      if (hudTimer) hudTimer.textContent = `Time: ${SP.Adaptive.formatDuration(snap.roundElapsedSec)}`;
      if (hudIntegrity) {
        hudIntegrity.textContent = `Integrity: ${snap.integrityScore}%`;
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
      if (ch.track === 'js_debug') {
        editorDraft = ch.starterCode;
      } else if (ch.track === 'data_sql') {
        editorDraft = ch.starterQuery;
      } else if (ch.track === 'ui_fix') {
        editorDraft = ch.starterHtml;
      } else if (ch.track === 'sys_logic' || ch.track === 'soft_skills') {
        sysOrder = ch.steps.map((s) => s.id);
      }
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
      syncHeaderIntegrity(null);
      render();
    }

    function loadPreset(presetType) {
      proctor.stopSession();
      const report = SP.Adaptive.createPresetReport(presetType);
      appApi.saveProfile(report);
      mode = 'report';
      syncHeaderIntegrity(null);
      const label = presetType === 'nocode'
        ? 'Loaded Non-Coding IT demo profile.'
        : presetType === 'strong'
          ? 'Loaded Coding Pro demo profile.'
          : 'Loaded Coding Beginner demo profile.';
      appApi.showToast(label, 'success');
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
        if (preview) {
          lastEval = SP.Evaluator.evaluateUiChallenge(ch, editorDraft, preview);
        }
      } else if (ch.track === 'sys_logic' || ch.track === 'soft_skills') {
        lastEval = SP.Evaluator.evaluateSysChallenge(ch, sysOrder, sysGuardId);
      } else if (ch.track === 'it_helpdesk') {
        lastEval = SP.Evaluator.evaluateHelpdeskChallenge(ch, hdCauseId, hdActionId);
      } else if (ch.track === 'data_audit') {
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
        syncHeaderIntegrity(null);
        appApi.showToast('Assessment complete! Explainable Skill Card ready.', 'success');
        render();
        return;
      }

      loadChallengeInputs(outcome.nextChallenge);
      proctor.startRound();
      appApi.showToast(outcome.reason, 'info');
      render();
    }

    function renderResultsConsole() {
      const consoleEl = container.querySelector('#test-console-box');
      if (!consoleEl) return;

      const ch = session && session.getActiveChallenge();
      if (!lastEval) {
        consoleEl.innerHTML = `
          <div class="muted small">
            Click <strong>Check My Answer</strong> to see live feedback before moving to the next round.
          </div>
        `;
        return;
      }

      const summaryBadge = lastEval.allPassed
        ? `<span class="badge badge-success">All ${lastEval.totalCount}/${lastEval.totalCount} Checks Passed</span>`
        : `<span class="badge badge-warning">${lastEval.passedCount}/${lastEval.totalCount} Checks Passed</span>`;

      const rowsHtml = lastEval.results
        .map((r) => `
          <div class="test-row ${r.passed ? 'pass' : 'fail'}">
            <div>
              <div class="small" style="font-weight:700;">${r.passed ? 'PASS' : 'FAIL'} · ${escapeHtml(r.label)}</div>
              <div class="xs muted">${escapeHtml(r.detail)}</div>
            </div>
          </div>
        `)
        .join('');

      let sqlPreviewHtml = '';
      if (ch && ch.track === 'data_sql' && Array.isArray(lastEval.actualRows)) {
        sqlPreviewHtml = `
          <div class="stack-sm" style="margin-top:6px;">
            <div class="xs" style="font-weight:700;">Your Query Output (${lastEval.actualRows.length} rows):</div>
            ${renderDataTable(lastEval.actualRows, 'Query returned 0 rows.')}
          </div>
        `;
      }

      consoleEl.innerHTML = `
        <div class="row-between">
          <strong class="small">Live Check Result</strong>
          ${summaryBadge}
        </div>
        ${rowsHtml}
        ${sqlPreviewHtml}
      `;
    }

    const ACCENT_BY_TRACK = {
      it_helpdesk: 'accent-helpdesk',
      data_audit: 'accent-audit',
      qa_spotter: 'accent-qa',
      soft_skills: 'accent-soft',
      js_debug: 'accent-js',
      data_sql: 'accent-sql',
      ui_fix: 'accent-ui',
      sys_logic: 'accent-sys'
    };

    function renderIntro() {
      const existing = appApi.getProfile();

      container.innerHTML = `
        <div class="stack-lg">
          <div class="card card-hero-tint stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:6px;">
                <span class="eyebrow">Step 1 · Simple Skill Check (Zero College Bias)</span>
                <h1>Prove what you can do—coding or non-coding.</h1>
                <p class="muted">
                  Pick your path below. Complete <strong>5 short practical tasks</strong> that automatically get harder or
                  easier based on how you do—no memorized quiz trivia.
                </p>
              </div>
              ${existing ? `<button id="btn-view-last" type="button" class="btn btn-primary">Open Saved Score (${existing.overallScore}/100)</button>` : ''}
            </div>

            <div class="quick-steps-strip">
              <div class="quick-step-pill"><span class="quick-step-num">1</span><span>Pick your path &amp; finish 5 real tasks</span></div>
              <div class="quick-step-pill"><span class="quick-step-num">2</span><span>Get a free week-by-week job plan</span></div>
              <div class="quick-step-pill"><span class="quick-step-num">3</span><span>Share a Blind Proof Card with companies</span></div>
            </div>

            <!-- Simple 2-Path Picker -->
            <div class="path-picker-grid">
              <div class="path-card path-card-highlight stack-md">
                <div class="row-between">
                  <span class="badge badge-success">✨ Zero Coding Needed</span>
                  <span class="xs muted">Polytechnic / ITI / Office IT</span>
                </div>
                <div class="stack-sm" style="gap:4px;">
                  <h3>🛠️ Non-Coding IT, Support &amp; Soft Skills</h3>
                  <p class="small muted">
                    For IT Helpdesk, Excel/Data Audit, Manual QA Testing, and Workplace Communication jobs.
                  </p>
                </div>
                <div class="row-wrap xs">
                  <span class="badge">IT Helpdesk</span>
                  <span class="badge">Data Audit</span>
                  <span class="badge">Manual QA</span>
                  <span class="badge">Soft Skills</span>
                </div>
                <button id="btn-start-nocode" type="button" class="btn btn-primary" style="width:100%;">
                  Start Non-Coding Assessment →
                </button>
              </div>

              <div class="path-card stack-md">
                <div class="row-between">
                  <span class="badge badge-primary">💻 Code &amp; SQL</span>
                  <span class="xs muted">Web / Data / Backend</span>
                </div>
                <div class="stack-sm" style="gap:4px;">
                  <h3>💻 Coding &amp; Web Developer</h3>
                  <p class="small muted">
                    Fix live JavaScript bugs, repair SQL data tables, fix mobile screens, and design safe systems.
                  </p>
                </div>
                <div class="row-wrap xs">
                  <span class="badge">JS Debugging</span>
                  <span class="badge">Data &amp; SQL</span>
                  <span class="badge">UI &amp; Mobile</span>
                  <span class="badge">System Logic</span>
                </div>
                <button id="btn-start-coding" type="button" class="btn" style="width:100%;">
                  Start Coding Assessment →
                </button>
              </div>
            </div>

            <div class="row-between" style="border-top:1px solid var(--border);padding-top:12px;">
              <span class="xs muted">🛡️ Anti-cheat active during test: copy-paste disabled, time tracked, tab switches logged.</span>
              <div class="row-wrap">
                <button id="btn-preset-nocode" type="button" class="btn btn-sm">Demo: Non-Coding IT</button>
                <button id="btn-preset-beginner" type="button" class="btn btn-sm">Demo: Coding Learner</button>
                <button id="btn-preset-strong" type="button" class="btn btn-sm">Demo: Coding Pro</button>
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#btn-start-nocode').addEventListener('click', () => startAssessment('nocode'));
      container.querySelector('#btn-start-coding').addEventListener('click', () => startAssessment('coding'));
      const viewLast = container.querySelector('#btn-view-last');
      if (viewLast) {
        viewLast.addEventListener('click', () => {
          mode = 'report';
          render();
        });
      }
      container.querySelector('#btn-preset-nocode').addEventListener('click', () => loadPreset('nocode'));
      container.querySelector('#btn-preset-beginner').addEventListener('click', () => loadPreset('beginner'));
      container.querySelector('#btn-preset-strong').addEventListener('click', () => loadPreset('strong'));
    }

    function renderActive() {
      const ch = session.getActiveChallenge();
      const roundNum = session.getCurrentRoundNumber();
      const tierMeta = SP.TIER_LABELS[ch.tier];
      const trackMeta = SP.TRACK_META[ch.track];
      const history = session.getHistory();
      const snap = proctor.getSnapshot();

      const stepsBar = Array.from({ length: session.TOTAL_ROUNDS }, (_, i) => {
        const past = history[i];
        let cls = '';
        if (past) {
          cls = past.allPassed ? 'done-pass' : past.ratio >= 0.5 ? 'done-partial' : 'done-fail';
        } else if (i === roundNum - 1) {
          cls = 'active';
        }
        return `<div class="round-step ${cls}" title="Round ${i + 1}"></div>`;
      }).join('');

      let leftExtraHtml = '';
      if (ch.track === 'data_sql') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">Table: <code>${escapeHtml(ch.tableName)}</code> (${ch.rows.length} rows)</div>
            ${renderDataTable(ch.rows)}
            <div class="xs" style="font-weight:700;margin-top:4px;">Expected Result (${ch.expectedRows.length} rows):</div>
            ${renderDataTable(ch.expectedRows)}
          </div>
        `;
      } else if (ch.track === 'ui_fix') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">LIVE SCREEN PREVIEW ${ch.viewportClass ? '(320px Phone)' : ''}</div>
            <div class="ui-preview-frame">
              <div id="ui-live-preview" class="ui-preview-viewport ${escapeHtml(ch.viewportClass || '')}">
                ${editorDraft}
              </div>
            </div>
          </div>
        `;
      } else if (ch.track === 'it_helpdesk') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">IT DIAGNOSTIC LOGS</div>
            <div class="log-box">
              ${ch.logs.map((line) => `<div>${escapeHtml(line)}</div>`).join('')}
            </div>
          </div>
        `;
      } else if (ch.track === 'qa_spotter') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="xs" style="font-weight:700;">LIVE PHONE SCREEN TO INSPECT</div>
            <div class="ui-preview-frame">
              ${ch.previewHtml}
            </div>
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
                  <button type="button" class="btn btn-sm btn-move-up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Move step up">↑</button>
                  <button type="button" class="btn btn-sm btn-move-down" data-idx="${idx}" ${idx === sysOrder.length - 1 ? 'disabled' : ''} aria-label="Move step down">↓</button>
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
              <div class="row-between">
                <strong>Part 1 · Put Steps in Best Order</strong>
                <span class="xs muted">Tap ↑ / ↓</span>
              </div>
              <div class="pipeline-list">${stepCards}</div>
            </div>

            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;">
              <strong>Part 2 · Best Decision</strong>
              <p class="small muted">${escapeHtml(ch.guardQuestion)}</p>
              <div class="guard-options">${guardCards}</div>
            </div>

            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check My Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">
                ${roundNum === session.TOTAL_ROUNDS ? 'Finish & See Score →' : 'Submit & Next →'}
              </button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      } else if (ch.track === 'it_helpdesk') {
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
            <div class="stack-sm">
              <strong>1. What is the real Root Cause?</strong>
              <div class="guard-options">${causeHtml}</div>
            </div>
            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;">
              <strong>2. What should you do first to fix it?</strong>
              <div class="guard-options">${actionHtml}</div>
            </div>
            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check My Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">
                ${roundNum === session.TOTAL_ROUNDS ? 'Finish & See Score →' : 'Submit & Next →'}
              </button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      } else if (ch.track === 'data_audit') {
        const headHtml = ch.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('') + '<th>Flagged?</th>';
        const bodyHtml = ch.rows
          .map((r) => {
            const flagged = auditFlaggedRows.includes(r.id);
            return `
              <tr class="audit-row ${flagged ? 'flagged' : ''}" data-row-id="${escapeHtml(r.id)}">
                ${r.values.map((v) => `<td>${escapeHtml(v)}</td>`).join('')}
                <td><span class="badge ${flagged ? 'badge-warning' : ''}">${flagged ? 'Error Flagged' : 'Click to Flag'}</span></td>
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
              <div class="row-between">
                <strong>1. Click Every Row With an Error</strong>
                <span class="xs muted">${auditFlaggedRows.length} flagged</span>
              </div>
              <div class="data-table-wrap">
                <table class="data-table audit-table">
                  <thead><tr>${headHtml}</tr></thead>
                  <tbody>${bodyHtml}</tbody>
                </table>
              </div>
            </div>

            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;">
              <strong>2. Prevent Future Mistakes</strong>
              <p class="small muted">${escapeHtml(ch.ruleQuestion)}</p>
              <div class="guard-options">${ruleHtml}</div>
            </div>

            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check My Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">
                ${roundNum === session.TOTAL_ROUNDS ? 'Finish & See Score →' : 'Submit & Next →'}
              </button>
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
              <div class="row-between">
                <strong>Check ONLY the Real Bugs on That Screen</strong>
                <span class="xs muted">${qaSelectedDefects.length} selected</span>
              </div>
              <div class="guard-options">${defectHtml}</div>
            </div>

            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check My Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">
                ${roundNum === session.TOTAL_ROUNDS ? 'Finish & See Score →' : 'Submit & Next →'}
              </button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      } else {
        const editorTitle = ch.track === 'js_debug'
          ? `${ch.fnName}.js`
          : ch.track === 'data_sql'
            ? `${ch.tableName}_query.sql`
            : 'component.html';

        rightEditorHtml = `
          <div class="card stack-md protected-editor">
            <div class="editor-shell">
              <div class="editor-header">
                <span>${escapeHtml(editorTitle)} · Paste Disabled</span>
                <button id="btn-reset-code" type="button" class="btn btn-sm" style="min-height:28px;padding:3px 10px;">Reset Code</button>
              </div>
              <textarea
                id="workbench-editor"
                class="code-editor"
                spellcheck="false"
                autocapitalize="off"
                autocomplete="off"
                aria-label="Challenge code editor"
              >${escapeHtml(editorDraft)}</textarea>
            </div>

            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Check My Answer</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">
                ${roundNum === session.TOTAL_ROUNDS ? 'Finish & See Score →' : 'Submit & Next →'}
              </button>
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
                <strong>Round ${roundNum} of ${session.TOTAL_ROUNDS}</strong>
                <span class="badge ${tierMeta.badgeClass}">${escapeHtml(tierMeta.name)}</span>
                <span class="badge">${escapeHtml(trackMeta.shortName)}</span>
              </div>
              <div class="hud-metrics">
                <span id="hud-timer" class="badge">Time: ${SP.Adaptive.formatDuration(snap.roundElapsedSec)}</span>
                <span id="hud-integrity" class="badge ${snap.integrityScore >= 90 ? 'badge-success' : snap.integrityScore >= 75 ? 'badge-warning' : 'badge-danger'}">
                  Integrity: ${snap.integrityScore}%
                </span>
                <button id="btn-abort-assess" type="button" class="btn btn-sm btn-ghost">Exit</button>
              </div>
            </div>
            <div class="round-track" aria-label="Round progress">${stepsBar}</div>
            <div class="adaptive-banner">
              <strong>Adaptive Guide:</strong> ${escapeHtml(session.getLastReason())}
            </div>
          </div>

          <div class="workbench-grid">
            <div class="card ${ACCENT_BY_TRACK[ch.track] || ''} stack-md no-copy-zone">
              <div class="row-between">
                <span class="eyebrow">${escapeHtml(trackMeta.badge)}</span>
                <span class="xs muted">Target: ${ch.parSec}s</span>
              </div>
              <h2>${escapeHtml(ch.title)}</h2>
              <p class="small muted">${escapeHtml(ch.scenario)}</p>

              <div class="stack-sm">
                <strong class="small">What to do:</strong>
                <ol class="spec-list">
                  ${ch.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
                </ol>
              </div>

              ${leftExtraHtml}

              <div class="stack-sm">
                <button id="btn-toggle-hint" type="button" class="btn btn-sm" style="width:fit-content;">
                  ${hintRevealed ? 'Hint Shown (-10 pts)' : 'Need a Hint? (-10 pts)'}
                </button>
                ${hintRevealed ? `<div class="hint-box"><strong>Tip:</strong> ${escapeHtml(ch.hint)}</div>` : ''}
              </div>
            </div>

            ${rightEditorHtml}
          </div>
        </div>
      `;

      // Bind common controls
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
        editorEl.addEventListener('input', (e) => {
          editorDraft = e.target.value;
        });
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

      // Pipeline up/down
      container.querySelectorAll('.btn-move-up').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          if (i > 0) {
            const tmp = sysOrder[i - 1];
            sysOrder[i - 1] = sysOrder[i];
            sysOrder[i] = tmp;
            render();
          }
        });
      });

      container.querySelectorAll('.btn-move-down').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          if (i < sysOrder.length - 1) {
            const tmp = sysOrder[i + 1];
            sysOrder[i + 1] = sysOrder[i];
            sysOrder[i] = tmp;
            render();
          }
        });
      });

      container.querySelectorAll('input[name="sys-guard"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          sysGuardId = e.target.value;
          render();
        });
      });

      // Helpdesk radios
      container.querySelectorAll('input[name="hd-cause"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          hdCauseId = e.target.value;
          render();
        });
      });
      container.querySelectorAll('input[name="hd-action"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          hdActionId = e.target.value;
          render();
        });
      });

      // Data Audit table row toggles & rule radio
      container.querySelectorAll('.audit-row').forEach((row) => {
        row.addEventListener('click', () => {
          const rid = row.dataset.rowId;
          const idx = auditFlaggedRows.indexOf(rid);
          if (idx >= 0) auditFlaggedRows.splice(idx, 1);
          else auditFlaggedRows.push(rid);
          render();
        });
      });
      container.querySelectorAll('input[name="da-rule"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          auditRuleId = e.target.value;
          render();
        });
      });

      // QA Spotter checkboxes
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

      const skillCards = Object.values(report.skills)
        .map((s) => {
          const fillClass = s.score >= 75 ? 'fill-high' : s.score >= 55 ? 'fill-mid' : 'fill-low';
          const badgeClass = s.score >= 75 ? 'badge-success' : s.score >= 55 ? 'badge-primary' : 'badge-warning';
          return `
            <div class="card ${ACCENT_BY_TRACK[s.track] || ''} stack-sm">
              <div class="row-between">
                <strong>${escapeHtml(s.name)}</strong>
                <span class="badge ${badgeClass}">${s.score}/100 · ${escapeHtml(s.level)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${fillClass}" style="width:${s.score}%;"></div>
              </div>
              <p class="small muted"><strong>Why:</strong> ${escapeHtml(s.explanation)}</p>
            </div>
          `;
        })
        .join('');

      const journeyCards = report.journey
        .map((j) => {
          const trackShort = SP.TRACK_META[j.track] ? SP.TRACK_META[j.track].shortName : j.track;
          const statusClass = j.allPassed ? 'badge-success' : j.roundScore >= 55 ? 'badge-warning' : 'badge-danger';
          return `
            <div class="card-muted stack-sm">
              <div class="row-between">
                <span class="xs" style="font-weight:800;">Round ${j.roundNumber}</span>
                <span class="badge ${statusClass}">Tier ${j.tier}</span>
              </div>
              <div class="small" style="font-weight:700;">${escapeHtml(trackShort)}</div>
              <div class="xs muted">${j.passedCount}/${j.totalCount} checks · ${j.elapsedSec}s</div>
              <div class="xs" style="font-weight:700;">Score: ${j.roundScore}/100</div>
            </div>
          `;
        })
        .join('');

      const projectsList = (report.provenProjects || []).length
        ? `<div class="row-wrap">${report.provenProjects.map((p) => `<span class="badge badge-primary">${escapeHtml(p)}</span>`).join('')}</div>`
        : `<p class="xs muted">Complete rounds cleanly to earn verified mini-project badges.</p>`;

      container.innerHTML = `
        <div class="stack-lg">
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
                    <span class="eyebrow">${escapeHtml(report.pathLabel || 'Skill Report')}</span>
                    <span class="badge badge-success">${report.integrityScore}% Integrity</span>
                  </div>
                  <h2>${escapeHtml(report.overallLevel)}</h2>
                  <span class="xs muted">Time: ${SP.Adaptive.formatDuration(report.totalElapsedSec)} · Paste Blocks: ${report.pasteAttempts} · Tab Switches: ${report.tabSwitches}</span>
                </div>
              </div>

              <div class="row-wrap">
                <button id="btn-back-intro" type="button" class="btn">← Switch Path / Demo</button>
                <button id="btn-retake" type="button" class="btn">Retake</button>
                <button id="btn-next-roadmap" type="button" class="btn btn-primary">See Skill Gaps &amp; Plan →</button>
              </div>
            </div>
          </div>

          <div class="stack-sm">
            <h3>Your Skill Breakdown (Plain-English Proof)</h3>
            <div class="skill-cards-grid">${skillCards}</div>
          </div>

          <div class="card stack-sm">
            <strong>Real-World Tasks Proven in This Session</strong>
            ${projectsList}
          </div>

          <div class="card stack-sm">
            <div class="row-between">
              <h3>Adaptive Path (5 Rounds)</h3>
              <span class="xs muted">Started Tier 2 → adjusted automatically</span>
            </div>
            <div class="journey-grid">${journeyCards}</div>
          </div>
        </div>
      `;

      container.querySelector('#btn-back-intro').addEventListener('click', () => {
        mode = 'intro';
        render();
      });
      container.querySelector('#btn-retake').addEventListener('click', () => startAssessment(report.pathId || 'nocode'));
      container.querySelector('#btn-next-roadmap').addEventListener('click', () => {
        appApi.switchTab('roadmap');
      });
    }

    function render() {
      if (mode === 'active') {
        renderActive();
      } else if (mode === 'report') {
        renderReport();
      } else {
        renderIntro();
      }
    }

    return {
      render,
      isAssessmentActive: () => Boolean(session && mode === 'active')
    };
  }

  SP.createAssessView = createAssessView;
})(window);
