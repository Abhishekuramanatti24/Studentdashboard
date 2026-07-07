# Student Learning Dashboard

A full-stack learning dashboard built with **React (Vite) + Tailwind CSS** on the frontend
and **Node.js + Express** on the backend, using JSON files for data storage and JWT for
authentication.

This project is being built **step by step**. Each step is completed and verified before
the next one begins.

---

## ✅ Step 1 — Project Setup (COMPLETE)

### What was built

**Backend (`/server`)**
- Express app scaffolded with a clean separation between `app.js` (Express config) and
  `server.js` (process entry point) — this makes the app testable later.
- Folder structure created: `controllers`, `routes`, `middleware`, `services`, `data`,
  `config`, `utils`.
- `config/config.js` centralizes all environment variable access.
- `.env` / `.env.example` created with `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`.
- Global middleware wired up: `cors`, `express.json`, `morgan` (dev logging).
- `GET /api/health` route added and verified (returns 200 with a JSON payload).
- Centralized error handling: `middleware/errorHandler.js` exports:
  - `asyncHandler` — wraps async controllers so you never write try/catch boilerplate again.
  - `notFound` — 404 handler for unmatched routes.
  - `errorHandler` — final error formatter, understands JWT errors (`TokenExpiredError`,
    `JsonWebTokenError`) and returns friendly messages.
- `utils/apiResponse.js` — `ApiError` class + `success`/`error` helpers for consistent
  JSON response shapes across every endpoint we build going forward.

**Note on dependencies:** the spec asked for `bcrypt`, but this environment doesn't have
native build tools readily available for it, so I installed **`bcryptjs`** instead — it's
a pure-JS, drop-in-compatible replacement with the identical API (`hash`, `compare`, etc.),
so nothing about the authentication design changes.

**Frontend (`/client`)**
- Scaffolded with Vite's official `react` template.
- Installed: `react-router-dom`, `axios`, `react-hook-form`, `react-icons`.
- Installed **Tailwind CSS v4** using the official `@tailwindcss/vite` plugin (v4 no longer
  uses a `tailwind.config.js` + `postcss.config.js` pair — theme tokens are defined directly
  in CSS via `@theme`, which is what `src/index.css` does).
- Defined a medical/clinical color palette (`brand` = teal, `accent` = sky blue) as CSS
  theme tokens, so components can use classes like `bg-brand-600` or `text-accent-500`.
- Folder structure created: `components`, `layouts`, `pages`, `routes`, `services`, `hooks`,
  `context`, `utils`.
- `main.jsx` wraps the app in `BrowserRouter`.
- Dev proxy configured in `vite.config.js` so frontend calls to `/api/*` are forwarded to
  `http://localhost:5000` during development — no CORS headaches, no hardcoded base URLs.
- Verified: `npm run build` succeeds, `npm run dev` serves on port 5173 with HTTP 200.

### Folder structure so far

```
student-learning-dashboard/
├── server/
│   ├── config/
│   │   └── config.js
│   ├── controllers/        (empty — next step)
│   ├── routes/             (empty — next step)
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── services/           (empty — next step)
│   ├── data/               (empty — JSON "database" files go here)
│   ├── utils/
│   │   └── apiResponse.js
│   ├── app.js
│   ├── server.js
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
└── client/
    ├── src/
    │   ├── assets/
    │   ├── components/     (empty — next step)
    │   ├── layouts/        (empty)
    │   ├── pages/           (empty)
    │   ├── routes/          (empty)
    │   ├── services/        (empty — Axios instance goes here)
    │   ├── hooks/           (empty)
    │   ├── context/         (empty — AuthContext goes here)
    │   ├── App.jsx          (placeholder, verifies pipeline)
    │   ├── main.jsx
    │   └── index.css        (Tailwind + medical theme tokens)
    ├── vite.config.js
    ├── .gitignore
    └── package.json
```

### How to run what exists so far

**Backend**
```bash
cd server
npm install
npm run dev        # requires nodemon (installed as devDependency)
# or: npm start
```
Visit `http://localhost:5000/api/health` — should return a JSON success message.

**Frontend**
```bash
cd client
npm install
npm run dev
```
Visit `http://localhost:5173` — should show the placeholder "Student Learning Dashboard"
scaffold confirmation screen.

---

## ✅ Step 2 — Authentication Module (COMPLETE)

### Demo credentials

| Email | Password |
|---|---|
| ananya.sharma@student.edu | Student@123 |
| rohan.mehta@student.edu | Student@456 |
| priya.nair@student.edu | Student@789 |

### What was built

**Backend**
- `data/students.json` — seed data, passwords hashed with `bcryptjs` (10 salt rounds).
- `utils/jsonDb.js` — shared `readJson`/`writeJson` helper for all JSON-backed modules.
- `services/auth.service.js` — business logic: find-by-email/id, sanitize (strips password
  before sending to client), verify password, generate JWT.
- `middleware/validators/authValidator.js` — validates `email` (required + format) and
  `password` (required) before the request reaches the controller.
- `middleware/auth.middleware.js` — `protect` middleware: reads `Authorization: Bearer <token>`,
  verifies it, attaches `req.user`. Expired/invalid tokens are forwarded to the central error
  handler, which returns friendly messages ("Token Expired", "Unauthorized Access").
- `controllers/auth.controller.js` — thin controllers for `login`, `logout`, `getProfile`,
  wrapped in `asyncHandler` so there's no manual try/catch.
- `routes/auth.routes.js` — `POST /api/login` (public), `POST /api/logout` (protected),
  `GET /api/profile` (protected). Mounted in `app.js`.

**Verified via curl (9 scenarios, all passing):** valid login, wrong password, missing
fields, invalid email format, profile without token, profile with valid token, profile with
invalid token, logout with token, logout without token.

**Frontend**
- `utils/constants.js` / `utils/tokenStorage.js` — storage keys + a helper that puts the
  token in `localStorage` when "Remember Me" is checked, or `sessionStorage` otherwise.
- `services/api.js` — single Axios instance. Request interceptor attaches the JWT
  automatically; response interceptor catches global 401s, clears the session, and fires a
  browser event the AuthContext listens for (so React state updates too, not just storage).
- `services/auth.service.js` — `login`, `logout`, `getProfile` API wrappers.
- `context/AuthContext.jsx` — the auth source of truth: `user`, `isAuthenticated`, `loading`
  (true while checking an existing token on refresh), `login()`, `logout()`.
- `context/ToastContext.jsx` + `components/ToastContainer.jsx` — global toast notifications
  (used for login errors/success, logout confirmation, and reusable for every future step).
- `components/ProtectedRoute.jsx` — redirects to `/login` if not authenticated; shows a
  full-screen loader while the initial session check runs.
- `components/Loader.jsx` — reusable spinner.
- `pages/Login.jsx` — logo placeholder, title, email + password fields (React Hook Form
  validation, inline error messages), show/hide password toggle, Remember Me checkbox,
  Forgot Password link (UI only, shows a toast), submit button with loading state, and a
  server-error banner for 401/400/network failures.
- `pages/Dashboard.jsx` — placeholder page (full dashboard is next step) that proves the
  whole flow works: shows the logged-in student's name/course/semester and a working
  Logout button.
- `pages/NotFound.jsx` — 404 page.
- `routes/AppRoutes.jsx` — `/login` public, `/dashboard` behind `ProtectedRoute`, `/` redirects
  to `/dashboard`, unknown paths hit `NotFound`.
- `App.jsx` — composition root: wraps everything in `ToastProvider` → `AuthProvider` →
  `AppRoutes` + `ToastContainer`.

**Verified:** `npm run build` succeeds with no errors. Full login → profile → logout flow
tested through the actual Vite dev proxy (not just the raw backend), confirming the frontend
and backend talk to each other correctly.

### How to try it

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd client && npm install && npm run dev
```

Visit `http://localhost:5173` → redirects to `/login` → sign in with a demo credential above
→ redirects to `/dashboard` → click Logout → back to `/login`. Try wrong credentials, empty
fields, and refreshing the page while logged in (session should persist and re-hydrate).

---

## ✅ Step 3 — Dashboard Module (COMPLETE)

### What was built

**Backend**
- `data/subjects.json` — global subject catalog (Anatomy, Physiology, Biochemistry,
  Microbiology), each with a `progressByStudent` map so per-student progress lives
  alongside the subject rather than needing a join. This same file will power the
  Subject Module (next step) — `GET /api/subjects` and `/api/subjects/:id`.
- `data/assignments.json` / `data/quizScores.json` — seeded, keyed by `studentId`.
- `data/dashboard.json` — per-student aggregate snapshot: `continueLearning` pointer
  (which subject/chapter/topic they were last on), `overallProgress`, and `quickStats`.
- `services/dashboard.service.js` — assembles the full dashboard payload:
  - `getRecentSubjects` — merges the subject catalog with the student's progress, sorted
    by progress descending.
  - `getUpcomingAssignments` — filters to `status: pending` for this student, sorted by
    nearest due date, capped at 4.
  - `getRecentQuizScores` — filters to this student, sorted by most recent date, capped at 4.
  - `getDashboardData` — combines all of the above plus the summary record into one object.
- `controllers/dashboard.controller.js` + `routes/dashboard.routes.js` — `GET /api/dashboard`,
  protected by the same `protect` JWT middleware from Step 2.

**Verified via curl:** dashboard rejected without a token; with a token, returns the fully
assembled payload; confirmed two different students (Ananya, Rohan) get correctly distinct
data — proving the per-student filtering actually works, not just returning the same JSON
for everyone.

**Frontend**
- `services/dashboard.service.js` — calls `GET /api/dashboard`.
- `components/ProgressBar.jsx` — reusable bar, color shifts amber → teal → green as percent
  climbs. Will be reused in Chapters/Topics later.
- `components/DashboardCard.jsx` — generic icon + value + label tile (Quick Statistics grid).
- `components/ProgressCard.jsx` — circular SVG progress ring for Overall Progress, with a
  topics/chapters/subjects breakdown alongside it.
- `components/SubjectCard.jsx` — subject tile with color-coded icon, progress bar, and a
  Continue button. Built now but designed for reuse on the full Subjects page next step.
- `components/ContinueLearningCard.jsx` — gradient hero card showing the in-progress topic
  with a resume button.
- `components/AssignmentItem.jsx` — list row with due date, flags anything due within 2 days
  in red.
- `components/QuizScoreItem.jsx` — list row with a color-coded score badge (green/teal/amber/red
  based on percentage).
- `pages/Dashboard.jsx` — replaced the Step 2 placeholder with the real thing: welcome banner,
  Continue Learning + Overall Progress side-by-side, Quick Statistics grid, Recent Subjects
  grid, and Upcoming Assignments + Recent Quiz Scores side-by-side. Fetches on mount, shows a
  full-screen loader while fetching, and a graceful error banner if the request fails.

**Note:** Subjects/Chapters/Topics/Learning Unit pages don't exist yet (they're the next
steps), so the "Continue" and "Resume Topic" buttons currently show a toast — "Subjects
module is coming in the next step!" — instead of navigating to a page that isn't built. This
avoids shipping dead links; they'll be wired to real navigation once those routes exist.

**Also note:** I did not build the full Navbar/Sidebar modules yet since those are their own
step later in the spec — for now the Dashboard has a minimal top bar with the logo and
Logout button so the page isn't empty at the top.

**Verified:** `npm run build` succeeds. Full stack tested together — logged in as two
different students through the live dev proxy and confirmed the dashboard renders correctly
distinct data for each (different overall progress %, different continue-learning topic,
different assignment/quiz counts).

### How to try it

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd client && npm install && npm run dev
```

Log in with any demo credential from Step 2, and try logging in as different students
(ananya.sharma / rohan.mehta / priya.nair) to see the dashboard change per student.

---

## ✅ Step 4 — Subject Module (COMPLETE)

### What was built

**Backend**
- `services/subject.service.js` — reuses the same `subjects.json` catalog as the Dashboard
  module, so progress data is always consistent between the two:
  - `getAllSubjects(studentId)` — full catalog, each annotated with that student's progress.
  - `getSubjectById(subjectId, studentId)` — single subject, or `null` if it doesn't exist.
- `controllers/subject.controller.js` — `getSubjects`, `getSubjectById` (throws a 404
  `ApiError` when the id doesn't match any subject).
- `routes/subject.routes.js` — `GET /api/subjects`, `GET /api/subjects/:id`, both protected
  by the `protect` JWT middleware. Mounted in `app.js`.

**Verified via curl:** rejected without a token; with a token, `GET /api/subjects` returns
all 4 subjects with this student's progress; `GET /api/subjects/SUB002` returns just that
one; `GET /api/subjects/NONEXISTENT` returns a proper 404 with a clear message.

**Frontend**
- `services/subject.service.js` — `getSubjects()`, `getSubjectById(id)`.
- `layouts/MainLayout.jsx` — **new**: a shared header (logo + Dashboard/Subjects nav links +
  Logout) rendered once via a layout route, instead of being duplicated in every page. This
  also removed the header code that used to live directly inside `Dashboard.jsx`.
- `pages/Subjects.jsx` — grid of all subjects using the existing `SubjectCard` component
  (built back in Step 3), each "Continue" button navigating to `/subjects/:id`.
- `pages/SubjectDetail.jsx` — subject header (name, description, progress bar, chapter
  count) plus a clearly-labeled placeholder where the Chapters list will render once the
  Chapter Module (next step) is built. Handles the "subject not found" case with a 404-style
  message and a link back to `/subjects`.
- `routes/AppRoutes.jsx` — restructured so all authenticated pages nest inside `MainLayout`,
  which itself nests inside `ProtectedRoute`. Added `/subjects` and `/subjects/:id` routes.
- **Dashboard navigation is now real**, not placeholder toasts:
  - "View All" (Recent Subjects) → `/subjects`
  - Each Subject Card's "Continue" → `/subjects/:id`
  - "Resume Topic" (Continue Learning card) → `/subjects/:id` for that topic's subject
    (this will point at the specific topic/learning-unit once that module exists)

**Verified:** `npm run build` succeeds. Full stack tested together through the live dev
proxy — confirmed `/api/subjects`, `/api/subjects/:id`, and all three frontend routes
(`/dashboard`, `/subjects`, `/subjects/SUB001`) return HTTP 200 and correct data.

### How to try it

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd client && npm install && npm run dev
```

Log in, then click "View All" or any subject's "Continue" button on the Dashboard — you'll
land on `/subjects` or `/subjects/:id` respectively, both fully working pages now.

---

## ✅ Step 5 — Chapter Module (COMPLETE)

### What was built

**Backend**
- `data/chapters.json` — 31 chapters across the 4 subjects (8 Anatomy, 10 Physiology, 7
  Biochemistry, 6 Microbiology — matching each subject's `totalChapters`), each with
  `totalTopics`, `estimatedDuration`, and a `progressByStudent` map of `completedTopics`.
- `services/chapter.service.js` — `getChaptersBySubject(subjectId, studentId)`. Progress
  percentage and status (`completed` / `in-progress` / `not-started`) are always **computed**
  from `completedTopics`/`totalTopics`, never stored redundantly — so a chapter can't display
  a progress bar and status badge that disagree with each other.
- `controllers/chapter.controller.js` — validates the subject exists first (via
  `subjectService.getSubjectById`) before returning its chapters, so an unknown subject id
  returns a proper 404 instead of a silently empty list.
- `routes/chapter.routes.js` — `GET /api/subjects/:id/chapters`, protected, mounted in `app.js`.

**Data consistency fix:** while building real chapter-level data, I caught and fixed two
small contradictions in earlier seed data — STU003's Anatomy `completedChapters` said 1 but
no chapter was actually fully finished (fixed to 0), and STU001's Biochemistry
`completedChapters` said 2 but only 1 chapter was actually complete (fixed to 1). I also
updated `dashboard.json`'s `continueLearning` pointers to reference **real** chapter IDs/names
(previously placeholders) and corrected `totalTopics` in `quickStats` from a guessed 120 to
the actual sum across all chapters (151). Flagging this so it's clear the numbers you see now
are internally consistent, not just plausible-looking.

**Verified via curl:** chapters rejected without a token; `GET /api/subjects/SUB001/chapters`
returns all 8 Anatomy chapters with correct progress/status (6 completed, 1 in-progress at
50%, 1 not-started — matching Anatomy's stored 75% subject progress); nonexistent subject
returns a 404; re-checked `/api/dashboard` still returns consistent numbers after the data fix.

**Frontend**
- `services/chapter.service.js` — `getChaptersBySubject(subjectId)`.
- `components/ChapterCard.jsx` — name, description, status badge (color + icon per status),
  progress bar, topics completed count, estimated duration, and a button whose label changes
  with status ("Start" / "Continue" / "Review").
- `pages/SubjectDetail.jsx` — the placeholder is gone. Now fetches the subject and its
  chapters in parallel (`Promise.all`) and renders a responsive grid of `ChapterCard`s.

**Note:** clicking a chapter shows a toast ("Topics for '...' are coming in the next step!")
rather than navigating anywhere, since the Topic Module doesn't exist yet — same
placeholder-honesty pattern used for Dashboard → Subjects before Step 4 existed.

**Verified:** `npm run build` succeeds. Full stack tested together through the live dev
proxy — logged in as Rohan (STU002) and confirmed his Biochemistry chapters render exactly
as designed: 5 completed, "Enzymes and Coenzymes" in-progress at 60%, "Vitamins and Minerals"
not started — consistent with his stored 71% subject-level progress.

### How to try it

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd client && npm install && npm run dev
```

Log in, go to Subjects, click into any subject — you'll see its real chapter list with
accurate progress and status.

---

## ✅ Step 6 — Topic Module (COMPLETE)

### What was built

**Backend**
- `data/topics.json` — **generated programmatically** from `chapters.json` via a one-off
  script (not hand-authored), producing 151 topics across all 31 chapters. For each
  chapter/student pair, the first N topics (in order) are marked complete, where N is that
  chapter's stored `completedTopics` — this makes it mathematically impossible for
  `topics.json` and `chapters.json` to disagree on completion counts. I verified this with a
  script that checks every chapter/student combination: zero mismatches.
- `services/chapter.service.js` — added `getChapterById(chapterId, studentId)`, used to
  validate a chapter exists (and to get its name/subjectId for breadcrumbs) before returning
  its topics.
- `services/topic.service.js` — `getTopicsByChapter(chapterId, studentId)`, mapping each
  topic to `{ id, chapterId, subjectId, name, studyTime, difficulty, completed }`.
- `controllers/topic.controller.js` + `routes/topic.routes.js` — `GET /api/chapters/:id/topics`,
  protected, 404s on an unknown chapter id. Mounted in `app.js`.

**Verified via curl:** topics rejected without a token; `GET /api/chapters/CH007/topics`
returns 6 topics with exactly 3 marked complete — matching CH007's stored `completedTopics: 3`
from Step 5; nonexistent chapter returns a proper 404.

**Frontend**
- `services/topic.service.js` — `getTopicsByChapter(chapterId)`.
- `components/TopicCard.jsx` — topic name, study time, a color-coded difficulty badge
  (Easy/Medium/Hard), a completed checkmark + label, and a button that reads "Start Learning"
  or "Review" depending on completion status.
- `pages/Topics.jsx` — fetches a chapter's topics, shows a back link to the subject page, and
  renders the topic list. Handles the "chapter not found" case.
- `routes/AppRoutes.jsx` — added `/subjects/:subjectId/chapters/:chapterId`.
- **`SubjectDetail.jsx`'s chapter click now navigates for real** — clicking any `ChapterCard`
  takes you to its Topics page instead of showing a toast.

**Note:** "Start Learning"/"Review" on a `TopicCard` still shows a toast ("The Learning Unit
for '...' is coming in the next step!") since the Learning Unit page doesn't exist yet —
same placeholder-honesty pattern as before.

**Verified:** `npm run build` succeeds. Full stack tested together through the live dev
proxy — confirmed Ananya's Cardiovascular System topics (her Dashboard "Continue Learning"
chapter) show exactly 3 completed / 3 incomplete, consistent with the 50% chapter progress
established in Step 5.

### How to try it

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd client && npm install && npm run dev
```

Log in → Subjects → pick a subject → click any chapter → see its real topic list with
accurate completion status.

---

## ✅ Step 7 — Learning Unit + Mark as Complete (COMPLETE)

This was the big one: the progress-cascade engine described in the spec as
`Mark as Complete -> Topic Status -> Chapter Progress -> Subject Progress -> Overall Dashboard Progress`,
with every update happening immediately.

### What was built

**Backend**
- `data/topics.json` — enriched with `description` and a 3-item `objectives` array per
  topic (mapped from the 8-entry name pool established in Step 6), used by the Learning
  Unit page.
- `services/chapter.service.js` — added `getChapterById`... *(already existed from Step 6)*.
- `services/topic.service.js` — added `getTopicById(topicId, studentId)`.
- **`services/progress.service.js` (new)** — the cascade engine:
  - `completeTopic(topicId, studentId)` — the single entry point. Marks the topic complete
    in `topics.json`, then **recomputes** (never trusts stale stored values):
    - the chapter's `completedTopics` (recount from `topics.json`) → written to `chapters.json`
    - the subject's `progress` % and `completedChapters` (recount from `chapters.json`,
      `progress = round(completedTopics / totalTopics * 100)` across that subject's chapters)
      → written to `subjects.json`
    - the whole-course dashboard summary: `completedTopics`, `totalTopics`,
      `completedChapters`, `totalChapters`, `completedSubjects`, `overallProgress`, and a
      freshly recalculated `continueLearning` (walks the curriculum in order and points at
      the very next incomplete topic — auto-advancing within the same chapter, then the next
      chapter, then the next subject) → written to `dashboard.json`
  - Every step reads its inputs from the *previous* step's freshly-written state, so the
    whole chain is derived from one ground truth (`topics.json`'s completion flags) rather
    than four independently-maintained numbers that could drift apart.
  - Idempotent: completing an already-completed topic is a harmless no-op, not an error.
- `controllers/topic.controller.js` — added `getTopicById` (Learning Unit detail, enriched
  with `chapterName`/`subjectName` for the breadcrumb) and `completeTopic`.
- `routes/topic.routes.js` — `GET /api/topics/:id`, `PUT /api/topics/:id/complete`, both
  protected.

**Verified via curl (extensively, using Priya/STU003 since she has the least progress,
making cascade effects easiest to confirm):**
- `GET /api/topics/:id` rejected without a token; returns full content with token; 404 for
  an unknown id.
- **Full cascade test:** captured Priya's state before, marked `TOP002` complete, and
  confirmed in one response: chapter went from 1/4 to 2/4 topics (`in-progress`, 50%),
  subject progress recalculated correctly, dashboard `overallProgress` and `quickStats`
  updated, and `continueLearning` advanced to the next incomplete topic in the *same*
  chapter (`TOP003`).
- **Idempotency:** completing `TOP002` a second time left `completedTopics` at 2, not 3.
- **404 on completing a nonexistent topic.**
- **Full-chapter completion:** completed the remaining topics in CH001 and confirmed the
  chapter status correctly flipped to `completed` at 100%, and `continueLearning`
  auto-advanced into the *next chapter* (CH002) as expected.

**Important note on the numbers you'll see:** the very first time a topic is marked
complete for a given subject, you may notice the subject/dashboard progress percentages
shift from what was seeded in earlier steps. That's expected and correct — the Step 3–5 seed
values for `progress`/`overallProgress` were reasonable hand-authored estimates written
*before* real topic-level tracking existed. Now that this service always recomputes from
`topics.json`'s actual completion flags, those numbers become fully accurate for the first
time, replacing the earlier estimates rather than conflicting with them going forward.

**Frontend**
- `services/topic.service.js` — added `getTopicById(id)`, `completeTopic(id)`.
- `pages/LearningUnit.jsx` — topic title with subject/chapter breadcrumb, difficulty badge,
  study time, a video placeholder block, a PDF notes placeholder row, description,
  numbered learning objectives list, and a **Mark as Complete** button that disables itself
  and shows "Completed" once done (or "Saving..." while the request is in flight). Shows a
  celebratory toast that's aware of context — plain completion, "Chapter complete!", or
  "Subject complete!" depending on what the cascade response reports.
- `routes/AppRoutes.jsx` — added `/topics/:id`.
- **`TopicCard`'s "Start Learning"/"Review" button now navigates for real** to the Learning
  Unit page instead of showing a toast.

**Verified:** `npm run build` succeeds. Full stack tested together through the live dev
proxy — fetched a topic, marked it complete, and confirmed the chapter/dashboard numbers
updated correctly in the same response, all while logged in as a real user through the
actual proxy (not just hitting the backend directly).

**A note on testing methodology:** because this step's core feature *writes* to the JSON
data files (that's the whole point — progress needs to persist), I backed up the pristine
seed data before running any mutation tests and restored it afterward, so the project you're
getting still starts from the same clean seed state as every previous step.

### How to try it

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd client && npm install && npm run dev
```

Log in → Subjects → a subject → a chapter → a topic → Mark as Complete. Then go back to the
Dashboard — the numbers you'll see are fresh, not cached.

---

## ✅ Step 8 — Search (COMPLETE)

### What was built

**Backend**
- `services/chapter.service.js` / `services/topic.service.js` — added `getAllChapters` /
  `getAllTopics` (catalog-wide, not scoped to one subject/chapter), needed because search
  has to scan across everything at once.
- `services/search.service.js` — `search(query, studentId)`, matching by name against
  Subjects, Chapters, and Topics, categorized (not merged into one flat list) so the UI can
  group results the way the spec describes. Each chapter/topic result is enriched with its
  parent subject/chapter name so results are meaningful out of context.
- `controllers/search.controller.js` + `routes/search.routes.js` — `GET /api/search?q=...`,
  protected. Empty query returns an empty result set rather than an error.

**Verified via curl:** rejected without a token; `?q=cardio` correctly found the
"Cardiovascular System" chapter; `?q=anatomy` matched both the Anatomy subject and two
chapters ("Introduction to Anatomy", "Neuroanatomy Basics"); empty query and a query with no
matches both returned clean empty arrays rather than errors.

**Frontend**
- `services/search.service.js` — `search(query)`.
- `hooks/useDebounce.js` — generic debounce hook (300ms), so a request isn't fired on every
  keystroke.
- `components/SearchBar.jsx` — text input with a live dropdown, grouped into Subjects /
  Chapters / Topics sections, each showing enough context (progress %, parent subject/chapter
  name, a checkmark for completed topics) to be useful at a glance. Handles: loading state,
  "No results for '...'" state, click-outside to close, Escape to close, and clicking a
  result navigates straight to that Subject/Chapter/Topic page.
- **`layouts/MainLayout.jsx`** — `SearchBar` is now mounted in the shared header, so it's
  available from every authenticated page (Dashboard, Subjects, chapter/topic pages) exactly
  as the spec's Sidebar/Navbar sections implied search should be globally accessible.

**Verified:** `npm run build` succeeds. Full stack tested together through the live dev
proxy — searched for "enzyme" and confirmed it correctly surfaced the "Enzymes and
Coenzymes" chapter; confirmed the Dashboard (and by extension every page using MainLayout)
still renders correctly with the SearchBar now in the header.

### How to try it

```bash
# Terminal 1
cd server && npm install && npm run dev

# Terminal 2
cd client && npm install && npm run dev
```

Log in, then type into the search box in the header (2+ characters) — try "anatomy",
"enzyme", "cardio", or "physiology" to see categorized results appear instantly.

---

## ⏭️ Remaining Modules

The core learning-flow spine (Login → Dashboard → Subjects → Chapters → Topics → Learning
Unit → Mark Complete → Progress cascade → Search) is now fully built and wired end-to-end.
What's left from the original spec, roughly in priority order:

- **Profile Page** — `GET /api/profile` already exists (Step 2); needs a real page showing
  name/email/course/semester/completed counts instead of just being used internally.
- **Full Navbar/Sidebar** — `MainLayout` currently covers this minimally; the spec calls for
  a richer sidebar (icons for every section) and a fuller navbar (notification icon, profile
  image).
- **Assignments & Quiz Scores pages** — currently only summarized on the Dashboard; the
  spec's Sidebar links to dedicated pages for each.
- **Forgot Password** — currently UI-only (shows a toast), as originally scoped in Step 2.
- **Automated tests** — the spec's Testing section (login, logout, navigation, protected
  routes, responsive layout, etc.) — currently verified manually via curl + build checks at
  each step, not as an automated suite.

Let me know which of these you'd like next, or if you'd like the existing modules polished
further first.
