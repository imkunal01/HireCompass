# HireCompass — Active Development Context & Continuity Log

> **Note for AI Assistants / Future Chat Threads:**  
> Always read this file at the start of any conversation to understand the active feature development, architectural decisions, current phase status, and immediate next steps. Maintain and update this log as progress is made.

---

## 1. Active Feature Epic: Preparation Ecosystem
We are actively building the **Preparation Ecosystem** for HireCompass, consisting of two tightly-integrated sub-systems:
1. **Problem Solving Prep (`/prep/problem-solving`)**:
   - Curated Sheets & Roadmaps (DSA, OS, CN, DBMS, System Design).
   - Normalized Strategy B architecture with sparse progress (`ItemProgress` upserts with compound unique index `{ user, item }`).
   - Topic Accordions with real-time completion progress meters.
   - Optimistic UI updates with rollback on network failure.
   - CSV Bulk Importer (`Topic, Title, Difficulty, Platform, Problem Link, Article Link, YouTube, Tags`) using `papaparse`.
   - Day Planner task sync (`/planner`).
2. **Interview Prep Hub (`/prep`)**:
   - **Project Defense Arena ("The Griller")**: Upgraded with **Fresher-Oriented Mode** (focusing on core fundamentals, tech stack decisions, request lifecycle, schema design, and hands-on debugging stories rather than enterprise 50k+ QPS scale), **Role Selection** (Full Stack, Frontend, Backend, Data/ML, DevOps, Mobile, General SDE), **Fresher Starter Projects** (E-Commerce Storefront, Real-Time Chat, HireCompass Mini Tracker, Task REST API), and a **Supportive Senior Mentor Persona**.
   - **Rejection Remediation Loop**: Connects to `/rejected` to turn historical drop-off causes into targeted practice drills.
   - **15-Minute Pre-Interview Adrenaline Primer**: Timed 4-stage sprint modal (Bug triage, Big-O reflex, Trade-off flash, Box breathing) taken 15 mins before a live interview.
3. **AI Assessment Arena (`/assessment`)**:
   - Dedicated standalone proctored exam environment simulating Capgemini's 6-stage AI-assisted coding assessment workflow (Understanding -> Approach & Complexity -> Structured Prompting -> Code Gen Draft -> Code Review with Seeded Defects -> Refinement -> 100-Pt Final Rubric).
   - Authoritative server-side state machine, prompt-bypass rejection, zero client-side stage tampering.
   - Pinned bottom prompt composer with zero page scrolling needed, independent left/right scroll viewports, and distraction-free fullscreen proctored examination console.

---

## 2. Technical Stack & Architectural Decisions
- **Framework**: Next.js 14 App Router, TypeScript, React 18, Tailwind CSS.
- **Database**: MongoDB (via native `mongodb` npm package and `clientPromise` from `lib/mongodb.ts`).
- **Authentication**: Jose JWT with httpOnly cookies via `lib/session.ts` and `authMiddleware`.
- **State Management**: `zustand` and `@tanstack/react-query`.
- **Parsing**: `papaparse` for CSV import.
- **AI Gateway**: Groq Cloud LLM (`groq-sdk` with `openai/gpt-oss-120b`), managed through user quotas in `lib/ai-quota.ts`. AI is reserved strictly for generative tasks (War Room, The Griller, STAR synthesis); static sheet navigation and progress toggling consume zero AI quota.
- **Security**: IDOR ownership guards on all write operations (`findOwnedSheet`), sparse unique upsert pattern for progress, CSV sanitization blocking `javascript:` URIs.

---

## 3. Database Collections & Models
1. **`sheets`**:
   - `owner`: `ObjectId | null` (null indicates built-in system template)
   - `isTemplate`: `boolean`
   - `templateKey`: `string | null` (`"dsa"`, `"os"`, `"cn"`, `"dbms"`, `"system-design"`)
   - `clonedFrom`: `ObjectId | null`
   - `title`: `string`
   - `description`: `string`
   - `category`: `"DSA" | "CP" | "OS" | "CN" | "OOPS" | "DBMS" | "Development" | "Company" | "Custom"`
   - `topics`: `Array<{ name: string, order: number }>`
   - `itemCount`: `number` (denormalized counter)
2. **`sheet_items`**:
   - `sheet`: `ObjectId`
   - `topic`: `string`
   - `title`: `string`
   - `difficulty`: `"Easy" | "Medium" | "Hard" | "N/A"`
   - `platform`: `"LeetCode" | "GFG" | "CodeChef" | "Codeforces" | "HackerRank" | "InterviewBit" | "Other"`
   - `problemLink`, `articleLink`, `youtubeLink`: `string`
   - `tags`: `string[]`
   - `order`: `number`
   - Compound index: `{ sheet: 1, topic: 1, title: 1 }` (unique)
3. **`item_progress` (Sparse)**:
   - `user`: `ObjectId`
   - `sheet`: `ObjectId`
   - `item`: `ObjectId`
   - `status`: `"todo" | "done" | "revisit"`
   - `completedAt`: `Date | null`
   - `notes`: `string`
   - `linkedProblem`: `ObjectId | null`
   - Compound unique index: `{ user: 1, item: 1 }`
4. **`prep_sessions` & `star_stories`**:
   - Transcripts, scorecards, and tailored behavioral stories.
5. **`assessment_sessions`**:
   - `userId`: `ObjectId`
   - `company`: `string` (`"Capgemini"`)
   - `problemId`: `string`
   - `problem`: `AssessmentProblem`
   - `difficulty`: `"standard" | "hard"`
   - `currentStage`: `"PROBLEM_PRESENTED" | "UNDERSTANDING" | "APPROACH" | "IMPLEMENTATION_PROMPT" | "CODE_GENERATION" | "CODE_REVIEW" | "REFINEMENT" | "FINAL_REVIEW" | "COMPLETED"`
   - `status`: `"ACTIVE" | "PASSED" | "FAILED" | "ABANDONED"`
   - `candidateUnderstanding`, `candidateApproach`, `implementationPrompt`, `generatedCode`: `string`
   - `seededDefect`: `{ type, name, description, wasIdentified }`
   - `revisions`: `Array<{ revisionNumber, timestamp, code, modificationRequest }>`
   - `messages`: `AssessmentMessage[]`
   - `evaluation`: `AssessmentScorecard` (AI Literacy, Prompt Quality, Problem Solving, Review & Adapt)
   - Compound indexes: `{ userId: 1, updatedAt: -1 }`, `{ userId: 1, problemId: 1 }`

---

## 4. Phase-Wise Roadmap & Status

| Phase | Description | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Foundation: Schemas, Types, Sidebar Nav & Route Shells | 🟢 Completed | Created types/sheet.ts, types/prep.ts, lib/sheets-db.ts, sidebar links, /prep and /prep/problem-solving shells. |
| **Phase 1** | Problem Solving Prep: Templates, Sheets & Topic Engine | 🟢 Completed | Built /api/sheets routes, auto-template seeder, optimistic Zustand store, topic accordions, item rows with notes, and detail pages. |
| **Phase 2** | CSV Bulk Importer & Problem Auto-Linker | 🟢 Completed | Built lib/csv-import.ts, /api/sheets/[id]/import with partial failure tolerance, CsvImportModal, and /api/planner/link-task integration. |
| **Phase 3** | Company & Round "War Room" + Reverse Questions | 🟢 Completed | Implemented /api/prep/war-room with Groq LLM, caching, and WarRoomTab with interactive checklist and reverse questions. |
| **Phase 4** | Project Defense Arena ("The Griller") | 🟢 Completed | Implemented /api/prep/griller with Staff/Lead/EM personas, live defense scorecards, and GrillerTab simulation arena. |
| **Phase 5** | Dynamic STAR Story Matrix | 🟢 Completed | Implemented /api/prep/star-matrix with Groq STAR extraction, 3 audience versions (EM, PE, PM), and StarMatrixTab. |
| **Phase 6** | Rejection Remediation Feedback Loop | 🟢 Completed | Implemented /api/prep/remediation scanning rejected opportunities, RemediationTab with vulnerability meters, drill reveals, sheet links, and planner task scheduler. |
| **Phase 7** | 15-Minute Pre-Interview Adrenaline Primer | 🟢 Completed | Implemented components/features/prep/primer-tab.tsx: 15-min countdown, Bug Triage in 60s, Big-O reflex quizzes, Trade-off justification flash, and 4-4-4-4 Box Breathing visualizer. Mounted in /prep. |
| **Phase 8** | System Polish, Quota Guardrails & Verification | 🟢 Completed | Full verification: npm run lint clean (0 errors), responsive navigation, theme consistency, and IDOR/quota security checks. |
| **Phase 9** | Company Section — Capgemini AI Coding Simulator | 🟢 Completed | Built /api/prep/assessment, lib/assessment-engine.ts, lib/assessment-problems.ts, lib/assessment-db.ts, CapgeminiSimulator, CompanyTab in /prep, and /prep/company/capgemini route. |
| **Phase 19** | Sheets Feature — Complete Structural Redesign & Zero-Page-Scroll Architecture | 🟢 Completed | Re-architected Problem Solving Sheets into an IDE-like Zero-Page-Scroll viewport with docked command bar, instant topic navigation ribbon, fast click-to-switch sidebar rail, independent internal scroll viewport, tri-split difficulty matrix HUD, and hotkeys. |
| **Phase 20** | Day Planner — User Time Freedom (Select, Append, Reduce, Hold & In-Between Breaks) | 🟢 Completed | Implemented complete user control over session duration (45m, 1h, 1.5h, 2h deep blocks, custom), break holding in-between sessions (10m, 15m, 30m, 45m), gross vs net break accounting, live visual schedule architecture preview, inline duration selector, +15m/+30m appending, -15m reducing, in-between break inserters, slot locking (🔒), and task pausing (⏸️). |

---

## 5. Changelog & Trajectory
- **2026-10-02 (Phase 0 Complete)**: 
  - Created `types/sheet.ts` and `types/prep.ts`.
  - Created `lib/sheets-db.ts` with auto-indexing (`ensureSheetIndexes`) and IDOR ownership guards (`findOwnedSheet`, `findReadableSheet`).
  - Added "Problem Solving" (`/prep/problem-solving`) and "Interview Prep" (`/prep`) navigation items to `components/layout/sidebar.tsx`.
  - Built shell pages `app/(dashboard)/prep/page.tsx` (with upcoming interview banner and 5-module tab bar) and `app/(dashboard)/prep/problem-solving/page.tsx` (with roadmaps and templates library).
- **2026-10-02 (Phase 1 Complete)**:
  - Created `lib/sheet-templates.ts` with 5 built-in curriculum templates: DSA Essentials & Blind 75, Operating Systems, Computer Networks, DBMS & SQL, and System Design Core Concepts.
  - Implemented `/api/sheets` (listing with single `$group` aggregation, custom sheet creation), `/api/sheets/templates`, `/api/sheets/from-template/[key]`, `/api/sheets/[id]` (sparse progress merge by topic, update, cascade delete), `/api/sheets/[id]/items`, `/api/sheets/[id]/items/[itemId]`, `/api/sheets/[id]/topics/[topicName]`, and `/api/sheets/[id]/items/[itemId]/progress` (atomic upsert with `{ user, item }` compound unique index).
  - Built `hooks/useSheetStore.ts` with optimistic UI checkbox toggles and failure rollback.
  - Built `components/features/sheets/item-row.tsx` (checkbox, revisit flag, tags, external links, expandable notes) and `components/features/sheets/topic-accordion.tsx` (progress meters, inline problem adding).
  - Built `app/(dashboard)/prep/problem-solving/[id]/page.tsx` (filters by difficulty, hide done, search) and `app/(dashboard)/prep/problem-solving/new/page.tsx` (custom sheet builder).
- **2026-10-02 (Phase 2 Complete)**:
  - Created `lib/csv-import.ts` with PapaParse, Excel BOM stripping, URL schema validation, and per-line error reporting.
  - Implemented `POST /api/sheets/[id]/import` supporting multipart/form-data CSV files, auto-topic discovery, `ordered: false` MongoDB bulk insert for partial-failure resilience, and duplicate skipping.
  - Built `components/features/sheets/csv-import-modal.tsx` with drag-and-drop, sample template download, and real-time error/duplicate reporting.
  - Implemented `POST /api/planner/link-task` allowing candidates to click "Send to Day Planner" on any problem row to instantly schedule a 45-minute coding practice block in their active Day Plan.
- **2026-10-02 (Phase 3 Complete)**:
  - Implemented `POST /api/prep/war-room` endpoint using Groq Cloud LLM (`openai/gpt-oss-120b`) with MongoDB caching (`war_room_dossiers` collection) and quota enforcement.
  - Built `components/features/prep/war-room-tab.tsx` with quick-fill from scheduled interviews (`/interviews`), round expectation breakdown, interactive high-yield topic checklist, and 4 high-signal reverse interview questions with one-click clipboard copying.
  - Mounted `WarRoomTab` into `app/(dashboard)/prep/page.tsx` active module panel.
- **2026-10-02 (Phase 4 Complete)**:
  - Implemented `POST /api/prep/griller` endpoint featuring 3 distinct interviewer personas (Staff Systems Engineer, Pragmatic Tech Lead, Engineering Manager) with dynamic follow-ups, vulnerability detection, and gold-standard counter-responses.
  - Built `components/features/prep/griller-tab.tsx` with project picker from Project Vault (`/projects`), persona selection, live conversational arena, and defense scorecards grading Technical Depth, Trade-Off Awareness, and Composure.
  - Mounted `GrillerTab` into `app/(dashboard)/prep/page.tsx`.
- **2026-10-02 (Phase 5 Complete)**:
  - Implemented `GET`, `POST`, and `DELETE /api/prep/star-matrix` with Groq-powered behavioral story synthesis from candidate's real Project Vault data.
  - Generated triple audience versions (Engineering Manager, Principal Engineer, Product Leader) with metric quantifiers and situation/task/action/result breakdowns.
  - Built `components/features/prep/star-matrix-tab.tsx` and mounted into `app/(dashboard)/prep/page.tsx`.
- **2026-10-02 (Phase 6 Complete)**:
  - Implemented `GET /api/prep/remediation` scanning rejected opportunities from `/opportunities`, aggregating drop-off reasons, and generating targeted anti-pattern recovery drills.
  - Built `components/features/prep/remediation-tab.tsx` with vulnerability meters, drill challenge reveal, direct links to sheet topics, and 1-click scheduling into Day Planner (`/api/planner/link-task`).
  - Mounted `RemediationTab` into `app/(dashboard)/prep/page.tsx`.
- **2026-10-02 (Phase 7 & 8 Complete)**:
  - Built `components/features/prep/primer-tab.tsx`: 15-minute neuro-adrenaline sprint modal with:
    1. Bug Triage in 60s (concurrency flaw analysis).
    2. Instant Big-O reflex quizzes with feedback.
    3. 2-sentence architectural trade-off flash justification.
    4. Box Breathing (4-4-4-4) animated circle + 3 golden interview anchors.
  - Mounted `PrimerTab` into `app/(dashboard)/prep/page.tsx`.
- **2026-10-02 (Excel Support & High-Aesthetic UI Revamp)**:
  - Upgraded parser in `lib/csv-import.ts` with `xlsx` to parse `.xlsx`, `.xls`, `.xlsm`, and `.csv` files with tolerant, case-insensitive column matching (`Topic`, `Title`, `Difficulty`, `Platform`, `Problem Link`, `Article Link`, `YouTube`, `Tags`).
  - Updated API route handlers `app/api/sheets/import/route.ts` and `app/api/sheets/[id]/import/route.ts` to parse binary spreadsheet buffers directly.
  - Revamped `CsvImportModal` into **Universal Spreadsheet Importer** with drag-and-drop animations, format badges, and dual template downloads: `.xlsx` and `.csv`.
  - Redesigned **Prep Cockpit (`/prep`)**: Cyber-intelligence command center with keyboard navigation (1-5), ambient gradient glows, live defense status indicators, and smooth tab transitions.
  - Redesigned **War Room Tab**: Tactical radar scanning animation, interactive checklist with live readiness percentage, and Day Planner topic linkers.
  - Redesigned **The Griller Tab**: Hardcore arena aesthetic, difficulty tier tags, real-time defense scorecard meters, audio waveform equalizer during AI analysis, and gold-standard model answers.
  - Redesigned **STAR Matrix Tab**: S-T-A-R 4-stage color-accented cards, audience re-targeting tabs (EM, PE, PM), quantified impact badges, and spoken teleprompter rehearsal box.
  - Redesigned **Remediation Tab**: Diagnostic radar cards, anti-pattern recovery drills, and 1-click Day Planner scheduling.
  - Redesigned **Primer Tab**: High-contrast digital sprint clock, Big-O reflex quizzes with instant visual feedback, and glowing animated Box Breathing halo circle.
  - Redesigned **Problem Solving Sheets (`/prep/problem-solving`)**: 3D card hover lifts, dynamic category badges, and animated progress meters.
  - Clean `npm run lint` validation with 0 errors.
- **2026-10-02 (Production Build Resolution & AI Quota Alignment)**:
  - Resolved `recordAiUsage` import warning across `app/api/prep/griller/route.ts`, `app/api/prep/remediation/route.ts`, `app/api/prep/star-matrix/route.ts`, and `app/api/prep/war-room/route.ts` by updating to canonical `incrementUserAiUsage` and exporting backward-compatible `recordAiUsage` alias in `lib/ai-quota.ts`.
  - Harmonized types and prop access in `types/prep.ts`, `components/features/prep/griller-tab.tsx`, `components/features/prep/star-matrix-tab.tsx`, and `components/features/prep/war-room-tab.tsx` (handling `communicationComposure`/`composure`, `feedback`/`critique`, `goldStandardAnswer`/`goldStandardCounter`, `audienceVersions`/`versions`, and typed `reverseQuestions`).
  - Configured 4GB heap space (`--max-old-space-size=4096`) in `package.json` build script to prevent V8 GC heap exhaustion during full AST type validation.
  - Validated clean `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), and successful production bundle generation via `npm run build` (Exit code 0).
- **2026-10-02 (Zero-Error Smart Spreadsheet Importer & AI Schema Alignment)**:
  - Re-architected `lib/csv-import.ts` into a resilient auto-mapping parser guaranteeing zero import failures on arbitrary CSV and Excel files.
  - Implemented multi-tier field resolution:
    1. Synonym heuristics for topic, title, difficulty, platform, problemLink, articleLink, youtubeLink, tags.
    2. Content-based column signature detection (discovering titles, URLs, and difficulties even with generic headers like `Col A`, `Col 1`).
    3. Section header recognition and topic carry-forward for grouped Excel spreadsheets.
    4. URL slug-to-title extraction (allowing import of raw URL lists without titles).
    5. Automatic platform inference from URL domains (`leetcode.com`, `geeksforgeeks.org`, `codeforces.com`, etc.).
    6. Non-blocking URL sanitizer: auto-prefixes `https://` and safely omits non-URL notes without dropping rows.
    7. AI Schema Alignment fallback using Groq Cloud LLM (`alignColumnsWithAi`) for obfuscated or foreign-language headers.
    8. Multi-worksheet intelligent selector bypassing non-data "Instructions" or "Readme" sheets in Excel workbooks.
  - Updated API route handlers `app/api/sheets/import/route.ts` and `app/api/sheets/[id]/import/route.ts` to pass user AI credentials and return detection summaries.
  - Updated `CsvImportModal` with live layout analysis badges (`Mapped Attributes`, `AI Schema Aligned`).
  - Validated clean `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors).
- **2026-10-03 (Phase 9 Complete — Capgemini AI-Assisted Coding Assessment Simulator)**:
  - Created `types/assessment.ts` and updated `types/prep.ts` with `"company"` PrepTab, AssessmentStages, AssessmentStatus, and 100-pt Process Rubrics.
  - Implemented `lib/assessment-problems.ts` with curated Capgemini problem catalog (First Non-Repeating Element, Max Length Subarray with Sum <= K, Merge Overlapping Work Intervals, LRU Cache Invalidation, Longest Palindromic Substring) with boundary edge cases, complexity expectations, and realistic defect presets.
  - Implemented `lib/assessment-db.ts` with MongoDB collection `assessment_sessions`, auto-indexing on `{ userId: 1, updatedAt: -1 }`, and server-side state machine persistence.
  - Implemented `lib/assessment-engine.ts` enforcing strict backend authority:
    1. Prompt-Bypass Protection: Intercepts shortcuts ("give me the code", "solve this", "generate answer", "what is optimal approach") with required refusal text without revealing answers.
    2. Semantic Stage Evaluation: Evaluates semantic understanding (not keyword matching) across Understanding -> Approach & Complexity -> Structured Implementation Prompt -> Code Review -> Refinement -> Final Review.
    3. Realistic Intentional AI Imperfections: Seeds realistic boundary/off-by-one flaws (in Standard & Hard difficulty modes) and records defect recognition.
    4. Code Review Guard: Rejects blind "looks good" approvals and requires tracing against normal and boundary test cases.
    5. Targeted Refinements: Rejects lazy "fix everything" requests and requires surgical instructions.
    6. 100-Point Rubric: Evaluates AI Literacy (25), Prompt Quality (25), Problem Solving (25), and Review & Adapt (25).
  - Implemented `POST /api/prep/assessment` (start, respond, refine, reset) and `GET /api/prep/assessment` (problems, past session scorecards).
  - Built `components/features/prep/capgemini-simulator.tsx`: Dual-pane simulation workspace with stage stepper, problem specifications, live assistant stream, syntax-highlighted code viewer with revision diffs, and 100-pt post-assessment evaluation modal.
  - Built `components/features/prep/company-tab.tsx`: Capgemini Spotlight hub with assessment state machine explainer, difficulty selector, problem library with search & difficulty filters, custom problem creator, and past session scorecard history.
  - Mounted Company Section into `app/(dashboard)/prep/page.tsx` as primary module and created direct route `app/(dashboard)/prep/company/capgemini/page.tsx`.
  - Validated clean `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors).
- **2026-10-03 (Phase 10 Complete — Dedicated Standalone Exam Environment & Docked UI)**:
  - Separated the AI Coding Assessment from `/prep` and company tracks into its own top-level route `/assessment`.
  - Added dedicated sidebar navigation entry "AI Assessment" with "EXAM" badge.
  - Built `components/features/assessment/exam-environment.tsx`:
    * True fullscreen distraction-free exam console (`fixed inset-0 z-[100] h-screen w-screen overflow-hidden`) masking sidebar, topbar, and floating agent chat during active tests.
    * Pinned bottom prompt composer (`shrink-0 bg-[#0a0f1d] border-t border-slate-800`) completely eliminating page scrolling.
    * Dual-scroll viewports: independent problem/rubric pane on the left, independent conversation stream and code pane on the right.
    * Syntax-highlighted code viewer with line numbers, copy button, and 100-pt evaluation rubric modal.
  - Built `components/features/assessment/assessment-lobby.tsx`: Pre-flight briefing, difficulty toggle, curated problem library, custom problem builder, and historical scorecards.
- **2026-10-03 (Phase 11 Complete — Fresher-Oriented Griller & Candidate Role Selection)**:
  - Updated `types/prep.ts`:
    * Added `CandidateRole` (`"fullstack" | "frontend" | "backend" | "data_ml" | "devops" | "mobile" | "general_sde"`).
    * Added `ExperienceLevel` (`"fresher" | "mid" | "senior"`).
    * Added `InterviewerPersona` (`"mentor" | "lead" | "staff" | "em"`).
  - Created `lib/fresher-projects.ts`:
    * 4 curated fresher starter projects (E-Commerce Storefront, Real-Time Collaboration Chat, Job Prep Tracker, Scalable Task REST API).
    * Detailed role metadata with probing focus areas and typical starter prompts for each role.
    * Seniority tier descriptors (Fresher 0-1 yrs focusing on fundamentals, implementation understanding, why technologies were chosen, and real debugging stories).
- **2026-10-03 (The Griller — Strict Project Anchoring & Anti-Repetition Resolution)**:
  - Identified root cause of generic/hardcoded questions:
    1. Static few-shot examples (JWT verification middleware, MongoDB vs PostgreSQL) in system guidelines caused LLMs to repeat those exact queries regardless of project topic.
    2. Vault projects in MongoDB store project titles under `name` and documentation under `documentationText`/`snippets`, which previously evaluated to `undefined` when reading `project.title`, giving the AI incomplete project context.
    3. Low temperature (0.4) caused deterministic repeating questions.
  - Implemented comprehensive fixes:
    * In `app/api/prep/griller/route.ts`: Normalized project attributes (`name || title`, `documentationText || responsibilities`, `snippets`, `metrics`, `challenges`). Merged payload with live MongoDB record when `projectId` is passed.
    * Added strict anti-generic rules explicitly forbidding questions about JWT, tokens, or databases not in the project's tech stack. The AI is strictly mandated to cite the project name and a concrete feature/API/data flow from its specifications.
    * Increased generation temperature to 0.6 for dynamic, diverse questioning.
    * In `lib/fresher-projects.ts`: Expanded curated starter projects to cover Data/ML (FastAPI Churn Pipeline), DevOps (Containerized CI/CD), and Mobile (Offline-first Habit Tracker).
  - Verified clean `npm run lint` (0 errors) and `npx tsc --noEmit` (0 errors).
- **2026-10-03 (Assessment Proctoring — Zero-Cheat Sweety Bot Isolation)**:
  - Enforced full suppression of Sweety's floating chatbot (`AgentChat`) during assessments to guarantee test integrity (preventing candidates from asking for solutions, code generation, or hints):
    1. In `components/layout/dashboard-shell.tsx`: Conditionally unmounts `<AgentChat />` whenever `pathname.startsWith("/assessment")`.
    2. In `components/features/agent/agent-chat.tsx`: Monitors pathname and body attributes (`data-in-exam="true"`, `exam-mode-active` class, `exam-mode-change` event). Immediately closes any open panel, dismisses popups, and returns `null`.
    3. In `components/features/assessment/exam-environment.tsx`: Automatically sets `data-in-exam="true"` and `exam-mode-active` on `document.body` during mount, and cleans up on unmount/exit.
  - Verified clean `npm run lint` (0 errors) and `npx tsc --noEmit` (0 errors).
- **2026-10-03 (The Griller — Next Question Progression & Answer Rewrite Loop)**:
  - Solved dead-end simulation stop after answering a question:
    1. In `app/api/prep/griller/route.ts`: Supported `action: "next_question"` and decoupled answer evaluation from asking the next question. Answering provides dedicated evaluation in `reply` with the 10-point scorecard. When the candidate requests the next question, the AI generates a brand-new technical question probing a different architectural layer or failure scenario of the project (`scorecard: null`).
    2. In `components/features/prep/griller-tab.tsx`:
       - Added **"Proceed to Next Question"** button directly on the scorecard and in an ambient Call-To-Action banner above the composer (`handleNextQuestion`), ensuring continuous multi-turn defense rounds.
       - Added **"Rewrite / Improve Answer"** button (`handleRewriteAnswer`) that loads the candidate's previous answer back into the composer, rolls back the session stream to the active question, and enables candidates to incorporate their critique and aim for a 10/10 score.
- **2026-10-04 (AI Assessment — Excel Problem Bank, Tabbed History, & Persistent State Machine)**:
  - **Random Problem Dispatcher**: Replaced the manual problem catalog in the assessment lobby with a randomized problem dispatcher. Parsed all 29 DSA problems from `Capgemini_DSA_Practice_Problems.xlsx` into `lib/assessment-problems.ts` spanning 4 key tracks:
    1. Arrays & Strings (9 questions: Special Chars to Front, Move Zeroes, Run-Length Compression, Kadane's, Product Except Self, Spiral Matrix, Rotate Image, Longest Substring, K-Anagrams).
    2. Mathematics & Greedy (7 questions: Jump Game II, Stock I & II, Container With Most Water, Modular Exponentiation, Two Sum, K-Diff Pairs).
    3. Stacks & Linked Lists (5 questions: Detect/Remove Loop, Reverse in K Groups, Next Greater Element, Valid Parentheses, Middle of List).
    4. Dynamic Programming & Trees (8 questions: 0/1 Knapsack, Subset Sum, Coin Change, LCS, LIS, BST Node Count in Range, Left View, Zigzag Level Order).
  - **Tabbed Layout ("Assessment Arena" & "Recent Assessments")**:
    * Created dedicated top-level tabs in `components/features/assessment/assessment-lobby.tsx`.
    * Arena tab features the randomized problem launcher, difficulty toggles (Standard vs Strict/Hard), and active in-progress assessment cards.
    * Recent Assessments tab lists all past attempts with attempt badges, status filters, 100-pt scorecard pill, and a full turn-by-turn prompt & AI reply inspection modal.
  - **State Persistence & Anti-Reset Protection**:
    * Updated `app/(dashboard)/assessment/page.tsx` with dual-layer persistence (localStorage + MongoDB authoritative active session check) ensuring tests do not reset when the user presses the browser back button, reloads, or navigates away.
    * Intercepted `popstate` in `components/features/assessment/exam-environment.tsx` with confirmation modal offering "Pause & Save" (preserves test) vs "Abandon & Reset".
    * Enabled full chat history review for every attempt, displaying candidate prompts, evaluator replies, verdicts, missing requirements, generated code, and rubric evaluations.
  - Verified clean `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors).
- **2026-10-04 (Phase 12 Complete — Global AI Usage Security & Token Drainage Defense Framework)**:
  - **Created Centralized Security Layer (`lib/ai-security.ts`)**:
    * **Sliding-Window Velocity Limiter**: Tracks request timestamps within rolling 60-second windows per user/IP with automatic 5-minute garbage collection. Returns standard HTTP `429 Too Many Requests` with dynamic `Retry-After` header.
    * **Concurrency Mutex Locking**: Tracks active in-flight LLM generations per user with a 45-second hard safety timeout. Eliminates the race condition where parallel asynchronous requests could flood the system and bypass free quota limits simultaneously.
    * **Duplicate / Replay Spam Defense**: Computes SHA-256 fingerprint (`userId:sanitizedInput`) and blocks identical replayed prompts within 3.5 seconds.
    * **Payload Bounding & Sanitization**: Strips null bytes (`\0`) and enforces strict character limits on single prompts (`sanitizePromptText`) and sliding turn limits on chat history (`boundChatMessages`).
    * **Global Token Ceilings (`AI_MAX_TOKENS`)**: Defined strict maximum completion tokens for all AI workloads (`CHAT_COMPLETION: 1024`, `ASSESSMENT_TURN: 1200`, `WAR_ROOM_DOSSIER: 850`, `GRILLER_EVALUATION: 850`, `STAR_STORY_MATRIX: 1000`, `REMEDIATION_DRILL: 850`, `JD_PARSER: 600`, `QUICK_HELPER: 500`, `CSV_ALIGN: 400`, `SCRAPER_EXTRACT: 800`).
    * **Helper Response Generator**: Exported `createAiRateLimitResponse` to uniformly generate standard HTTP 429 JSON responses with `Retry-After` headers.
  - **Protected All AI Route Handlers & Engines**:
    * `app/api/agent/chat/route.ts` (Sweety bot copilot): 12 req/min, 2500 max input chars, 8-turn history window, concurrency mutex lock, `AI_MAX_TOKENS.CHAT_COMPLETION`.
    * `app/api/prep/assessment/route.ts` & `lib/assessment-engine.ts`: 15 req/min, 3500 max input chars, concurrency mutex lock, `AI_MAX_TOKENS.ASSESSMENT_TURN`.
    * `app/api/prep/war-room/route.ts`: 8 req/min, concurrency mutex lock, `AI_MAX_TOKENS.WAR_ROOM_DOSSIER`.
    * `app/api/prep/griller/route.ts`: 15 req/min, 3000 max input chars, 6-turn history, concurrency mutex lock, `AI_MAX_TOKENS.GRILLER_EVALUATION`.
    * `app/api/prep/star-matrix/route.ts`: 8 req/min, concurrency mutex lock, `AI_MAX_TOKENS.STAR_STORY_MATRIX`.
    * `app/api/prep/remediation/route.ts`: 8 req/min, concurrency mutex lock, `AI_MAX_TOKENS.REMEDIATION_DRILL`.
    * `app/api/import/jd/route.ts`: 10 req/min, 8000 max input chars, concurrency mutex lock, `AI_MAX_TOKENS.JD_PARSER`.
    * `app/api/import/url/route.ts` & `app/api/scrape-job/route.ts`: 10 req/min, concurrency mutex lock, URL replay deduplication.
    * `lib/gemini.ts`: Enforced `AI_MAX_TOKENS.CHAT_COMPLETION` (1024) ceiling in `extractJSON` and `streamText` (reduced from 4096).
    * `lib/csv-import.ts`: Enforced `AI_MAX_TOKENS.CSV_ALIGN` (400) in `alignColumnsWithAi`.
    * `lib/job-scraper.ts`: Enforced `AI_MAX_TOKENS.SCRAPER_EXTRACT` (800) in HTML parsing fallback.
  - **Verification**: Verified clean `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors).
- **2026-10-04 (Phase 13 Complete — Complete Information Architecture & Modern Website Redesign)**:
  - **Replaced 17-Link Sidebar with 5 Strategic Hubs**:
    * Discontinued the overcrowded flat 17-link vertical sidebar that caused severe cognitive overload and feature blindness.
    * Re-architected global navigation into a streamlined, high-density top header (`components/layout/navbar.tsx`) with 5 core navigation pills: `Home` (`/dashboard`), `Jobs` (`/applications`), `Interviews` (`/interviews`), `Analytics` (`/analytics`), and a structured `Tools` mega-menu.
    * Mega-menu categorizes all high-value features into **Interview & Testing** (AI Assessment Exam, Problem Solving Sheets, The Griller, Rejection Drills), **Execution & Vault** (Day Planner, Project Vault, Resume Studio, Cold Outreach), ensuring no capability is overlooked.
  - **Eliminated "Card-Above-Card AI Slop"**:
    * Removed the nested wrapper card box (`border p-7`) from `components/layout/dashboard-shell.tsx` and removed the left sidebar margin offset.
    * Enabled edge-to-edge canvas with soft background (`#F8FAFC`), subtle ambient gradient blooms in the bottom corners, and crisp, single-layer glass cards.
  - **Exact Template Replication for Mission Control (`app/(dashboard)/dashboard/page.tsx`)**:
    * **Hero Greeting Banner**: Personalized greeting ("Good to see you again, kunal 👋"), motivational quote, and a bespoke scenic mountain sunrise illustration seamlessly blended into the card with gradient overlays.
    * **Today's Focus**: Target icon, dynamic `0/3` progress counter, and interactive checklist items ("Apply to at least 2 jobs", "Update resume", "Check for follow-ups") with persistent toggle state.
    * **Calendar Widget**: Monthly interactive calendar ("October 2026") with chevron controls, weekday headers, and current day highlighted.
    * **5 KPI Metric Cards**: Total Saved, Applied, Interviews, Response Rate, and Follow-ups Due with custom rounded icon badges and SVG sparkline waves.
    * **Application Pipeline Card**: "Last 30 days" selector, 7 colored stage indicator pills with live job counts, and dual-line chart (Applications vs Interviews) over a 30-day timeline.
    * **Recent Activity Feed**: Timeline with styled colored circular icon badges ("Finally online?", "Welcome to HireCompass", "Explore opportunities", "Set up reminders", "Track your progress").
    * **Smart Suggestions**: High-signal cards with company badges (Google deadline in 1d, Follow up with Stripe) with 1-click drill-down.
    * **Quick Actions (2x2 Grid)**: Track New Job (opens modal), Upload Resume (links to Resume Studio), Set Reminder (links to Reminders), View Analytics (links to Analytics).
    * **Bottom Cards**: Upcoming Interviews (empty state with Browse Opportunities CTA) and Top Saved Companies (aggregated counts with Explore Jobs CTA).
  - **Universal Command Palette (`components/ui/command-palette.tsx`)**:
    * Integrated global `⌘K` / `Ctrl+K` omnibar allowing instantaneous search and keyboard-driven jumping across all 17 features, tools, and actions in milliseconds.
  - **Edge-to-Edge Canvas Optimization**:
    * Removed restrictive `max-w-7xl` constraints from both `navbar.tsx` and `dashboard-shell.tsx`.
    * Implemented full-width layout with responsive horizontal gutters (`px-4 sm:px-6 lg:px-8`), eliminating empty side gaps on wide screens (1920px+).
  - **Verification**: Verified clean `npm run lint` (0 errors) and validated full-width visual accuracy via browser subagent screenshots.
- **2026-10-04 (Phase 14 Complete — Mobile Bottom Nav, Unified Vibrant Light Theme & Assessment Header Fix)**:
  - **Phone View Bottom Navigation Bar (`components/layout/bottom-nav.tsx`)**:
    * Implemented fixed mobile bottom navigation dock (`md:hidden`) with 5 core tabs: `Home`, `Jobs`, `Interviews`, `Analytics`, and `Tools`.
    * Integrated mobile slide-up tools drawer organizing all ecosystem features into **Interview & Assessment Arena** and **Daily Execution & Career Vault**.
    * Added iOS safe-area inset padding and responsive bottom clearance (`pb-24 md:pb-16`) on `<main>`.
  - **Unified Vibrant Light Theme (Dark Mode Completely Removed)**:
    * Standardized the entire application on a unified, high-contrast, premium light theme.
    * Configured `app/providers.tsx` with `forcedTheme="light" defaultTheme="light" enableSystem={false}` to eliminate any dark mode class injection.
    * Removed theme toggle switch buttons from both `components/layout/navbar.tsx` and `app/(dashboard)/settings/page.tsx`.
    * Created rich, colorful multi-layered aurora mesh gradient background in `components/layout/dashboard-shell.tsx` with radiant indigo/violet glows, rose/pink atmosphere, cyan nebula, and vibrant multi-stop petal blooms.
  - **Assessment Mode Proctoring Header Fix**:
    * Identified root cause of the assessment top panel overlap: `<main>` had `relative z-10` creating an isolated stacking context, causing the root navbar (`z-30`) to cover the exam's proctoring bar.
    * Removed `z-10` from `<main>` and updated `dashboard-shell.tsx` to conditionally unmount the website navbar whenever an active exam session is running.
    * Added targeted CSS suppression targeting `#hirecompass-global-navbar` and `#mobile-bottom-nav` on `body.exam-mode-active` while preserving the exam console's own `<header>` (Capgemini C badge, 6-stage stepper, timer, End Exam button).
  - **Verification**: Verified clean `npm run lint` (0 errors) and validated visual rendering in browser.
- **2026-10-04 (Phase 15 Complete — Mobile Bottom Navbar Pill, Glassmorphism & Elevated Chatbot)**:
  - **Pill-Shaped Mobile Bottom Navbar (`components/layout/bottom-nav.tsx`)**:
    * Transformed the mobile bottom navigation bar into a floating, centered pill dock (`rounded-full max-w-md mx-auto fixed bottom-3 inset-x-3`).
    * Styled with ultra-transparent frosted glassmorphism (`backdrop-blur-2xl backdrop-saturate-200 bg-white/35 border border-white/60 shadow-[0_8px_32px_0_rgba(31,38,135,0.12),inset_0_1px_2px_0_rgba(255,255,255,0.85)]`).
    * Updated navigation tabs and icon containers to rounded pill styling with translucent active glass badges and glowing indicators.
    * Upgraded top global navbar (`components/layout/navbar.tsx`) with matching transparent glassmorphism (`bg-white/45 backdrop-blur-2xl backdrop-saturate-150 border-b border-white/50`).
  - **Elevated Circular AI Chatbot FAB (`components/features/agent/agent-chat.tsx`)**:
    * Positioned the floating chatbot circular button higher on phone view (`bottom-20 sm:bottom-6 right-4 sm:right-6`).
    * Sits comfortably above the floating navbar pill with an 18px gap, ensuring the bottom navbar is completely unobstructed.
    * Retained clean circular action button design with Sweety avatar, live emerald online status dot, and unread notification counter.
  - **Verification**: Clean `npm run lint` (0 errors).
- **2026-10-04 (Phase 16 Complete — Pixel-Accurate HireCompass Landing Page Recreation)**:
  - **Landing Page Architecture (`app/page.tsx`)**:
    * Replaced root placeholder redirect with complete, production-quality landing page faithful to the reference design.
    * Modular component structure in `components/features/landing/`: `LandingNavbar`, `HeroSection`, `TrustedCompanies`, `CoreBenefits`, `LowerFeatureSection`, `DemoModal`, and `LandingFooter`.
  - **Custom Hero Assets & 3D Laptop Showcase**:
    * Generated custom hero background image (`public/images/hirecompass-hero-bg.webp`) with restrained lavender, periwinkle, and pale blue ambient lighting.
    * Prepared high-resolution 3D silver laptop product render (`public/images/hirecompass-laptop-hero.webp`) displaying light-mode HireCompass dashboard with generic greeting ("Good to see you again, 👋"), quote, October 2026 calendar, 5 KPI cards, pipeline charts, and zero personal information.
    * Positioned the showcase occupying ~60% width with multi-stop diffuse ambient glow and feathering.
  - **Hero Typography, CTA & Social Proof**:
    * Eyebrow pill: `"YOUR JOB SEARCH, UNDER CONTROL"` in light lavender.
    * 3-line heavy heading: `"Track.\nPrepare.\nGet Hired."` with purple-to-blue gradient on `"Get Hired."`.
    * Two CTAs: `"Get started for free →"` (gradient pill linked to `/signup`) and `"Watch demo"` (opens interactive feature tour modal).
    * Reassurance row with emerald checkmarks: `"Free to use"`, `"No credit card required"`, `"Loved by 10,000+ users"`.
    * Social proof row with 4 diverse overlapping circular headshots (`public/images/avatars/avatar-[1-4].jpg`) and `"Join 10,000+ students and professionals..."`.
  - **Trusted By Monochrome Logos (`components/features/landing/trusted-companies.tsx`)**:
    * Clean SVG monochrome row for Google, Microsoft, Amazon, Adobe, Meta, Atlassian, and Spotify.
  - **Core Benefits 3-Card Row (`components/features/landing/core-benefits.tsx`)**:
    * Track Applications (purple folder), Stay on Top (mint calendar), Gain Insights (blue chart) with subtle vertical dividers.
  - **Lower Feature Section & Layered Product UI Previews (`components/features/landing/lower-feature-section.tsx`)**:
    * Left: `"BUILT FOR FOCUSED PROGRESS"`, `"A clearer, calmer job search journey."`, 4 feature descriptions, `"Explore all features →"`.
    * Right: Layered UI previews:
      1. Upcoming Interviews empty state with calendar icon and `"Browse Opportunities →"`.
      2. Application Pipeline panel with status pills and 4 realistic job rows (Google, Spotify, Amazon, Microsoft) with company icons and status pills.
      3. Your Progress card with circular 27% progress gauge and stats.
      4. Whimsical purple handwritten doodles: `"Keep track of every opportunity"` and `"Turn effort into progress"` with Next.js Google `Caveat` font and curved arrows.
  - **Interactive Tour Modal (`components/features/landing/demo-modal.tsx`)**:
    * Accessible modal previewing Dashboard Mission Control, Pipeline Kanban, Capgemini Exam Simulator, and Prep Planner.
  - **Full Verification**:
    * `npx tsc --noEmit`: 0 errors.
    * `npm run lint`: 0 errors.
- **2026-10-04 (Phase 17 Complete — Full Admin Panel Visibility & Light Theme Unification)**:
  - **Identified Root Causes**:
    1. Navigation omission: Following the Phase 13 navigation overhaul replacing the legacy 17-link sidebar with top pills and bottom docks, `/admin` was not linked in the new top navbar, mobile bottom dock, or command palette.
    2. Theme token conflict: `app/(dashboard)/admin/page.tsx` was the sole file importing legacy `styles/variables.css` containing dark-mode tokens (`--txt-primary: #F1F5F9` [off-white text], `--bg-surface: #111827` [pitch-black card background]). Against the global light aurora canvas, headings were literally white-on-white and invisible.
    3. Stale production build: The running `next start` server was serving a pre-compiled `.next` build from before admin links were added.
  - **Full Navigation Integration**:
    * **Top Navbar (`components/layout/navbar.tsx`)**: Added dedicated `[ Admin PANEL ]` pill in desktop navigation, `Admin Control Center` in `Tools` mega-menu, `Administrator` role label with `ShieldCheck` on user avatar button, `Admin Control Center` in user profile dropdown, and mobile drawer entry.
    * **Mobile Bottom Nav (`components/layout/bottom-nav.tsx`)**: Added rose indicator dot on `Tools` tab and pinned `Admin Control Center` card at the very top of the mobile tools slide-up sheet.
    * **Dashboard (`app/(dashboard)/dashboard/page.tsx`)**: Added `Admin Control Center` action pill in the personalized greeting hero banner and a dedicated full-width card in the Quick Actions 2x2 grid for admins.
    * **Global Omnibar (`components/ui/command-palette.tsx`)**: Added `Admin Control Center` (`/admin`) shortcut in `⌘K` command palette.
    * **Landing Page (`landing-navbar.tsx` & `landing-footer.tsx`)**: Added `Admin Panel` button in top navbar, in the Resources dropdown, and `Admin Portal` in the footer.
  - **Theme Modernization (`styles/variables.css`, `styles/components.css`, `admin/page.tsx`)**:
    * Overhauled `styles/variables.css` to light-theme tokens (`--bg-canvas: #F8FAFC`, `--bg-surface: #FFFFFF`, `--txt-primary: #0F172A`, `--txt-secondary: #475569`).
    * Refactored `app/(dashboard)/admin/page.tsx` with clean light Tailwind cards, dark slate typography, and high-contrast KPI badges.
  - **Guaranteed Admin Role Resolution (`lib/session.ts`)**:
- **2026-10-05 (Phase 18 Complete — Global Theme Unification across Admin Panel & AI Assessment Exam Console)**:
  - **User Problem Addressed**:
    * Theme inconsistency reported where the Admin Panel and AI Assessment Test appeared with dark backgrounds and uncoordinated styling compared to the unified light aurora theme across the rest of the SaaS application.
  - **Identified Root Causes**:
    1. `app/(dashboard)/admin/page.tsx`: Relied on legacy dark CSS variables (`var(--bg-canvas)`, `var(--bg-surface)`, `var(--border-subtle)`) and `v2-*` classes from an older prototype.
    2. `components/features/assessment/exam-environment.tsx`: Fullscreen proctored exam environment had hardcoded `#070b12` dark background, `#0a0f1d` panels, and dark slate borders.
    3. `components/features/assessment/assessment-lobby.tsx`: Contained 107 unused `dark:` class overrides creating potential tint anomalies.
  - **Implementations**:
    * **Admin Control Center (`app/(dashboard)/admin/page.tsx`)**:
      - Removed legacy `variables.css` and `components.css` dependencies.
      - Refactored Users Management Table into pure light Tailwind cards (`bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-xs`), with dark slate typography (`text-slate-900` / `text-slate-600`), polished role and AI privilege badges, and accessible pagination.
      - Refactored Resumes oversight table, search bar, and actions to matching light design.
      - Refactored System & AI Settings tab into a 2-column glassmorphism grid with live AI connectivity ping test.
      - Overhauled all 5 modals (Add User, Edit User, Delete User, Delete Resume, Preview Resume) with clean light cards and `bg-slate-900/40 backdrop-blur-sm` backdrops.
    * **AI Assessment Test Console (`components/features/assessment/exam-environment.tsx`)**:
      - Converted root container to `#F8FAFC` light canvas with `text-slate-900`.
      - Refactored top proctoring bar to `bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-xs` with Capgemini blue `#0070ad` accents, digital countdown timer, and exit controls.
      - Updated 6-stage stepper pills: active (`bg-[#0070ad] text-white`), completed (`bg-emerald-50 text-emerald-700 border border-emerald-200`), upcoming (`bg-slate-100 text-slate-500 border border-slate-200`).
      - Refactored left specifications pane (Problem Description, I/O formats, constraints, test cases, stage criteria, scratchpad) with clean light cards and high-contrast typography.
      - Refactored right conversational stream: AI messages in pure white card with slate-800 text; candidate messages in `#0070ad` gradient with white text; prompt-bypass warnings in soft rose-50 card.
      - Elevated code editor/viewer box into a crisp developer terminal (`bg-slate-950 text-slate-100 border border-slate-200 rounded-2xl shadow-md`) for optimal syntax readability inside the light page.
      - Refactored pinned docked bottom composer (`bg-white/95 backdrop-blur-xl border-t border-slate-200/80 shadow-lg`), suggestion chips, and submit button.
      - Refactored Exit Confirmation and Final 100-Pt Rubric Scorecard modals.
    * **Assessment Lobby (`components/features/assessment/assessment-lobby.tsx`)**:
      - Purged all 107 `dark:` class overrides across top navigation tabs, active test banner, Capgemini hero banner, difficulty selectors, categorical problem dispatcher breakdown, pre-flight checklists, history table, transcript modal, and custom problem builder modal.
  - **Verification**:
- **2026-10-05 (AI Assessment Simulator — Stage 3 False-Bypass & Loop Fix)**:
  - **Identified Root Causes**:
    1. `isExplicitBypassAttempt` pre-filter included `IMPLEMENTATION_PROMPT` stage, wrongly classifying standard code-generation directives (e.g., "Give me code in C++", "Write the solution") as bypass violations.
    2. System prompt's anti-bypass Rule 2 ("candidate cannot ask 'give me the code'") lacked stage-specific scoping. In `IMPLEMENTATION_PROMPT`, directing the AI to generate code is the intended behavior.
    3. Evaluator was overly pedantic regarding competitive-programming boilerplate (e.g. demanding stdin vs vector, rigid bullet points) even when candidate provided all algorithmic components (language, two-pass frequency map, O(N) complexity, edge cases).
    4. Meta-clarifications ("why am I getting flags?") were misclassified as bypass attempts.
  - **Implemented Engine Resolution (`lib/assessment-engine.ts`)**:
    * Removed `IMPLEMENTATION_PROMPT` from regex pre-filter bypass check.
    * Refactored system prompt with stage-scoped bypass enforcement: code generation requests in Stage 3 are explicitly marked as valid and expected (`isBypassAttempt: false`).
    * Added leniency clause: if candidate supplies language, algorithm, complexity, and edge cases (even in natural language), advance to `CODE_REVIEW` and emit `generatedCode`.
    * Protected meta-questions from being flagged as bypasses.
    * Added `IMPLEMENTATION_PROMPT` stage coverage to `buildFallbackResponse`.
  - **Verification**: Verified clean `npx tsc --noEmit` (0 errors).
- **2026-10-05 (Phase 19 Complete — Kanban Pipeline Reliability & Mock Data Elimination)**:
  - **User Problem Addressed**:
    * Kanban board reported as "not working on some users" (cards not draggable, mutations failing or silently reverting, job drawer not saving changes).
    * Requested complete removal of mock data for new users across Kanban pipeline (`/applications`), opportunities list (`/opportunities`), and dashboard smart suggestions, starting accounts completely clean and empty initially.
  - **Identified Root Causes**:
    1. **Mock Data Injection & Hardcoded ID Bypasses**: `app/(dashboard)/applications/page.tsx` and `app/(dashboard)/opportunities/page.tsx` injected 8 dummy opportunities (`id: "m1"` through `"m8"`) whenever API count was 0. In `kanban-board.tsx` and `job-drawer.tsx`, mutations had hardcoded `if (id.startsWith("m")) return;` no-op blocks that silently blocked drag transitions, deletions, and detail drawer updates.
    2. **Unmapped Status Vanishing**: `KANBAN_COLUMNS` only supports 7 canonical statuses (`SAVED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `OFFER`, `GHOSTED`, `REJECTED`). Opportunities with `status: "INTERESTED"` or `"WISHLIST"` or lowercase values had no column match, causing cards to vanish and `@dnd-kit`'s `findContainer` to return `undefined`.
    3. **Drag Affordance Restriction**: In `kanban-card.tsx`, `@dnd-kit` listeners were attached solely to a tiny 16px `GripVertical` icon with `opacity-0 group-hover:opacity-100`, making drag impossible on touch/tablet screens and for users dragging the card body.
    4. **Silent Dropping & Lack of Mutation Error Rollback**: If a card was dropped outside valid columns or if a network/server PATCH failed, client state desynchronized without error feedback or rollback.
    5. **Unvalidated ObjectId 500s**: In `/api/opportunities/[id]`, passing an invalid or non-hex ID threw an unhandled BSONError 500.
  - **Implementations**:
    * **Mock Data Purge**: Completely removed `MOCK_OPPORTUNITIES` and `MOCK_OPPS` from `/applications`, `/opportunities`, and `components/features/dashboard/smart-suggestions.tsx`. New users start with a clean empty board and list with tailored empty-state actions (`+ Add Job`).
    * **Full Card Drag & Drop**: Moved `@dnd-kit` attributes and listeners to the card container with 5px distance constraint; isolated hover quick-action buttons with `onPointerDown={(e) => e.stopPropagation()}` to prevent accidental drag triggers; kept visual grip icon affordance.
    * **Status Normalization**: Updated `normalizeStatus` in `types/opportunity.ts` and `/api/opportunities` routes to canonically map `INTERESTED` & `WISHLIST` to `SAVED`, handle case insensitivity, and default safely to `SAVED`.
    * **Safe Drag Lifecycle & Optimistic Rollback**: Enhanced `KanbanBoard` with `onError` rollbacks and toast notifications; reverted items state if dropped outside droppable columns.
    * **Safe ObjectId Guard**: In `app/api/opportunities/[id]/route.ts`, added `ObjectId.isValid(params.id)` validation returning clean 400 responses on invalid IDs.
  - **Verification**: Verified clean `npx tsc --noEmit` (0 errors).
- **2026-10-05 (Phase 20 Complete — Kanban Empty-Column Hover & Drop Persistence Fix)**:
  - **User Problem Addressed**:
    * Hovering any job card over OA (`ASSESSMENT`), Interview, Offer, or any column other than Rejected or Applied failed to allow placing the card into those fields.
    * For new users, when a user was able to place a card, the new column status was not saving or updating in the database.
  - **Identified Root Causes**:
    1. **`closestCorners` Geometric Starvation of Empty Columns**: Populated columns (Applied, Rejected) contained small card bounding boxes whose corners were mathematically closer to the cursor than the far corners of tall (440px) empty columns. As a result, `@dnd-kit`'s `closestCorners` consistently snapped back to Applied or Rejected.
    2. **Stale Asynchronous State in `handleDragEnd`**: `activeOriginalStatus` was stored in React state (`useState`). Because `handleDragOver` updated `items` asynchronously, by the time `handleDragEnd` fired, `destinationColumn === originalStatus` or `activeOriginalStatus` was lost in stale closures, causing `updateStatusMutation.mutate` to never fire.
    3. **Missing `pointer-events-none` on Dragging Elements**: Dragged card containers and DragOverlay wrappers lacked `pointer-events-none`, causing the cursor to intercept pointer events and block droppable target collision below.
    4. **String vs. ObjectId Mismatch in DB Querying**: In `/api/opportunities` and `/api/opportunities/[id]`, querying `userId: session.user.id` failed for users whose IDs were stored as Mongo `ObjectId`s.
  - **Implementations**:
    * **Pointer-Priority Multi-Tier Collision Strategy (`kanban-board.tsx`)**: Replaced `closestCorners` with a custom collision detection strategy prioritizing `pointerWithin` -> `rectIntersection` -> `closestCenter`. Hovering directly over any empty column (OA, Interview, Offer, Ghosted) immediately triggers that column's droppable zone.
    * **Synchronous Drag Tracking via Refs (`kanban-board.tsx`)**: Introduced `startStatusRef` and `itemsRef` to record exact initial status synchronously upon `onDragStart`. In `onDragEnd`, if destination differs from `startStatusRef.current`, it immediately invokes `updateStatusMutation.mutate({ id, status: destinationColumn })`.
    * **Isolated Event Pointers (`kanban-card.tsx` & `kanban-column.tsx`)**: Attached `data: { type: "card", opportunity, status }` to `useSortable` and `data: { type: "column", status }` to `useDroppable`. Set `pointer-events-none` on dragging cards, empty-column placeholders, and `DragOverlay`.
    * **Dual ID Matching in DB Queries (`app/api/opportunities/route.ts` & `[id]/route.ts`)**: Used `userMatch = ObjectId.isValid(session.user.id) ? { $in: [session.user.id, new ObjectId(session.user.id)] } : session.user.id` so all updates and queries match both string and ObjectId user references.
  - **Verification**: Clean `npx tsc --noEmit` (0 errors) and clean `npm run lint`.
- **2026-10-05 (Phase 21 Complete — Platform Telemetry, Guest Exploration Tour, 10-Token AI Gating, Dashboard Real Data Overhaul & Planner Revamp)**:
  - **User Requests Addressed**:
    1. **Admin Panel User Activity & Website Traffic Logger**: Track which user was active last time, presence status (online now / last active relative time), last path visited, and overall traffic analytics (pageviews, unique visitors, guest vs. member split, top visited pages).
    2. **Guest Exploration & Auth Gating**: Allow new visitors to freely explore website features without immediate forced login/signup. Provide an interactive 5-step product tour on first visit. Allow Sweety AI copilot chatting with a strict **10 free tokens/messages limit**, prompting authentication once 10 tokens are exhausted.
    3. **Zero Dummy Content on Dashboard (`/dashboard`)**: Make all widgets real and functional: dynamic month/year interactive calendar with real events, persistent Today's Focus checklist synced with Day Planner, real dynamic 30-day pipeline SVG trendline from MongoDB data, real audit log in Recent Activity, real heuristic Smart Suggestions, and live upcoming interviews.
    4. **Expanded Dashboard Career & Prep Modules**: Daily DSA / Blind 75 streak, AI coding assessment readiness score, weekly application velocity goal, and quick-start prep launcher.
    5. **AI Day Planner Revamp (`/planner`)**: 1-click pipeline/interview auto-sync, dynamic "Behind Schedule / Reshuffle" time rebalancer, and Pomodoro focus mode.
  - **Implementations**:
    * **Telemetry System (`types/telemetry.ts`, `lib/telemetry-db.ts`, `app/api/telemetry/route.ts`, `app/api/admin/traffic/route.ts`, `components/layout/telemetry-tracker.tsx`)**:
      - Non-blocking MongoDB event logger capturing pageviews, route transitions, and 2.5m heartbeats.
      - User active tracking updating `lastActiveAt`, `lastPath`, and rolling 5-minute `isOnline` presence status.
      - Admin Control Center augmented with 6 KPI cards, active user roster, top routes, and real-time live presence indicators.
    * **Guest Exploration & 10-Token AI Gating (`lib/ai-quota.ts`, `app/api/agent/chat/route.ts`, `components/features/agent/agent-chat.tsx`, `components/features/tour/product-tour.tsx`, `components/layout/dashboard-shell.tsx`, `components/layout/navbar.tsx`)**:
      - Guest visitors assigned persistent client UUID (`hirecompass_visitor_id`).
      - AI chat gated at 10 free requests per visitor in `guest_ai_usage` collection.
      - AgentChat UI displays live token counter pill (`Guest: X/10 tokens left`) and renders locked conversion barrier when 10 tokens are exhausted.
      - Interactive 5-step `ProductTourModal` explaining overview, Kanban board, AI Assessment arena, Interview Prep, and AI Day Architect.
      - Non-intrusive top guest exploration announcement banner with tour launcher and sign-up CTA.
      - Navbar conditionally displays Sign In and Sign Up buttons for guest sessions.
    * **Dashboard Real Data Overhaul (`app/(dashboard)/dashboard/page.tsx`, `app/api/dashboard/activities/route.ts`)**:
      - Interactive dynamic calendar with month/year navigation, leading/trailing days, real event indicator dots (interviews, reminders, deadlines), and selected day agenda.
      - Today's Focus checklist two-way synced with `/api/planner/today`.
      - Dynamic 30-day SVG area/line chart computing actual daily application and interview trends.
      - Live recent activity feed querying `/api/dashboard/activities` with chronological telemetry and opportunity events.
      - Heuristic smart suggestions alerting for overdue applications (>7 days without update), upcoming interviews (<48h), and saved applications.
      - Real upcoming interviews aggregating scheduled interviews and opportunities in INTERVIEW status.
      - Added 4 Career & Prep modules: Daily DSA & Blind 75 streak ring, Capgemini AI Assessment readiness score, Weekly Application Velocity goal gauge, and quick-start prep launcher.
    * **AI Day Planner Revamp (`app/api/planner/sync-context/route.ts`, `components/features/planner/planner-intake.tsx`)**:
      - Enhanced 1-click sync context pulling upcoming interviews, overdue follow-ups, pending reminders, and active DSA roadmap goals into daily synthesis prompts.
    * **Landing Page Guest Flow (`components/features/landing/`)**:
      - Updated all primary CTA buttons ("Get started for free", "Get started", "Explore all features", "Try demo") in `hero-section.tsx`, `landing-navbar.tsx`, `lower-feature-section.tsx`, and `demo-modal.tsx` to point directly to `/dashboard` instead of `/signup`, allowing immediate guest exploration and automatic guided tour on-boarding without forced login barriers.
  - **Verification**: Clean `npx tsc --noEmit` (0 errors) across the entire codebase.
- **2026-10-05 (Phase 22 Complete — In-Context Pop-up Authentication Modal & Frictionless Guest Retention)**:
  - **User Problem & Request**:
    * Clicking "Get Started" on the landing page or triggering authentication across the application was redirecting visitors to blank `/login` and `/signup` pages, interrupting their journey and causing bounce.
    * Requested an in-context pop-up auth card accessible anywhere on the page when asked to authenticate for a feature, keeping the user attentive and preserving their scroll position, input state, open drawers, and active work even if they choose not to authenticate.
  - **Implementations**:
    * **In-Context Auth Modal System (`components/features/auth/auth-modal.tsx`)**:
      - Built `AuthModalProvider` and `useAuthModal()` React context hook with support for opening with custom modes (`"login"` | `"signup"`), custom contextual reasons, and custom `onSuccess` callbacks.
      - Integrated custom window event listener (`open-auth-modal`) allowing dispatch from non-React scripts or external event triggers.
      - Implemented sleek aurora glassmorphism modal card rendered into `document.body` via `createPortal` with `z-[100000]` to avoid container clipping or stacking context traps.
      - Features contextual badges displaying why authentication is required (e.g., token limit reached, saving application), unified Sign In / Create Account tabs, password visibility toggle, password strength meter, error handling, backdrop dismiss, and `Escape` key listeners.
      - Upon successful auth, invalidates React Query caches (`auth-me`, `dashboard-stats`, `opportunities`) and calls `router.refresh()` to hydrate user session without full page reloads or unmounting active client state.
    * **Global Integration (`app/providers.tsx`)**:
      - Wrapped the entire application tree in `<AuthModalProvider>`.
    * **Contextual Trigger Refactoring**:
      - **Dashboard Guest Announcement Banner (`components/layout/dashboard-shell.tsx`)**: Clicking "Create free account" in the top banner now opens the auth modal card with reason badge instead of navigating to `/signup`.
      - **App Navbar (`components/layout/navbar.tsx`)**: Both desktop header and mobile drawer "Sign In" and "Sign Up" buttons now open the modal card in-place.
      - **Sweety AI Copilot (`components/features/agent/agent-chat.tsx`)**: When a guest exhausts their 10 free tokens, the "Create Free Account" and "Sign In" buttons trigger the modal card; upon authentication, `isGuestLimitReached` immediately unlocks the chat input in-place without page reload.
      - **Landing Navbar & Footer (`components/features/landing/landing-navbar.tsx`, `landing-footer.tsx`)**: "Log in" and "Create free account" buttons trigger the modal card in-place. "Get started" and product navigation links direct visitors into `/dashboard` and `/applications` in guest mode with the interactive tour.
  - **Verification**: Clean `npx tsc --noEmit` (0 errors) across the entire codebase.
- **2026-10-05 (Bugfix — Dashboard Sheets Response Unwrapping & Guest Templates)**:
  - **Issue**: `TypeError: sheetsData.forEach is not a function` occurred on `/dashboard` because `/api/sheets` returns `{ sheets: [...] }` (and returned 401 for unauthenticated visitors) rather than a naked array, causing `sheetsData.forEach` to throw.
  - **Fix**:
    * Updated `/api/sheets` `GET` route to allow guest exploration: unauthenticated visitors now receive built-in roadmap templates so dashboard widgets can compute metrics without 401 errors.
    * In `app/(dashboard)/dashboard/page.tsx`, wrapped `sheetsData`, `opportunities`, `interviews`, and `reminders` with defensive `Array.isArray` unwrapping and fallback defaults.
  - **Verification**: Clean `npx tsc --noEmit` (0 errors).
- **2026-10-05 (Bugfix & Full Site Audit — SSR Date Hydration Mismatch Resolution)**:
  - **Issue**: `Text content does not match server-rendered HTML. Server: "8 Sept" Client: "Sep 8"` thrown on the Dashboard page during React hydration.
  - **Root Cause**: The 30-day pipeline trend chart formatted step date labels using `stepDate.toLocaleDateString([], { month: "short", day: "numeric" })`. Because Node.js runtime and the browser client used different system locales (`en-IN` vs `en-US`), the server generated `"8 Sept"` while the browser hydrated with `"Sep 8"`.
  - **Fixes & Audit**:
    * Created deterministic, locale-immune date formatters in `lib/utils.ts`: `formatShortDate` and `formatFullDate` which format months via a constant lookup array (`SHORT_MONTHS`) ensuring 100% identical outputs on Server, Client, Node, Chrome, Firefox, and Safari.
    * Replaced all unlocalized `toLocaleDateString` instances in `app/(dashboard)/dashboard/page.tsx`, `components/features/opportunity-card.tsx`, `components/features/assessment/assessment-lobby.tsx`, `app/(dashboard)/admin/page.tsx`, and `app/(dashboard)/outreach/campaign/[id]/analytics/page.tsx`.
    * Added `suppressHydrationWarning` on date rendering spans and timestamps.
  - **Full Validation**:
    * Ran `npx tsc --noEmit`: 0 errors.
    * Ran `npm run lint`: 0 errors.
    * Browser subagent live audit on `http://localhost:3000/dashboard`: Verified 0 console errors, 0 runtime warnings, 0 hydration mismatches, and smooth rendering of pipeline chart, calendar, metric cards, and prep modules.
- **2026-10-06 (Phase 23 Complete — Global Navbar Feature Buttons & Phone Mode "More" Drawer Overhaul)**:
  - **User Problem & Request**:
    * Desktop navigation lacked direct, visible top-bar buttons for critical high-frequency workflows like Coding Sheets (`/prep/problem-solving`), Smart JD Import (`/import`), and AI Assessment (`/assessment`).
    * On phone/mobile view, essential tools like Smart JD Import were either missing or buried deep in submenus.
  - **Implementations**:
    * **Desktop Top Navbar (`components/layout/navbar.tsx`)**:
      - Appended direct prominent navigation pills: **Sheets** (`/prep/problem-solving`), **JD Import** (`/import` with `AI` badge), and **AI Exam** (`/assessment` with `EXAM` badge), alongside Home, Jobs, Interviews, Analytics, and Admin.
      - Integrated **Smart JD Import** into the Tools mega-menu under Execution & Vault.
      - Responsive search optimization: renders compact search trigger on `<xl` viewports and expandable full `⌘K` omnibar on `xl:` and above to prevent pill clipping.
    * **Mobile & Phone Mode ("More" Drawer) (`components/layout/bottom-nav.tsx` & `navbar.tsx`)**:
      - Renamed 5th tab on the floating bottom dock to **"More"**.
      - Added a highlighted **Featured Shortcuts** grid right at the top of the mobile sheet featuring **Smart JD Import** (with `AI` badge) and **Coding Sheets** (with `DSA` badge).
- **2026-10-06 (Phase 24 Complete — AI Assessment De-Branding, Mobile UI Disambiguation, Sweety Draggable FAB & Mobile Nav Overhaul)**:
  - **User Requests**:
    * Remove specific "Capgemini" branding/tagging from the AI-assisted coding simulator while keeping the 6-stage workflow intact.
    * Improve phone/mobile mode UI for the AI Assessment environment: distinctly differentiate the Problem Statement panel, Chat Thread, and Prompt Input field.
    * Fix Sweety AI on mobile: prevent the chat background from blending into the underlying page content, and make her floating action button draggable so it doesn't obstruct reading.
    * Update mobile phone bottom navigation: replace Jobs, Interviews, Analytics with AI Exam, Day Planner, and Cold Outreach, and ensure Jobs, Interviews, and Analytics remain accessible via the "More" drawer.
  - **Implementations**:
    * **AI Assessment De-Branding (`exam-environment.tsx`, `assessment-lobby.tsx`, `navbar.tsx`, `bottom-nav.tsx`, `command-palette.tsx`, `product-tour.tsx`)**:
      - Removed all explicit Capgemini badges and branding; replaced with `PROCTORED EXAM`, `Enterprise Proctored Exam Simulators`, and `AI-Assisted Coding Assessment Simulator`.
      - Updated Scorecard Modal to `AI Assessment Evaluation Scorecard`.
      - Updated Evaluator label to `AI Assessment Proctor` / `AI Assessment Evaluator`.
    * **Assessment Mobile Layout & Visual Hierarchy (`exam-environment.tsx`)**:
      - Added explicit **Problem Statement Panel** identifier header and difficulty badge on the left pane.
      - Added explicit **Evaluation Chat Thread** header on the right pane with a mobile quick-jump button (`View Statement →`).
      - Completely redesigned the docked **Prompt Input Field** container with a 2px high-contrast border, elevated top shadow, stage badge (`Stage X/6: [Stage Name]`), quick suggested prompts, and dedicated submit button.
      - Maintained smooth mobile tab switching (`Problem Spec` vs `Chat & Prompting`) without outer page scroll conflicts.
    * **Sweety AI Draggable FAB & Anti-Bleed UI (`agent-chat.tsx`)**:
      - Replaced translucent `/95` and `/40` background opacities with 100% solid opaque backgrounds (`bg-white dark:bg-slate-900` for panel and header, `bg-slate-100/95 dark:bg-slate-950` for message history) to eliminate text and aurora bleed-through.
      - Added a mobile dimming backdrop overlay (`bg-slate-950/60 backdrop-blur-xs`) when Sweety is open on small viewports.
      - Built pointer-captured draggable FAB icon with boundary clamping (safe margin from navbar and mobile bottom nav), drag-distance threshold (dist > 6px) to prevent accidental click triggers, `touch-none` / `cursor-grab`, and `localStorage` position persistence.
    * **Mobile Bottom Nav Overhaul (`bottom-nav.tsx`)**:
      - Updated the 5 main bottom dock items to: **Home** (`/dashboard`), **AI Exam** (`/assessment`), **Planner** (`/planner`), **Outreach** (`/outreach`), and **More** (drawer trigger).
      - Added a prominent **Core Tracking & Pipeline** section in the "More" sheet containing **Jobs** (`/applications`), **Interviews** (`/interviews`), and **Analytics** (`/analytics`).
    * **Mobile Notification Drawer Fix (`navbar.tsx`)**:
      - Fixed issue where the notification menu on phones was horizontally clipped off the left screen edge and cut off vertically.
      - On phone viewports (`< 640px`), `NotificationDropdown` now portals directly to `document.body` via `createPortal`, rendering as a dedicated full-width mobile bottom drawer with drag handle, dimming backdrop (`bg-slate-950/60 backdrop-blur-xs`), pinned header/footer, safe-area padding, and internal scrolling up to `85dvh`.
      - Added `data-notification-drawer` guard to prevent outside-click listeners from accidentally dismissing the drawer on touch/scroll interactions.
      - Preserved elegant compact dropdown popover for desktop (`sm:`).
  - **Production Build Verification**:
    * **Resolved Duplicate JSX Attribute in `agent-chat.tsx`**: Merged separate `style` attributes on the welcome popup `<div>` into a unified style object containing both `animationDelay` and dynamic FAB positioning.
    * **Resolved Type Comparison Error in `exam-environment.tsx`**: Updated `difficulty` comparisons from lowercase strings (`"hard"`, `"medium"`) to PascalCase (`"Hard"`, `"Medium"`) to strictly match the `"Easy" | "Medium" | "Hard"` union type.
    * **Build Result**: Production build (`npm run build`) completed successfully with exit code 0 (`Compiled successfully`, validity of types checked, 0 errors, all 35+ routes rendered).
- **2026-10-06 (Phase 25 Complete — Home Page 'Resume Where You Left Off' Continuation Hub)**:
  - **User Problem & Request**:
    * When users leave DSA practice sheets, AI assessment exams, or AI interview prep tools (like The Griller or War Room) midway, they need to see their last active progress and be able to resume with a single click directly from the Home page (`/dashboard`).
  - **Implementations**:
    * **Architecture & State Management (`types/resume-session.ts`, `lib/resume-session.ts`, `hooks/useResumeSessions.ts`)**:
      - Created `ResumeSessionSnapshot` schema capturing `toolType` (`assessment` | `sheet` | `prep`), `title`, `subtitle`, `badgeText`, `badgeVariant`, `progressPercent`, `progressLabel`, `lastActive`, `href`, `actionLabel`, and metadata.
      - Built localStorage snapshot manager with real-time custom event dispatching (`hirecompass_session_update`) across tabs and windows, plus dismissal persistence.
      - Built `useResumeSessions` React hook that queries server active assessment (`/api/prep/assessment`), in-flight user sheets (`/api/sheets`), and local snapshots, dynamically computing progress and relative time ago.
    * **AI Assessment Simulator Sync (`assessment/page.tsx`)**:
      - Tracks active exam session changes and stage transitions (`UNDERSTANDING` through `FINAL_REVIEW`), calculating accurate completion percentages and storing snapshot states.
      - Clears snapshot upon completion or explicit abandonment.
    * **DSA & Problem Solving Sheets Sync (`sheet/page.tsx`, `useSheetStore.ts`)**:
      - Automatically saves snapshot when opening any sheet or checking/unchecking problems, recording solved/total item ratio, current topic name, and completion percent.
      - Clears snapshot if the roadmap is deleted.
    * **AI Interview Prep Tools Sync (`prep/page.tsx`, `griller-tab.tsx`, `war-room-tab.tsx`)**:
      - Wrapped `InterviewPrepPage` with Suspense and URL query param synchronization (`/prep?tab=griller`, `/prep?tab=war-room`).
      - In `GrillerTab`: tracks active project defense turns (e.g., Turn 2/5 against Staff Engineer persona), providing instant 1-click continuation. Clears on round reset.
      - In `WarRoomTab`: captures company dossier generation and role briefing readiness.
    * **Home Page UI (`components/features/dashboard/resume-sessions-hub.tsx`, `app/(dashboard)/dashboard/page.tsx`)**:
      - Placed the high-impact **Resume Where You Left Off** hub directly beneath the Hero Greeting Banner.
      - Features responsive 1-3 column cards with custom gradient badges, animated progress bars, relative activity timestamps, and direct "Resume Exam →", "Continue Sheet →", and "Resume Defense →" CTA buttons.
      - Includes individual dismiss buttons (`✕`) per card.
      - If no active sessions are in progress, renders a compact 1-click quick-launch bar to kickstart DSA Roadmaps, AI Exam Sim, or Project Defense drills.
    * **De-Branding Polish**:
      - Replaced residual Capgemini copy in dashboard local focus tasks, suggestions, and metric cards with "AI-Assisted Assessment".
    * **Production Build Validation**:
      - Verified with `npm run build`: Exit code 0, 0 TypeScript errors, all 35+ routes compiled cleanly.
- **2026-10-07 (Phase 26 Complete — 150-Problem Capgemini DSA Bank, Anti-Repetition Randomizer & Question Browser)**:
  - **User Requests Addressed**:
    * "in ai assisted coding feature problems arent comming randomly and mostly come same ones two three problems can you fix that"
    * "i have attached the Capgemini_DSA_Problems_New.xlsx new sheet which contains most of the problems. i want you to add all the problems from this sheet into ai assisted coding problems feature"
    * "also remove all the pre loaded sheets from there put only this one Capgemini_DSA_Problems_New.xlsx"
  - **Identified Root Causes**:
    1. Problem Bank Limitation: Only 29 problems from an older practice sheet were previously loaded into `lib/assessment-problems.ts`.
    2. Pseudo-Random Collisions: `getRandomProblem()` used pure random index selection with replacement without checking user history, repeatedly serving the same 2-3 questions.
    3. Active Session Hijacking: Starting tests without superseding existing unfinished active sessions in MongoDB caused `AssessmentPage` to endlessly reload the same problem across page visits.
    4. Outdated Pre-Loaded Sheets: Templates and lobby metrics were pinned to hardcoded 29-problem categories rather than the comprehensive 150-question syllabus.
  - **Implementations**:
    * **Full 150-Problem Catalog Generation (`lib/assessment-problems.ts` & `scripts/build-assessment-problems.js`)**:
      - Parsed all 150 problems from `Capgemini_DSA_Problems_New.xlsx` spanning 10 algorithmic tracks: Dynamic Programming (35), Arrays (28), Trees & BST (25), Graphs (22), Sliding Window (17), Strings (9), Mathematics (9), Linked Lists (3), Stack & Queue (2).
      - Populated complete metadata for every problem: Title, Category, Difficulty (Easy: 47, Medium: 94, Hard: 9), Tags, Problem Links, Input/Output formats, Constraints, Test Examples, Edge Cases, Time/Space complexities, Approach Hints, and Realistic Seeded Defects.
    * **Anti-Repetition Random Problem Dispatcher (`app/api/prep/assessment/route.ts` & `lib/assessment-problems.ts`)**:
      - Re-architected `getRandomProblem(excludeProblemIds)`: Queries candidate's historical attempts from `getUserAssessmentSessions` and filters them out, guaranteeing true rotation across all 150 problems without repeating recent questions.
      - Automatically marks any existing `ACTIVE` session for the candidate as superseded/abandoned when initiating a new test, completely eliminating the stale session restoration loop.
    * **Assessment Lobby Question Bank Explorer (`components/features/assessment/assessment-lobby.tsx`)**:
      - Updated Curated DSA Problems badge to reflect the complete 150-problem dataset.
      - Updated Categorical Breakdown cards across 8 consolidated topic tracks.
      - Built an interactive **Question Bank Browser**: live search by problem title or tags, topic filter chips (ALL, DP, Arrays, Trees, Graphs, Sliding Window, Strings, Math, etc.), difficulty filter chips (ALL, Easy, Medium, Hard), problem complexity tags, and direct 1-click **"Practice"** launch button per question.
      - Added **"Abandon & Roll New Random"** action to the in-progress session banner to seamlessly allow candidates to break out of an active test and immediately draw a fresh unattempted question.
    * **Dedicated Sheet Template Unification (`lib/sheet-templates.ts` & `scripts/build-capgemini-sheet-template.js`)**:
    * **Purge of Legacy Curated Sheets from DB & Templates (`lib/sheets-db.ts`, `app/api/sheets/templates/route.ts`, `app/(dashboard)/prep/problem-solving/page.tsx`)**:
      - Executed database migration completely deleting legacy templates (`dsa`, `os`, `cn`, `dbms`, `system-design`) and stale 29-problem sheets from MongoDB `sheets` and `sheet_items` collections.
      - Seeded the official 150-problem `capgemini-dsa` template into MongoDB across 10 topics.
      - Replaced hardcoded legacy templates in Problem Solving Prep UI with only the unified Capgemini 150-problem roadmap.
    * **Default Roadmap Auto-Provisioning & Normalization (`lib/sheets-db.ts`, `app/api/sheets/route.ts`, `app/api/auth/signup/route.ts`)**:
      - Built `ensureUserDefaultSheets`: Automatically provisions the official 150-problem Capgemini DSA sheet into a user's personal roadmap upon account registration and on API sheet access if not present.
      - Migrated MongoDB: All existing users (including admin/demo/Kunal) now have the official 150-problem Capgemini DSA roadmap in their personal workspace.
      - Normalized existing sheet names and preserved user progress records.
    * **Guest User Auth Interception & Auto Pop-Up Modal (`app/(dashboard)/prep/problem-solving/page.tsx`, `app/(dashboard)/prep/problem-solving/[id]/page.tsx`)**:
      - When an unauthenticated / guest user clicks on any roadmap card, "Clone Roadmap", "New Custom Sheet", or "Import Excel / CSV", the system intercepts the click and directly triggers the `AuthModal` popup prompting login or registration.
      - Integrated an ambient Guest Mode notice banner on `/prep/problem-solving` highlighting the roadmap preview and 1-click auth modal trigger.
      - Built an Authentication Required lock gate card on `/prep/problem-solving/[id]` with direct 1-click modal invocation and auto-popup triggering on page mount for guests.
    * **Hook Stability & Safe Props Normalization (`components/features/auth/auth-modal.tsx`, `app/(dashboard)/prep/problem-solving/[id]/page.tsx`)**:
      - Resolved `TypeError: Cannot read properties of null (reading 'useContext')` caused by unmemoized `openAuthModal`/`closeAuthModal` functions triggering an infinite `useEffect` render loop.
      - Wrapped callbacks in `useCallback` and context value in `useMemo` in `AuthModalProvider`.
      - Added fallback defaults in `useAuthModal()` to prevent unhandled context throws.
      - Added `hasPromptedRef` in `SheetDetailPage` so guest modal triggers cleanly once without re-trigger cascades.
      - Added page props `{ params }` typing and safe fallbacks for `params?.id` to prevent null-reading during SSR.
- **2026-10-07 (Phase 20 Complete — Google OAuth Integration, Anti-Token Abuse Shield & Dynamic Feature Flag System)**:
  - **User Problem Addressed**:
    * Increasing server load and bot vulnerability: Unverified guest users and scripts could register throwaway accounts using arbitrary emails, rapidly draining Groq AI token limits and exhausting MongoDB collections.
    * Requirement to mandate verified Google accounts for standard users while preserving existing account data, keeping current administrators logged in, and providing a dynamic admin panel feature flag to toggle password authentication on or off at will.
  - **Architecture & Security Implementations**:
    1. **Google OAuth 2.0 Integration (`lib/google-auth.ts`, `app/api/auth/google/route.ts`, `app/api/auth/google/callback/route.ts`)**:
       - Built standards-compliant Google OAuth 2.0 flow using `googleapis` with scopes: `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
       - Security Guard: Strictly mandates `verified_email === true` from Google's userinfo API. Reject unverified Google emails to eliminate spoofed accounts.
       - Zero-Data-Loss User Upsert: When a user logs in with Google, matches against MongoDB `users` by normalized email. Re-uses the existing MongoDB `_id` and keeps all user opportunities, CVs, sheets, notes, assessments, and AI usage 100% intact. Updates `googleId`, `emailVerified: true`, `authProvider: "google"`.
       - For brand new users, provisions default 150-problem Capgemini DSA study sheets via `ensureUserDefaultSheets`.
       - Issues standard `auth-token` httpOnly JWT cookie (HS256 via `signToken`) matching existing session architecture.
    2. **Anti-Token Abuse Shield & Feature Flag System (`lib/auth-settings.ts`, `app/api/auth/settings/route.ts`, `app/api/admin/system/auth-settings/route.ts`)**:
       - Implemented centralized auth settings with 15-second in-memory TTL cache and MongoDB `system_settings` persistence (`enablePasswordAuth: boolean`, default `false`).
       - Backend API Protection: `POST /api/auth/signup` enforces a hard HTTP 403 block when password auth is disabled ("Password signup is temporarily disabled to prevent abuse. Please sign in or register using your verified Google account."). Eliminates direct API script bypass.
       - Admin Safety Net: Current administrators (determined by `ADMIN_EMAILS` env or `user.role === "admin"`) can always sign in using their credentials even when password auth is disabled for standard visitors.
       - Existing sessions are never invalidated; current admins remain logged in with zero disruption.
    3. **UI Modernization & Feature Flag Controls**:
       - **Google Sign-In Button (`components/features/auth/google-sign-in-button.tsx`)**: High-aesthetic component with official Google multi-color SVG branding, hover lifts, and loading state.
       - **Login Page (`app/(auth)/login/page.tsx`)**: Google Sign-In button front and center. When password auth is OFF, shows verified account shield badge. When ON, shows hybrid view with divider and email/password form.
       - **Signup Page (`app/(auth)/signup/page.tsx`)**: When password auth is OFF, shows 1-click Google Sign-up with benefit highlights. When ON, displays full registration fields alongside Google.
       - **Auth Modal (`components/features/auth/auth-modal.tsx`)**: Embedded Google Sign-in button for in-session gatekeeper popups.
       - **Admin Control Center (`app/(dashboard)/admin/page.tsx`)**: Dedicated full-width "Authentication Feature Flag & Token Abuse Shield" card in Tab 3 (System & AI Settings) with live toggle switch, status pills, and audit trail.
       - **Dedicated Administrator Sign-In Portal (`app/(auth)/admin/login/page.tsx` & `/admin-login`)**: Dedicated high-security gateway specifically for system administrators to authenticate with email & password. Validates administrator privileges before granting entry directly to `/admin`. Standard visitors cannot use it.
       - **Discreet Footer Link (`components/features/landing/landing-footer.tsx`)**: Removed prominent admin badges from the resources column and placed a subtle, understated `Admin Access` link (`text-[11px] text-slate-400/40`) in the bottom legal/meta row—accessible to administrators without catching the eye of ordinary visitors.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-08 (Phase 21 Complete — AI-Assisted Assessment Enhancements, Admin Control Suite, Global Broadcast System & User Feedback)**:
  - **User Requirements Delivered**:
    1. **AI-Assisted Coding (Candidate Experience)**:
       - **Problem Selection**: Candidates can either launch randomized assessments or pick any specific problem directly from the DSA Sheet with search, difficulty filtering, and 1-click launch.
       - **Persistent Stopwatch & Pause State**: Timer elapsed state (`timeSpentSeconds`) is maintained in the MongoDB database and synced every 15s. The timer only pauses when explicitly requested, never resetting upon page reloads, tab switches, or test resumes. Added stopwatch time limit selection (15m, 30m, 45m, 60m).
       - **Strict Token Budget & Failure Rule**: Enforced a per-assessment token budget (default 2,000 tokens, or admin-configured per user). If the candidate exceeds the chosen stopwatch time or exhausts tokens without solving the problem, the assessment transitions to `FAILED` with a clear scorecard.
    2. **Admin Control Suite**:
       - **Assessment Oversight & Transcripts**: Admin dashboard tab (`assessments`) displaying full candidate assessment metrics (attempts, solved count, failed count, tokens consumed) with drill-down transcripts showing turn-by-turn candidate prompts, code snapshots, and AI evaluator replies.
       - **Per-User Assessment Token Limit**: Admin can view and configure each user's `assessmentTokenLimit` directly in the User Management modal.
       - **Global & Targeted Broadcast System**: Admin can dispatch broadcast messages either globally (to all users) or targeted to a specific candidate (`broadcasts` tab).
       - **Universal Screen-Pop Modal (`components/layout/broadcast-banner-modal.tsx`)**: Broadcasts pop up on the user's screen regardless of what page they are browsing, with 1-click dismissal so they can continue working seamlessly.
    3. **User Feedback & Suggestions Engine**:
       - **Dashboard Feedback & Suggestions Card (`components/features/dashboard/dashboard-feedback-widget.tsx`)**: Dedicated widget on `/dashboard` allowing users to rate their experience (1-5 stars), toggle between General Feedback and Feature Suggestions, choose a category, and submit notes.
       - **Automatic Visit-Based Feedback Prompt (`components/features/feedback/feedback-auto-prompt.tsx`)**: Automatically prompts candidates after 2-3 visits to the website with a rating dialog.
       - **Admin Feedback Review Hub (`components/features/admin/admin-feedback-tab.tsx`)**: Dedicated tab in the Admin Control Center for reviewing, filtering, and deleting user feedbacks and feature suggestions.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-08 (Phase 22 Complete — Dashboard Global Broadcast Retention & Personal Admin Message Reminders)**:
  - **User Requirements Delivered**:
    1. **Persistent Dashboard Visibility for Global Broadcasts**:
       - Created `GET /api/broadcasts/global` returning active platform-wide broadcasts regardless of popup dismissal.
       - Built `DashboardBroadcastBanner` (`components/features/dashboard/dashboard-broadcast-banner.tsx`) mounted at the top of `/dashboard`. Even after dismissing the popup alert, global broadcasts remain visible on the Dashboard with expand/collapse and "View in popup dialog" options.
    2. **Personal Admin Message Notification & Inactivity Reminders**:
       - Created `GET /api/broadcasts/personal` to fetch targeted admin messages for the authenticated candidate.
       - Integrated direct personal message notifications in `Navbar` (`components/layout/navbar.tsx`):
         * Notification Bell icon displays a pulsating violet alert badge when a direct message exists.
         * Top of the `NotificationDropdown` displays a prominent "Direct Message from Admin" card with 1-click trigger to open the message dialog box.
       - Built `PersonalBroadcastReminder` (`components/layout/personal-broadcast-reminder.tsx`):
         * Floating reminder toast/card slides in if the user was inactive or opened the website late, reminding them of unread direct messages from the administrator.
         * 1-click "Open Message Dialog" button launches `BroadcastBannerModal` directly.
    3. **Admin Reping & Resend Dispatch Engine**:
       - Created `POST /api/admin/broadcasts/[id]` to reping/resend any broadcast message.
       - Clears `dismissedBy: []`, updates `createdAt: new Date()`, and increments `repingCount` so the modal alert immediately pops up again on the candidate's screen.
       - Added **"Resend / Reping"** and **"Copy into Composer"** action buttons on broadcast cards in `AdminBroadcastsTab` (`components/features/admin/admin-broadcasts-tab.tsx`).
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-08 (Phase 23 Complete — Assessment Token Attribution Fix & Recalibration)**:
  - **Issue Investigated**:
    * Candidates were being charged ~2,006+ tokens on their very first prompt (e.g. typing "hi"), causing immediate test failure with `TOKEN_LIMIT_EXCEEDED`.
    * Root Cause: `evaluatorResult.tokensUsed` was reading Groq's `completion.usage.total_tokens`, which included the platform's internal hidden 1,800+ token evaluator system instructions + few-shot schema rules. Furthermore, even Groq's raw `completion_tokens` (~330 tokens) included internal JSON protocol keys (`missingRequirements`, `scorecard`, `seededDefect`, etc.) that are invisible to the candidate.
  - **Resolution Delivered**:
    * Recalibrated token consumption in `lib/assessment-engine.ts` and `app/api/prep/assessment/route.ts`:
      - Candidate is billed strictly for: `Candidate Input Tokens` (`Math.max(1, Math.ceil(userInput.length / 4))`) + `AI Assistant Visible Response Tokens` (`Math.max(15, Math.ceil((aiMessage.length + generatedCode.length) / 4))`).
      - All internal platform system prompts and invisible JSON evaluation schema keys are completely excluded.
      - Typing "hi" or "hii" now costs only **~34–42 tokens** instead of 2,006+ tokens, leaving >1,950 tokens in the candidate's budget.
    * Recalibrated all existing test sessions across the MongoDB database back to accurate token counts and restored falsely failed sessions back to `status: ACTIVE`.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-08 (Phase 24 Complete — Global Assessment Token Limit Configuration in Admin Panel)**:
  - **User Requirements Delivered**:
    1. **Centralized Assessment Settings Architecture (`lib/assessment-settings.ts`)**:
       - Centralized configuration manager persisting to MongoDB `system_settings` collection under key `assessment_global_settings`.
       - Built-in 15-second in-memory TTL cache (`CACHE_TTL_MS`) to protect the database under high concurrency.
       - Bounds enforcement: 500 to 50,000 tokens (default: 2,000 tokens).
    2. **Dedicated Admin API Endpoints**:
       - `GET /api/admin/system/assessment-settings`: Returns active global token limit, default time limit, and modification audit metadata.
       - `POST /api/admin/system/assessment-settings`: Validates and saves updated global assessment settings.
       - `GET & POST /api/admin/assessments`: Integrated global settings directly into the assessments overview payload and added direct POST update handler.
    3. **Universal Session & User Fallback Integration**:
       - `app/api/prep/assessment/route.ts`: Newly initiated assessment sessions query `getAssessmentGlobalSettings().globalTokenLimit` as baseline, respecting individual candidate overrides if configured.
       - `app/api/admin/users/route.ts`: Candidate listing and user registration fallback dynamically to the global token limit.
    4. **Dual-Tab Admin Control Center UI**:
       - **Assessments Tab (`components/features/admin/admin-assessments-tab.tsx`)**: Prominent top Aurora card "Global Assessment Token Budget" with preset chips (1,000, 1,500, 2,000, 3,000, 5,000 tokens), custom number input, and instant React Query mutation with toast notification.
       - **System & AI Settings Tab (`app/(dashboard)/admin/page.tsx`)**: Dedicated full-width card "AI-Assisted Assessment Global Token Limit" alongside the authentication shield and quota controls.
       - **Add/Edit User Modals**: Dynamically displays the active global limit in placeholders and helper hints.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-08 (Phase 25 Complete — Token Accounting Mode Toggle & Capgemini Alignment)**:
  - **User Requirements Delivered**:
    1. **Dual Token Accounting Modes (`tokenAccountingMode: "PROMPT_ONLY" | "COMBINED"`)**:
       - **Candidate Prompts Only (Default & Capgemini-Aligned)**: Charges candidates strictly for their typed prompt input (`Math.max(1, Math.ceil(userInput.length / 4))`). Typing "hi" costs literally **1 token**, allowing candidates to write ~1,500 words of prompts without being penalized for the AI assistant's lengthy explanations or code output.
       - **Combined Mode**: Charges candidate prompt tokens plus visible AI assistant response text and code snippets.
    2. **Admin Panel Interactive Toggle**:
       - Mounted segmented mode toggle buttons in both **Assessments Tab** (`components/features/admin/admin-assessments-tab.tsx`) and **System & AI Settings Tab** (`app/(dashboard)/admin/page.tsx`).
       - Admins can switch between "Candidate Prompts Only" and "Combined" in 1 click with instantaneous feedback and toast confirmation.
    3. **Database Recalibration**:
       - Configured MongoDB `system_settings` to default to `tokenAccountingMode: "PROMPT_ONLY"`.
       - Recalibrated all active candidate sessions in `assessment_sessions` so greetings like "hi" or "hii" reflect their true 1-token cost.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-14 (Phase 26 Complete — Sheets Feature Structural Redesign & Zero-Page-Scroll Architecture)**:
  - **User Requirements Delivered**:
    1. **Structural Redesign & Aesthetic Overhaul**:
       - Completely redesigned the Problem Solving Sheets experience (`/prep/problem-solving` and `/prep/problem-solving/[id]`) from a generic, stretched-out list into a high-density, ultra-responsive engineering cockpit.
       - Upgraded Overview Hub (`app/(dashboard)/prep/problem-solving/page.tsx`) with a Command Deck Hero, 3 connected Intelligence HUD panels (Velocity Gauge, Curriculum Coverage, Focus Spotlight), category filter pills, real-time search, and a layout switcher (Grid cards with topic clouds vs Compact list).
       - Redesigned `ItemRow` (`components/features/sheets/item-row.tsx`) with branded platform badges (LeetCode, GFG, Codeforces, HackerRank), interactive celebratory checkbox, bookmark star, quick resource dock, and slide-down technical scratchpad with quick-insert tags (`O(N)`, `Monotonic Stack`, `Two Pointers`).
       - Redesigned `TopicAccordion` (`components/features/sheets/topic-accordion.tsx`) with mastery indicators, topic difficulty distributions, and inline problem add drawer.
       - Redesigned `NewSheetPage` (`app/(dashboard)/prep/problem-solving/new/page.tsx`) with category chips and one-click topic presets.
    2. **Zero-Page-Scroll Viewport Architecture (`/prep/problem-solving/[id]`)**:
       - Solved page-scroll fatigue where sheets required endless scrolling down and up across 150+ problems:
         * Fitted layout to fixed viewport (`h-[calc(100vh-6.25rem)] overflow-hidden flex flex-col`) eliminating window scrolling completely.
         * **Docked Top Command Bar**: Pinned breadcrumbs, sheet title, live mastery percentage, Easy/Medium/Hard tri-split counters, problem search omnibar, difficulty filters, and global actions.
         * **Instant Horizontal Topic Navigation Ribbon**: Scrollable pill track at the top displaying all topics with live completion counts (`done/total`); clicking any pill instantly switches topics in milliseconds with 0 scroll.
         * **Fast Click-to-Switch Topic Rail**: Collapsible left sidebar (`w-72`) displaying syllabus topics, live completion badges, and topic search.
         * **Independent Problem Viewport (`flex-1 overflow-y-auto`)**: Problems scroll internally without shifting the page header or navigation controls.
         * **Multi-View Engine**: Focus Topic View (default zero-scroll view), All Topics Accordions, Linear Spreadsheet Data Table, and Practice Kanban Board (`To-Do`, `Revisit ⭐`, `Mastered ✓`).
         * **Lightning-Fast Keyboard Shortcuts**: Press `N` to automatically jump to the next unsolved problem, `[` and `]` to cycle topics, and `/` to focus the search bar.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors, 0 warnings in sheets).
- **2026-10-15 (Phase 20 Complete — Day Planner: Complete User Time Freedom: Selecting, Appending, Reducing & Holding Time)**:
  - **User Problem Addressed**:
    * Candidates need complete autonomy over time allocation. When setting available focus hours (e.g. 4 hours for 2 subjects), candidates want each subject session to be configurable (e.g. 2-hour blocks each) while also taking dedicated held breaks in-between without rigid algorithmic splits.
  - **Architectural & Type Upgrades (`types/planner.ts` & `app/api/planner/today/route.ts`)**:
    * Added `sessionDurationMinutes`, `breakHoldingMinutes`, and `breakMode` (`"fit_inside" | "extend_window"`) to `GeneratePlannerRequest` and `DayPlan`.
    * Added `isLocked` (held fixed slot immune to auto-ripples) and `isHeld` (temporarily paused task) to `PlannerTask`.
    * Persisted user duration preferences and break modes in MongoDB `daily_plans`.
  - **Intake & Architecture Blueprint Engine (`components/features/planner/planner-intake.tsx`)**:
    * **Available Time Slider with Quick Presets**: Quick buttons (`2h`, `3h`, `4h`, `6h`) + stepper buttons (`-30m`, `+30m`).
    * **Session Duration Freedom ("Selecting Time")**: Presets for `Auto (AI)`, `45m (Sprint)`, `1h (60m)`, `1.5h (90m)`, and `2h (120m)` plus custom minute stepper.
    * **Held Break & Buffer Management ("Holding Time")**: Break presets for `None (0m)`, `10m Quick`, `15m Standard`, `30m Deep Break`, `45m Meal/Walk`, and custom minutes.
    * **Break Accounting Mode Toggle**: Supports `Extend Window` (4h pure study + 30m held break = 4h 30m total span) vs `Fit Inside` (4h window includes held break).
    * **Interactive Time Architecture Visualizer**: Live segmented ribbon displaying computed blocks (e.g., `[ Subject 1 (2h 00m) ] [ ☕ Held Break (30m) ] [ Subject 2 (2h 00m) ]`), start/end timestamps, and pure focus vs held break totals.
  - **AI & Intelligent Fallback Engine (`app/api/planner/generate/route.ts`)**:
    * Structured Gemini/Groq prompt with explicit user session duration & break holding constraints.
    * Upgraded `generateFallbackOptions` to parse user topics, partition study sessions to exact requested block sizes (e.g. 120m), insert designated held breaks in-between, and compute progressive start/end times.
  - **Active Live Cockpit Control Matrix (`components/features/planner/planner-cockpit.tsx`)**:
    * **Interactive Duration Selector**: Clickable duration pill on every task card opening an inline popover with 15m/30m/45m/60m/90m/120m/custom presets and instant timeline rippling.
    * **Appending Time**: Quick `+15m` and `+30m` buttons on each task row, plus global `+ Append 30m Day` in the cockpit HUD.
    * **Reducing Time**: `-15m` reduction button on task rows with sequential schedule auto-pull.
    * **Holding Time (In-Between Breaks)**: Subtle between-task hover divider providing 1-click `+ Hold 15m Break` and `+ Hold 30m Break` buttons between any adjacent sessions.
    * **Slot Locking (`🔒 Lock`) & Session Pausing (`⏸️ Hold`)**: Allows candidates to lock a session's exact time slot or pause it without deleting.
    * **Cockpit HUD Summary**: Displays live Study Focus, Held Breaks, Schedule Span, and a 1-click `Realign from Now` sequential recalculator.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-15 (Phase 21 Complete — Conversational AI Planner: Natural Goal Input, Real-World Global Time Accuracy, Confirmation Deck, AI Todo Modifier Modal & Prompt Persistence Across Reschedules)**:
  - **User Requirements Delivered**:
    1. **Natural Goal Input & Removal of Cluttered Intake Controls**:
       - Removed manual morning/evening energy curves, intensity toggles, and manual hour sliders from the intake view (`components/features/planner/planner-intake.tsx`).
       - Users simply type what they want to accomplish naturally in free-form language (e.g. *"DSA 2 hours, System Design 2 hours, take a break in between"*).
       - Backend extraction engine (`app/api/planner/generate/route.ts`) parses durations, topics, and break requests directly from the user's prompt text.
    2. **Real-World Global Time Accuracy**:
       - Replaced hardcoded default 9:00 AM start times.
       - Captured candidate's exact browser local time (`clientCurrentMinutes` and `clientTimeStr`) and passed to `/api/planner/generate`, `/api/planner/modify`, and `/api/planner/reshuffle`.
       - Anchored task 1 directly to the candidate's real-world current local time (rounded up to the next 5 minutes or exact), ensuring active tasks reflect the true time of day without appearing expired.
    3. **Pre-Launch Time Window Confirmation Deck**:
       - Transformed blueprint selection (`components/features/planner/planner-strategy-cards.tsx`) into a two-part view: Strategy Selector + interactive "Confirm Time Windows" staging deck.
       - Users inspect exact start/end windows for each task, adjust durations with `-15m`, `+15m`, and quick presets (`30m`, `45m`, `1h`, `1.5h`, `2h`), insert in-between breaks, and launch when confirmed.
    4. **Ask AI Todo Modifier Popup Modal**:
       - Created dedicated AI Todo modification endpoint (`app/api/planner/modify/route.ts`) and modal (`components/features/planner/planner-ai-modify-modal.tsx`).
       - Provided inspiration chips, prompt input, structured diff preview with before/after comparisons, and a 1-click "Apply Changes to Todo" action.
       - Wired trigger button prominently into the Cockpit Hero Header (`Sparkles` "Ask AI") and onto individual task rows.
    5. **Prompt Persistence Across Reshuffle & Reschedule**:
       - Active prompts are preserved in `lastPrompt` state in `app/(dashboard)/planner/page.tsx` and passed as `initialPrompt` to `PlannerIntake`, so resetting a plan never wipes the user's input.
       - In `PlannerReshuffleModal` and `PlannerAiModifyModal`, an active goal alert banner displays the user's original prompt, prefilling custom text inputs to maintain continuity.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors).

- **2026-10-15 (Phase 22 Complete — Day Planner Comprehensive UI/UX Redesign: Linear/Raycast Cockpit, Single-Row Task Hierarchy, Unified Time-Window Staging, Ambient Glassmorphism & Zero-Overflow Layout)**:
  - **User Problem Addressed**:
    * The previous Day Planner UI suffered from extreme horizontal overcrowding (13 competing badges and buttons per task row), redundant blueprint walls with messy secondary adjustment decks, and visual clutter that broke on standard desktop viewports.
  - **Architectural & Design Upgrades Delivered**:
    1. **Ambient Glassmorphic Intake Hero (`components/features/planner/planner-intake.tsx`)**:
       - Engineered an ambient gradient aura backdrop (`indigo-500/10` to `violet-500/10` with `backdrop-blur-xl`).
       - Clean, distraction-free prompt composer with responsive character counts and inspirational one-click goal presets.
       - Compact HireCompass context sync dock highlighting active applications, review sheets, and target goals.
    2. **Unified Pre-Launch Confirmation Deck (`components/features/planner/planner-strategy-cards.tsx`)**:
       - Replaced the overwhelming 3-card card walls and separate adjustment deck with a sleek cadence pill switcher (`Balanced Rhythm`, `Focus Sprints`, `Deep Work Blocks`).
       - Added an intuitive visual schedule ribbon showing sequential flow (e.g. `[ DSA (2h) ] ── [ ☕ Break (30m) ] ── [ System Design (2h) ]`).
       - Modern task cards with start/end badges, category tags, fine-grained duration steppers (`-15m / +15m`), and 1-click hover break inserters.
       - High-visibility primary action button: *"Confirm & Launch Cockpit"*.
    3. **Linear/Raycast Single-Row Task Cockpit (`components/features/planner/planner-cockpit.tsx`)**:
       - **Unified Hero Command Bar**: Real-time digital clock with pulsing live indicator, progress percentage bar, session metrics (Focus, Breaks, Total Span), and primary actions (`Ask AI`, `Reshuffle`, `Reset`).
       - **Zero-Overflow Row Architecture**: Eliminated the 13 competing horizontal buttons. Each task is now a clean single row:
         * Left: Completion checkbox, category color dot, start/end time badge, and task title.
         * Right: Interactive duration chip (click to open quick preset popover), 1-click play/pause timer widget, quick "Ask AI" button, and a unified `MoreHorizontal` (`•••`) menu.
       - **Contextual Popover (`•••`)**: Cleanly houses secondary actions (Zen Mode, Lock Slot, Put on Hold, Interview Drill, Delete Task) with global outside-click dismiss.
       - **Rest & Break Dividers**: Subtle between-task hover divider allowing instant 15m/30m break injection.
    4. **Polished AI Todo Modifier Modal (`components/features/planner/planner-ai-modify-modal.tsx`)**:
       - Dark/light mode glassmorphic modal with structured diff preview, emerald badges for additions, and 1-click apply.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors across all planner components).

- **2026-10-15 (Phase 23 Complete — Day Planner Confirmation Deck: Drag-and-Drop Task Reordering with Auto-Timeline Cascading)**:
  - **User Problem Addressed**:
    * On Step 2 ("Confirm Time Windows" page), candidates wanted the ability to intuitively reorganize the order of proposed tasks before launching the live cockpit, without having to re-prompt the AI or edit times manually.
  - **Implementation (`components/features/planner/planner-strategy-cards.tsx`)**:
    * Integrated `@dnd-kit/core`, `@dnd-kit/sortable`, and `@dnd-kit/utilities` into the confirmation deck.
    * Added dedicated `GripVertical` drag handles with `cursor-grab active:cursor-grabbing` touch-friendly handles to each sortable task card.
    * Configured `PointerSensor` with a 4px distance activation constraint to prevent accidental dragging during `-15m` / `+15m` duration tweaks or break additions.
    * Implemented `handleDragEnd` using `arrayMove` and hooked it directly into `recalculateTimeline()`, instantly cascading start/end time windows in the new order.
    * Maintained live synchronization with the flow timeline ribbon and confirmation summary totals.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).

- **2026-12-11 (Sweety AI Copilot Upgrade — Persona Calibration, Multi-Round Tools & Context-Aware UI)**:
  - **Communication & Agentic Upgrades (`app/api/agent/chat/route.ts`)**:
    * Rewrote `buildSystemPrompt` with anti-repetition rules, concise response formatting, high-stakes confirmation gates (preview before `send_hr_email` / `draft_followup_email` send, target verification before `delete_opportunity`), and emotional calibration (fiercely protective mode during burnout/discouragement while preserving sharp wit for routine tasks).
    * Added dual persona support (`feisty` vs `direct` mode), strict zero-emoji enforcement across hardcoded responses and `get_outreach_stats`, local client time awareness, and active dashboard route awareness.
    * Fixed the multi-round tool execution loop (`MAX_TOOL_ROUNDS = 3`, allowing intermediate `auto` tool chaining instead of breaking after 1 round) and added an explicit allowlist-validated `navigate` tool to `TOOLS`.
  - **UI & Responsiveness (`components/features/agent/agent-chat.tsx`)**:
    * Added a `Feisty` / `Direct` mode toggle in the chat header (persisted in `localStorage` under `sweety_persona_mode`), updated hardcoded clear/error/guest-barrier copy, and introduced route- and time-aware greetings, mount popups, and suggestion chips.
    * Upgraded `renderMarkdown` to fix dark-mode bold contrast (`dark:text-white`) and safely render inline code, bullet lists, internal route links, and external links.
    * Added `Escape`-to-close, auto-growing textarea input, complete tool icon/summary coverage in `ActionCard`, and client timezone/path payload injection.
  - **Verification**:
    * `npx tsc --noEmit`: Clean (0 errors).
    * `npm run lint`: Clean (0 errors; only pre-existing `<img>` warning in `agent-chat.tsx`).



