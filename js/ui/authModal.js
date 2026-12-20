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

  function createAuthModal(modalRoot, accountStore, onAuthChanged, showToast) {
    let isOpen = false;
    let tab = 'signin'; // 'signin' | 'create' | 'backup'
    let errorMsg = '';

    function open(initialTab) {
      tab = initialTab || 'signin';
      errorMsg = '';
      isOpen = true;
      render();
    }

    function close() {
      isOpen = false;
      modalRoot.hidden = true;
      modalRoot.innerHTML = '';
    }

    function downloadBackupFile() {
      const jsonStr = accountStore.exportBackupJson();
      const acc = accountStore.getActiveAccount();
      const fname = acc ? `skillpramaan_${acc.username}_history.json` : 'skillpramaan_guest_history.json';
      try {
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Downloaded personal history backup file.', 'success');
      } catch (_) {
        showToast('Could not auto-download; copy the backup text below.', 'info');
      }
    }

    function render() {
      if (!isOpen) {
        modalRoot.hidden = true;
        return;
      }

      modalRoot.hidden = false;
      const activeAcc = accountStore.getActiveAccount();
      const existingAccounts = accountStore.listAllAccounts();

      const accountRows = existingAccounts
        .map((a) => `
          <div class="row-between card-muted" style="padding:10px 12px;">
            <div class="stack-sm" style="gap:2px;">
              <strong class="small">${escapeHtml(a.username)}</strong>
              <span class="xs muted">${escapeHtml(a.streamLabel)} · ${a.attempts} attempt(s)${a.latestScore !== null ? ` · Latest ${a.latestScore}/100` : ''}</span>
            </div>
            <button type="button" class="btn btn-sm ${activeAcc && activeAcc.username === a.username ? 'btn-success' : 'btn-primary'} btn-quick-acct" data-username="${escapeHtml(a.username)}">
              ${activeAcc && activeAcc.username === a.username ? 'Active ✓' : 'Sign In'}
            </button>
          </div>
        `)
        .join('');

      let bodyHtml = '';
      if (tab === 'signin' || tab === 'create') {
        const isCreate = tab === 'create';
        bodyHtml = `
          <form id="auth-form" class="stack-md">
            <p class="xs muted">
              <strong>Zero Personal Bias:</strong> Never enter your real name, college name, or marks. Pick any blind handle and a 4-digit PIN to keep your own saved skill history.
            </p>
            ${errorMsg ? `<div class="hint-box" style="background:var(--danger-soft);border-color:var(--danger-border);color:var(--danger);">${escapeHtml(errorMsg)}</div>` : ''}
            <div class="stack-sm">
              <label for="auth-handle" class="xs" style="font-weight:700;">Blind Handle / Nickname</label>
              <input id="auth-handle" type="text" class="text-input" placeholder="e.g. pradeep_01 or ananya_bcom" required />
            </div>
            <div class="stack-sm">
              <label for="auth-pin" class="xs" style="font-weight:700;">4-Digit PIN</label>
              <input id="auth-pin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" class="text-input" placeholder="e.g. 1234" required />
            </div>
            ${isCreate ? `
              <div class="stack-sm">
                <label for="auth-stream" class="xs" style="font-weight:700;">Your Education Stream</label>
                <select id="auth-stream" class="select-input">
                  <option value="engineering">💻 Engineering / CS Undergrad</option>
                  <option value="iti_poly">⚙️ ITI / Polytechnic Student</option>
                  <option value="bcom">📊 B.Com / Commerce Graduate</option>
                  <option value="self_taught">🛠️ BA / Self-Taught Learner</option>
                </select>
              </div>
            ` : ''}
            <button type="submit" class="btn btn-primary" style="width:100%;">
              ${isCreate ? 'Create My Personal Vault →' : 'Sign In to My Vault →'}
            </button>
          </form>

          <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px;">
            <strong class="xs muted">Saved &amp; Sample Profiles (1-Click Switch · Demo PIN: 1234)</strong>
            <div class="stack-sm">${accountRows}</div>
          </div>
        `;
      } else {
        const rawBackup = accountStore.exportBackupJson();
        bodyHtml = `
          <div class="stack-md">
            <p class="xs muted">
              Download your personal assessment history and progress to keep a permanent record or move it to another phone.
            </p>
            <button type="button" id="btn-download-backup" class="btn btn-primary" style="width:100%;">
              Download My History Backup (.json)
            </button>
            <div class="stack-sm">
              <label for="backup-json-area" class="xs" style="font-weight:700;">Or Paste Saved Backup JSON to Restore</label>
              <textarea id="backup-json-area" class="code-editor" style="min-height:110px;font-size:0.75rem;">${escapeHtml(rawBackup)}</textarea>
              <button type="button" id="btn-import-backup" class="btn btn-sm">Restore From Pasted JSON</button>
            </div>
          </div>
        `;
      }

      modalRoot.innerHTML = `
        <div class="modal-backdrop" id="auth-backdrop">
          <div class="modal-card stack-md" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
            <div class="row-between">
              <div class="stack-sm" style="gap:2px;">
                <h3 id="auth-modal-title">Personal Skill Vault</h3>
                <span class="xs muted">
                  ${activeAcc ? `Signed in as ${escapeHtml(activeAcc.username)}` : 'Currently browsing as Guest'}
                </span>
              </div>
              <div class="row-wrap">
                ${activeAcc ? `<button type="button" id="btn-auth-logout" class="btn btn-sm">Sign Out</button>` : ''}
                <button type="button" id="btn-auth-close" class="btn btn-sm btn-ghost" aria-label="Close">✕</button>
              </div>
            </div>

            <div class="row-wrap">
              <button type="button" class="btn btn-sm ${tab === 'signin' ? 'btn-primary' : ''} auth-tab-btn" data-atab="signin">Sign In / Switch</button>
              <button type="button" class="btn btn-sm ${tab === 'create' ? 'btn-primary' : ''} auth-tab-btn" data-atab="create">New Account</button>
              <button type="button" class="btn btn-sm ${tab === 'backup' ? 'btn-primary' : ''} auth-tab-btn" data-atab="backup">History Backup</button>
            </div>

            ${bodyHtml}
          </div>
        </div>
      `;

      modalRoot.querySelector('#btn-auth-close').addEventListener('click', close);
      modalRoot.querySelector('#auth-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'auth-backdrop') close();
      });

      const logoutBtn = modalRoot.querySelector('#btn-auth-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          accountStore.logout();
          onAuthChanged();
          showToast('Signed out to Guest mode.', 'info');
          close();
        });
      }

      modalRoot.querySelectorAll('.auth-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          tab = btn.dataset.atab;
          errorMsg = '';
          render();
        });
      });

      const form = modalRoot.querySelector('#auth-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const handle = modalRoot.querySelector('#auth-handle').value;
          const pin = modalRoot.querySelector('#auth-pin').value;
          const streamEl = modalRoot.querySelector('#auth-stream');
          const stream = streamEl ? streamEl.value : 'engineering';
          const res = accountStore.registerOrLogin(handle, pin, stream, tab === 'create');
          if (!res.ok) {
            errorMsg = res.error;
            render();
            return;
          }
          onAuthChanged();
          showToast(
            res.isNew
              ? `Welcome ${res.account.username}! Personal history vault created.`
              : `Signed in as ${res.account.username}.`,
            'success'
          );
          close();
        });
      }

      modalRoot.querySelectorAll('.btn-quick-acct').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = accountStore.quickSignInDemo(btn.dataset.username);
          if (res.ok) {
            onAuthChanged();
            showToast(`Switched to ${res.account.username} (${res.account.historyLog.length} history records loaded).`, 'success');
            close();
          }
        });
      });

      const dlBtn = modalRoot.querySelector('#btn-download-backup');
      if (dlBtn) dlBtn.addEventListener('click', downloadBackupFile);

      const impBtn = modalRoot.querySelector('#btn-import-backup');
      if (impBtn) {
        impBtn.addEventListener('click', () => {
          const txt = modalRoot.querySelector('#backup-json-area').value;
          const res = accountStore.importBackupJson(txt);
          if (res.ok) {
            onAuthChanged();
            showToast(`Restored account "${res.username}" from backup!`, 'success');
            close();
          } else {
            showToast(res.error, 'danger');
          }
        });
      }
    }

    return { open, close };
  }

  SP.createAuthModal = createAuthModal;
})(window);
