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
    let editorDraft = '';
    let sysOrder = [];
    let sysGuardId = '';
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
      if (!ch) return;
      if (ch.track === 'js_debug') {
        editorDraft = ch.starterCode;
      } else if (ch.track === 'data_sql') {
        editorDraft = ch.starterQuery;
      } else if (ch.track === 'ui_fix') {
        editorDraft = ch.starterHtml;
      } else if (ch.track === 'sys_logic') {
        sysOrder = ch.steps.map((s) => s.id);
        sysGuardId = '';
      }
    }

    function startAssessment() {
      session = SP.Adaptive.createAdaptiveSession();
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
      appApi.showToast(
        presetType === 'strong'
          ? 'Loaded sample Strong Builder assessment profile.'
          : 'Loaded sample Emerging Learner assessment profile.',
        'success'
      );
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
      } else if (ch.track === 'sys_logic') {
        lastEval = SP.Evaluator.evaluateSysChallenge(ch, sysOrder, sysGuardId);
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
        appApi.showToast('Assessment complete! Explainable Skill Card generated.', 'success');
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
            Click <strong>Run Live Tests</strong> to verify your solution against hidden edge cases before submitting.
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
          <strong class="small">Live Verification Console</strong>
          ${summaryBadge}
        </div>
        ${rowsHtml}
        ${sqlPreviewHtml}
      `;
    }

    function renderIntro() {
      const existing = appApi.getProfile();
      const tracksHtml = Object.values(SP.TRACK_META)
        .map((t) => `
          <div class="track-card">
            <div class="row-between">
              <strong>${escapeHtml(t.name)}</strong>
              <span class="badge badge-primary">${escapeHtml(t.badge)}</span>
            </div>
            <p class="small muted">${escapeHtml(t.description)}</p>
          </div>
        `)
        .join('');

      container.innerHTML = `
        <div class="stack-lg">
          <div class="hero-grid">
            <div class="card stack-md">
              <span class="eyebrow">Tab 1 · Adaptive Skill Workbench</span>
              <h1>Prove real skills—not memorized MCQ trivia.</h1>
              <p class="muted">
                Solve <strong>5 live hands-on engineering tasks</strong> (debugging JavaScript, repairing SQL queries,
                fixing broken mobile UI accessibility, and designing edge-case safe systems). Difficulty automatically
                adapts up or down after every round based on your accuracy, speed, and hint usage.
              </p>

              <div class="row-wrap">
                <span class="badge badge-success">Copy-Paste Protected</span>
                <span class="badge badge-primary">Tab-Switch Tracked</span>
                <span class="badge">Runs Offline · Low-Data Ready</span>
              </div>

              <div class="row-wrap" style="padding-top:4px;">
                <button id="btn-start-assess" type="button" class="btn btn-primary">
                  Start 5-Round Adaptive Assessment
                </button>
                ${existing ? `<button id="btn-view-last" type="button" class="btn">View Saved Score (${existing.overallScore}/100)</button>` : ''}
              </div>
            </div>

            <div class="card-muted stack-md">
              <div class="row-between">
                <strong>How Adaptive Calibration Works</strong>
                <span class="badge">~4 mins</span>
              </div>
              <ol class="spec-list small muted" style="padding-left:18px;">
                <li><strong>Starts at Tier 2 (Applied)</strong> to avoid wasting your time on trivial basics.</li>
                <li><strong>Solve fast &amp; clean (0 hints)</strong> → jumps straight to <strong>Tier 3 Production</strong>.</li>
                <li><strong>Hit a blocker</strong> → steps safely to <strong>Tier 1 Foundation</strong> to locate exact gaps.</li>
                <li><strong>Explainable Breakdown</strong> → shows <em>why</em> you earned every single point.</li>
              </ol>

              <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:10px;">
                <span class="xs muted" style="font-weight:700;">JUDGE QUICK-DEMO PRESETS (Instant Load)</span>
                <div class="row-wrap">
                  <button id="btn-preset-strong" type="button" class="btn btn-sm">Demo: Strong Builder</button>
                  <button id="btn-preset-beginner" type="button" class="btn btn-sm">Demo: Emerging Learner</button>
                </div>
              </div>
            </div>
          </div>

          <div class="stack-sm">
            <h3>4 Practical Skill Tracks Covered</h3>
            <div class="track-grid">${tracksHtml}</div>
          </div>
        </div>
      `;

      container.querySelector('#btn-start-assess').addEventListener('click', startAssessment);
      const viewLast = container.querySelector('#btn-view-last');
      if (viewLast) {
        viewLast.addEventListener('click', () => {
          mode = 'report';
          render();
        });
      }
      container.querySelector('#btn-preset-strong').addEventListener('click', () => loadPreset('strong'));
      container.querySelector('#btn-preset-beginner').addEventListener('click', () => loadPreset('beginner'));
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
            <div class="xs" style="font-weight:700;margin-top:4px;">Expected Result Shape (${ch.expectedRows.length} rows):</div>
            ${renderDataTable(ch.expectedRows)}
          </div>
        `;
      } else if (ch.track === 'ui_fix') {
        leftExtraHtml = `
          <div class="stack-sm">
            <div class="row-between">
              <span class="xs" style="font-weight:700;">LIVE RENDERED UI PREVIEW ${ch.viewportClass ? '(320px Phone Frame)' : ''}</span>
              <span class="xs muted">Updates when you test</span>
            </div>
            <div class="ui-preview-frame">
              <div id="ui-live-preview" class="ui-preview-viewport ${escapeHtml(ch.viewportClass || '')}">
                ${editorDraft}
              </div>
            </div>
          </div>
        `;
      }

      let rightEditorHtml = '';
      if (ch.track === 'sys_logic') {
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
                <strong>Part A · Arrange Safe Execution Order</strong>
                <span class="xs muted">Use ↑ / ↓ buttons</span>
              </div>
              <div class="pipeline-list">${stepCards}</div>
            </div>

            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;">
              <strong>Part B · Choose Critical Failure Guard</strong>
              <p class="small muted">${escapeHtml(ch.guardQuestion)}</p>
              <div class="guard-options">${guardCards}</div>
            </div>

            <div class="row-between">
              <button id="btn-run-tests" type="button" class="btn">Test Architecture</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">
                ${roundNum === session.TOTAL_ROUNDS ? 'Finish & Generate Proof →' : 'Submit & Next Round →'}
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
              <button id="btn-run-tests" type="button" class="btn">Run Live Tests</button>
              <button id="btn-submit-round" type="button" class="btn btn-primary">
                ${roundNum === session.TOTAL_ROUNDS ? 'Finish & Generate Score →' : 'Submit & Next Round →'}
              </button>
            </div>
            <div id="test-console-box" class="test-console"></div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="stack-md">
          <!-- Adaptive Telemetry HUD -->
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
              <strong>Adaptive Engine:</strong> ${escapeHtml(session.getLastReason())}
            </div>
          </div>

          <!-- Split Workbench -->
          <div class="workbench-grid">
            <div class="card stack-md no-copy-zone">
              <div class="row-between">
                <span class="eyebrow">${escapeHtml(trackMeta.badge)}</span>
                <span class="xs muted">Par time: ${ch.parSec}s</span>
              </div>
              <h2>${escapeHtml(ch.title)}</h2>
              <p class="small muted">${escapeHtml(ch.scenario)}</p>

              <div class="stack-sm">
                <strong class="small">Requirements to pass:</strong>
                <ol class="spec-list">
                  ${ch.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
                </ol>
              </div>

              ${leftExtraHtml}

              <div class="stack-sm">
                <button id="btn-toggle-hint" type="button" class="btn btn-sm" style="width:fit-content;">
                  ${hintRevealed ? 'Hint Unlocked (-10 pts bonus)' : 'Need a Hint? (-10 pts bonus)'}
                </button>
                ${hintRevealed ? `<div class="hint-box"><strong>Guidance:</strong> ${escapeHtml(ch.hint)}</div>` : ''}
              </div>
            </div>

            ${rightEditorHtml}
          </div>
        </div>
      `;

      // Bind HUD controls
      container.querySelector('#btn-abort-assess').addEventListener('click', abortAssessment);
      container.querySelector('#btn-toggle-hint').addEventListener('click', () => {
        if (!hintRevealed) {
          hintRevealed = true;
          const ta = container.querySelector('#workbench-editor');
          if (ta) editorDraft = ta.value;
          render();
        }
      });

      // Bind Editor / Pipeline controls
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
            <div class="card stack-sm">
              <div class="row-between">
                <strong>${escapeHtml(s.name)}</strong>
                <span class="badge ${badgeClass}">${s.score}/100 · ${escapeHtml(s.level)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${fillClass}" style="width:${s.score}%;"></div>
              </div>
              <p class="small muted"><strong>Why this score:</strong> ${escapeHtml(s.explanation)}</p>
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

      const auditLogHtml = report.proctorEvents && report.proctorEvents.length
        ? `<ul class="spec-list xs muted">${report.proctorEvents.map((ev) => `<li>[${escapeHtml(ev.time)}] ${escapeHtml(ev.detail)} (-${ev.penalty}%)</li>`).join('')}</ul>`
        : `<p class="small muted">Clean session: 0 copy-paste attempts and 0 tab switches recorded.</p>`;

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
                  <span class="eyebrow">Explainable Skill Report</span>
                  <h2>${escapeHtml(report.overallLevel)}</h2>
                  <div class="row-wrap">
                    <span class="badge badge-success">Integrity: ${report.integrityScore}%</span>
                    <span class="badge">Duration: ${SP.Adaptive.formatDuration(report.totalElapsedSec)}</span>
                    <span class="badge">Paste Blocks: ${report.pasteAttempts}</span>
                    <span class="badge">Tab Switches: ${report.tabSwitches}</span>
                  </div>
                </div>
              </div>

              <div class="row-wrap">
                <button id="btn-back-intro" type="button" class="btn">← Presets / Overview</button>
                <button id="btn-retake" type="button" class="btn">Retake Assessment</button>
                <button id="btn-next-roadmap" type="button" class="btn btn-primary">View Gap &amp; Roadmap →</button>
              </div>
            </div>
          </div>

          <div class="stack-sm">
            <h3>Explainable Breakdown (Why You Earned This Level)</h3>
            <div class="skill-cards-grid">${skillCards}</div>
          </div>

          <div class="card stack-sm">
            <div class="row-between">
              <h3>Adaptive Difficulty Journey</h3>
              <span class="xs muted">Started Tier 2 → adapted dynamically</span>
            </div>
            <div class="journey-grid">${journeyCards}</div>
          </div>

          <div class="card-muted stack-sm">
            <div class="row-between">
              <strong>Anti-Cheat Integrity Audit Log</strong>
              <span class="badge ${report.integrityScore >= 90 ? 'badge-success' : 'badge-warning'}">${report.integrityScore}% Integrity</span>
            </div>
            ${auditLogHtml}
          </div>
        </div>
      `;

      container.querySelector('#btn-back-intro').addEventListener('click', () => {
        mode = 'intro';
        render();
      });
      container.querySelector('#btn-retake').addEventListener('click', startAssessment);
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
