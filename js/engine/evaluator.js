(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== typeof b || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i += 1) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    if (typeof a === 'object') {
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      return keysA.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
    }
    return false;
  }

  function cloneVal(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }

  // ===========================================================================
  // 1. JS CODE SANDBOX EVALUATOR
  // ===========================================================================
  function evaluateJsChallenge(challenge, userCode) {
    const code = String(userCode || '').trim();
    if (!code) {
      return {
        allPassed: false,
        passedCount: 0,
        totalCount: challenge.tests.length,
        results: [{ label: 'Code check', passed: false, detail: 'Editor is empty.' }]
      };
    }

    if (/\bwhile\s*\(\s*true\s*\)|\bfor\s*\(\s*;\s*;\s*\)/.test(code)) {
      return {
        allPassed: false,
        passedCount: 0,
        totalCount: challenge.tests.length,
        results: [{ label: 'Safety guard', passed: false, detail: 'Infinite loop pattern detected.' }]
      };
    }

    let userFn;
    try {
      const factory = new Function(
        `"use strict";\n${code}\nreturn typeof ${challenge.fnName} === "function" ? ${challenge.fnName} : null;`
      );
      userFn = factory();
      if (typeof userFn !== 'function') {
        return {
          allPassed: false,
          passedCount: 0,
          totalCount: challenge.tests.length,
          results: [{
            label: 'Function check',
            passed: false,
            detail: `Expected function "${challenge.fnName}(...)" to remain defined.`
          }]
        };
      }
    } catch (err) {
      return {
        allPassed: false,
        passedCount: 0,
        totalCount: challenge.tests.length,
        results: [{ label: 'Syntax error', passed: false, detail: err.message }]
      };
    }

    const results = challenge.tests.map((test) => {
      try {
        const originalSnapshot = cloneVal(test.args);
        const callArgs = cloneVal(test.args);
        const actual = userFn.apply(null, callArgs);
        const outputMatch = deepEqual(actual, test.expected);
        const mutated = test.checkNoMutation ? !deepEqual(callArgs, originalSnapshot) : false;

        if (mutated) {
          return {
            label: test.label,
            passed: false,
            detail: 'Failed: Your function mutated the original input array.'
          };
        }
        if (outputMatch) {
          return {
            label: test.label,
            passed: true,
            detail: `Passed · Returned ${JSON.stringify(actual)}`
          };
        }
        return {
          label: test.label,
          passed: false,
          detail: `Expected ${JSON.stringify(test.expected)}, got ${JSON.stringify(actual)}`
        };
      } catch (runtimeErr) {
        return {
          label: test.label,
          passed: false,
          detail: `Runtime error: ${runtimeErr.message}`
        };
      }
    });

    const passedCount = results.filter((r) => r.passed).length;
    return {
      allPassed: passedCount === results.length,
      passedCount,
      totalCount: results.length,
      results
    };
  }

  // ===========================================================================
  // 2. LIGHTWEIGHT IN-BROWSER SQL ENGINE (SELECT, WHERE, GROUP BY, HAVING, ORDER BY)
  // ===========================================================================
  function tokenizeExpr(str) {
    const tokens = [];
    let i = 0;
    while (i < str.length) {
      const ch = str[i];
      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }
      if (ch === '(' || ch === ')') {
        tokens.push({ type: ch, value: ch });
        i += 1;
        continue;
      }
      if (ch === "'" || ch === '"') {
        const quote = ch;
        i += 1;
        let val = '';
        while (i < str.length && str[i] !== quote) {
          val += str[i];
          i += 1;
        }
        if (i >= str.length) throw new Error('Unclosed string quote in WHERE/HAVING.');
        i += 1;
        tokens.push({ type: 'STRING', value: val });
        continue;
      }
      const twoChar = str.slice(i, i + 2);
      if (twoChar === '>=' || twoChar === '<=' || twoChar === '!=' || twoChar === '<>') {
        tokens.push({ type: 'OP', value: twoChar });
        i += 2;
        continue;
      }
      if (ch === '=' || ch === '>' || ch === '<') {
        tokens.push({ type: 'OP', value: ch });
        i += 1;
        continue;
      }
      if (/[0-9-]/.test(ch) && (ch !== '-' || /[0-9]/.test(str[i + 1] || ''))) {
        let numStr = ch;
        i += 1;
        while (i < str.length && /[0-9.]/.test(str[i])) {
          numStr += str[i];
          i += 1;
        }
        tokens.push({ type: 'NUMBER', value: Number(numStr) });
        continue;
      }
      if (/[A-Za-z_*]/.test(ch)) {
        let ident = ch;
        i += 1;
        while (i < str.length && /[A-Za-z0-9_.*()]/.test(str[i])) {
          ident += str[i];
          i += 1;
        }
        const upper = ident.toUpperCase();
        if (upper === 'AND' || upper === 'OR') {
          tokens.push({ type: 'LOGIC', value: upper });
        } else if (upper === 'TRUE') {
          tokens.push({ type: 'BOOL', value: true });
        } else if (upper === 'FALSE') {
          tokens.push({ type: 'BOOL', value: false });
        } else {
          tokens.push({ type: 'IDENT', value: ident });
        }
        continue;
      }
      throw new Error(`Unexpected character "${ch}" near "${str.slice(i, i + 12)}"`);
    }
    return tokens;
  }

  function evaluateBooleanCondition(condStr, rowResolver) {
    const tokens = tokenizeExpr(condStr);
    let pos = 0;

    function peek() {
      return tokens[pos];
    }
    function consume() {
      const t = tokens[pos];
      pos += 1;
      return t;
    }

    function parseOr() {
      let left = parseAnd();
      while (peek() && peek().type === 'LOGIC' && peek().value === 'OR') {
        consume();
        const right = parseAnd();
        left = left || right;
      }
      return left;
    }

    function parseAnd() {
      let left = parsePrimary();
      while (peek() && peek().type === 'LOGIC' && peek().value === 'AND') {
        consume();
        const right = parsePrimary();
        left = left && right;
      }
      return left;
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new Error('Incomplete condition.');
      if (t.type === '(') {
        consume();
        const inner = parseOr();
        if (!peek() || peek().type !== ')') {
          throw new Error('Missing closing parenthesis ")".');
        }
        consume();
        return inner;
      }
      return parseComparison();
    }

    function readValue(token) {
      if (!token) throw new Error('Missing value in condition.');
      if (token.type === 'STRING' || token.type === 'NUMBER' || token.type === 'BOOL') {
        return token.value;
      }
      if (token.type === 'IDENT') {
        return rowResolver(token.value);
      }
      throw new Error(`Unexpected token "${token.value}".`);
    }

    function parseComparison() {
      const leftTok = consume();
      const opTok = consume();
      const rightTok = consume();
      if (!opTok || opTok.type !== 'OP') {
        throw new Error(`Expected comparison operator (=, !=, >, >=, <, <=) after "${leftTok ? leftTok.value : ''}".`);
      }
      const leftVal = readValue(leftTok);
      const rightVal = readValue(rightTok);
      switch (opTok.value) {
        case '=': return leftVal === rightVal;
        case '!=':
        case '<>': return leftVal !== rightVal;
        case '>': return Number(leftVal) > Number(rightVal);
        case '>=': return Number(leftVal) >= Number(rightVal);
        case '<': return Number(leftVal) < Number(rightVal);
        case '<=': return Number(leftVal) <= Number(rightVal);
        default: throw new Error(`Unsupported operator ${opTok.value}`);
      }
    }

    const result = parseOr();
    if (pos < tokens.length) {
      throw new Error(`Unexpected token "${tokens[pos].value}" in condition.`);
    }
    return Boolean(result);
  }

  function runMiniSql(queryRaw, tableName, sourceRows) {
    const cleaned = String(queryRaw || '').trim().replace(/;+\s*$/, '').replace(/\s+/g, ' ');
    if (!cleaned) throw new Error('SQL query is empty.');

    const match = cleaned.match(
      /^SELECT\s+(.+?)\s+FROM\s+([A-Za-z0-9_]+)(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([A-Za-z0-9_]+))?(?:\s+HAVING\s+(.+?))?(?:\s+ORDER\s+BY\s+([A-Za-z0-9_]+)(?:\s+(ASC|DESC))?)?$/i
    );
    if (!match) {
      throw new Error('Could not parse SQL. Use standard SELECT ... FROM ... [WHERE ...] [GROUP BY ...] [HAVING ...] [ORDER BY ... ASC|DESC].');
    }

    const [, selectPart, fromTable, wherePart, groupCol, havingPart, orderCol, orderDir] = match;
    if (fromTable.toLowerCase() !== tableName.toLowerCase()) {
      throw new Error(`Unknown table "${fromTable}". Use "${tableName}".`);
    }

    // 1. Filter WHERE
    let workingRows = sourceRows.slice();
    if (wherePart) {
      workingRows = workingRows.filter((row) =>
        evaluateBooleanCondition(wherePart, (ident) => {
          const key = Object.keys(row).find((k) => k.toLowerCase() === ident.toLowerCase());
          if (!key) throw new Error(`Unknown column "${ident}" in WHERE.`);
          return row[key];
        })
      );
    }

    // Parse SELECT items
    const selectSpecs = selectPart.split(',').map((rawItem) => {
      const item = rawItem.trim();
      const aliasMatch = item.match(/^(.+?)\s+AS\s+([A-Za-z0-9_]+)$/i);
      const expr = aliasMatch ? aliasMatch[1].trim() : item;
      const alias = aliasMatch ? aliasMatch[2].trim() : expr;
      return { expr, alias };
    });

    function computeAggregate(groupRows, exprRaw) {
      const expr = exprRaw.trim();
      if (/^COUNT\(\s*\*\s*\)$/i.test(expr)) {
        return groupRows.length;
      }
      const sumMatch = expr.match(/^SUM\(\s*([A-Za-z0-9_]+)\s*\)$/i);
      if (sumMatch) {
        const col = sumMatch[1];
        return groupRows.reduce((acc, r) => acc + Number(r[col] || 0), 0);
      }
      const avgMatch = expr.match(/^AVG\(\s*([A-Za-z0-9_]+)\s*\)$/i);
      if (avgMatch) {
        const col = avgMatch[1];
        if (!groupRows.length) return 0;
        return groupRows.reduce((acc, r) => acc + Number(r[col] || 0), 0) / groupRows.length;
      }
      const key = Object.keys(groupRows[0] || {}).find((k) => k.toLowerCase() === expr.toLowerCase());
      if (!key) throw new Error(`Unknown column "${expr}" in SELECT.`);
      return groupRows[0][key];
    }

    let resultRows = [];

    if (groupCol) {
      const groups = new Map();
      workingRows.forEach((row) => {
        const keyName = Object.keys(row).find((k) => k.toLowerCase() === groupCol.toLowerCase());
        if (!keyName) throw new Error(`Unknown column "${groupCol}" in GROUP BY.`);
        const val = row[keyName];
        if (!groups.has(val)) groups.set(val, []);
        groups.get(val).push(row);
      });

      groups.forEach((gRows) => {
        const out = {};
        selectSpecs.forEach((spec) => {
          out[spec.alias] = computeAggregate(gRows, spec.expr);
        });
        out.__groupRows = gRows;
        resultRows.push(out);
      });

      if (havingPart) {
        resultRows = resultRows.filter((row) => {
          const gRows = row.__groupRows;
          return evaluateBooleanCondition(havingPart, (ident) => {
            const outKey = Object.keys(row).find((k) => k !== '__groupRows' && k.toLowerCase() === ident.toLowerCase());
            if (outKey) return row[outKey];
            return computeAggregate(gRows, ident);
          });
        });
      }

      resultRows = resultRows.map((row) => {
        const clean = {};
        Object.keys(row).forEach((k) => {
          if (k !== '__groupRows') clean[k] = row[k];
        });
        return clean;
      });
    } else {
      if (havingPart) {
        throw new Error('HAVING requires GROUP BY.');
      }
      resultRows = workingRows.map((row) => {
        if (selectSpecs.length === 1 && selectSpecs[0].expr === '*') {
          return cloneVal(row);
        }
        const out = {};
        selectSpecs.forEach((spec) => {
          const key = Object.keys(row).find((k) => k.toLowerCase() === spec.expr.toLowerCase());
          if (!key) throw new Error(`Unknown column "${spec.expr}" in SELECT.`);
          out[spec.alias] = row[key];
        });
        return out;
      });
    }

    if (orderCol) {
      const dir = (orderDir || 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
      resultRows.sort((a, b) => {
        const key = Object.keys(a).find((k) => k.toLowerCase() === orderCol.toLowerCase());
        if (!key) throw new Error(`Unknown column "${orderCol}" in ORDER BY.`);
        const va = a[key];
        const vb = b[key];
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
        return String(va).localeCompare(String(vb)) * dir;
      });
    }

    return resultRows;
  }

  function evaluateSqlChallenge(challenge, userQuery) {
    try {
      const actualRows = runMiniSql(userQuery, challenge.tableName, challenge.rows);
      const expected = challenge.expectedRows;

      const checks = [];
      const rowCountPass = actualRows.length === expected.length;
      checks.push({
        label: `Row count matches (${expected.length} rows expected)`,
        passed: rowCountPass,
        detail: rowCountPass ? `Returned ${actualRows.length} rows.` : `Returned ${actualRows.length} rows instead of ${expected.length}.`
      });

      const expectedCols = Object.keys(expected[0] || {});
      const actualCols = Object.keys(actualRows[0] || {});
      const colsPass = actualRows.length > 0 && deepEqual(actualCols, expectedCols);
      checks.push({
        label: `Columns match (${expectedCols.join(', ')})`,
        passed: colsPass,
        detail: colsPass ? 'Exact columns projected.' : `Got columns: ${actualCols.join(', ') || 'none'}`
      });

      const exactOrderPass = deepEqual(actualRows, expected);
      checks.push({
        label: 'Exact values & sort order match expected table',
        passed: exactOrderPass,
        detail: exactOrderPass ? 'All filtered values and sorting match 100%.' : 'Row values or sort order do not match expected output yet.'
      });

      const passedCount = checks.filter((c) => c.passed).length;
      return {
        allPassed: exactOrderPass,
        passedCount,
        totalCount: checks.length,
        results: checks,
        actualRows
      };
    } catch (err) {
      return {
        allPassed: false,
        passedCount: 0,
        totalCount: 3,
        results: [{ label: 'SQL Query Error', passed: false, detail: err.message }],
        actualRows: []
      };
    }
  }

  // ===========================================================================
  // 3. LIVE UI & ACCESSIBILITY INSPECTOR
  // ===========================================================================
  function parseRgb(colorStr) {
    const m = String(colorStr || '').match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/i);
    if (!m) return null;
    return {
      r: Number(m[1]),
      g: Number(m[2]),
      b: Number(m[3]),
      a: m[4] === undefined ? 1 : Number(m[4])
    };
  }

  function luminance(rgb) {
    const toLinear = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
  }

  function contrastRatio(rgb1, rgb2) {
    const l1 = luminance(rgb1);
    const l2 = luminance(rgb2);
    const bright = Math.max(l1, l2);
    const dark = Math.min(l1, l2);
    return (bright + 0.05) / (dark + 0.05);
  }

  function evaluateUiChallenge(challenge, userHtml, previewContainer) {
    const html = String(userHtml || '').trim();
    if (!html) {
      return {
        allPassed: false,
        passedCount: 0,
        totalCount: challenge.checks.length,
        results: [{ label: 'HTML Check', passed: false, detail: 'Editor is empty.' }]
      };
    }
    if (/<script\b/i.test(html)) {
      return {
        allPassed: false,
        passedCount: 0,
        totalCount: challenge.checks.length,
        results: [{ label: 'Security Check', passed: false, detail: '<script> tags are not allowed in UI HTML.' }]
      };
    }

    // Mount into live preview container so getComputedStyle and scrollWidth are authentic
    previewContainer.innerHTML = html;
    const results = [];

    challenge.checks.forEach((check) => {
      if (check === 'semantic_button') {
        const el = previewContainer.querySelector('#submit-btn');
        const pass = Boolean(el && el.tagName === 'BUTTON' && el.textContent.trim().length > 0);
        results.push({
          label: 'Uses semantic <button id="submit-btn"> element',
          passed: pass,
          detail: pass ? 'Semantic <button> detected.' : `Found <${el ? el.tagName.toLowerCase() : 'missing'}> instead of <button>.`
        });
      } else if (check === 'contrast_4_5') {
        const el = previewContainer.querySelector('#submit-btn');
        if (!el) {
          results.push({ label: 'WCAG AA contrast >= 4.5:1', passed: false, detail: 'Missing #submit-btn element.' });
          return;
        }
        const style = global.getComputedStyle(el);
        const fg = parseRgb(style.color);
        const bg = parseRgb(style.backgroundColor);
        const effectiveBg = bg && bg.a > 0.1 ? bg : { r: 255, g: 255, b: 255, a: 1 };
        const ratio = fg ? contrastRatio(fg, effectiveBg) : 0;
        const pass = ratio >= 4.5;
        results.push({
          label: 'Text contrast ratio >= 4.5:1 (sunlight readable)',
          passed: pass,
          detail: `Measured contrast ratio: ${ratio.toFixed(2)}:1`
        });
      } else if (check === 'font_14') {
        const el = previewContainer.querySelector('#submit-btn');
        const size = el ? parseFloat(global.getComputedStyle(el).fontSize) : 0;
        const pass = size >= 14;
        results.push({
          label: 'Readable font size >= 14px',
          passed: pass,
          detail: `Measured font-size: ${size}px`
        });
      } else if (check === 'touch_44') {
        const el = previewContainer.querySelector('#submit-btn');
        const rect = el ? el.getBoundingClientRect() : { height: 0 };
        const minHeightStyle = el ? parseFloat(global.getComputedStyle(el).minHeight) || 0 : 0;
        const height = Math.max(rect.height, minHeightStyle);
        const pass = height >= 44;
        results.push({
          label: 'Mobile touch target height >= 44px',
          passed: pass,
          detail: `Measured height: ${Math.round(height)}px`
        });
      } else if (check === 'has_label_for') {
        const label = previewContainer.querySelector('label[for="phone-input"]');
        const pass = Boolean(label && label.textContent.trim().length > 0);
        results.push({
          label: 'Explicit <label for="phone-input"> attached',
          passed: pass,
          detail: pass ? `Label text: "${label.textContent.trim()}"` : 'Missing <label for="phone-input">.'
        });
      } else if (check === 'input_tel_required') {
        const input = previewContainer.querySelector('#phone-input');
        const pass = Boolean(input && input.getAttribute('type') === 'tel' && input.hasAttribute('required'));
        results.push({
          label: 'Uses type="tel" and required attribute',
          passed: pass,
          detail: pass ? 'Numeric keypad + required enabled.' : 'Set type="tel" and add required on #phone-input.'
        });
      } else if (check === 'aria_describedby') {
        const input = previewContainer.querySelector('#phone-input');
        const described = input ? input.getAttribute('aria-describedby') || '' : '';
        const pass = described.split(/\s+/).includes('form-error');
        results.push({
          label: 'Connects input via aria-describedby="form-error"',
          passed: pass,
          detail: pass ? 'Error message programmatically linked.' : 'Add aria-describedby="form-error" to #phone-input.'
        });
      } else if (check === 'live_error_region') {
        const errBox = previewContainer.querySelector('#form-error');
        const live = errBox ? errBox.getAttribute('aria-live') : null;
        const role = errBox ? errBox.getAttribute('role') : null;
        const pass = Boolean(errBox && (live === 'polite' || live === 'assertive' || role === 'alert'));
        results.push({
          label: 'Error box uses aria-live="polite" or role="alert"',
          passed: pass,
          detail: pass ? 'Screen readers will announce validation errors.' : 'Add aria-live="polite" or role="alert" to #form-error.'
        });
      } else if (check === 'no_320_overflow') {
        const card = previewContainer.querySelector('#course-card');
        const cardWidth = card ? card.getBoundingClientRect().width : 999;
        const hasOverflow = previewContainer.scrollWidth > previewContainer.clientWidth + 2 || cardWidth > 320;
        const pass = Boolean(card && !hasOverflow);
        results.push({
          label: 'Fits 320px screen with zero horizontal overflow',
          passed: pass,
          detail: pass
            ? `Fits cleanly (${Math.round(cardWidth)}px wide).`
            : `Card overflows 320px viewport (scrollWidth=${previewContainer.scrollWidth}px, cardWidth=${Math.round(cardWidth)}px).`
        });
      } else if (check === 'img_alt_meaningful') {
        const img = previewContainer.querySelector('img');
        const alt = img ? (img.getAttribute('alt') || '').trim() : '';
        const imgWidth = img ? img.getBoundingClientRect().width : 999;
        const pass = Boolean(img && alt.length >= 5 && imgWidth <= 300);
        results.push({
          label: 'Image is responsive and has meaningful alt text',
          passed: pass,
          detail: pass
            ? `Alt text: "${alt}", width=${Math.round(imgWidth)}px.`
            : 'Ensure <img> fits inside card and has descriptive alt="..." (>= 5 chars).'
        });
      } else if (check === 'flex_wraps') {
        const row = previewContainer.querySelector('#card-row');
        const wrap = row ? global.getComputedStyle(row).flexWrap : '';
        const pass = wrap === 'wrap';
        results.push({
          label: '#card-row allows wrapping (flex-wrap: wrap)',
          passed: pass,
          detail: pass ? 'Button wraps safely on narrow phones.' : `Current flex-wrap is "${wrap || 'missing'}".`
        });
      }
    });

    const passedCount = results.filter((r) => r.passed).length;
    return {
      allPassed: passedCount === results.length,
      passedCount,
      totalCount: results.length,
      results
    };
  }

  // ===========================================================================
  // 4. SYSTEM & EDGE-CASE PIPELINE EVALUATOR
  // ===========================================================================
  function evaluateSysChallenge(challenge, userOrderIds, selectedGuardId) {
    const correctOrder = challenge.correctOrder;
    let exactPositions = 0;
    for (let i = 0; i < correctOrder.length; i += 1) {
      if (userOrderIds[i] === correctOrder[i]) exactPositions += 1;
    }

    const orderPass = exactPositions === correctOrder.length;
    const guardOption = challenge.guardOptions.find((g) => g.id === selectedGuardId);
    const guardPass = selectedGuardId === challenge.correctGuardId;

    const results = [
      {
        label: `Pipeline step sequence (${exactPositions}/${correctOrder.length} positions exact)`,
        passed: orderPass,
        detail: orderPass
          ? 'All recovery & execution steps are in safe order.'
          : `${exactPositions} of ${correctOrder.length} steps are in their exact safe position.`
      },
      {
        label: 'Critical failure guard selection',
        passed: guardPass,
        detail: guardOption ? guardOption.consequence : 'Select an architecture guard option above.'
      }
    ];

    const passedCount = (orderPass ? 1 : 0) + (guardPass ? 1 : 0);
    return {
      allPassed: orderPass && guardPass,
      passedCount,
      totalCount: 2,
      partialRatio: (exactPositions / correctOrder.length) * 0.5 + (guardPass ? 0.5 : 0),
      results
    };
  }

  // ===========================================================================
  // 5. NON-CODING IT HELPDESK, DATA AUDIT & MANUAL QA EVALUATORS
  // ===========================================================================
  function evaluateHelpdeskChallenge(challenge, selectedCauseId, selectedActionId) {
    const causePass = selectedCauseId === challenge.correctCauseId;
    const actionPass = selectedActionId === challenge.correctActionId;
    const results = [
      {
        label: 'Root cause diagnosis',
        passed: causePass,
        detail: causePass
          ? 'Correct root cause identified from the logs.'
          : selectedCauseId
            ? 'Not the true root cause—re-check which exact step failed in the log box.'
            : 'Choose a Root Cause option first.'
      },
      {
        label: 'Safe resolution step',
        passed: actionPass,
        detail: actionPass
          ? 'Correct, safe fix chosen.'
          : selectedActionId
            ? 'That action is either unsafe or will not solve the root cause.'
            : 'Choose a Fix Action option first.'
      }
    ];
    const passedCount = (causePass ? 1 : 0) + (actionPass ? 1 : 0);
    return {
      allPassed: causePass && actionPass,
      passedCount,
      totalCount: 2,
      results
    };
  }

  function evaluateDataAuditChallenge(challenge, selectedRowIds, selectedRuleId) {
    const chosenSet = new Set(Array.isArray(selectedRowIds) ? selectedRowIds : []);
    const expectedSet = new Set(challenge.badRowIds);

    let hits = 0;
    let falsePositives = 0;
    chosenSet.forEach((id) => {
      if (expectedSet.has(id)) hits += 1;
      else falsePositives += 1;
    });

    const rowsPass = hits === expectedSet.size && falsePositives === 0;
    const rulePass = selectedRuleId === challenge.correctRuleId;

    const results = [
      {
        label: `Flagged broken rows (${hits}/${expectedSet.size} caught, ${falsePositives} false flags)`,
        passed: rowsPass,
        detail: rowsPass
          ? 'Every broken row flagged accurately with zero clean rows marked.'
          : `Click the exact rows with errors (${expectedSet.size} bad rows total).`
      },
      {
        label: 'Preventative spreadsheet rule',
        passed: rulePass,
        detail: rulePass
          ? 'Selected the exact audit rule that stops future mistakes.'
          : 'Pick the preventative rule that prevents this mistake automatically.'
      }
    ];

    const rowRatio = Math.max(0, (hits - falsePositives * 0.5) / Math.max(1, expectedSet.size));
    const passedCount = (rowsPass ? 1 : 0) + (rulePass ? 1 : 0);
    return {
      allPassed: rowsPass && rulePass,
      passedCount,
      totalCount: 2,
      partialRatio: rowRatio * 0.6 + (rulePass ? 0.4 : 0),
      results
    };
  }

  function evaluateQaSpotterChallenge(challenge, selectedDefectIds) {
    const chosenSet = new Set(Array.isArray(selectedDefectIds) ? selectedDefectIds : []);
    const expectedSet = new Set(challenge.correctDefectIds);

    let hits = 0;
    let falseAlarms = 0;
    chosenSet.forEach((id) => {
      if (expectedSet.has(id)) hits += 1;
      else falseAlarms += 1;
    });

    const allCaught = hits === expectedSet.size;
    const noFalse = falseAlarms === 0;

    const results = [
      {
        label: `Real bugs spotted (${hits}/${expectedSet.size})`,
        passed: allCaught,
        detail: allCaught ? 'Found every real defect on the screen.' : `Spot all ${expectedSet.size} real user bugs.`
      },
      {
        label: `Avoided false alarms (${falseAlarms} decoy flags)`,
        passed: noFalse,
        detail: noFalse ? 'Zero false alarms reported.' : 'Uncheck non-bug decoy items.'
      }
    ];

    const ratio = Math.max(0, (hits - falseAlarms * 0.5) / Math.max(1, expectedSet.size));
    const passedCount = (allCaught ? 1 : 0) + (noFalse ? 1 : 0);
    return {
      allPassed: allCaught && noFalse,
      passedCount,
      totalCount: 2,
      partialRatio: ratio,
      results
    };
  }

  SP.Evaluator = {
    deepEqual,
    evaluateJsChallenge,
    evaluateSqlChallenge,
    evaluateUiChallenge,
    evaluateSysChallenge,
    evaluateHelpdeskChallenge,
    evaluateDataAuditChallenge,
    evaluateQaSpotterChallenge
  };
})(window);
