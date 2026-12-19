# SkillPramaan — Proof Over Degrees. Skills Without Bias.

Built for **Code Bharat 2026 (Team CB26-063 · Code Reapers · SDMCET Dharwad)** — Problem Statement #3: **The Unproven Talent**.

SkillPramaan is a fast, lightweight, offline-ready web app built to run on low-end phones. It bridges the gap between academic marks and proven real-world skills for **both Non-Coding IT / Polytechnic learners and Coding builders**.

## 4 Core Modules

1. **Assess (`js/ui/assessView.js`, `js/engine/adaptive.js`, `js/engine/evaluator.js`, `js/engine/proctor.js`)**
   - **2 Career Paths:**
     - **Non-Coding IT, Polytechnic & Soft Skills:** IT Helpdesk troubleshooting, interactive Spreadsheet/Data Audit (click broken rows), Manual QA visual bug spotter, and Workplace Soft Skills & Escalation.
     - **Coding & Web Developer:** Live JS debugging, SQL query repair, mobile UI accessibility, and system edge-case architecture.
   - **Adaptive Engine:** Starts at Tier 2 and adapts up to Tier 3 or down to Tier 1 based on live accuracy, speed, and hints.
   - **Anti-Cheat:** Disables copy/paste in the workspace, tracks time per task, and logs tab switches into an Integrity Score.

2. **Gap & Roadmap (`js/ui/roadmapView.js`, `js/engine/gapPlanner.js`, `js/data/rolesAndRoadmaps.js`)**
   - Compares proven skills on an interactive **SVG Skill-Gap Radar** against Non-Coding IT & Coding roles (`IT Helpdesk & Support`, `Data & MIS Ops`, `Manual QA`, `Full-Stack Web`, `Data & SQL Analyst`, `Frontend Mobile-Web`, `Backend Reliability`).
   - Dynamic **Study Time Slider (4–24 hrs/week)** generates a customized weekly plan using free courses from **NPTEL (IIT)**, **Google IT Support / Sheets**, **freeCodeCamp**, **SQLBolt**, **web.dev**, and **YouTube**.

3. **Verifiable Proof (`js/ui/proofView.js`, `js/crypto/proofEngine.js`)**
   - Generates a **Blind Skill Proof Card** hiding name, college, marks, DOB, and personal fields behind an anonymous `SP-IND-...` Talent ID.
   - Displays **Verified Real-World Tasks / Projects**, sealed with a **SHA-256 digital fingerprint** and interactive **Verify Credential** + **Live Tamper Simulator**.

4. **Recruiter View (`js/ui/recruiterView.js`, `js/data/mockTalent.js`)**
   - Zero college or CGPA filters—discover candidates across Coding and Non-Coding paths with a **Blind Performance Leaderboard**, **Verified Projects**, **Shortlisting**, and **Multi-Week Skill Growth Timeline**.

## Run Locally

Open `index.html` directly in any browser, or serve locally:

```bash
python3 -m http.server 8765
```
