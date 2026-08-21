# BHAVISHYA — AI Career Discovery & Personalized Learning Platform

**Tagline:** *Discover Today. Build Tomorrow.*

BHAVISHYA is an AI-powered career discovery, guidance, and personalized learning web application designed specifically for Indian school students from Classes 8–12.

---

## 🌟 Visual Reference & High-Fidelity Design

The application faithfully implements the 16 core screens and visual hierarchy defined in the BHAVISHYA visual specification:

1. **Login / Sign Up** — Session persistence, JWT authentication, demo profiles (Anmol & Priya).
2. **Student Profile** — 100% Profile Complete indicator, demographic data, favorite subjects chips, and **conditional stream selection** for 11th & 12th standards (Science, Commerce, Arts, Vocational).
3. **Discover Yourself** — 4 distinct interactive cards for Hobbies (preset chips + custom hobby entry), Interests, Things You Enjoy, and Work Preferences + About Me narrative.
4. **Assessment Engine** — 3 real assessment modules:
   - *Part 1: Aptitude* (14 questions across Logical, Numerical, Verbal, Spatial, Pattern, Analytical, and Problem Solving).
   - *Part 2: Interest* (8 scenario-based questions mapping to personality & domain traits).
   - *Part 3: Skills* (9 self-rating statements mapped to percentages).
5. **Real-World AI Challenge** — Dynamically synthesized challenge combining at least two student inputs (e.g. Volleyball + Photography + Coding), submission portal with diagram upload support, and 6-axis AI rubric evaluation.
6. **AI Profile Analysis** — Animated 85% circular score gauge, checklist validation, holistic strengths, and suitable work style.
7. **Career Matches** — 6 ranked career matches with badges, match percentages, and domain tags.
8. **Why This Career?** — Deep-dive evidence explaining hobbies supporting the match, aptitude scores, strengths, challenge performance, and required skill gaps.
9. **Career Explorer** — In-depth overview, day-to-day work, core skills, Indian education pathways (8th $\to$ 10th $\to$ 11th/12th $\to$ Degree/Diploma), related careers, and student project ideas.
10. **Career Comparison** — Side-by-side comparative analysis of any two careers with a personalized AI verdict.
11. **Skill Gap Analysis** — Multi-layered comparison bars (You Have vs Required vs Gap) with color-coded priority alerts (High/Medium/Low).
12. **Personalized Roadmap** — 4 sequential levels adapting to the chosen career, featuring a hobby-integrated Level 4 capstone project.
13. **Learning Decision** — Real YES/NO branch: "YES, Start My Learning Journey" vs "NO, Just Explore Careers" (with exploration features and reports remaining accessible without forced learning).
14. **AI Mentor** — Context-aware mentor chat with student profile context and suggested starter prompt pills.
15. **Learning Dashboard** — Topic curriculum modules, document upload & text parser (PDF, DOCX, TXT, PPTX), AI conceptual explanation, curated educational videos, and 3-question adaptive quiz with score-based difficulty adjustment.
16. **Progress Tracking** — Genuine progress calculation, 48% circular score ring, live skill progress bars, and reassessment lock gating ($\ge 3$ topics required).
17. **Reassessment & Updated Recommendations** — Before $\to$ After score delta comparisons (e.g. Problem Solving $74\% \to 85\%$) and recalculated career match rankings with improvement arrows (e.g. Web Developer $91\% \to 94\% \uparrow$).
18. **Official Growth & Discovery Reports** — Printable and PDF exportable BHAVISHYA Growth Report (for learners) and Career Discovery Report (for explorers).

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts, React Router v6, Axios.
- **Backend**: Node.js, Express.js REST API, JWT Authentication, bcryptjs, Mongoose, Multer, PDF-Parse, Mammoth.
- **Database & Storage**: MongoDB with automatic resilient file-backed persistent fallback store for zero-downtime execution.
- **Architecture**: Mobile-first centered application shell with responsive desktop layout.

---

## 🚀 Running the Application

### 1. Backend Server
```bash
cd backend
npm install
node src/server.js
```
*Backend runs on:* `http://localhost:5000`

### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on:* `http://localhost:5173`

### 3. Run Automated E2E Verification Tests
```bash
cd backend
node src/testRunner.js
```
