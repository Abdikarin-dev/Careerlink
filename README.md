# CareerLink

A community-driven, student-focused peer-to-peer skill exchange and mentorship platform built by **Section SEC1**.

CareerLink enables users to list skills they offer and skills they want to learn, discover compatible peers through a matching system, send and accept exchange requests, schedule learning sessions, and share ratings and feedback afterward.

---

## Core Features

- **Skills Offered & Skills Wanted**: Manage personal profiles with offered skills, desired skills, and proficiency levels.
- **Matching System**: Discover compatible peers based on complementary skill matches.
- **Exchange Requests**: Send, accept, decline, and track skill-swap requests and messages.
- **Session Scheduling**: Coordinate and schedule sessions between matched users.
- **Ratings & Feedback**: Submit ratings and feedback after completed sessions.
- **Notifications**: Stay updated on new requests, matches, and upcoming sessions.

## Technical Highlights

- **Matching Algorithm**: Scores and ranks compatible peers across offered and wanted skills.
- **Many-to-Many Database Relationships**: Relational PostgreSQL schema in Supabase (`profiles`, `skills`, `user_skills`, `requests`, `sessions`, `reviews`, `notifications`).
- **User Messaging & Requests**: Structured request lifecycle and user-to-user communication.
- **Scheduling & Notifications**: Session coordination paired with timely event updates.

---

## Project Structure

```text
careerlink/
├── .github/
│   ├── workflows/
│   │   └── ci.yml
│   ├── ISSUE_TEMPLATE/
│   │   └── bug_report.md
│   └── pull_request_template.md
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   │   └── logo.svg
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── profile/
│   │   │   ├── skills/
│   │   │   ├── matching/
│   │   │   ├── requests/
│   │   │   ├── sessions/
│   │   │   └── notifications/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── types/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   └── eslint.config.js
├── backend/
│   └── supabase/
│       ├── migrations/
│       │   └── 0001_initial_schema.sql
│       ├── functions/
│       └── seed/
│           └── seed.sql
├── tests/
│   ├── frontend/
│   │   └── App.test.tsx
│   └── integration/
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── REQUIREMENTS.md
│   ├── SETUP.md
│   ├── TEAM_WORKFLOW.md
│   ├── DATABASE_DESIGN.md
│   └── CI_CD.md
├── .env.example
├── .gitignore
└── README.md
```

---

## Team Roster & Ownership (Section: SEC1)

| Role | Student Name | Student ID | Primary Branch | Assigned Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Product Owner** | Mohamed Abdinasir Mohamud | `230208959` | `docs/product-overview` | Product vision, backlog priorities, `README.md`, `docs/PROJECT_OVERVIEW.md`, `docs/REQUIREMENTS.md` |
| **Customer Representative** | Youssef Mahmoud | `220208903` | `docs/user-requirements` | User requirements, UAT feedback, `docs/REQUIREMENTS.md`, `.github/ISSUE_TEMPLATE/bug_report.md` |
| **Scrum Master & Developer 3** | Abdikarin Mohamed Adan | `230208724` | `feature/supabase-backend` | Scrum coordination, GitHub/CI-CD, hosting, `backend/supabase/`, `frontend/src/lib/`, `tests/integration/`, `.github/`, `docs/` |
| **Developer 1** | MOHAMED OUASSIM BOURAS | `210208909` | `feature/auth-layout` | `frontend/src/features/auth/`, `frontend/src/layouts/`, `frontend/src/styles/`, `App.tsx`, `main.tsx` |
| **Developer 2** | Ali sawsak | `220208720` | `feature/profile-skills` | `frontend/src/features/profile/`, `frontend/src/features/skills/`, `frontend/src/components/` |
| **Developer 4** | Sakarie Mohamed | `230208875` | `feature/matching-requests` | `frontend/src/features/matching/`, `frontend/src/features/requests/`, `frontend/src/hooks/`, `frontend/src/types/` |
| **Developer 5** | Sead Saad Mohamed | `230208732` | `feature/sessions-notifications` | `frontend/src/features/sessions/`, `frontend/src/features/notifications/`, `frontend/src/pages/`, `tests/frontend/` |

---

## Team Workflow

1. Never push directly to `main`.
2. Pull the latest changes and work only on your assigned branch and folders.
3. Open a Pull Request (PR) on GitHub when your task is ready for review.
