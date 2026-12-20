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
          ? 'Genuine card! Nobody altered these scores.'
          : 'Fake edit caught! These scores were changed.',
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
      appApi.showToast(`Changed score to ${clamped} — notice the warning below!`, 'warning');
      render();
    }

    async function restoreGenuine() {
      const fresh = syncFromProfile(true);
      if (fresh) {
        verificationResult = await SP.ProofEngine.verifyCredential(workingCredential);
        appApi.showToast('Original genuine card restored.', 'success');
      }
      render();
    }

    function copyText(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(
          () => appApi.showToast('Card code copied!', 'success'),
          () => appApi.showToast(`Code: ${text}`, 'info')
        );
      } else {
        appApi.showToast(`Code: ${text}`, 'info');
      }
    }

    function renderEmptyState() {
      container.innerHTML = `
        <div class="card upcoming-card stack-md">
          <span class="eyebrow">Trusted Skill Card</span>
          <h2>Get Your Bias-Free Skill Card</h2>
          <p class="muted">
            Once a student finishes the 5-task skill check (or loads a sample), they get an official card that hides their
            name, college, and school marks—and catches any fake editing.
          </p>
          <div class="row-wrap">
            <button type="button" id="proof-goto-assess" class="btn btn-primary">Take 5-Task Skill Check</button>
            <button type="button" id="proof-load-iti" class="btn">Try Sample Card (Pradeep · ITI)</button>
          </div>
        </div>
      `;

      container.querySelector('#proof-goto-assess').addEventListener('click', () => appApi.switchTab('assess'));
      container.querySelector('#proof-load-iti').addEventListener('click', () => {
        appApi.quickDemoAccount('pradeep_iti');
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
              <strong class="small">${score} / 100 ${changed ? `(real: ${origScore})` : ''}</strong>
            </div>
          `;
        })
        .join('');

      const projectsHtml = (genuineCred.provenProjects || []).length
        ? `<ul class="spec-list small">${genuineCred.provenProjects.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`
        : `<span class="xs muted">Completed tasks will appear here.</span>`;

      let verifyBannerHtml = `
        <div class="card-muted row-between">
          <span class="small muted">Press this button to make sure nobody edited or faked the marks on this card.</span>
          <button type="button" id="btn-verify-cred" class="btn btn-primary">Verify Credential</button>
        </div>
      `;

      if (verificationResult) {
        verifyBannerHtml = `
          <div class="verify-result-box ${isVerified ? 'verify-pass' : 'verify-fail'} stack-sm">
            <div class="row-between">
              <strong class="small">
                ${isVerified ? '✓ Genuine Card! All scores match the original lock.' : '✗ Fake Edit Caught! Someone changed these scores.'}
              </strong>
              <div class="row-wrap">
                <button type="button" id="btn-verify-cred" class="btn btn-sm">Check Again</button>
                ${isTampered ? `<button type="button" id="btn-restore-cred" class="btn btn-sm btn-success">Restore Genuine Card</button>` : ''}
              </div>
            </div>
          </div>
        `;
      }

      const biasCompareHtml = compareBiasMode
        ? `
          <div class="bias-compare-grid">
            <div class="card-muted stack-sm" style="border-color:var(--danger-border);background:var(--danger-soft);">
              <strong class="small" style="color:var(--danger);">Old Marks Resume (Unfair)</strong>
              <ul class="spec-list xs">
                <li>Shows college name, marks %, age &amp; hometown.</li>
                <li>Skilled learners like Pradeep (58% marks) get rejected automatically.</li>
              </ul>
            </div>
            <div class="card-muted stack-sm" style="border-color:var(--success-border);background:var(--success-soft);">
              <strong class="small" style="color:var(--success);">SkillPramaan Card (Fair)</strong>
              <ul class="spec-list xs">
                <li>Hides name, college, marks, DOB &amp; address behind ID ${escapeHtml(payload.talentId)}.</li>
                <li>Shows real tasks solved (${payload.overallScore}/100) + locked against fake edits.</li>
              </ul>
            </div>
          </div>
        `
        : '';

      const issuedLabel = new Date(payload.issuedAt).toLocaleDateString([], { dateStyle: 'medium' });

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
              <h2>Trusted Skill Card</h2>
              <p class="small muted">College name, school marks &amp; personal info are hidden so everyone gets a fair chance.</p>
            </div>
            <button type="button" id="btn-copy-code" class="btn btn-sm">Copy Card Code</button>
          </div>

          <div class="proof-card ${isVerified ? 'proof-card-valid' : ''} ${isTampered ? 'proof-card-tampered' : ''}">
            <div class="proof-card-header">
              <div class="stack-sm" style="gap:4px;">
                <span class="xs" style="opacity:0.9;font-weight:700;">
                  OFFICIAL SKILL CARD · ${escapeHtml(SP.PATH_META && SP.PATH_META[payload.pathId] ? SP.PATH_META[payload.pathId].shortName : payload.pathId)}
                </span>
                <h3 style="color:#ffffff;">ID: ${escapeHtml(payload.talentId)}</h3>
                <span class="xs" style="opacity:0.85;">Checked on ${escapeHtml(issuedLabel)} · Personal details hidden for fairness</span>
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
                    <strong class="small">Skills Proven</strong>
                    <div class="proof-skills-grid">${skillRowsHtml}</div>
                  </div>

                  <div class="stack-sm">
                    <strong class="small">Real Tasks Completed</strong>
                    ${projectsHtml}
                  </div>
                </div>

                <div class="proof-seal-panel">
                  ${SP.ProofEngine.renderHashMatrixSvg(workingCredential.proofHash)}
                  <strong class="small">${escapeHtml(workingCredential.verificationCode)}</strong>
                  <span class="xs muted">${payload.integrityScore >= 90 ? 'Honest Test ✓' : `${payload.integrityScore}% Honest`}</span>
                </div>
              </div>
            </div>
          </div>

          ${verifyBannerHtml}
          ${biasCompareHtml}

          <details id="proof-tamper-lab" class="details-drawer">
            <summary>More Options: Test Fake Marks · Compare Old Resume · Print PDF</summary>
            <div class="stack-md" style="padding-top:14px;">
              <div class="row-wrap">
                <button type="button" id="btn-toggle-bias-compare" class="btn btn-sm">${compareBiasMode ? 'Hide Resume Comparison' : 'Compare vs Old Resume'}</button>
                <button type="button" id="btn-print-proof" class="btn btn-sm">Print / Save PDF</button>
                <button type="button" id="btn-sim-tamper" class="btn btn-sm" style="border-color:var(--danger-border);color:var(--danger);">Test Fake Edit (→ 99)</button>
                <button type="button" id="btn-restore-lab" class="btn btn-sm">Reset Genuine</button>
              </div>

              <div class="tamper-controls-grid">
                <div class="stack-sm">
                  <label for="tamper-track-select" class="xs" style="font-weight:700;">Skill to Edit (Demo)</label>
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

              <div class="xs muted">
                <strong>Digital Lock Code:</strong> <code>${escapeHtml(workingCredential.proofHash)}</code>
              </div>
            </div>
          </details>
        </div>
      `;

      container.querySelector('#btn-toggle-bias-compare').addEventListener('click', () => {
        compareBiasMode = !compareBiasMode;
        render();
      });
      container.querySelector('#btn-copy-code').addEventListener('click', () => copyText(workingCredential.verificationCode));
      container.querySelector('#btn-print-proof').addEventListener('click', () => global.print());

      const verifyBtn = container.querySelector('#btn-verify-cred');
      if (verifyBtn) verifyBtn.addEventListener('click', runVerification);

      const restoreBtn = container.querySelector('#btn-restore-cred');
      if (restoreBtn) restoreBtn.addEventListener('click', restoreGenuine);

      container.querySelector('#btn-restore-lab').addEventListener('click', restoreGenuine);
      container.querySelector('#btn-sim-tamper').addEventListener('click', () => simulateTamper(firstTrackKey, 99));
      container.querySelector('#btn-apply-tamper').addEventListener('click', () => {
        const track = container.querySelector('#tamper-track-select').value;
        const val = container.querySelector('#tamper-score-input').value;
        simulateTamper(track, val);
      });
    }

    return {
      render,
      syncFromProfile
    };
  }

  SP.createProofView = createProofView;
})(window);
