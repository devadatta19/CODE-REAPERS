(function (global) {
  'use strict';

  const SP = (global.SkillPramaan = global.SkillPramaan || {});

  const JOB_ROLES = [
    {
      id: 'jr_fullstack',
      title: 'Junior Full-Stack Web Developer',
      salaryBand: '₹4.2 – 7.0 LPA',
      demand: 'High Demand · Product Startups',
      summary: 'Builds end-to-end web features, fixes API/DB bugs, and ships mobile-friendly UIs.',
      targets: {
        js_debug: 80,
        data_sql: 70,
        ui_fix: 75,
        sys_logic: 65
      },
      capstoneTitle: 'Ship an Offline-Ready Kirana Order Tracker',
      capstoneBrief: 'Combine JS state guards, SQL order summaries, and a 320px-safe accessible checkout form.'
    },
    {
      id: 'jr_data_analyst',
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
      capstoneBrief: 'Build accurate GROUP BY / HAVING payout reports and guard against duplicate or failed transactions.'
    },
    {
      id: 'jr_frontend',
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
      capstoneBrief: 'Handle simulated network retries cleanly with zero duplicate records and safe SQL rollups.'
    },
    {
      id: 'jr_qa_automation',
      title: 'QA & Test Automation Analyst',
      salaryBand: '₹3.4 – 5.5 LPA',
      demand: 'Steady Hiring · Enterprise & SaaS',
      summary: 'Catches edge-case regressions, validates UI accessibility, and verifies database integrity.',
      targets: {
        js_debug: 70,
        data_sql: 65,
        ui_fix: 75,
        sys_logic: 70
      },
      capstoneTitle: 'Write an End-to-End Checkout Regression Suite',
      capstoneBrief: 'Cover boundary inputs, empty states, SQL count assertions, and mobile accessibility rules.'
    }
  ];

  // Curated 100% free, verified Indian & global English learning modules
  const LEARNING_MODULES = [
    // JS Debugging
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
      title: 'Problem Solving & Programming in JavaScript / Web Apps',
      provider: 'NPTEL (IIT)',
      format: 'Free IIT Course',
      estHours: 6,
      skillGain: 10,
      miniProject: 'Write pure, testable utility modules for currency and cart calculations.',
      url: 'https://nptel.ac.in/courses'
    },

    // Data & SQL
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

    // UI & Accessibility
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

    // System & Edge-Case Design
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
