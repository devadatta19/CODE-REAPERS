# SkillPramaan — Proof Over Degrees. Skills Without Bias.

Built for **Code Bharat 2026 (Team CB26-063 · Code Reapers · SDMCET Dharwad)** — Problem Statement #3: **The Unproven Talent**.

SkillPramaan is an installable, offline-ready web app built for low-end phones. It proves real hands-on ability across **Engineering, ITI, Polytechnic, B.Com, and Self-Taught learners**—keeping a permanent skill history record without collecting college names, marks, or biased personal details.

## Core Features

1. **Multi-Stream Adaptive Assessment (`js/ui/assessView.js`, `js/data/challenges.js`, `js/engine/adaptive.js`)**
   - **4 Career Streams (30 Interactive Challenges):**
     - **ITI & Polytechnic:** Lab UPS overload, workshop MCB/earthing safety, Cat6 LAN pinout faults, IT support & QA.
     - **B.Com & Billing Ops:** 18% GST invoice audit, daily cash/UPI tally, vendor credit note & 10% TDS reconciliation, soft skills.
     - **Non-Coding IT & Support:** IT helpdesk logs, spreadsheet data audit, manual mobile QA screen spotter, workplace escalations.
     - **Engineering & Coding:** Live JS debugging, SQL table repair, mobile 320px accessibility fixes, scalable system flows.
   - **Anti-Cheat:** Blocks copy/paste inside the workspace, tracks solve time, and logs tab switches into an Integrity Score.

2. **Blind Personal Vault & Detailed History Record (`js/engine/accountStore.js`, `js/ui/authModal.js`)**
   - Blind multi-user profiles (Nickname + 4-digit SHA-256 PIN + Education Stream)—no real name, DOB, address, college, or marks required.
   - Permanent **History Record** storing every assessment attempt and completed study milestone, with JSON backup export/restore.

3. **Skill-Gap Radar & Free Roadmap (`js/ui/roadmapView.js`, `js/engine/gapPlanner.js`)**
   - Compares proven scores against matching roles across all 4 streams using free NPTEL, Google, freeCodeCamp, SQLBolt, web.dev, and YouTube courses.

4. **Tamper-Resistant Blind Proof Card (`js/ui/proofView.js`, `js/crypto/proofEngine.js`)**
   - SHA-256 digital seal, live tamper simulator, and 1-click **Print / Save PDF**.

5. **Skill-Specific Leaderboard & Growth Timeline (`js/ui/recruiterView.js`)**
   - Rank candidates by Overall Score, Fastest Growth, or specific individual skills (`Top in GST & Billing`, `Top in Hardware & Safety`, `Top in JS Debugging`, etc.) with real multi-attempt Growth Timelines.
