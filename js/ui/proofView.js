(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const CRED_KEY = 'skillpramaan_credential_v1';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cloneCred(cred) {
    return cred ? JSON.parse(JSON.stringify(cred)) : null;
  }

  function createProofView(container, appApi) {
    let workingCredential = null;
    let sealedSignature = '';
    let verificationResult = null;
    let compareBiasMode = false;

    function syncFromProfile(forceFresh) {
      const profile = appApi.getProfile();
      if (!profile) {
        workingCredential = null;
        verificationResult = null;
        return null;
      }

      const freshCred = SP.ProofEngine.buildCredentialFromProfile(profile);
      const profileSig = freshCred.proofHash;

      if (forceFresh || !workingCredential || sealedSignature !== profileSig) {
        sealedSignature = profileSig;
        workingCredential = cloneCred(freshCred);
        appApi.saveStorage(CRED_KEY, freshCred);
        verificationResult = null;
      }
      return freshCred;
    }

    async function runVerification() {
      if (!workingCredential) return;
      verificationResult = await SP.ProofEngine.verifyCredential(workingCredential);
      appApi.showToast(
        verificationResult.valid
          ? 'Proof verified authentic!'
          : 'Tamper detected: edited score does not match!',
        verificationResult.valid ? 'success' : 'danger'
      );
      render();
    }

    async function simulateTamper(trackKey, newVal) {
      if (!workingCredential) return;
      const clamped = Math.max(0, Math.min(100, Number(newVal) || 0));
      workingCredential.payload.skills[trackKey] = clamped;

      const vals = Object.values(workingCredential.payload.skills);
      workingCredential.payload.overallScore = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);

      verificationResult = await SP.ProofEngine.verifyCredential(workingCredential);
      appApi.showToast(`Changed ${trackKey} to ${clamped} — check Tamper Alert below!`, 'warning');
      render();
    }

    async function restoreGenuine() {
      const fresh = syncFromProfile(true);
      if (fresh) {
        verificationResult = await SP.ProofEngine.verifyCredential(workingCredential);
        appApi.showToast('Restored genuine sealed card.', 'success');
      }
      render();
    }

    function copyText(text, label) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(
          () => appApi.showToast(`${label} copied.`, 'success'),
          () => appApi.showToast(`Code: ${text}`, 'info')
        );
      } else {
        appApi.showToast(`Code: ${text}`, 'info');
      }
    }

    function renderEmptyState() {
      container.innerHTML = `
        <div class="card upcoming-card stack-md">
          <span class="eyebrow">Step 3 · Blind Skill Proof Card</span>
          <h2>Get Your Tamper-Proof Skill Card</h2>
          <p class="muted">
            Finish Tab 1 (Coding or Non-Coding IT) or load a Demo to get a Blind Skill Card that hides your
            college, marks, and personal info behind a tamper-proof digital seal.
          </p>
          <div class="row-wrap">
            <button type="button" id="proof-goto-assess" class="btn btn-primary">Take Skill Check</button>
            <button type="button" id="proof-load-nocode" class="btn">Demo: Non-Coding IT Card</button>
            <button type="button" id="proof-load-demo" class="btn">Demo: Coding Card</button>
          </div>
        </div>
      `;

      container.querySelector('#proof-goto-assess').addEventListener('click', () => appApi.switchTab('assess'));
      container.querySelector('#proof-load-nocode').addEventListener('click', () => {
        appApi.saveProfile(SP.Adaptive.createPresetReport('nocode'));
        syncFromProfile(true);
        render();
      });
      container.querySelector('#proof-load-demo').addEventListener('click', () => {
        appApi.saveProfile(SP.Adaptive.createPresetReport('strong'));
        syncFromProfile(true);
        render();
      });
    }

    function render() {
      const genuineCred = syncFromProfile(false);
      if (!genuineCred || !workingCredential) {
        renderEmptyState();
        return;
      }

      const payload = workingCredential.payload;
      const skillKeys = Object.keys(payload.skills);
      const firstTrackKey = skillKeys[0] || 'it_helpdesk';
      const isTampered = verificationResult ? !verificationResult.valid : false;
      const isVerified = verificationResult ? verificationResult.valid : false;

      const skillRowsHtml = skillKeys
        .map((trackKey) => {
          const meta = SP.TRACK_META[trackKey];
          const score = payload.skills[trackKey];
          const origScore = genuineCred.payload.skills[trackKey];
          const changed = score !== origScore;
          return `
            <div class="proof-skill-chip ${changed ? 'tampered-chip' : ''}">
              <span class="xs muted">${escapeHtml(meta ? meta.shortName : trackKey)}</span>
              <strong class="small">${score}/100 ${changed ? `(was ${origScore})` : ''}</strong>
            </div>
          `;
        })
        .join('');

      const redactedPillsHtml = genuineCred.redactedFields
        .map((rf) => `
          <div class="redacted-row">
            <span class="xs" style="font-weight:700;">${escapeHtml(rf.field)}</span>
            <span class="redacted-mask xs">${escapeHtml(rf.hiddenValue)}</span>
          </div>
        `)
        .join('');

      const projectsHtml = (genuineCred.provenProjects || []).length
        ? `<div class="row-wrap">${genuineCred.provenProjects.map((p) => `<span class="badge badge-primary">${escapeHtml(p)}</span>`).join('')}</div>`
        : `<span class="xs muted">Projects verified during assessment appear here.</span>`;

      let verifyBannerHtml = `
        <div class="card-muted row-between">
          <span class="small muted">Click <strong>Verify Credential</strong> to confirm nobody edited these scores.</span>
          <button type="button" id="btn-verify-cred" class="btn btn-primary">Verify Credential</button>
        </div>
      `;

      if (verificationResult) {
        verifyBannerHtml = `
          <div class="verify-result-box ${isVerified ? 'verify-pass' : 'verify-fail'} stack-sm">
            <div class="row-between">
              <div class="row-wrap">
                <span class="badge ${isVerified ? 'badge-success' : 'badge-danger'}">
                  ${isVerified ? 'VERIFIED AUTHENTIC · HASH MATCH' : 'TAMPER DETECTED · INVALID'}
                </span>
                <strong>${escapeHtml(verificationResult.recomputedCode)}</strong>
              </div>
              <div class="row-wrap">
                <button type="button" id="btn-verify-cred" class="btn btn-sm">Re-Verify</button>
                ${isTampered ? `<button type="button" id="btn-restore-cred" class="btn btn-sm btn-success">Restore Genuine Card</button>` : ''}
              </div>
            </div>
            <p class="small">${escapeHtml(verificationResult.reason)}</p>
            <div class="hash-compare-grid xs">
              <div>
                <strong>Original Seal:</strong>
                <code class="hash-line">${escapeHtml(verificationResult.expectedHash)}</code>
              </div>
              <div>
                <strong>Live Check:</strong>
                <code class="hash-line ${isTampered ? 'hash-mismatch' : 'hash-match'}">${escapeHtml(verificationResult.computedHash)}</code>
              </div>
            </div>
          </div>
        `;
      }

      const biasCompareHtml = compareBiasMode
        ? `
          <div class="bias-compare-grid">
            <div class="card-muted stack-sm" style="border-color:var(--danger-border);background:var(--danger-soft);">
              <strong class="small" style="color:var(--danger);">Old Marks-Based Resume</strong>
              <ul class="spec-list xs">
                <li><strong>Example:</strong> Pradeep has strong hands-on skills but 58% marks.</li>
                <li><strong>Problem:</strong> Auto-rejected by 70% college/CGPA cutoff before any test.</li>
                <li><strong>Certificates:</strong> Video completion certificates don't prove real work.</li>
              </ul>
            </div>
            <div class="card-muted stack-sm" style="border-color:var(--success-border);background:var(--success-soft);">
              <strong class="small" style="color:var(--success);">SkillPramaan Blind Proof Card</strong>
              <ul class="spec-list xs">
                <li><strong>Identity:</strong> ${escapeHtml(payload.talentId)} (Name, College &amp; Marks hidden)</li>
                <li><strong>Proven Skill:</strong> ${payload.overallScore}/100 + verified mini-projects</li>
                <li><strong>Trust Lock:</strong> Tamper-proof SHA-256 seal + ${payload.integrityScore}% integrity</li>
              </ul>
            </div>
          </div>
        `
        : '';

      const issuedLabel = new Date(payload.issuedAt).toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short'
      });

      const selectOptsHtml = skillKeys
        .map((k) => {
          const label = SP.TRACK_META[k] ? SP.TRACK_META[k].shortName : k;
          return `<option value="${escapeHtml(k)}">${escapeHtml(label)} (real: ${genuineCred.payload.skills[k]})</option>`;
        })
        .join('');

      container.innerHTML = `
        <div class="stack-lg">
          <div id="proof-controls-top" class="row-between">
            <div>
              <span class="eyebrow">Step 3 · Bias-Free Skill Proof Card</span>
              <h2 style="margin-top:6px;">Your Verified Blind Card</h2>
            </div>
            <div class="row-wrap">
              <button type="button" id="btn-toggle-bias-compare" class="btn btn-sm">
                ${compareBiasMode ? 'Hide Comparison' : 'Compare vs Marks Resume'}
              </button>
              <button type="button" id="btn-copy-code" class="btn btn-sm">Copy Code</button>
              <button type="button" id="btn-print-proof" class="btn btn-sm">Print / Save PDF</button>
            </div>
          </div>

          ${biasCompareHtml}

          <div class="proof-card ${isVerified ? 'proof-card-valid' : ''} ${isTampered ? 'proof-card-tampered' : ''}">
            <div class="proof-card-header">
              <div class="stack-sm" style="gap:4px;">
                <span class="xs" style="opacity:0.85;letter-spacing:0.06em;text-transform:uppercase;font-weight:700;">
                  SkillPramaan · Blind Skill Passport (${escapeHtml(payload.pathId === 'nocode' ? 'Non-Coding IT' : 'Coding Tech')})
                </span>
                <div class="row-wrap">
                  <h3 style="color:#ffffff;">${escapeHtml(payload.talentId)}</h3>
                  <span class="badge" style="background:rgba(255,255,255,0.16);color:#ffffff;border-color:rgba(255,255,255,0.3);">
                    College &amp; Marks Hidden
                  </span>
                </div>
                <span class="xs" style="opacity:0.85;">Issued ${escapeHtml(issuedLabel)} · ${payload.roundsCompleted} Proctored Tasks</span>
              </div>

              <div class="proof-score-pill">
                <span class="proof-score-big">${payload.overallScore}</span>
                <span class="xs">/ 100 · ${escapeHtml(payload.overallLevel)}</span>
              </div>
            </div>

            <div class="proof-card-body">
              <div class="proof-main-grid">
                <div class="stack-md">
                  <div class="stack-sm">
                    <strong class="xs muted" style="text-transform:uppercase;">Verified Skills</strong>
                    <div class="proof-skills-grid">${skillRowsHtml}</div>
                  </div>

                  <div class="stack-sm">
                    <strong class="xs muted" style="text-transform:uppercase;">Proven Real-World Tasks / Projects</strong>
                    ${projectsHtml}
                  </div>

                  <div class="stack-sm">
                    <strong class="xs muted" style="text-transform:uppercase;">Personal Bias Fields Hidden</strong>
                    <div class="stack-sm">${redactedPillsHtml}</div>
                  </div>
                </div>

                <div class="proof-seal-panel">
                  ${SP.ProofEngine.renderHashMatrixSvg(workingCredential.proofHash)}
                  <div class="stack-sm" style="gap:3px;text-align:center;">
                    <span class="xs" style="font-weight:800;">${escapeHtml(workingCredential.verificationCode)}</span>
                    <span class="xs muted">Integrity: ${payload.integrityScore}% · Paste Blocks: ${payload.pasteAttempts}</span>
                  </div>
                  <div class="hash-box-mini">
                    <span class="xs muted" style="font-weight:700;">SHA-256 Seal</span>
                    <code class="hash-line">${escapeHtml(workingCredential.proofHash)}</code>
                  </div>
                </div>
              </div>
            </div>
          </div>

          ${verifyBannerHtml}

          <div id="proof-tamper-lab" class="card stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:2px;">
                <h3>Test Tamper Protection (For Judges)</h3>
                <p class="small muted">Edit any score below to see how the digital seal catches fake edits immediately.</p>
              </div>
              <div class="row-wrap">
                <button type="button" id="btn-sim-tamper" class="btn btn-sm" style="border-color:var(--danger-border);color:var(--danger);">
                  Simulate Fake Edit (→ 99)
                </button>
                <button type="button" id="btn-restore-lab" class="btn btn-sm">Reset Genuine</button>
              </div>
            </div>

            <div class="tamper-controls-grid">
              <div class="stack-sm">
                <label for="tamper-track-select" class="xs" style="font-weight:700;">Skill to Edit</label>
                <select id="tamper-track-select" class="select-input">${selectOptsHtml}</select>
              </div>
              <div class="stack-sm">
                <label for="tamper-score-input" class="xs" style="font-weight:700;">Fake Score (0–100)</label>
                <input id="tamper-score-input" type="number" min="0" max="100" value="99" class="text-input" />
              </div>
              <div class="stack-sm" style="justify-content:flex-end;">
                <button type="button" id="btn-apply-tamper" class="btn btn-sm">Apply Edit &amp; Check</button>
              </div>
            </div>

            <div class="row-between" style="border-top:1px solid var(--border);padding-top:12px;">
              <span class="xs muted">Next: see how companies discover Blind Cards by skill &amp; projects.</span>
              <button type="button" id="btn-goto-recruiter" class="btn btn-sm btn-primary">Open Recruiter View →</button>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#btn-toggle-bias-compare').addEventListener('click', () => {
        compareBiasMode = !compareBiasMode;
        render();
      });
      container.querySelector('#btn-copy-code').addEventListener('click', () => {
        copyText(workingCredential.verificationCode, 'Verification code');
      });
      container.querySelector('#btn-print-proof').addEventListener('click', () => {
        global.print();
      });

      const verifyBtn = container.querySelector('#btn-verify-cred');
      if (verifyBtn) verifyBtn.addEventListener('click', runVerification);

      const restoreBtn = container.querySelector('#btn-restore-cred');
      if (restoreBtn) restoreBtn.addEventListener('click', restoreGenuine);

      container.querySelector('#btn-restore-lab').addEventListener('click', restoreGenuine);
      container.querySelector('#btn-sim-tamper').addEventListener('click', () => {
        simulateTamper(firstTrackKey, 99);
      });
      container.querySelector('#btn-apply-tamper').addEventListener('click', () => {
        const track = container.querySelector('#tamper-track-select').value;
        const val = container.querySelector('#tamper-score-input').value;
        simulateTamper(track, val);
      });
      container.querySelector('#btn-goto-recruiter').addEventListener('click', () => {
        appApi.switchTab('recruiter');
      });
    }

    return {
      render,
      syncFromProfile
    };
  }

  SP.createProofView = createProofView;
})(window);
