(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const PATH_META = {
    nocode: {
      id: 'nocode',
      name: 'Non-Coding IT & Support',
      shortName: 'Non-Coding IT',
      badge: 'Zero Code Needed',
      tagline: 'IT Helpdesk, Data Audit, Manual QA & Workplace Soft Skills',
      tracks: ['it_helpdesk', 'data_audit', 'qa_spotter', 'soft_skills']
    },
    iti_poly: {
      id: 'iti_poly',
      name: 'ITI & Polytechnic Technician',
      shortName: 'ITI & Polytechnic',
      badge: 'Hardware & Safety',
      tagline: 'Electrical safety, lab hardware, IT support & manual quality checks',
      tracks: ['iti_hardware', 'it_helpdesk', 'qa_spotter', 'soft_skills']
    },
    bcom: {
      id: 'bcom',
      name: 'B.Com, Billing & Commerce Ops',
      shortName: 'B.Com & Billing',
      badge: 'GST & Ledgers',
      tagline: 'GST invoice checks, cash/UPI tally, spreadsheet audit & client comms',
      tracks: ['commerce_ops', 'data_audit', 'qa_spotter', 'soft_skills']
    },
    coding: {
      id: 'coding',
      name: 'Engineering & Coding Builder',
      shortName: 'Coding Tech',
      badge: 'Code & SQL',
      tagline: 'JS debugging, SQL queries, mobile UI & system architecture',
      tracks: ['js_debug', 'data_sql', 'ui_fix', 'sys_logic']
    }
  };

  const TRACK_META = {
    // Coding Path Tracks
    js_debug: {
      id: 'js_debug',
      path: 'coding',
      name: 'JS & Logic Debugging',
      shortName: 'JS Debugging',
      badge: 'Code Fix',
      description: 'Fixing real-world bugs, boundary checks, and data traps.'
    },
    data_sql: {
      id: 'data_sql',
      path: 'coding',
      name: 'Data & SQL Thinking',
      shortName: 'Data & SQL',
      badge: 'SQL Table',
      description: 'Repairing broken filters, rules, and summary queries.'
    },
    ui_fix: {
      id: 'ui_fix',
      path: 'coding',
      name: 'UI & Mobile Accessibility',
      shortName: 'UI & Mobile',
      badge: 'Live Screen',
      description: 'Fixing readability, labels, and narrow 320px phone layouts.'
    },
    sys_logic: {
      id: 'sys_logic',
      path: 'coding',
      name: 'System & Edge-Case Design',
      shortName: 'System Logic',
      badge: 'Flow Order',
      description: 'Ordering safe recovery steps and picking failure guards.'
    },

    // Non-Coding IT, ITI, Polytechnic & B.Com Tracks
    it_helpdesk: {
      id: 'it_helpdesk',
      path: 'nocode',
      name: 'IT Helpdesk & Troubleshooting',
      shortName: 'IT Helpdesk',
      badge: 'Ticket Triage',
      description: 'Diagnosing Wi-Fi, login, printer, and system faults from real clues.'
    },
    iti_hardware: {
      id: 'iti_hardware',
      path: 'iti_poly',
      name: 'Hardware, Power & Safety Triage',
      shortName: 'Hardware & Safety',
      badge: 'Field Triage',
      description: 'Diagnosing UPS overload, earthing hazards, and LAN wiring faults.'
    },
    commerce_ops: {
      id: 'commerce_ops',
      path: 'bcom',
      name: 'GST, Billing & Ledger Audit',
      shortName: 'GST & Billing',
      badge: 'Ledger Check',
      description: 'Catching 18% GST typos, cash/UPI tally gaps, and TDS mismatches.'
    },
    data_audit: {
      id: 'data_audit',
      path: 'nocode',
      name: 'Spreadsheet & Data Audit',
      shortName: 'Data Audit',
      badge: 'Table Check',
      description: 'Spotting wrong totals, duplicate entries, and missing records in tables.'
    },
    qa_spotter: {
      id: 'qa_spotter',
      path: 'nocode',
      name: 'Manual QA Bug Spotter',
      shortName: 'Manual QA',
      badge: 'Screen Check',
      description: 'Inspecting real app screens to catch visual and user mistakes.'
    },
    soft_skills: {
      id: 'soft_skills',
      path: 'nocode',
      name: 'Workplace Soft Skills',
      shortName: 'Soft Skills',
      badge: 'Team & Client',
      description: 'Handling customer calls, urgent escalations, and clear team updates.'
    }
  };

  const TIER_LABELS = {
    1: { level: 1, name: 'Tier 1 · Starter', short: 'Starter', badgeClass: 'badge-warning' },
    2: { level: 2, name: 'Tier 2 · Job-Ready', short: 'Job-Ready', badgeClass: 'badge-primary' },
    3: { level: 3, name: 'Tier 3 · Pro', short: 'Pro', badgeClass: 'badge-success' }
  };

  const CHALLENGES = [
    // =========================================================================
    // PATH A: NON-CODING IT, POLYTECHNIC & OFFICE OPERATIONS (12 CHALLENGES)
    // =========================================================================

    // --- Track: it_helpdesk ---
    {
      id: 'hd_t1_wifi_dns',
      track: 'it_helpdesk',
      tier: 1,
      parSec: 70,
      title: 'Fix "No Internet" Ticket in Office Lab',
      projectBadge: 'Resolved Office DNS Network Outage Ticket',
      scenario: 'A college computer lab user says "Chrome cannot open any website, even though Wi-Fi shows Connected." Check the IT log clues below.',
      requirements: [
        'Read the diagnostic log box carefully.',
        'Select the true Root Cause (why websites fail while Wi-Fi works).',
        'Select the fastest Fix Action to verify and solve it.'
      ],
      hint: 'Ping to 8.8.8.8 (raw IP) succeeded, but google.com (website name) failed—that always points to DNS name lookup failure.',
      logs: [
        'Wi-Fi Signal: Connected (4/4 bars)',
        'ping 127.0.0.1 -> Reply in 1ms (Device network card OK)',
        'ping 8.8.8.8   -> Reply in 24ms (Internet reach OK)',
        'ping google.com -> Error: Could not resolve host name'
      ],
      causes: [
        { id: 'broken_cable', label: 'The Wi-Fi router is unplugged from power.' },
        { id: 'dns_fail', label: 'DNS lookup failed—the PC can reach IP addresses (8.8.8.8) but cannot translate website names.' },
        { id: 'bad_ram', label: 'The laptop RAM or hard disk is full.' }
      ],
      actions: [
        { id: 'reinstall_os', label: 'Format and reinstall Windows/macOS completely.' },
        { id: 'switch_dns', label: 'Flush DNS cache and switch network DNS to 8.8.8.8 / 1.1.1.1, then re-test browser.' },
        { id: 'buy_router', label: 'Ask the user to buy a new router.' }
      ],
      correctCauseId: 'dns_fail',
      correctActionId: 'switch_dns'
    },
    {
      id: 'hd_t2_printer_spool',
      track: 'it_helpdesk',
      tier: 2,
      parSec: 85,
      title: 'Unblock Stuck Hospital Billing Printer Queue',
      projectBadge: 'Fixed Stuck Hospital Print Spooler Queue',
      scenario: 'At a clinic billing counter, 18 patient receipts are stuck on "Printing..." and nothing prints—even after restarting the printer.',
      requirements: [
        'Inspect the helpdesk logs from the clinic PC.',
        'Pick the real cause keeping all 18 jobs blocked.',
        'Pick the clean safe fix that clears the jam without breaking Windows.'
      ],
      hint: 'Restarting the printer does not clear a corrupted print job stuck inside the PC Print Spooler service.',
      logs: [
        'Printer Power: ON · Paper: Full · USB Cable: Connected',
        'Job #1 (84 MB corrupted PDF): Status = "Error - Printing"',
        'Jobs #2 to #18: Status = "Waiting in Queue"',
        'Restarted physical printer -> Still stuck on Job #1'
      ],
      causes: [
        { id: 'spooler_jam', label: 'A corrupted Job #1 is stuck inside the PC Print Spooler queue, blocking all jobs behind it.' },
        { id: 'no_ink', label: 'The printer ran out of ink on Job #2.' },
        { id: 'bad_monitor', label: 'The billing clerk’s monitor brightness is too low.' }
      ],
      actions: [
        { id: 'clear_spool', label: 'Stop Print Spooler service, clear stuck queue files, restart Print Spooler, and print a 1-page test.' },
        { id: 'unplug_pc', label: 'Pull the PC power plug 5 times in a row.' },
        { id: 'send_more', label: 'Click Print 10 more times to push Job #1 out.' }
      ],
      correctCauseId: 'spooler_jam',
      correctActionId: 'clear_spool'
    },
    {
      id: 'hd_t3_phish_lockout',
      track: 'it_helpdesk',
      tier: 3,
      parSec: 100,
      title: 'Triage Suspicious Account Lockout & Login Alert',
      projectBadge: 'Contained Phishing Account Lockout Incident',
      scenario: 'An employee calls saying "My email locked me out after 10 login alerts from an unknown city at 3 AM, and I clicked a payroll reset link yesterday."',
      requirements: [
        'Evaluate the security risk from the IT audit log.',
        'Identify the true root cause of the lockout.',
        'Choose the immediate containment action before unlocking the account.'
      ],
      hint: 'Clicking an unknown payroll link followed by 3 AM login failures from another city signals a stolen password—never unlock without revoking sessions & resetting credentials first.',
      logs: [
        '03:12 AM: 12 failed logins from IP 185.x.x.x (Foreign Proxy)',
        '03:14 AM: Account auto-locked by Brute-Force Guard',
        'Yesterday 04:40 PM: User opened "payro11-update.xyz" link in email'
      ],
      causes: [
        { id: 'caps_lock', label: 'The employee simply left Caps Lock turned on.' },
        { id: 'phish_compromise', label: 'Credentials were likely stolen via phishing and an attacker is trying automated logins.' },
        { id: 'slow_wifi', label: 'Office Wi-Fi dropped packets during lunch.' }
      ],
      actions: [
        { id: 'just_unlock', label: 'Unlock the account immediately and tell them to keep the same password.' },
        { id: 'contain_reset', label: 'Revoke active sessions, force password reset + enable 2FA, verify clean device, then unlock.' },
        { id: 'delete_inbox', label: 'Delete their entire email account permanently without checking.' }
      ],
      correctCauseId: 'phish_compromise',
      correctActionId: 'contain_reset'
    },

    // --- Track: data_audit (Interactive Clickable Table!) ---
    {
      id: 'da_t1_invoice_math',
      track: 'data_audit',
      tier: 1,
      parSec: 75,
      title: 'Spot Wrong Totals & Missing IDs in Store Sheet',
      projectBadge: 'Audited Store Sales Sheet for Billing Accuracy',
      scenario: 'Before sending today’s shop bill sheet to accounts, click EVERY row below that has a billing mistake, then pick the rule that catches it.',
      requirements: [
        'Click rows in the table where Qty × Price does NOT equal Total, OR Invoice ID is missing.',
        'Select the best spreadsheet rule to prevent this error automatically.'
      ],
      hint: 'Check rows carefully: Row #2 has Qty 3 × ₹150 = ₹450 (not ₹350!), and Row #4 is missing its Invoice ID.',
      columns: ['Row', 'Invoice', 'Item', 'Qty', 'Price', 'Total'],
      rows: [
        { id: 'r1', values: ['#1', 'INV-101', 'Notebook', '2', '₹100', '₹200'] },
        { id: 'r2', values: ['#2', 'INV-102', 'USB Mouse', '3', '₹150', '₹350'] },
        { id: 'r3', values: ['#3', 'INV-103', 'Pen Pack', '5', '₹20', '₹100'] },
        { id: 'r4', values: ['#4', '(BLANK)', 'Folder', '4', '₹50', '₹200'] },
        { id: 'r5', values: ['#5', 'INV-105', 'Stapler', '1', '₹180', '₹180'] }
      ],
      badRowIds: ['r2', 'r4'],
      ruleQuestion: 'Which spreadsheet setup prevents manual total typos and blank IDs?',
      ruleOptions: [
        { id: 'manual_color', label: 'Ask staff to type totals faster by hand.' },
        { id: 'formula_req', label: 'Lock Total to =Qty*Price formula and add Data Validation so Invoice cannot be blank.' },
        { id: 'delete_col', label: 'Remove the Qty column so nobody checks the math.' }
      ],
      correctRuleId: 'formula_req'
    },
    {
      id: 'da_t2_duplicates',
      track: 'data_audit',
      tier: 2,
      parSec: 90,
      title: 'Catch Duplicate Payouts & Impossible Dates in Sheet',
      projectBadge: 'Prevented Duplicate Stipend Payouts in Ops Sheet',
      scenario: 'A scholarship stipend sheet is ready for bank transfer. Click ALL rows that are unsafe to pay (duplicates or impossible negative/future errors).',
      requirements: [
        'Find the duplicate Transaction Ref (paid twice!) AND any row with negative stipend amount.',
        'Pick the verification check to run before releasing bank transfers.'
      ],
      hint: 'Check Ref TX-502 (appears on both #2 and #4!) and Row #5 where Amount is ₹-500.',
      columns: ['Row', 'Ref', 'Beneficiary', 'Month', 'Amount'],
      rows: [
        { id: 'r1', values: ['#1', 'TX-501', 'Learner A', 'Nov-2026', '₹2,000'] },
        { id: 'r2', values: ['#2', 'TX-502', 'Learner B', 'Nov-2026', '₹2,000'] },
        { id: 'r3', values: ['#3', 'TX-503', 'Learner C', 'Nov-2026', '₹2,500'] },
        { id: 'r4', values: ['#4', 'TX-502', 'Learner B', 'Nov-2026', '₹2,000'] },
        { id: 'r5', values: ['#5', 'TX-504', 'Learner D', 'Nov-2026', '₹-500'] }
      ],
      badRowIds: ['r2', 'r4', 'r5'],
      ruleQuestion: 'Before exporting to the bank portal, which two checks stop duplicate & negative payouts?',
      ruleOptions: [
        { id: 'dup_plus_range', label: 'Highlight duplicate Ref IDs + enforce Amount > 0 rule before approving.' },
        { id: 'sort_name', label: 'Sort alphabetically by Learner name and send immediately.' },
        { id: 'hide_neg', label: 'Hide negative rows with white font color.' }
      ],
      correctRuleId: 'dup_plus_range'
    },
    {
      id: 'da_t3_reconcile',
      track: 'data_audit',
      tier: 3,
      parSec: 105,
      title: 'Reconcile Mismatched Warehouse Stock Ledger',
      projectBadge: 'Reconciled Warehouse Inventory Discrepancy',
      scenario: 'Daily warehouse check: Opening + Received - Dispatched must equal Closing Stock. Click EVERY row where stock math fails or Closing is negative.',
      requirements: [
        'Verify Opening + Received - Dispatched == Closing on each item row.',
        'Flag every row that mismatches or reports impossible negative stock.',
        'Choose the correct audit action.'
      ],
      hint: 'Check Row #2 (20 + 10 - 5 = 25, but Closing says 15!) and Row #4 (10 + 0 - 12 = -2 negative stock!).',
      columns: ['Row', 'SKU', 'Opening', 'Received', 'Dispatched', 'Closing'],
      rows: [
        { id: 'r1', values: ['#1', 'KIT-A', '50', '20', '30', '40'] },
        { id: 'r2', values: ['#2', 'KIT-B', '20', '10', '5', '15'] },
        { id: 'r3', values: ['#3', 'KIT-C', '100', '0', '25', '75'] },
        { id: 'r4', values: ['#4', 'KIT-D', '10', '0', '12', '-2'] }
      ],
      badRowIds: ['r2', 'r4'],
      ruleQuestion: 'What should the operations analyst do when a ledger mismatch & negative stock appear?',
      ruleOptions: [
        { id: 'edit_blind', label: 'Secretly change -2 to 0 so the report looks clean.' },
        { id: 'freeze_count', label: 'Hold dispatch for KIT-B & KIT-D, check physical bin count + unlogged receipts, and log an audit note.' },
        { id: 'delete_rows', label: 'Delete KIT-B and KIT-D from the spreadsheet.' }
      ],
      correctRuleId: 'freeze_count'
    },

    // --- Track: qa_spotter (Manual QA Visual Screen Inspection!) ---
    {
      id: 'qa_t1_checkout',
      track: 'qa_spotter',
      tier: 1,
      parSec: 75,
      title: 'Inspect Mobile Fee Checkout Screen for Bugs',
      projectBadge: 'Completed Manual QA Sign-off on Fee Checkout Screen',
      scenario: 'Look at the live phone checkout screen preview on the left. Act like a QA tester and select ONLY the real bugs visible on this screen.',
      requirements: [
        'Examine the rendered checkout card carefully.',
        'Check all 3 real user bugs (ignore the 2 false-alarm decoys).'
      ],
      hint: 'Look at: (1) total math `₹500 + ₹50 = ₹999`, (2) tiny unreadable gray Pay button, and (3) typo in the warning message.',
      previewHtml: `
        <div style="border:1px solid #cbd5e1;border-radius:10px;padding:12px;background:#ffffff;max-width:300px;font-family:sans-serif;">
          <div style="font-weight:700;font-size:15px;color:#0f172a;margin-bottom:8px;">Exam Fee Checkout</div>
          <div style="font-size:13px;color:#334155;display:flex;justify-content:space-between;"><span>Exam Fee</span><span>₹500</span></div>
          <div style="font-size:13px;color:#334155;display:flex;justify-content:space-between;margin-top:4px;"><span>Portal Fee</span><span>₹50</span></div>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:8px 0;" />
          <div style="font-weight:800;font-size:14px;color:#0f172a;display:flex;justify-content:space-between;"><span>Total Payable</span><span>₹999</span></div>
          <p style="font-size:11px;color:#b91c1c;margin:8px 0;">Note: Paymnet cannot be refuned.</p>
          <div style="background:#f1f5f9;color:#cbd5e1;font-size:9px;padding:4px 8px;border-radius:4px;text-align:center;">Pay Now</div>
        </div>
      `,
      defects: [
        { id: 'wrong_math', label: 'Wrong Total Calculation: ₹500 + ₹50 shows ₹999 instead of ₹550.' },
        { id: 'low_contrast_btn', label: 'Unreadable Pay Now button: light gray text on light background & tiny 9px size.' },
        { id: 'spelling_typo', label: 'Spelling mistakes in notice ("Paymnet" and "refuned").' },
        { id: 'decoy_currency', label: 'Bug: Uses ₹ Rupees instead of USD $.' },
        { id: 'decoy_title', label: 'Bug: Heading "Exam Fee Checkout" is missing.' }
      ],
      correctDefectIds: ['wrong_math', 'low_contrast_btn', 'spelling_typo']
    },
    {
      id: 'qa_t2_form_ux',
      track: 'qa_spotter',
      tier: 2,
      parSec: 90,
      title: 'Audit Rural Scholarship Form Before Launch',
      projectBadge: 'Caught Critical UX Blockers on Scholarship Form',
      scenario: 'Inspect the live mobile form preview. Flag ONLY the real defects that block students from submitting safely.',
      requirements: [
        'Inspect inputs, button text, and layout inside the preview box.',
        'Check ONLY the 3 real defects present on this screen.'
      ],
      hint: 'Check: (1) Password/Aadhaar-style sensitive field is visible plain text instead of masked or clear, wait—look at the actual preview: (1) Confirm button is clipped off/disabled text says "Submit" vs missing Phone label, (2) Date of birth asks "MM/DD" confusion or "Enter Email" inside Phone box, (3) Submit button overflows right edge!',
      previewHtml: `
        <div style="border:1px solid #cbd5e1;border-radius:10px;padding:12px;background:#ffffff;width:290px;overflow:hidden;font-family:sans-serif;">
          <div style="font-weight:700;font-size:15px;color:#0f172a;margin-bottom:8px;">Scholarship Apply</div>
          <label style="font-size:12px;font-weight:700;color:#334155;display:block;">Phone Number</label>
          <input type="text" value="Enter your email address" readonly style="width:100%;padding:8px;border:1px solid #94a3b8;border-radius:6px;margin:4px 0 8px 0;font-size:12px;color:#64748b;" />
          <div style="font-size:11px;color:#047857;margin-bottom:8px;">* All fields are optional, leave blank if unsure</div>
          <button type="button" style="width:360px;padding:10px;background:#4338ca;color:#ffffff;border:none;border-radius:6px;font-weight:700;text-align:right;">Submit Application →</button>
        </div>
      `,
      defects: [
        { id: 'wrong_placeholder', label: 'Wrong placeholder/hint: "Phone Number" box asks to "Enter your email address".' },
        { id: 'button_overflow', label: 'Submit button is wider than the 290px card (360px), cutting off its text on mobile.' },
        { id: 'confusing_required', label: 'Misleading note says "* All fields are optional" on a mandatory application.' },
        { id: 'decoy_color', label: 'Bug: Card background is white instead of neon yellow.' },
        { id: 'decoy_heading', label: 'Bug: Form has no title heading.' }
      ],
      correctDefectIds: ['wrong_placeholder', 'button_overflow', 'confusing_required']
    },
    {
      id: 'qa_t3_status_bug',
      track: 'qa_spotter',
      tier: 3,
      parSec: 100,
      title: 'Spot Contradictory Payment Status & Security Leak',
      projectBadge: 'Prevented Production Payment UI Leak in QA Review',
      scenario: 'A junior pushed a new Ticket Confirmation screen. Inspect the preview carefully—find the 3 serious functional/trust bugs before users see it.',
      requirements: [
        'Examine status badge vs action message, fee state, and sensitive info display.',
        'Select ONLY the 3 real production defects.'
      ],
      hint: 'Look closely: Badge says "PAYMENT FAILED" while heading says "Ticket Confirmed!", card prints full 16-digit card/OTP info, and "Download Ticket" button shows "0 MB · Coming 2022".',
      previewHtml: `
        <div style="border:1px solid #cbd5e1;border-radius:10px;padding:12px;background:#ffffff;max-width:300px;font-family:sans-serif;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:14px;color:#047857;">Ticket Confirmed!</strong>
            <span style="background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;padding:2px 6px;border-radius:99px;font-size:10px;font-weight:700;">PAYMENT FAILED</span>
          </div>
          <div style="font-size:12px;color:#334155;margin-bottom:6px;">Passenger: BLIND-USER-09 · Seat B4</div>
          <div style="font-size:11px;background:#f8fafc;padding:6px;border-radius:6px;color:#475569;margin-bottom:8px;">Debug Card: 4111-2222-3333-4444 · CVV: 842</div>
          <button type="button" style="width:100%;padding:9px;background:#0f172a;color:#ffffff;border:none;border-radius:6px;font-size:12px;font-weight:700;">Download Pass (Error: null)</button>
        </div>
      `,
      defects: [
        { id: 'contradict_status', label: 'Contradictory State: Says "Ticket Confirmed!" in green while badge says "PAYMENT FAILED".' },
        { id: 'cvv_leak', label: 'Security Leak: Raw Debug Card number and CVV (842) are printed openly on screen.' },
        { id: 'broken_btn_label', label: 'Broken CTA Label: Button displays raw code text "(Error: null)".' },
        { id: 'decoy_seat', label: 'Bug: Seat number B4 uses a letter and digit.' },
        { id: 'decoy_blind', label: 'Bug: Passenger uses anonymized ID BLIND-USER-09.' }
      ],
      correctDefectIds: ['contradict_status', 'cvv_leak', 'broken_btn_label']
    },

    // --- Track: soft_skills (Workplace Soft Skills & Escalation — Reuses Sys Pipeline/Guard!) ---
    {
      id: 'ss_t1_angry_caller',
      track: 'soft_skills',
      tier: 1,
      parSec: 70,
      title: 'Handle an Upset User Whose Fee Receipt Didn’t Arrive',
      projectBadge: 'Handled High-Stress Support Escalation Calmly',
      scenario: 'A panicked student calls the helpdesk 2 hours before their exam deadline because their money was deducted, but no receipt arrived yet.',
      requirements: [
        'Arrange the 4 support response steps in the calmest, most helpful order.',
        'Pick the professional sentence that builds trust without making false promises.'
      ],
      hint: 'Acknowledge feelings first → gather Transaction ID cleanly → check system status → give an exact honest follow-up timeline.',
      steps: [
        { id: 'give_eta', text: 'Explain exact status honestly and promise a concrete follow-up time (e.g., within 15 mins)' },
        { id: 'check_log', text: 'Check payment gateway status using the reference number' },
        { id: 'empathy', text: 'Listen calmly, acknowledge their deadline stress, and assure them you are looking into it' },
        { id: 'ask_ref', text: 'Politely ask for their Transaction Reference ID and registered email/phone' }
      ],
      correctOrder: ['empathy', 'ask_ref', 'check_log', 'give_eta'],
      guardQuestion: 'Which reply sounds most professional and helpful to the stressed student?',
      guardOptions: [
        {
          id: 'blame_user',
          label: '"Why did you pay so late? It is your internet fault, call your bank and stop calling here."',
          consequence: 'Poor Service: Blaming the user escalates anger and creates formal complaints.'
        },
        {
          id: 'clear_empathy',
          label: '"I completely understand the deadline stress. Please share your Transaction ID—I will check the payment log right now and update you within 15 minutes."',
          consequence: 'Strong Soft Skills: Calm empathy, clear next action, and realistic time expectation.'
        },
        {
          id: 'fake_promise',
          label: '"Don’t worry, I guarantee 100% your money is refunded in 2 seconds," without checking.',
          consequence: 'Broken Trust: Making unverified promises causes worse backlash when bank timelines differ.'
        }
      ],
      correctGuardId: 'clear_empathy'
    },
    {
      id: 'ss_t2_bug_escalation',
      track: 'soft_skills',
      tier: 2,
      parSec: 85,
      title: 'Escalate a Critical Login Outage to Senior Team',
      projectBadge: 'Wrote Clear, Actionable Incident Escalation Report',
      scenario: 'Scores of students suddenly cannot log into the portal 30 minutes before an exam. You are on frontline IT support and need the engineering team to act fast.',
      requirements: [
        'Order the 4 escalation steps so engineers can fix the bug in minutes.',
        'Pick the clearest escalation message (not vague panic!).'
      ],
      hint: 'Verify if multiple users are affected → collect exact error message/time/browser → summarize impact clearly → escalate with reproducible steps.',
      steps: [
        { id: 'send_report', text: 'Send crisp summary (who is affected, exact error, steps tried) to on-call engineer' },
        { id: 'verify_scope', text: 'Confirm if multiple users/networks see the same failure (not just 1 PC)' },
        { id: 'capture_proof', text: 'Capture exact error text, screenshot, timestamp, and affected URL' },
        { id: 'notify_users', text: 'Post a calm status notice so users stop flooding retries while engineers fix it' }
      ],
      correctOrder: ['verify_scope', 'capture_proof', 'send_report', 'notify_users'],
      guardQuestion: 'Which Slack/ticket escalation message gets the fastest fix from senior engineers?',
      guardOptions: [
        {
          id: 'vague_panic',
          label: '"URGENT SITE DOWN FIX NOW EVERYTHING BROKEN!!!"',
          consequence: 'Slows Recovery: Engineers waste 15 minutes asking what broke, which URL, and what error appeared.'
        },
        {
          id: 'structured_bug',
          label: '"P1 Login Outage (since 11:25 AM): ~40 users on /login get HTTP 502 after clicking Sign In. Tested on Chrome & Mobile 4G. Screenshot + logs attached."',
          consequence: 'Pro Communication: Actionable facts let engineers pinpoint the server issue immediately.'
        },
        {
          id: 'ignore_silent',
          label: 'Wait 1 hour to see if it fixes itself before telling anyone.',
          consequence: 'Exam Disaster: Students miss the window while no engineer knows there is an outage.'
        }
      ],
      correctGuardId: 'structured_bug'
    },
    {
      id: 'ss_t3_own_mistake',
      track: 'soft_skills',
      tier: 3,
      parSec: 95,
      title: 'Own Up & Fix an Accidental Data Deletion at Work',
      projectBadge: 'Demonstrated Integrity & Team Ownership Under Pressure',
      scenario: 'During afternoon data cleanup, you accidentally deleted 50 active trainee rows from the shared sheet/table. Nobody noticed yet, and your lead will check at 5 PM.',
      requirements: [
        'Arrange the 4 recovery & communication steps in the highest-integrity order.',
        'Pick the response that shows ownership and protects the team.'
      ],
      hint: 'Stop further edits immediately → check Version History / backups to recover → inform your team lead honestly with the recovery status → add a safeguard so it cannot happen again.',
      steps: [
        { id: 'add_guard', text: 'Propose a checklist or protected-sheet permission so accidental deletes cannot repeat' },
        { id: 'stop_edits', text: 'Pause all edits immediately so backups/version history are not overwritten' },
        { id: 'inform_lead', text: 'Inform your team lead immediately with exact impact and recovery plan' },
        { id: 'check_backup', text: 'Locate Version History / daily backup and verify all 50 rows can be restored' }
      ],
      correctOrder: ['stop_edits', 'check_backup', 'inform_lead', 'add_guard'],
      guardQuestion: 'How should you communicate this mistake to your team lead?',
      guardOptions: [
        {
          id: 'hide_it',
          label: 'Say nothing and blame a software glitch if someone asks next week.',
          consequence: 'Zero Trust: Hiding mistakes destroys team credibility and leaves broken data unnoticed.'
        },
        {
          id: 'own_and_recover',
          label: '"I accidentally removed 50 rows during cleanup at 3:10 PM. I paused edits, verified they are intact in Version History, and am ready to restore them now—plus add sheet protection."',
          consequence: 'High Integrity & Leadership: Honest ownership paired with a tested recovery solution.'
        },
        {
          id: 'quit_chat',
          label: 'Go offline and turn off your phone until tomorrow.',
          consequence: 'Severe Impact: Blocks teammates from restoring data before the 5 PM deadline.'
        }
      ],
      correctGuardId: 'own_and_recover'
    },

    // =========================================================================
    // PATH B: CODING & WEB BUILDER (12 CHALLENGES)
    // =========================================================================
    {
      id: 'js_t1_cashback',
      track: 'js_debug',
      tier: 1,
      parSec: 75,
      title: 'Fix the UPI Cashback Rounding Bug',
      projectBadge: 'Fixed UPI Cashback Edge Cases with Unit Tests',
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
      projectBadge: 'Repaired E-Commerce Cart & Coupon Engine',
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
      projectBadge: 'Built Immutability-Safe Contest Leaderboard',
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
    {
      id: 'sql_t1_orders',
      track: 'data_sql',
      tier: 1,
      parSec: 70,
      title: 'Fix the Paid High-Value Orders Query',
      projectBadge: 'Repaired Store SQL Order Filter Report',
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
      projectBadge: 'Fixed Clinic Medicine Low-Stock SQL Query',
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
      projectBadge: 'Built Accurate City UPI Settlement SQL Rollup',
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
    {
      id: 'ui_t1_contrast',
      track: 'ui_fix',
      tier: 1,
      parSec: 75,
      title: 'Fix Unreadable Contrast & Non-Semantic Button',
      projectBadge: 'Shipped Sunlight-Readable Accessible Pay Button',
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
      projectBadge: 'Built Screen-Reader Friendly Mobile Signup Form',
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
      projectBadge: 'Fixed 320px Budget-Phone Responsive Layout',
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
    {
      id: 'sys_t1_offline_sync',
      track: 'sys_logic',
      tier: 1,
      parSec: 75,
      title: 'Design Safe 2G Offline Sync for Rural Clinic',
      projectBadge: 'Architected Loss-Free 2G Clinic Offline Sync',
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
      projectBadge: 'Designed Idempotent Double-Charge Payment Guard',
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
      projectBadge: 'Architected 10k-Concurrent Queue Spike Handling',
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
    },

    // =========================================================================
    // TRACK: iti_hardware (ITI & POLYTECHNIC HARDWARE, POWER & SAFETY)
    // =========================================================================
    {
      id: 'iti_t1_ups_overload',
      track: 'iti_hardware',
      tier: 1,
      parSec: 70,
      title: 'Fix Beeping Lab UPS Backup Overload',
      projectBadge: 'Solved Lab UPS Overload & Power Fault',
      scenario: 'Every time someone prints in the office lab, the 600VA desktop UPS beeps continuously and shuts down the computer.',
      requirements: [
        'Inspect the power & load readings below.',
        'Pick the real cause of the sudden UPS trip.',
        'Pick the safe fix that protects both PC and UPS.'
      ],
      hint: 'Laser printers draw huge surge wattage (~900W) when heating up—they must NEVER be plugged into a small 600VA PC backup UPS.',
      logs: [
        'UPS Capacity: 600VA (~360W max backup load)',
        'Connected to UPS: Desktop PC (120W) + Monitor (35W) + Laser Printer (950W peak)',
        'UPS LED: Solid Red OVERLOAD when print job starts'
      ],
      causes: [
        { id: 'laser_surge', label: 'The high-wattage laser printer (950W surge) overloaded the 360W UPS limit.' },
        { id: 'bad_mouse', label: 'The USB optical mouse drew too much voltage.' },
        { id: 'monitor_dim', label: 'The screen brightness setting was too low.' }
      ],
      actions: [
        { id: 'move_printer_wall', label: 'Unplug the laser printer from the UPS and move it to a direct surge-protected wall socket.' },
        { id: 'tape_buzzer', label: 'Put tape over the UPS speaker so nobody hears the beep.' },
        { id: 'bypass_fuse', label: 'Replace the fuse with thick copper wire.' }
      ],
      correctCauseId: 'laser_surge',
      correctActionId: 'move_printer_wall'
    },
    {
      id: 'iti_t2_mcb_earth',
      track: 'iti_hardware',
      tier: 2,
      parSec: 85,
      title: 'Diagnose Workshop MCB Trip & Earthing Hazard',
      projectBadge: 'Diagnosed Workshop MCB Trip & Earthing Hazard',
      scenario: 'A polytechnic training machine trips the ELCB/MCB as soon as it starts, and operators report a tingling shock on the metal frame.',
      requirements: [
        'Check the multimeter & workshop safety readings.',
        'Identify the electrical fault causing shock and trips.',
        'Choose the mandatory safety procedure before restarting.'
      ],
      hint: 'Voltage between Neutral and Earth (> 5V, here 42V!) plus shock on the metal casing means damaged insulation / earth leakage—Lock-Out & inspect before turning power back on.',
      logs: [
        'Neutral-to-Earth reading: 42V AC (Safe limit < 2V)',
        'ELCB/RCCB tripped immediately when motor switched ON',
        'Metal casing feels live when touched'
      ],
      causes: [
        { id: 'earth_leak', label: 'Earth leakage / faulty earthing & insulation—current is leaking onto the metal frame.' },
        { id: 'dust_fan', label: 'Slight dust on the external plastic cover.' },
        { id: 'low_room_ac', label: 'Room air conditioning was set to 24°C.' }
      ],
      actions: [
        { id: 'loto_inspect', label: 'Lock-Out main breaker (LOTO), test insulation & earth continuity, repair frayed wire before energizing.' },
        { id: 'hold_mcb', label: 'Tape the MCB switch UP so it cannot trip.' },
        { id: 'wear_gloves_run', label: 'Tell students to wear rubber slippers and keep running the faulty machine.' }
      ],
      correctCauseId: 'earth_leak',
      correctActionId: 'loto_inspect'
    },
    {
      id: 'iti_t3_lan_switch',
      track: 'iti_hardware',
      tier: 3,
      parSec: 100,
      title: 'Trace Dead Lab Ethernet Port & Crimping Fault',
      projectBadge: 'Fixed Lab Cat6 Ethernet Pinout & Port Fault',
      scenario: 'PC #14 shows "Network Cable Unplugged" while 19 other PCs on the same switch work fine. A student just crimped a fresh RJ45 plug.',
      requirements: [
        'Read the cable tester & switch port diagnostics.',
        'Find what failed in the RJ45 termination.',
        'Select the exact T568B fix.'
      ],
      hint: 'Pins 1-2 and 3-6 carry Ethernet data—here the cable tester shows Pins 3 & 6 are Open/Crossed while Pin 4-5 passed!',
      logs: [
        'Switch Port #14 LED: OFF (Known good PC works if swapped to Port #14)',
        'RJ45 Cable Tester: Pins 1,2,4,5,7,8 PASS · Pins 3 & 6 NO SIGNAL (Open/Split)',
        'Wall jack verified good with spare patch cord'
      ],
      causes: [
        { id: 'bad_crimp_36', label: 'Improper RJ45 crimp / wire order error on data pins 3 & 6 in the freshly crimped Cat6 cable.' },
        { id: 'isp_down', label: 'The fiber internet line outside the college is cut.' },
        { id: 'switch_dead', label: 'All 24 switch ports are completely dead.' }
      ],
      actions: [
        { id: 'recrimp_t568b', label: 'Cut and re-crimp the RJ45 connector strictly in T568B order, verify all 8 pins light 1-to-8 on tester.' },
        { id: 'replace_switch', label: 'Buy a brand-new 24-port managed switch.' },
        { id: 'change_os', label: 'Reinstall Windows on PC #14.' }
      ],
      correctCauseId: 'bad_crimp_36',
      correctActionId: 'recrimp_t568b'
    },

    // =========================================================================
    // TRACK: commerce_ops (B.COM GST, BILLING & LEDGER AUDIT)
    // =========================================================================
    {
      id: 'com_t1_gst_math',
      track: 'commerce_ops',
      tier: 1,
      parSec: 75,
      title: 'Audit 18% GST Invoice Tax Breakdown',
      projectBadge: 'Audited 18% GST Invoice Tax Breakdown',
      scenario: 'Every bill has 18% GST (Total = Base + Base × 0.18) and a 15-character GSTIN. Click EVERY invoice row with a wrong tax total or invalid GSTIN.',
      requirements: [
        'Check Base × 1.18 == Total on every row.',
        'Check GSTIN has 15 characters (not short/blank).',
        'Select the best Tally/sheet safeguard.'
      ],
      hint: 'Check Row #2 (₹1,000 + 18% GST = ₹1,180, NOT ₹1,080!) and Row #4 (GSTIN is only 6 chars!).',
      columns: ['Row', 'Bill No', 'GSTIN', 'Base (₹)', 'GST 18%', 'Total (₹)'],
      rows: [
        { id: 'r1', values: ['#1', 'B-201', '29ABCDE1234F1Z5', '1000', '180', '1180'] },
        { id: 'r2', values: ['#2', 'B-202', '29ABCDE1234F1Z5', '1000', '80', '1080'] },
        { id: 'r3', values: ['#3', 'B-203', '29PQRSX9876K1Z2', '2000', '360', '2360'] },
        { id: 'r4', values: ['#4', 'B-204', '29ABCD', '500', '90', '590'] }
      ],
      badRowIds: ['r2', 'r4'],
      ruleQuestion: 'Which GST billing setup stops wrong 18% tax math and short GSTIN numbers?',
      ruleOptions: [
        { id: 'manual_calc', label: 'Let cashiers type GST manually on a pocket calculator.' },
        { id: 'gst_formula_val', label: 'Auto-calculate GST = Base*0.18 and enforce 15-character GSTIN validation.' },
        { id: 'skip_gstin', label: 'Leave GSTIN blank on B2B bills.' }
      ],
      correctRuleId: 'gst_formula_val'
    },
    {
      id: 'com_t2_cash_tally',
      track: 'commerce_ops',
      tier: 2,
      parSec: 90,
      title: 'Reconcile Daily Cash & UPI Counter Closing Sheet',
      projectBadge: 'Reconciled Daily Cash & UPI Counter Sheet',
      scenario: 'At day close: Cash + UPI - Refunds MUST equal Net Sales. Click EVERY day row where the register math does not tally.',
      requirements: [
        'Check (Cash + UPI - Refunds) == Net Sales for each date.',
        'Flag every mismatched closing day.',
        'Choose the right accounting control.'
      ],
      hint: 'Check 12-Dec (5000 + 3000 - 500 = 7500, sheet says 8500!) and 14-Dec (2000 + 4000 - 1000 = 5000, sheet says 7000 because refund was added!).',
      columns: ['Row', 'Date', 'Cash', 'UPI', 'Refunds', 'Net Sales'],
      rows: [
        { id: 'r1', values: ['#1', '11-Dec', '4000', '6000', '0', '10000'] },
        { id: 'r2', values: ['#2', '12-Dec', '5000', '3000', '500', '8500'] },
        { id: 'r3', values: ['#3', '13-Dec', '3500', '2500', '500', '5500'] },
        { id: 'r4', values: ['#4', '14-Dec', '2000', '4000', '1000', '7000'] }
      ],
      badRowIds: ['r2', 'r4'],
      ruleQuestion: 'Why did 14-Dec fail, and how do you stop register closing errors permanently?',
      ruleOptions: [
        { id: 'refund_plus_lock', label: 'Refunds were added instead of subtracted—lock Net Sales to =(Cash+UPI-Refunds) and match UPI bank settlement.' },
        { id: 'ignore_diff', label: 'Adjust Cash down by ₹2,000 without checking receipts.' },
        { id: 'stop_upi', label: 'Stop accepting UPI refunds.' }
      ],
      correctRuleId: 'refund_plus_lock'
    },
    {
      id: 'com_t3_vendor_tds',
      track: 'commerce_ops',
      tier: 3,
      parSec: 105,
      title: 'Audit Vendor Credit Note & TDS Deduction Sheet',
      projectBadge: 'Reconciled Month-End Vendor Ledger & TDS Entries',
      scenario: 'Formula: Net Payable = Bill - Credit Note - 10% TDS (TDS applies as 10% of (Bill - Credit Note)). Click EVERY vendor row with a payout error.',
      requirements: [
        'Compute Taxable = Bill - Credit Note, TDS = 10% of Taxable, Net = Taxable - TDS.',
        'Flag every vendor payout row that breaks this rule.',
        'Pick the month-end audit step.'
      ],
      hint: 'Row #2: 10000 - 2000 = 8000, 10% TDS = 800, Net should be 7200 (not 8000!). Row #3: 5000 - 0 = 5000, TDS = 500, Net should be 4500 (not 5000!).',
      columns: ['Row', 'Vendor', 'Bill', 'Credit Note', 'TDS (10%)', 'Net Payable'],
      rows: [
        { id: 'r1', values: ['#1', 'Apex Print', '10000', '0', '1000', '9000'] },
        { id: 'r2', values: ['#2', 'Metro Logistics', '10000', '2000', '0', '8000'] },
        { id: 'r3', values: ['#3', 'Kaveri Packaging', '5000', '0', '500', '5000'] },
        { id: 'r4', values: ['#4', 'Nandi Paper', '20000', '5000', '1500', '13500'] }
      ],
      badRowIds: ['r2', 'r3'],
      ruleQuestion: 'What happens if Metro Logistics & Kaveri Packaging are paid without fixing TDS?',
      ruleOptions: [
        { id: 'tds_compliance', label: 'Company overpays vendors & faces GST/Income Tax TDS penalty—hold payment, compute TDS on (Bill-Credit), and update ledger.' },
        { id: 'pay_now_fix_yr', label: 'Pay the wrong amount now and ignore TDS until next year.' },
        { id: 'delete_credit', label: 'Delete Credit Note entries so Bills look simpler.' }
      ],
      correctRuleId: 'tds_compliance'
    }
  ];

  SP.PATH_META = PATH_META;
  SP.TRACK_META = TRACK_META;
  SP.TIER_LABELS = TIER_LABELS;
  SP.CHALLENGES = CHALLENGES;
})(window);
