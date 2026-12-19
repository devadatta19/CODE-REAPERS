# SkillPramaan — Proof Over Degrees. Skills Without Bias.

Built for **Code Bharat 2026 (Problem Statement #3 — The Unproven Talent)**.

SkillPramaan is an ultra-lightweight, offline-ready web app designed to run smoothly on low-end Android phones. It replaces pedigree-heavy resumes and memorized MCQ quizzes with **verified hands-on proof**, **free curated learning paths**, **cryptographic blind credentials**, and **skill-first recruiter discovery**.

## 4 Core Modules

1. **Assess (`js/ui/assessView.js`, `js/engine/adaptive.js`, `js/engine/evaluator.js`, `js/engine/proctor.js`)**
   - Interactive mini-workbenches across **JS & Logic Debugging**, **Data & SQL Query Repair**, **UI & Mobile Accessibility**, and **System & Edge-Case Design**.
   - **Adaptive Difficulty Engine:** Starts at Tier 2 (Applied) and adapts dynamically up to Tier 3 (Production) or down to Tier 1 (Foundation) based on accuracy, par time, and hint usage.
   - **Anti-Cheat Proctoring:** Blocks copy/paste/cut/right-click in the assessment workspace, tracks per-round timing, and detects tab/focus switches to compute an auditable Integrity Score.
   - **Explainable Score Breakdown:** Explains *why* each skill score was earned.

2. **Gap & Roadmap (`js/ui/roadmapView.js`, `js/engine/gapPlanner.js`, `js/data/rolesAndRoadmaps.js`)**
   - Plots proven skills on an interactive **SVG Skill-Gap Radar** against 5 Indian entry-level job roles.
   - Dynamic **Weekly Study Hours Slider (4–24 hrs/week)** rebuilds a customized week-by-week roadmap using free resources from **NPTEL (IIT)**, **freeCodeCamp**, **SQLBolt**, **web.dev**, **MDN**, and **YouTube**.
   - Checking off modules updates projected role readiness live.

3. **Verifiable Proof (`js/ui/proofView.js`, `js/crypto/proofEngine.js`)**
   - Generates a **Blind Skill Profile** hiding name, college tier, CGPA/marks, and personal background behind an anonymous `SP-IND-...` Talent ID.
   - Seals skill scores and integrity telemetry with a real **SHA-256 digital fingerprint** and a deterministic verification matrix.
   - Includes a one-click **Verify Credential** checker and an interactive **Live Tamper-Resistance Lab** that immediately flags even a 1-point edit.

4. **Recruiter View (`js/ui/recruiterView.js`, `js/data/mockTalent.js`)**
   - Zero college, CGPA, or demographic filters—discovery is strictly by verified skill scores, growth velocity, target role, and Integrity %.
   - Interactive **Visual Skill Growth Timeline** charting each learner's week-by-week skill progression and milestones.

## Run Locally

Open `index.html` directly in any browser, or serve locally:

```bash
python3 -m http.server 8765
```

Then visit `http://localhost:8765`.
