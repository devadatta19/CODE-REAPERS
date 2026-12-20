(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const JOB_ROLES = [
    {
      id: 'iti_hardware_tech',
      path: 'iti_poly',
      title: 'Field IT & Hardware Technician',
      salaryBand: '₹2.8 – 4.8 LPA',
      demand: 'High Hiring · ITI / Polytechnic',
      summary: 'Maintains lab PCs, UPS power, earthing safety, LAN cables, and frontline support.',
      targets: {
        iti_hardware: 85,
        it_helpdesk: 75,
        qa_spotter: 60,
        soft_skills: 75
      },
      capstoneTitle: 'Complete a Lab Power & Network Wiring Checklist',
      capstoneBrief: 'Troubleshoot UPS overload, MCB safety, and T568B RJ45 wiring in one audit sheet.'
    },
    {
      id: 'accounts_gst_ops',
      path: 'bcom',
      title: 'Junior Accounts & GST Billing Analyst',
      salaryBand: '₹3.0 – 5.2 LPA',
      demand: 'Steady Hiring · B.Com / Commerce',
      summary: 'Audits 18% GST invoices, cash/UPI closing tallies, TDS deductions, and vendor ledgers.',
      targets: {
        commerce_ops: 85,
        data_audit: 80,
        qa_spotter: 60,
        soft_skills: 75
      },
      capstoneTitle: 'Build a Month-End GST & TDS Reconciliation Sheet',
      capstoneBrief: 'Automate tax checks, credit notes, and duplicate detection with spreadsheet formulas.'
    },
    // =========================================================================
    // NON-CODING IT, POLYTECHNIC & OFFICE OPERATIONS ROLES
    // =========================================================================
    {
      id: 'it_support',
      path: 'nocode',
      title: 'IT Helpdesk & Support Specialist',
      salaryBand: '₹3.0 – 5.0 LPA',
      demand: 'High Hiring · Non-Coding IT',
      summary: 'Solves Wi-Fi, printer, login, and system tickets calmly without writing code.',
      targets: {
        it_helpdesk: 80,
        data_audit: 60,
        qa_spotter: 60,
        soft_skills: 80
      },
      capstoneTitle: 'Run a 5-Ticket Campus Helpdesk Simulation',
      capstoneBrief: 'Solve 5 real network/account tickets with clear step-by-step user escalation notes.'
    },
    {
      id: 'data_ops',
      path: 'nocode',
      title: 'Data & MIS Operations Analyst',
      salaryBand: '₹3.2 – 5.4 LPA',
      demand: 'Steady Hiring · Banking & Ops',
      summary: 'Audits spreadsheets, catches duplicate payouts, and keeps daily inventory accurate.',
      targets: {
        it_helpdesk: 55,
        data_audit: 85,
        qa_spotter: 60,
        soft_skills: 75
      },
      capstoneTitle: 'Build an Error-Free Excel/Sheets Billing Audit Sheet',
      capstoneBrief: 'Use formulas and validation rules to block blank IDs, duplicates, and negative rows.'
    },
    {
      id: 'manual_qa',
      path: 'nocode',
      title: 'Manual QA & Bug Analyst',
      salaryBand: '₹3.2 – 5.5 LPA',
      demand: 'High Demand · Software Teams',
      summary: 'Tests apps on real phones, finds visual/logic bugs early, and writes clear bug reports.',
      targets: {
        it_helpdesk: 60,
        data_audit: 70,
        qa_spotter: 85,
        soft_skills: 80
      },
      capstoneTitle: 'Write a Complete 10-Case Mobile Checkout QA Checklist',
      capstoneBrief: 'Inspect a mobile web screen, document 3 real bugs with screenshots, and prioritize fixes.'
    },

    // =========================================================================
    // CODING & WEB BUILDER ROLES
    // =========================================================================
    {
      id: 'jr_fullstack',
      path: 'coding',
      title: 'Junior Full-Stack Web Developer',
      salaryBand: '₹4.2 – 7.0 LPA',
      demand: 'High Demand · Startups',
      summary: 'Builds end-to-end web features, fixes API/DB bugs, and ships mobile-friendly UIs.',
      targets: {
        js_debug: 80,
        data_sql: 70,
        ui_fix: 75,
        sys_logic: 65
      },
      capstoneTitle: 'Ship an Offline-Ready Kirana Order Tracker',
      capstoneBrief: 'Combine JS state guards, SQL order summaries, and a 320px-safe accessible form.'
    },
    {
      id: 'jr_data_analyst',
      path: 'coding',
      title: 'Junior Data & SQL Analyst',
      salaryBand: '₹3.8 – 6.5 LPA',
      demand: 'High Demand · Fintech & Ops',
      summary: 'Cleans messy datasets, writes accurate SQL aggregations, and prevents reporting bugs.',
      targets: {
        js_debug: 55,
        data_sql: 85,
        ui_fix: 45,
        sys_logic: 65
      },
      capstoneTitle: 'Audit & Aggregate 1,000 UPI Settlement Rows',
      capstoneBrief: 'Build accurate GROUP BY / HAVING payout reports without failed or duplicate rows.'
    },
    {
      id: 'jr_frontend',
      path: 'coding',
      title: 'Frontend & Mobile-Web Builder',
      salaryBand: '₹3.6 – 6.2 LPA',
      demand: 'Strong Hiring · EdTech & SaaS',
      summary: 'Crafts fast, accessible web interfaces that run cleanly even on ₹6,000 Android phones.',
      targets: {
        js_debug: 75,
        data_sql: 45,
        ui_fix: 85,
        sys_logic: 60
      },
      capstoneTitle: 'Build a WCAG-Compliant Low-Bandwidth Course Portal',
      capstoneBrief: 'Pass 100% mobile overflow, screen-reader label, and sunlight contrast audits.'
    },
    {
      id: 'jr_backend',
      path: 'coding',
      title: 'Backend & Reliability Trainee',
      salaryBand: '₹4.5 – 7.5 LPA',
      demand: 'High Demand · Payments & APIs',
      summary: 'Protects databases from race conditions, duplicate charges, and traffic spikes.',
      targets: {
        js_debug: 75,
        data_sql: 80,
        ui_fix: 40,
        sys_logic: 85
      },
      capstoneTitle: 'Design an Idempotent Payment & Burst Queue Worker',
      capstoneBrief: 'Handle network retries cleanly with zero duplicate records and safe SQL rollups.'
    }
  ];

  const LEARNING_MODULES = [
    // =========================================================================
    // NON-CODING IT & SOFT SKILLS MODULES
    // =========================================================================
    {
      id: 'mod_hd_1',
      track: 'it_helpdesk',
      level: 'foundation',
      title: 'Computer Networking & DNS Troubleshooting Basics',
      provider: 'YouTube · freeCodeCamp.org',
      format: 'Video Course',
      estHours: 4,
      skillGain: 16,
      miniProject: 'Practice ping, DNS lookup, and IP troubleshooting on 3 sample outage tickets.',
      url: 'https://www.youtube.com/@freecodecamp'
    },
    {
      id: 'mod_hd_2',
      track: 'it_helpdesk',
      level: 'bridge',
      title: 'IT Support Fundamentals: Printers, OS Services & Security',
      provider: 'Google / Coursera (Free Audit)',
      format: 'Free Course Audit',
      estHours: 5,
      skillGain: 15,
      miniProject: 'Document a 4-step Print Spooler & Phishing Containment SOP checklist.',
      url: 'https://www.coursera.org/professional-certificates/google-it-support'
    },
    {
      id: 'mod_hd_3',
      track: 'it_helpdesk',
      level: 'capstone',
      title: 'System Troubleshooting & Cybersecurity Hygiene',
      provider: 'NPTEL (IIT)',
      format: 'Free IIT Course',
      estHours: 5,
      skillGain: 11,
      miniProject: 'Complete a mock helpdesk escalation playbook for suspicious account lockouts.',
      url: 'https://nptel.ac.in/courses'
    },

    {
      id: 'mod_da_1',
      track: 'data_audit',
      level: 'foundation',
      title: 'Spreadsheet Formulas, Data Validation & Error Checks',
      provider: 'Google Workspace Training',
      format: 'Free Guide',
      estHours: 3,
      skillGain: 16,
      miniProject: 'Lock billing totals to formulas and block blank or negative entries.',
      url: 'https://support.google.com/a/users/answer/9282959'
    },
    {
      id: 'mod_da_2',
      track: 'data_audit',
      level: 'bridge',
      title: 'Excel / Sheets Data Cleaning, Duplicates & Reconciliation',
      provider: 'YouTube · Kevin Stratvert',
      format: 'Step-by-Step Video',
      estHours: 4,
      skillGain: 15,
      miniProject: 'Audit a 200-row stipend sheet to catch duplicate IDs and stock mismatches.',
      url: 'https://www.youtube.com/@KevinStratvert'
    },
    {
      id: 'mod_da_3',
      track: 'data_audit',
      level: 'capstone',
      title: 'Business Operations & Data Accuracy Fundamentals',
      provider: 'NPTEL (IIT)',
      format: 'Free IIT Course',
      estHours: 5,
      skillGain: 11,
      miniProject: 'Create a daily Opening/Closing stock reconciliation sheet.',
      url: 'https://nptel.ac.in/courses'
    },

    {
      id: 'mod_qa_1',
      track: 'qa_spotter',
      level: 'foundation',
      title: 'Software Testing Basics: How to Spot UI & Logic Bugs',
      provider: 'YouTube · freeCodeCamp.org',
      format: 'Video Tutorial',
      estHours: 3,
      skillGain: 16,
      miniProject: 'Inspect 3 checkout screens and log math, typo, and contrast bugs.',
      url: 'https://www.youtube.com/@freecodecamp'
    },
    {
      id: 'mod_qa_2',
      track: 'qa_spotter',
      level: 'bridge',
      title: 'Mobile Usability & Accessibility Testing Without Code',
      provider: 'web.dev (Google)',
      format: 'Self-Paced Guide',
      estHours: 4,
      skillGain: 15,
      miniProject: 'Test a mobile form at 320px width and report clipped buttons or misleading hints.',
      url: 'https://web.dev/learn/accessibility'
    },
    {
      id: 'mod_qa_3',
      track: 'qa_spotter',
      level: 'capstone',
      title: 'Writing Clear Bug Reports & Regression Checklists',
      provider: 'MDN Web Docs',
      format: 'Practical Docs',
      estHours: 4,
      skillGain: 11,
      miniProject: 'Produce a clean Steps-to-Reproduce QA report for payment status bugs.',
      url: 'https://developer.mozilla.org/en-US/docs/Learn'
    },

    {
      id: 'mod_ss_1',
      track: 'soft_skills',
      level: 'foundation',
      title: 'Developing Soft Skills & Personality',
      provider: 'NPTEL (IIT Kanpur)',
      format: 'Free IIT Course',
      estHours: 4,
      skillGain: 16,
      miniProject: 'Practice calm empathy responses for stressed support callers.',
      url: 'https://nptel.ac.in/courses'
    },
    {
      id: 'mod_ss_2',
      track: 'soft_skills',
      level: 'bridge',
      title: 'Effective Business Communication & Incident Updates',
      provider: 'NPTEL (IIT Roorkee)',
      format: 'Free IIT Course',
      estHours: 4,
      skillGain: 15,
      miniProject: 'Write a crisp 4-line incident escalation report with impact and logs.',
      url: 'https://nptel.ac.in/courses'
    },
    {
      id: 'mod_ss_3',
      track: 'soft_skills',
      level: 'capstone',
      title: 'Workplace Ethics, Accountability & Team Handover',
      provider: 'YouTube · Skill India / Career Guides',
      format: 'Practical Workshop',
      estHours: 3,
      skillGain: 11,
      miniProject: 'Draft a recovery & prevention plan after a simulated team sheet error.',
      url: 'https://www.youtube.com/@freecodecamp'
    },

    // ITI / POLYTECHNIC HARDWARE MODULES
    {
      id: 'mod_iti_1',
      track: 'iti_hardware',
      level: 'foundation',
      title: 'PC Hardware, UPS Load Limits & Basic Wiring Safety',
      provider: 'YouTube · freeCodeCamp.org',
      format: 'Free Hardware Course',
      estHours: 4,
      skillGain: 16,
      miniProject: 'Calculate total watt load on a 600VA UPS before plugging lab devices.',
      url: 'https://www.youtube.com/@freecodecamp'
    },
    {
      id: 'mod_iti_2',
      track: 'iti_hardware',
      level: 'bridge',
      title: 'Electrical Earthing, MCB Safety & LOTO Procedures',
      provider: 'NPTEL (IIT)',
      format: 'Free IIT Course',
      estHours: 5,
      skillGain: 15,
      miniProject: 'Write a 5-step Lock-Out Tag-Out checklist for workshop machine maintenance.',
      url: 'https://nptel.ac.in/courses'
    },
    {
      id: 'mod_iti_3',
      track: 'iti_hardware',
      level: 'capstone',
      title: 'Structured LAN Cabling (T568B) & Switch Diagnostics',
      provider: 'Google / Coursera (Free Audit)',
      format: 'Free Course Audit',
      estHours: 4,
      skillGain: 11,
      miniProject: 'Trace dead RJ45 pins 3 & 6 and verify end-to-end 8-wire continuity.',
      url: 'https://www.coursera.org/professional-certificates/google-it-support'
    },

    // B.COM COMMERCE & GST BILLING MODULES
    {
      id: 'mod_com_1',
      track: 'commerce_ops',
      level: 'foundation',
      title: 'GST Fundamentals, 18% Tax Math & GSTIN Validation',
      provider: 'NPTEL (IIT)',
      format: 'Free Commerce Course',
      estHours: 4,
      skillGain: 16,
      miniProject: 'Verify 20 sample tax bills with automated 18% GST and 15-char GSTIN checks.',
      url: 'https://nptel.ac.in/courses'
    },
    {
      id: 'mod_com_2',
      track: 'commerce_ops',
      level: 'bridge',
      title: 'Daily Cash, UPI & Bank Settlement Reconciliation',
      provider: 'YouTube · Kevin Stratvert',
      format: 'Practical Excel Lab',
      estHours: 4,
      skillGain: 15,
      miniProject: 'Build a daily store counter sheet locking Net Sales to Cash+UPI-Refunds.',
      url: 'https://www.youtube.com/@KevinStratvert'
    },
    {
      id: 'mod_com_3',
      track: 'commerce_ops',
      level: 'capstone',
      title: 'Vendor Ledgers, Credit Notes & 10% TDS Compliance',
      provider: 'NPTEL (IIT)',
      format: 'Free Accounting Course',
      estHours: 5,
      skillGain: 11,
      miniProject: 'Reconcile 10 vendor bills applying Credit Notes and 10% TDS accurately.',
      url: 'https://nptel.ac.in/courses'
    },

    // =========================================================================
    // CODING MODULES
    // =========================================================================
    {
      id: 'mod_js_1',
      track: 'js_debug',
      level: 'foundation',
      title: 'JavaScript Fundamentals, Loops & Edge-Case Guards',
      provider: 'freeCodeCamp',
      format: 'Interactive Coding',
      estHours: 4,
      skillGain: 16,
      miniProject: 'Fix 5 boundary bugs (null checks, off-by-one loops, rounding) with unit tests.',
      url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/'
    },
    {
      id: 'mod_js_2',
      track: 'js_debug',
      level: 'bridge',
      title: 'Modern JavaScript: Arrays, Immutability & Clean Debugging',
      provider: 'YouTube · Chai aur Code',
      format: 'Video Playlist',
      estHours: 5,
      skillGain: 14,
      miniProject: 'Refactor a leaderboard function to avoid mutating arrays and deduplicate ties.',
      url: 'https://www.youtube.com/@chaiaurcode'
    },
    {
      id: 'mod_js_3',
      track: 'js_debug',
      level: 'capstone',
      title: 'Problem Solving & Programming in Web Apps',
      provider: 'NPTEL (IIT)',
      format: 'Free IIT Course',
      estHours: 6,
      skillGain: 10,
      miniProject: 'Write pure, testable utility modules for currency and cart calculations.',
      url: 'https://nptel.ac.in/courses'
    },
    {
      id: 'mod_sql_1',
      track: 'data_sql',
      level: 'foundation',
      title: 'Interactive SQL Filtering: WHERE, AND/OR & ORDER BY',
      provider: 'SQLBolt',
      format: 'Interactive Lessons',
      estHours: 3,
      skillGain: 16,
      miniProject: 'Query an orders table using parentheses to fix AND/OR precedence bugs.',
      url: 'https://sqlbolt.com/'
    },
    {
      id: 'mod_sql_2',
      track: 'data_sql',
      level: 'bridge',
      title: 'Relational Databases, GROUP BY, Aggregates & HAVING',
      provider: 'freeCodeCamp',
      format: 'Hands-on Lab',
      estHours: 5,
      skillGain: 15,
      miniProject: 'Summarize daily UPI payouts per city while filtering out failed transactions.',
      url: 'https://www.freecodecamp.org/learn/relational-database/'
    },
    {
      id: 'mod_sql_3',
      track: 'data_sql',
      level: 'capstone',
      title: 'Database Management System (DBMS) Core Concepts',
      provider: 'NPTEL (IIT Kharagpur)',
      format: 'Free IIT Course',
      estHours: 6,
      skillGain: 10,
      miniProject: 'Design normalized tables and write clean aggregate reports without double-counting.',
      url: 'https://nptel.ac.in/courses'
    },
    {
      id: 'mod_ui_1',
      track: 'ui_fix',
      level: 'foundation',
      title: 'Responsive Web Design & Mobile-First Flexbox Layout',
      provider: 'freeCodeCamp',
      format: 'Interactive Projects',
      estHours: 4,
      skillGain: 16,
      miniProject: 'Convert a fixed-width desktop card into a zero-overflow 320px phone card.',
      url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/'
    },
    {
      id: 'mod_ui_2',
      track: 'ui_fix',
      level: 'bridge',
      title: 'Practical Web Accessibility (Contrast, Labels & ARIA)',
      provider: 'web.dev (Google)',
      format: 'Self-Paced Guide',
      estHours: 4,
      skillGain: 15,
      miniProject: 'Audit a signup form to hit >= 4.5:1 contrast, proper labels, and live error alerts.',
      url: 'https://web.dev/learn/accessibility'
    },
    {
      id: 'mod_ui_3',
      track: 'ui_fix',
      level: 'capstone',
      title: 'Full CSS & Semantic HTML Deep Dive',
      provider: 'YouTube · freeCodeCamp.org',
      format: 'Full Video Course',
      estHours: 5,
      skillGain: 10,
      miniProject: 'Build a keyboard-navigable, low-data landing screen tested at 320px width.',
      url: 'https://www.youtube.com/@freecodecamp'
    },
    {
      id: 'mod_sys_1',
      track: 'sys_logic',
      level: 'foundation',
      title: 'Web Fundamentals: Offline Storage, HTTP Statuses & Retries',
      provider: 'MDN Web Docs',
      format: 'Developer Docs',
      estHours: 3,
      skillGain: 15,
      miniProject: 'Map out a safe offline sync loop that only clears queued items on 200 OK.',
      url: 'https://developer.mozilla.org/en-US/docs/Learn'
    },
    {
      id: 'mod_sys_2',
      track: 'sys_logic',
      level: 'bridge',
      title: 'System Design Essentials: Idempotency, Queues & Spikes',
      provider: 'YouTube · ByteByteGo',
      format: 'Visual Explainer',
      estHours: 4,
      skillGain: 15,
      miniProject: 'Diagram an idempotent UPI checkout flow and a queue-backed exam submitter.',
      url: 'https://www.youtube.com/@ByteByteGo'
    },
    {
      id: 'mod_sys_3',
      track: 'sys_logic',
      level: 'capstone',
      title: 'Software Engineering & Reliable Systems Architecture',
      provider: 'NPTEL (IIT)',
      format: 'Free IIT Course',
      estHours: 5,
      skillGain: 11,
      miniProject: 'Document failure-recovery checklists for slow 2G/3G networks.',
      url: 'https://nptel.ac.in/courses'
    }
  ];

  SP.JOB_ROLES = JOB_ROLES;
  SP.LEARNING_MODULES = LEARNING_MODULES;
})(window);
