# CareerLink

A collaborative university software engineering project built by a team of classmates.

CareerLink is a community-driven, student-focused peer-to-peer skill exchange and mentorship platform. Users can list skills they offer and skills they want to learn, discover compatible peers through a matching system, send and accept exchange requests, schedule learning sessions, and share ratings and feedback afterward.

---

## Core Features

- **Skills Offered & Skills Wanted**: Manage personal profiles with offered skills, desired skills, and proficiency levels.
- **Matching System**: Discover compatible peers based on complementary skill matches.
- **Exchange Requests**: Send, accept, decline, and track skill-swap requests and messages.
- **Session Scheduling**: Coordinate and schedule learning sessions between matched users.
- **Ratings & Feedback**: Submit ratings and feedback after completed sessions.
- **Notifications**: Stay updated on new requests, matches, and upcoming sessions.

## Technical Highlights

- **Matching Algorithm**: Scores and ranks compatible peers across offered and wanted skills.
- **Many-to-Many Database Relationships**: Relational PostgreSQL schema in Supabase (`profiles`, `skills`, `user_skills`, `requests`, `sessions`, `reviews`, `notifications`).
- **User Messaging & Requests**: Structured request lifecycle and user-to-user communication.
- **Scheduling & Notifications**: Session coordination paired with timely event updates.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, React Router
- **Backend & Database**: Supabase (PostgreSQL, Auth, Row-Level Security, Edge Functions)
- **CI/CD & Collaboration**: GitHub Actions, Protected `main` branch with Pull Request reviews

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

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/Abdikarin-dev/Careerlink.git
   cd Careerlink
   ```
2. Copy the environment template into `frontend/.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example frontend/.env.local
   ```
3. Install dependencies and start the frontend dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Collaboration Workflow

1. Create a feature branch from `main` (never push directly to `main`).
2. Work only within your assigned feature module or documentation scope.
3. Run `npm run typecheck`, `npm run lint`, and `npm run build` inside `frontend/` before opening a Pull Request.
4. Open a Pull Request on GitHub for review and CI verification before merging..
