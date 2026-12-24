# CareerLink

**Live App:** [https://careerlink-roan.vercel.app](https://careerlink-roan.vercel.app)

CareerLink is a student-focused peer-to-peer skill exchange and mentorship platform. Students can list skills they offer and want to learn, match with compatible peers, send exchange requests, schedule sessions, and leave ratings and feedback.

---

## My Role

**Abdikarin Mohamed Adan** — *Scrum Master & Backend / DevOps Lead*

- **Supabase & Database:** Set up PostgreSQL tables, RLS security policies, matching functions, and seed data.
- **CI/CD & Deployment:** Built the GitHub Actions pipeline, locked `main` with PR rules, and deployed to Vercel.
- **Auth & Testing:** Configured production Auth / password reset URLs and ran end-to-end live testing.
- **Scrum Management:** Led Jira sprint planning, PR reviews, and team coordination.

---

## Core Features

- **Auth & Profiles:** Sign up, login, password reset, and student profiles.
- **Skills:** Add skills offered and skills wanted.
- **Matching & Requests:** Find compatible peers, send/accept requests, and message.
- **Sessions, Reviews & Notifications:** Schedule sessions, rate mentors, and get notifications.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, React Router
- **Backend:** Supabase (PostgreSQL, Auth, RLS)
- **CI/CD & Hosting:** GitHub Actions, Vercel

---

## Getting Started

1. Clone the repo & install dependencies:
   ```bash
   git clone https://github.com/Abdikarin-dev/Careerlink.git
   cd Careerlink/frontend
   npm install
   ```
2. Create `frontend/.env` with your Supabase keys:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
   ```
3. Run locally:
   ```bash
   npm run dev
   ```