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
          ? 'Credential verified: SHA-256 fingerprint matches 100%.'
          : 'Tamper alert: Hash mismatch detected!',
        verificationResult.valid ? 'success' : 'danger'
      );
      render();
    }

    async function simulateTamper(trackKey, newVal) {
      if (!workingCredential) return;
      const clamped = Math.max(0, Math.min(100, Number(newVal) || 0));
      workingCredential.payload.skills[trackKey] = clamped;

      // Recalculate overallScore if someone fakes a skill score upward
      const vals = Object.values(workingCredential.payload.skills);
      workingCredential.payload.overallScore = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);

      verificationResult = await SP.ProofEngine.verifyCredential(workingCredential);
      appApi.showToast(`Edited ${trackKey} to ${clamped}. Click or inspect verification below!`, 'warning');
      render();
    }

    async function restoreGenuine() {
      const fresh = syncFromProfile(true);
      if (fresh) {
        verificationResult = await SP.ProofEngine.verifyCredential(workingCredential);
        appApi.showToast('Restored genuine sealed credential.', 'success');
      }
      render();
    }

    function copyText(text, label) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(
          () => appApi.showToast(`${label} copied to clipboard.`, 'success'),
          () => appApi.showToast(`Ready to copy: ${text}`, 'info')
        );
      } else {
        appApi.showToast(`Code: ${text}`, 'info');
      }
    }

    function renderEmptyState() {
      container.innerHTML = `
        <div class="card upcoming-card stack-md">
          <span class="eyebrow">Tab 3 · Verifiable Blind Proof</span>
          <h2>Mint Your Tamper-Resistant Skill Proof Card</h2>
          <p class="muted">
            Once you complete Tab 1 (or load a Demo Preset), SkillPramaan hides your college, marks,
            and personal identity behind an anonymous Talent ID and seals your proven scores with a real
            SHA-256 cryptographic fingerprint.
          </p>
          <div class="row-wrap">
            <button type="button" id="proof-goto-assess" class="btn btn-primary">Take Tab 1 Assessment</button>
            <button type="button" id="proof-load-demo" class="btn">Load Strong Demo &amp; Mint Card</button>
          </div>
        </div>
      `;

      container.querySelector('#proof-goto-assess').addEventListener('click', () => appApi.switchTab('assess'));
      container.querySelector('#proof-load-demo').addEventListener('click', () => {
        const demo = SP.Adaptive.createPresetReport('strong');
        appApi.saveProfile(demo);
        syncFromProfile(true);
        appApi.showToast('Minted Blind Skill Proof Card for Strong Builder demo.', 'success');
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
      const isTampered = verificationResult ? !verificationResult.valid : false;
      const isVerified = verificationResult ? verificationResult.valid : false;

      const skillRowsHtml = Object.keys(payload.skills)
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

      let verifyBannerHtml = `
        <div class="card-muted row-between">
          <span class="small muted">Click <strong>Verify Credential</strong> to recompute the SHA-256 fingerprint live and verify authenticity.</span>
          <button type="button" id="btn-verify-cred" class="btn btn-primary">Verify Credential</button>
        </div>
      `;

      if (verificationResult) {
        verifyBannerHtml = `
          <div class="verify-result-box ${isVerified ? 'verify-pass' : 'verify-fail'} stack-sm">
            <div class="row-between">
              <div class="row-wrap">
                <span class="badge ${isVerified ? 'badge-success' : 'badge-danger'}">
                  ${isVerified ? 'VERIFIED AUTHENTIC · HASH MATCH' : 'TAMPER DETECTED · INVALID CREDENTIAL'}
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
                <strong>Sealed Fingerprint:</strong>
                <code class="hash-line">${escapeHtml(verificationResult.expectedHash)}</code>
              </div>
              <div>
                <strong>Recomputed SHA-256:</strong>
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
              <div class="row-between">
                <strong class="small" style="color:var(--danger);">Traditional Biased Resume</strong>
                <span class="badge badge-danger">High Bias Risk</span>
              </div>
              <ul class="spec-list xs">
                <li><strong>Name &amp; Gender:</strong> Exposed on line 1</li>
                <li><strong>College Tier:</strong> "Regional Tier-3 Polytechnic" (often auto-filtered)</li>
                <li><strong>12th / CGPA:</strong> "64% / 6.3 CGPA" (ignores current coding skill)</li>
                <li><strong>Skill Claim:</strong> "Knows JS &amp; SQL" (unverified self-claim)</li>
              </ul>
            </div>
            <div class="card-muted stack-sm" style="border-color:var(--success-border);background:var(--success-soft);">
              <div class="row-between">
                <strong class="small" style="color:var(--success);">SkillPramaan Blind Card</strong>
                <span class="badge badge-success">Zero Pedigree Bias</span>
              </div>
              <ul class="spec-list xs">
                <li><strong>Identity:</strong> ${escapeHtml(payload.talentId)} (Anonymous)</li>
                <li><strong>College &amp; Marks:</strong> Completely hidden until interview shortlist</li>
                <li><strong>Proven Skill:</strong> ${payload.overallScore}/100 (${escapeHtml(payload.overallLevel)})</li>
                <li><strong>Trust Lock:</strong> SHA-256 sealed + ${payload.integrityScore}% anti-cheat integrity</li>
              </ul>
            </div>
          </div>
        `
        : '';

      const issuedLabel = new Date(payload.issuedAt).toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short'
      });

      container.innerHTML = `
        <div class="stack-lg">
          <!-- Top Controls -->
          <div class="row-between">
            <div>
              <span class="eyebrow">Tab 3 · Tamper-Resistant Blind Credential</span>
              <h2 style="margin-top:6px;">Your Verified Blind Skill Proof Card</h2>
            </div>
            <div class="row-wrap">
              <button type="button" id="btn-toggle-bias-compare" class="btn btn-sm">
                ${compareBiasMode ? 'Hide Bias Comparison' : 'Compare vs Traditional Resume'}
              </button>
              <button type="button" id="btn-copy-code" class="btn btn-sm">Copy Code</button>
            </div>
          </div>

          ${biasCompareHtml}

          <!-- Official Blind Skill Proof Card -->
          <div class="proof-card ${isVerified ? 'proof-card-valid' : ''} ${isTampered ? 'proof-card-tampered' : ''}">
            <div class="proof-card-header">
              <div class="stack-sm" style="gap:4px;">
                <span class="xs" style="opacity:0.85;letter-spacing:0.06em;text-transform:uppercase;font-weight:700;">
                  SkillPramaan · Blind Skill Passport
                </span>
                <div class="row-wrap">
                  <h3 style="color:#ffffff;">${escapeHtml(payload.talentId)}</h3>
                  <span class="badge" style="background:rgba(255,255,255,0.16);color:#ffffff;border-color:rgba(255,255,255,0.3);">
                    Bias-Shield Active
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
                    <strong class="xs muted" style="text-transform:uppercase;letter-spacing:0.04em;">Verified Competencies (Zero-Trivia)</strong>
                    <div class="proof-skills-grid">${skillRowsHtml}</div>
                  </div>

                  <div class="stack-sm">
                    <strong class="xs muted" style="text-transform:uppercase;letter-spacing:0.04em;">Personal Bias Fields Masked</strong>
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
                    <span class="xs muted" style="font-weight:700;">SHA-256 Digital Fingerprint</span>
                    <code class="hash-line">${escapeHtml(workingCredential.proofHash)}</code>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Live Verification Checker -->
          ${verifyBannerHtml}

          <!-- Judge Demo: Live Tamper Attack Simulator -->
          <div class="card stack-md">
            <div class="row-between">
              <div class="stack-sm" style="gap:2px;">
                <h3>Live Tamper-Resistance Lab (Demo for Judges)</h3>
                <p class="small muted">
                  Try acting like a dishonest candidate editing a score inside browser storage/HTML.
                  Change any score below and watch <strong>Verify Credential</strong> catch the fake instantly.
                </p>
              </div>
              <div class="row-wrap">
                <button type="button" id="btn-sim-tamper" class="btn btn-sm" style="border-color:var(--danger-border);color:var(--danger);">
                  Simulate Score Tamper (JS → 99)
                </button>
                <button type="button" id="btn-restore-lab" class="btn btn-sm">Reset Genuine</button>
              </div>
            </div>

            <div class="tamper-controls-grid">
              <div class="stack-sm">
                <label for="tamper-track-select" class="xs" style="font-weight:700;">Skill to Edit</label>
                <select id="tamper-track-select" class="select-input">
                  <option value="js_debug">JS &amp; Logic Debugging (real: ${genuineCred.payload.skills.js_debug})</option>
                  <option value="data_sql">Data &amp; Query Thinking (real: ${genuineCred.payload.skills.data_sql})</option>
                  <option value="ui_fix">UI &amp; Accessibility (real: ${genuineCred.payload.skills.ui_fix})</option>
                  <option value="sys_logic">System &amp; Edge-Case (real: ${genuineCred.payload.skills.sys_logic})</option>
                </select>
              </div>
              <div class="stack-sm">
                <label for="tamper-score-input" class="xs" style="font-weight:700;">Fake Score (0–100)</label>
                <input id="tamper-score-input" type="number" min="0" max="100" value="99" class="text-input" />
              </div>
              <div class="stack-sm" style="justify-content:flex-end;">
                <button type="button" id="btn-apply-tamper" class="btn btn-sm">Apply Edit &amp; Re-Verify</button>
              </div>
            </div>

            <div class="row-between" style="border-top:1px solid var(--border);padding-top:12px;">
              <span class="xs muted">Want to see how recruiters discover Blind Cards like yours?</span>
              <button type="button" id="btn-goto-recruiter" class="btn btn-sm btn-primary">Open Recruiter View →</button>
            </div>
          </div>
        </div>
      `;

      // Bind handlers
      container.querySelector('#btn-toggle-bias-compare').addEventListener('click', () => {
        compareBiasMode = !compareBiasMode;
        render();
      });

      container.querySelector('#btn-copy-code').addEventListener('click', () => {
        copyText(workingCredential.verificationCode, 'Verification code');
      });

      const verifyBtn = container.querySelector('#btn-verify-cred');
      if (verifyBtn) verifyBtn.addEventListener('click', runVerification);

      const restoreBtn = container.querySelector('#btn-restore-cred');
      if (restoreBtn) restoreBtn.addEventListener('click', restoreGenuine);

      container.querySelector('#btn-restore-lab').addEventListener('click', restoreGenuine);

      container.querySelector('#btn-sim-tamper').addEventListener('click', () => {
        simulateTamper('js_debug', 99);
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
