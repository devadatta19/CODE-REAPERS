(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  // Standard FIPS 180-4 pure-JS SHA-256 so hashing works identically across HTTPS, localhost, file://, and CLI tests
  const K256 = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const utf8 = unescape(encodeURIComponent(str));
    const arr = new Uint8Array(utf8.length);
    for (let i = 0; i < utf8.length; i += 1) {
      arr[i] = utf8.charCodeAt(i);
    }
    return arr;
  }

  function rotr(val, bits) {
    return (val >>> bits) | (val << (32 - bits));
  }

  function sha256Sync(message) {
    const bytes = utf8Bytes(String(message));
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(bytes);
    padded[bytes.length] = 0x80;

    // 64-bit big-endian length at end
    const view = new DataView(padded.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667;
    let h1 = 0xbb67ae85;
    let h2 = 0x3c6ef372;
    let h3 = 0xa54ff53a;
    let h4 = 0x510e527f;
    let h5 = 0x9b05688c;
    let h6 = 0x1f83d9ab;
    let h7 = 0x5be0cd19;

    const w = new Uint32Array(64);

    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i += 1) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h0;
      let b = h1;
      let c = h2;
      let d = h3;
      let e = h4;
      let f = h5;
      let g = h6;
      let h = h7;

      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    return [h0, h1, h2, h3, h4, h5, h6, h7]
      .map((n) => n.toString(16).padStart(8, '0'))
      .join('');
  }

  async function sha256Hex(message) {
    if (global.crypto && global.crypto.subtle && typeof global.crypto.subtle.digest === 'function') {
      try {
        const buf = await global.crypto.subtle.digest('SHA-256', utf8Bytes(String(message)));
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      } catch (_) {
        return sha256Sync(message);
      }
    }
    return sha256Sync(message);
  }

  function canonicalizePayload(payload) {
    const ordered = {
      schema: payload.schema,
      talentId: payload.talentId,
      issuedAt: payload.issuedAt,
      blindMode: true,
      overallScore: Number(payload.overallScore),
      overallLevel: String(payload.overallLevel),
      integrityScore: Number(payload.integrityScore),
      roundsCompleted: Number(payload.roundsCompleted),
      pasteAttempts: Number(payload.pasteAttempts),
      tabSwitches: Number(payload.tabSwitches),
      skills: {
        js_debug: Number(payload.skills.js_debug),
        data_sql: Number(payload.skills.data_sql),
        ui_fix: Number(payload.skills.ui_fix),
        sys_logic: Number(payload.skills.sys_logic)
      },
      nonce: String(payload.nonce)
    };
    return JSON.stringify(ordered);
  }

  function deriveVerificationCode(hashHex) {
    const upper = String(hashHex || '').toUpperCase();
    return `PRAMAAN-${upper.slice(0, 4)}-${upper.slice(4, 8)}-${upper.slice(60, 64)}`;
  }

  function buildCredentialFromProfile(profile) {
    const issuedAt = profile.completedAt || new Date().toISOString();
    const skillMap = {
      js_debug: profile.skills.js_debug ? profile.skills.js_debug.score : 0,
      data_sql: profile.skills.data_sql ? profile.skills.data_sql.score : 0,
      ui_fix: profile.skills.ui_fix ? profile.skills.ui_fix.score : 0,
      sys_logic: profile.skills.sys_logic ? profile.skills.sys_logic.score : 0
    };

    const seedInput = `${issuedAt}|${profile.overallScore}|${skillMap.js_debug}|${skillMap.data_sql}|${skillMap.ui_fix}|${skillMap.sys_logic}`;
    const seedHash = sha256Sync(seedInput);
    const talentId = `SP-IND-${seedHash.slice(0, 4).toUpperCase()}-${seedHash.slice(8, 12).toUpperCase()}`;
    const nonce = seedHash.slice(16, 28);

    const payload = {
      schema: 'SkillPramaan-BlindProof-v1',
      talentId,
      issuedAt,
      blindMode: true,
      overallScore: profile.overallScore,
      overallLevel: profile.overallLevel,
      integrityScore: profile.integrityScore,
      roundsCompleted: Array.isArray(profile.journey) ? profile.journey.length : 5,
      pasteAttempts: profile.pasteAttempts || 0,
      tabSwitches: profile.tabSwitches || 0,
      skills: skillMap,
      nonce
    };

    const canonical = canonicalizePayload(payload);
    const proofHash = sha256Sync(canonical);
    const verificationCode = deriveVerificationCode(proofHash);

    return {
      payload,
      canonical,
      proofHash,
      verificationCode,
      redactedFields: [
        { field: 'Candidate Name', hiddenValue: 'Hidden (Blind Talent ID only)' },
        { field: 'College / University', hiddenValue: 'Stripped (Zero Tier Bias)' },
        { field: 'CGPA / 10th & 12th %', hiddenValue: 'Removed (Skill Evidence Only)' },
        { field: 'Hometown / Gender / Age', hiddenValue: 'Masked by Bias-Shield' }
      ]
    };
  }

  async function verifyCredential(credential) {
    if (!credential || !credential.payload || !credential.proofHash) {
      return {
        valid: false,
        reason: 'Missing credential payload or digital fingerprint.',
        expectedHash: '',
        computedHash: ''
      };
    }

    const recomputedCanonical = canonicalizePayload(credential.payload);
    const computedHash = await sha256Hex(recomputedCanonical);
    const hashMatches = computedHash === credential.proofHash;
    const codeMatches = deriveVerificationCode(computedHash) === credential.verificationCode;
    const valid = hashMatches && codeMatches;

    return {
      valid,
      computedHash,
      expectedHash: credential.proofHash,
      recomputedCode: deriveVerificationCode(computedHash),
      reason: valid
        ? 'Cryptographic Seal Intact: Every skill score, integrity percentage, and timestamp matches the original SHA-256 fingerprint.'
        : 'TAMPER ALERT: Recomputed SHA-256 hash does NOT match the sealed credential fingerprint! Scores or metadata were altered.'
    };
  }

  function renderHashMatrixSvg(hashHex) {
    const clean = String(hashHex || '').padEnd(64, '0');
    const size = 8;
    const cell = 11;
    const pad = 6;
    const total = size * cell + pad * 2;
    let rects = '';

    for (let idx = 0; idx < 64; idx += 1) {
      const val = parseInt(clean[idx], 16) || 0;
      const row = Math.floor(idx / size);
      const col = idx % size;
      // Symmetric corner anchors + deterministic bit-pattern from SHA-256 nibbles
      const isCornerAnchor =
        (row < 2 && col < 2) ||
        (row < 2 && col >= size - 2) ||
        (row >= size - 2 && col < 2);
      const active = isCornerAnchor || (val % 2 === 1) || val >= 10;
      if (active) {
        const fill = isCornerAnchor ? '#312e81' : val >= 12 ? '#4338ca' : '#0f172a';
        rects += `<rect x="${pad + col * cell}" y="${pad + row * cell}" width="${cell - 1.5}" height="${cell - 1.5}" rx="2" fill="${fill}" />`;
      }
    }

    return `
      <svg viewBox="0 0 ${total} ${total}" class="hash-matrix-svg" role="img" aria-label="Cryptographic verification matrix derived from SHA-256 digest">
        <rect x="0" y="0" width="${total}" height="${total}" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
        ${rects}
      </svg>
    `;
  }

  SP.ProofEngine = {
    sha256Sync,
    sha256Hex,
    canonicalizePayload,
    buildCredentialFromProfile,
    verifyCredential,
    renderHashMatrixSvg
  };
})(window);
