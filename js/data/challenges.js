(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const TRACK_META = {
    js_debug: {
      id: 'js_debug',
      name: 'JS & Logic Debugging',
      shortName: 'JS Debugging',
      badge: 'Code Workbench',
      description: 'Fixing real-world bugs, boundary conditions, and data mutation traps.'
    },
    data_sql: {
      id: 'data_sql',
      name: 'Data & Query Thinking',
      shortName: 'Data & SQL',
      badge: 'Live SQL Table',
      description: 'Repairing broken filters, operator precedence, and group aggregations.'
    },
    ui_fix: {
      id: 'ui_fix',
      name: 'UI & Accessibility Repair',
      shortName: 'UI & A11y',
      badge: 'Live Preview Lab',
      description: 'Fixing color contrast, screen-reader labels, and 320px mobile overflow.'
    },
    sys_logic: {
      id: 'sys_logic',
      name: 'System & Edge-Case Design',
      shortName: 'System Logic',
      badge: 'Incident Lab',
      description: 'Ordering safe recovery pipelines and selecting failure guards.'
    }
  };

  const TIER_LABELS = {
    1: { level: 1, name: 'Tier 1 · Foundation', short: 'Foundation', badgeClass: 'badge-warning' },
    2: { level: 2, name: 'Tier 2 · Applied', short: 'Applied', badgeClass: 'badge-primary' },
    3: { level: 3, name: 'Tier 3 · Production', short: 'Production', badgeClass: 'badge-success' }
  };

  const CHALLENGES = [
    // =========================================================================
    // TRACK 1: JS & LOGIC DEBUGGING
    // =========================================================================
    {
      id: 'js_t1_cashback',
      track: 'js_debug',
      tier: 1,
      parSec: 75,
      title: 'Fix the UPI Cashback Rounding Bug',
      scenario: 'A student wallet app gives 5% cashback on every valid UPI order. Right now small orders get ₹0, negative inputs break things, and large orders exceed the ₹100 cap.',
      requirements: [
        'If amount is not a finite number or amount <= 0, return 0.',
        'Compute 5% cashback rounded DOWN to whole rupees using Math.floor(amount * 0.05).',
        'Cap the maximum cashback at 100 rupees.'
      ],
      hint: 'Check three things: (1) guard amount <= 0 or typeof amount !== "number", (2) calculate Math.floor(amount * 0.05) for ALL positive amounts (remove the > 100 gate), and (3) use Math.min(..., 100).',
      fnName: 'calculateCashback',
      starterCode: `function calculateCashback(amount) {
  // Bug 1: Orders of ₹100 or less currently return 0
  // Bug 2: Decimals are not rounded down with Math.floor
  // Bug 3: Cashback is not capped at ₹100
  if (amount > 100) {
    return amount * 0.05;
  }
  return 0;
}`,
      tests: [
        { label: 'Standard ₹200 order → ₹10', args: [200], expected: 10 },
        { label: 'Small ₹50 order → ₹2 (floors 2.5)', args: [50], expected: 2 },
        { label: 'Large ₹5000 order → capped at ₹100', args: [5000], expected: 100 },
        { label: 'Negative ₹-100 order → ₹0', args: [-100], expected: 0 },
        { label: 'Zero ₹0 order → ₹0', args: [0], expected: 0 }
      ]
    },
    {
      id: 'js_t2_cart',
      track: 'js_debug',
      tier: 2,
      parSec: 95,
      title: 'Repair the Checkout Payable Calculator',
      scenario: 'Your e-commerce checkout crashes on certain carts, accidentally applies the SAVE10 coupon to every customer, and charges ₹40 delivery even when the cart is empty.',
      requirements: [
        'Handle empty or missing items safely by returning 0 (do not charge delivery on an empty cart).',
        'Fix the loop boundary so it does not read past the end of items.',
        'Apply the 10% discount ONLY when couponCode === "SAVE10".',
        'After discount, if subtotal > 0 and subtotal < 500, add ₹40 delivery; return Math.round(total).'
      ],
      hint: 'Change `i <= items.length` to `i < items.length`, change `=` to `===` in the coupon check, and add an early `if (!Array.isArray(items) || items.length === 0) return 0;` plus check `total > 0 && total < 500`.',
      fnName: 'finalPayable',
      starterCode: `function finalPayable(items, couponCode) {
  let total = 0;
  for (let i = 0; i <= items.length; i++) {
    total += items[i].price * items[i].qty;
  }
  if (couponCode = "SAVE10") {
    total = total * 0.9;
  }
  if (total < 500) {
    total += 40;
  }
  return Math.round(total);
}`,
      tests: [
        { label: 'Empty cart [] → ₹0 (no ₹40 delivery)', args: [[], null], expected: 0 },
        { label: '₹200 item without coupon → ₹240 (₹200 + ₹40 delivery)', args: [[{ price: 200, qty: 1 }], null], expected: 240 },
        { label: '₹600 cart with SAVE10 → ₹540 (free delivery)', args: [[{ price: 300, qty: 2 }], 'SAVE10'], expected: 540 },
        { label: '₹500 cart with SAVE10 → ₹490 (drops to ₹450 + ₹40 delivery)', args: [[{ price: 250, qty: 2 }], 'SAVE10'], expected: 490 }
      ]
    },
    {
      id: 'js_t3_leaderboard',
      track: 'js_debug',
      tier: 3,
      parSec: 120,
      title: 'Fix Array Mutation & Duplicate Ranks in Leaderboard',
      scenario: 'A national coding contest leaderboard shows duplicate students, reverses unexpectedly on tied scores, and silently mutates the caller’s original submissions array.',
      requirements: [
        'Do NOT mutate the input submissions array (keep the caller’s array untouched).',
        'Deduplicate by id, keeping ONLY each student’s HIGHEST score.',
        'Sort by score descending; if two students tie on score, sort by id alphabetically (a.id.localeCompare(b.id)).',
        'If submissions is empty/missing or limit <= 0, return []. Otherwise return at most limit entries.'
      ],
      hint: 'Build a Map/object `bestById` storing the highest `{ id, score }` per id. Then convert `Object.values(bestById)` into a fresh array, `.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))`, and `.slice(0, limit)`.',
      fnName: 'topUniqueScores',
      starterCode: `function topUniqueScores(submissions, limit) {
  if (!submissions) return [];
  const sorted = submissions.sort((a, b) => b.score - a.score);
  return sorted.slice(0, limit);
}`,
      tests: [
        {
          label: 'Keeps best score per id + tie-breaks alphabetically',
          args: [
            [
              { id: 'u2', score: 85 },
              { id: 'u1', score: 40 },
              { id: 'u3', score: 85 },
              { id: 'u1', score: 75 }
            ],
            3
          ],
          expected: [
            { id: 'u2', score: 85 },
            { id: 'u3', score: 85 },
            { id: 'u1', score: 75 }
          ],
          checkNoMutation: true
        },
        {
          label: 'Respects limit = 2 without mutating input',
          args: [
            [
              { id: 'b', score: 50 },
              { id: 'a', score: 90 },
              { id: 'c', score: 70 }
            ],
            2
          ],
          expected: [
            { id: 'a', score: 90 },
            { id: 'c', score: 70 }
          ],
          checkNoMutation: true
        },
        {
          label: 'Handles limit <= 0 and empty input safely',
          args: [[{ id: 'u1', score: 90 }], 0],
          expected: []
        }
      ]
    },

    // =========================================================================
    // TRACK 2: DATA & QUERY THINKING (LIVE SQL TABLE ENGINE)
    // =========================================================================
    {
      id: 'sql_t1_orders',
      track: 'data_sql',
      tier: 1,
      parSec: 70,
      title: 'Fix the Paid High-Value Orders Query',
      scenario: 'A campus store dashboard is accidentally showing CANCELLED orders because someone used OR instead of AND, and missed the ₹500 threshold and sorting.',
      requirements: [
        'Select columns: id, item, amount from orders.',
        'Filter ONLY rows where status = \'PAID\' AND amount >= 500.',
        'Sort results by amount DESC (highest amount first).'
      ],
      hint: 'Use: SELECT id, item, amount FROM orders WHERE status = \'PAID\' AND amount >= 500 ORDER BY amount DESC',
      tableName: 'orders',
      schema: ['id', 'item', 'city', 'amount', 'status'],
      rows: [
        { id: 101, item: 'USB-C Hub', city: 'Mysuru', amount: 850, status: 'PAID' },
        { id: 102, item: 'Notebook Pack', city: 'Hubballi', amount: 240, status: 'PAID' },
        { id: 103, item: 'Laptop Stand', city: 'Bengaluru', amount: 1200, status: 'CANCELLED' },
        { id: 104, item: 'Desk Lamp', city: 'Pune', amount: 500, status: 'PAID' },
        { id: 105, item: 'Mechanical Keycap', city: 'Jaipur', amount: 650, status: 'PAID' },
        { id: 106, item: 'Mouse Pad', city: 'Kochi', amount: 450, status: 'CANCELLED' }
      ],
      starterQuery: `SELECT id, item, amount FROM orders WHERE status = 'CANCELLED' OR amount > 500`,
      expectedRows: [
        { id: 101, item: 'USB-C Hub', amount: 850 },
        { id: 105, item: 'Mechanical Keycap', amount: 650 },
        { id: 104, item: 'Desk Lamp', amount: 500 }
      ]
    },
    {
      id: 'sql_t2_inventory',
      track: 'data_sql',
      tier: 2,
      parSec: 95,
      title: 'Fix Operator Precedence in Clinic Stock Alert',
      scenario: 'A rural health clinic query alerts on healthy Antibiotics because AND runs before OR in SQL, and it forgets to exclude expired batches.',
      requirements: [
        'Select columns: sku, name, stock from inventory.',
        'Include items where category is \'Antibiotic\' OR \'Vaccine\' (wrap OR inside parentheses!).',
        'Require BOTH stock <= min_level AND expired = false.',
        'Order by stock ASC (lowest stock first).'
      ],
      hint: 'Wrap the OR inside parentheses: WHERE (category = \'Antibiotic\' OR category = \'Vaccine\') AND stock <= min_level AND expired = false ORDER BY stock ASC',
      tableName: 'inventory',
      schema: ['sku', 'name', 'category', 'stock', 'min_level', 'expired'],
      rows: [
        { sku: 'M1', name: 'Amoxicillin', category: 'Antibiotic', stock: 45, min_level: 20, expired: false },
        { sku: 'M2', name: 'Azithromycin', category: 'Antibiotic', stock: 8, min_level: 15, expired: false },
        { sku: 'M3', name: 'BCG Dose', category: 'Vaccine', stock: 10, min_level: 10, expired: false },
        { sku: 'M4', name: 'Old Polio Vial', category: 'Vaccine', stock: 3, min_level: 12, expired: true },
        { sku: 'M5', name: 'Paracetamol', category: 'Painkiller', stock: 4, min_level: 25, expired: false }
      ],
      starterQuery: `SELECT sku, name, stock FROM inventory WHERE category = 'Antibiotic' OR category = 'Vaccine' AND stock < min_level`,
      expectedRows: [
        { sku: 'M2', name: 'Azithromycin', stock: 8 },
        { sku: 'M3', name: 'BCG Dose', stock: 10 }
      ]
    },
    {
      id: 'sql_t3_aggregation',
      track: 'data_sql',
      tier: 3,
      parSec: 115,
      title: 'Fix City Payout Aggregation & Threshold Filter',
      scenario: 'A UPI settlement report is over-counting failed payments and showing tiny test cities below the ₹1,000 payout minimum.',
      requirements: [
        'Select city, COUNT(*) AS txns, SUM(amount) AS total from transactions.',
        'Filter rows BEFORE grouping: keep ONLY status = \'SUCCESS\'.',
        'GROUP BY city and keep ONLY cities with HAVING SUM(amount) >= 1000.',
        'Sort by total DESC.'
      ],
      hint: 'Remember SQL order: SELECT ... FROM transactions WHERE status = \'SUCCESS\' GROUP BY city HAVING SUM(amount) >= 1000 ORDER BY total DESC',
      tableName: 'transactions',
      schema: ['txn_id', 'city', 'amount', 'status'],
      rows: [
        { txn_id: 'T1', city: 'Mysuru', amount: 700, status: 'SUCCESS' },
        { txn_id: 'T2', city: 'Mysuru', amount: 500, status: 'SUCCESS' },
        { txn_id: 'T3', city: 'Mysuru', amount: 900, status: 'FAILED' },
        { txn_id: 'T4', city: 'Indore', amount: 1500, status: 'SUCCESS' },
        { txn_id: 'T5', city: 'Hubballi', amount: 400, status: 'SUCCESS' },
        { txn_id: 'T6', city: 'Hubballi', amount: 800, status: 'FAILED' }
      ],
      starterQuery: `SELECT city, COUNT(*) AS txns, SUM(amount) AS total FROM transactions GROUP BY city ORDER BY total DESC`,
      expectedRows: [
        { city: 'Indore', txns: 1, total: 1500 },
        { city: 'Mysuru', txns: 2, total: 1200 }
      ]
    },

    // =========================================================================
    // TRACK 3: UI & ACCESSIBILITY REPAIR (LIVE RENDERED DOM INSPECTOR)
    // =========================================================================
    {
      id: 'ui_t1_contrast',
      track: 'ui_fix',
      tier: 1,
      parSec: 75,
      title: 'Fix Unreadable Contrast & Non-Semantic Button',
      scenario: 'Budget phone users in bright sunlight cannot read the Pay Now button, and keyboard/screen-reader users cannot press it because it is built with a <div>.',
      requirements: [
        'Change <div id="submit-btn"> into a real <button id="submit-btn" type="button"> element.',
        'Fix button colors so text vs background contrast ratio is at least 4.5:1 (e.g. background:#4338ca; color:#ffffff;).',
        'Set button font-size to at least 14px and min-height to at least 44px for easy thumb tapping.'
      ],
      hint: 'Replace `<div id="submit-btn" ...>` and `</div>` with `<button id="submit-btn" type="button" ...>` and `</button>`, then update style to `background:#4338ca;color:#ffffff;font-size:15px;min-height:44px;padding:10px 18px;border:none;border-radius:8px;cursor:pointer;`.',
      viewportClass: '',
      starterHtml: `<div class="pay-card" style="background:#ffffff;padding:14px;border:1px solid #cbd5e1;border-radius:8px;">
  <p style="color:#0f172a;font-size:15px;margin:0 0 10px 0;">Verify UPI ID before paying</p>
  <div id="submit-btn" onclick="return true" style="display:inline-block;background:#e2e8f0;color:#cbd5e1;font-size:10px;padding:4px 8px;border-radius:6px;cursor:pointer;">
    Pay Now
  </div>
</div>`,
      checks: ['semantic_button', 'contrast_4_5', 'font_14', 'touch_44']
    },
    {
      id: 'ui_t2_form_a11y',
      track: 'ui_fix',
      tier: 2,
      parSec: 95,
      title: 'Make Mobile Signup Accessible for Screen Readers',
      scenario: 'Visually impaired learners get stuck on this signup form: the input has no label, opens the full text keyboard instead of the phone keypad, and errors are not announced.',
      requirements: [
        'Add a visible <label for="phone-input"> element linked to #phone-input.',
        'Change #phone-input to type="tel", add required, and add aria-describedby="form-error".',
        'Add aria-live="polite" (or role="alert") on #form-error so screen readers speak validation errors.'
      ],
      hint: 'Add `<label for="phone-input" style="font-weight:700;font-size:14px;">Mobile Number</label>` above the input, change `type="text"` to `type="tel" required aria-describedby="form-error"`, and add `aria-live="polite"` to `#form-error`.',
      viewportClass: '',
      starterHtml: `<form id="signup-form" style="display:flex;flex-direction:column;gap:8px;">
  <input id="phone-input" type="text" placeholder="10-digit mobile number" style="padding:10px;border:1px solid #94a3b8;border-radius:6px;min-height:44px;" />
  <div id="form-error" style="color:#b91c1c;font-size:13px;">Enter a valid 10-digit phone number.</div>
  <button type="submit" style="min-height:44px;background:#4338ca;color:#ffffff;border:none;border-radius:6px;font-weight:700;">Continue</button>
</form>`,
      checks: ['has_label_for', 'input_tel_required', 'aria_describedby', 'live_error_region']
    },
    {
      id: 'ui_t3_overflow',
      track: 'ui_fix',
      tier: 3,
      parSec: 110,
      title: 'Stop 320px Low-End Phone Horizontal Overflow',
      scenario: 'On a ₹6,000 phone (320px wide), this course card pushes the Enroll button off-screen, clips the banner image, and leaves an empty alt attribute.',
      requirements: [
        'Fix #course-card width so it fits inside 320px without horizontal overflow (use width:100%;max-width:100%;box-sizing:border-box;).',
        'Make the <img> fit inside the card (max-width:100%;height:auto; or width:100%) AND add a meaningful alt="..." text (>= 5 characters).',
        'Add flex-wrap:wrap; to #card-row so the title and Enroll button wrap cleanly instead of clipping.'
      ],
      hint: 'Change `#course-card` `width:420px` to `width:100%;max-width:100%;box-sizing:border-box;`, add `alt="Web development course banner"` and `width:100%;height:auto;` on `<img>`, and add `flex-wrap:wrap;` to `#card-row`.',
      viewportClass: 'viewport-320',
      starterHtml: `<div id="course-card" style="width:420px;border:1px solid #cbd5e1;border-radius:8px;padding:12px;background:#ffffff;">
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='60'%3E%3Crect width='280' height='60' fill='%234338ca'/%3E%3C/svg%3E" style="width:280px;height:60px;display:block;border-radius:6px;" />
  <div id="card-row" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;">
    <span style="font-weight:700;font-size:14px;color:#0f172a;">Full-Stack Web Track</span>
    <button type="button" style="min-height:44px;padding:8px 14px;background:#4338ca;color:#ffffff;border:none;border-radius:6px;white-space:nowrap;">Enroll Free</button>
  </div>
</div>`,
      checks: ['no_320_overflow', 'img_alt_meaningful', 'flex_wraps']
    },

    // =========================================================================
    // TRACK 4: SYSTEM & EDGE-CASE DESIGN (PIPELINE + GUARD WORKBENCH)
    // =========================================================================
    {
      id: 'sys_t1_offline_sync',
      track: 'sys_logic',
      tier: 1,
      parSec: 75,
      title: 'Design Safe 2G Offline Sync for Rural Clinic',
      scenario: 'A village health worker saves 30 patient forms offline. When weak 2G returns, last week’s buggy app deleted local forms before confirming the server saved them—losing data.',
      requirements: [
        'Arrange the 4 sync pipeline steps in the safest execution order.',
        'Pick the critical edge-case guard that prevents silent data loss when 2G drops mid-upload.'
      ],
      hint: 'Never delete local data before receiving HTTP 200 OK confirmation from the server, and attach a unique record ID so retries do not create duplicate patients.',
      steps: [
        { id: 'confirm_ack', text: 'Wait for server 200 OK receipt, then mark local records synced' },
        { id: 'save_local', text: 'Save each form locally with a unique local UUID and timestamp' },
        { id: 'send_batch', text: 'Upload pending records when connection returns' },
        { id: 'detect_net', text: 'Detect online signal and lock sync so two tabs do not collide' }
      ],
      correctOrder: ['save_local', 'detect_net', 'send_batch', 'confirm_ack'],
      guardQuestion: 'Which guard prevents lost or duplicated records if 2G drops halfway through syncing?',
      guardOptions: [
        {
          id: 'clear_first',
          label: 'Clear local storage as soon as the upload request starts so the phone stays clean.',
          consequence: 'Data Loss: If 2G drops before the server finishes saving, all 30 patient records vanish forever.'
        },
        {
          id: 'ack_plus_id',
          label: 'Keep local records until server confirms receipt, and send each record’s unique UUID so retries stay safe.',
          consequence: 'Safe Recovery: Interrupted batches retry cleanly without losing or duplicating patient records.'
        },
        {
          id: 'retry_loop',
          label: 'Run an instant while(true) loop calling fetch() every 10ms until it passes.',
          consequence: 'Battery & Server Crash: Floods weak 2G networks and drains the worker’s phone battery.'
        }
      ],
      correctGuardId: 'ack_plus_id'
    },
    {
      id: 'sys_t2_upi_idempotency',
      track: 'sys_logic',
      tier: 2,
      parSec: 95,
      title: 'Prevent Double UPI Charges on Slow 3G Networks',
      scenario: 'During college fee payment, slow 3G causes students to tap "Pay ₹499" twice or refresh mid-request, charging their bank account twice.',
      requirements: [
        'Order the 5 payment flow steps from tap to verified confirmation.',
        'Select the production guard that guarantees at most ONE charge even if a network retry fires twice.'
      ],
      hint: 'Generate a unique Idempotency Key per checkout attempt BEFORE sending the request, disable the button immediately, and let the server check that key before charging.',
      steps: [
        { id: 'reconcile', text: 'Reconcile payment status from server before showing receipt or unlocking retry' },
        { id: 'lock_ui', text: 'Disable the Pay button immediately and show "Processing payment..."' },
        { id: 'gen_key', text: 'Attach a unique Idempotency-Key generated for this checkout attempt' },
        { id: 'server_check', text: 'Server checks Idempotency-Key in DB so repeat calls return the first result' },
        { id: 'send_req', text: 'Send payment request with key to backend gateway' }
      ],
      correctOrder: ['lock_ui', 'gen_key', 'send_req', 'server_check', 'reconcile'],
      guardQuestion: 'A student reloads the page while 3G lags, bypassing your disabled button. What stops a second charge?',
      guardOptions: [
        {
          id: 'client_timer',
          label: 'Store a 5-second cooldown flag in JavaScript memory.',
          consequence: 'Broken on Reload: Refreshing the browser wipes JavaScript memory, allowing a double charge.'
        },
        {
          id: 'server_idempotency',
          label: 'Enforce a unique Idempotency-Key tied to the order ID on the server database.',
          consequence: 'Production Safe: Even across page reloads or gateway retries, the server refuses to charge twice.'
        },
        {
          id: 'hide_spinner',
          label: 'Increase HTTP timeout from 5s to 120s without a key.',
          consequence: 'Broken UX & Risky: Users still refresh after 15s and trigger a second unguarded charge.'
        }
      ],
      correctGuardId: 'server_idempotency'
    },
    {
      id: 'sys_t3_exam_burst',
      track: 'sys_logic',
      tier: 3,
      parSec: 115,
      title: 'Survive 10,000 Simultaneous National Exam Submissions',
      scenario: 'At 11:59 AM, 10,000 students submit their exam at the exact same second on a small college cloud server. Direct database writes lock up and return HTTP 504 crashes.',
      requirements: [
        'Order the 5 burst-handling steps to accept submissions smoothly without losing answers.',
        'Pick the architectural safeguard that protects the database from crashing under sudden spike load.'
      ],
      hint: 'Decouple intake from database writes: validate fast → enqueue to a durable queue → immediately acknowledge `202 Accepted` → batch-write via workers.',
      steps: [
        { id: 'worker_batch', text: 'Background workers pull queued jobs and write to DB at a steady safe rate' },
        { id: 'ack_202', text: 'Return HTTP 202 "Submission queued" with a tracking receipt immediately' },
        { id: 'auth_validate', text: 'Validate auth token and payload shape quickly at the API edge' },
        { id: 'enqueue', text: 'Push validated submission into a durable message queue (not direct DB)' },
        { id: 'status_push', text: 'Update student receipt status to "Confirmed" once DB commit finishes' }
      ],
      correctOrder: ['auth_validate', 'enqueue', 'ack_202', 'worker_batch', 'status_push'],
      guardQuestion: 'Which protection prevents the database from dying while ensuring zero student submissions are dropped?',
      guardOptions: [
        {
          id: 'direct_pool',
          label: 'Raise the database max connections from 50 to 10,000.',
          consequence: 'Server Crash: 10,000 open DB connections exhaust RAM and lock tables completely.'
        },
        {
          id: 'queue_backpressure',
          label: 'Buffer submissions in a durable queue with bounded worker concurrency + local client retry receipt.',
          consequence: 'Zero Data Loss: Intake stays fast under 10,000/sec bursts while DB writes stay steady and safe.'
        },
        {
          id: 'drop_excess',
          label: 'Reject requests above 100/sec with HTTP 500 and ask students to restart.',
          consequence: 'Unfair Failures: Students miss the 12:00 PM deadline through no fault of their own.'
        }
      ],
      correctGuardId: 'queue_backpressure'
    }
  ];

  SP.TRACK_META = TRACK_META;
  SP.TIER_LABELS = TIER_LABELS;
  SP.CHALLENGES = CHALLENGES;
})(window);
