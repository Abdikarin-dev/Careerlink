# CareerLink — Team Workflow

## Branching & GitHub Rules
- `main` is **protected**: direct pushes are blocked.
- Every change must be made on a dedicated feature/docs branch and merged via a **Pull Request (PR)**.
- Only merge a PR after GitHub Actions CI passes green (`Frontend Typecheck, Lint & Build`).

## Daily Git Flow
1. Sync `main` before starting new work:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create or update your assigned branch:
   ```bash
   git checkout -b feature/your-feature
   ```
3. Edit **only** your assigned files/folders so teammates never hit merge conflicts.
4. Run local checks inside `frontend/` before pushing:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
5. Push and open a PR using [pull_request_template.md](../.github/pull_request_template.md).

## Jira Scrum Workflow
- Move tickets from **To Do → In Progress** when you begin work.
- Include the Jira ticket key (e.g., `CL-12`) in your PR description.
- Move the ticket to **Done** after the PR is merged into `main`.

## Shared Backend Conventions
- Always import the shared Supabase client from `frontend/src/lib/supabase.ts` (never call `createClient` separately inside feature services).
- Follow exact table and column names in [DATABASE_DESIGN.md](DATABASE_DESIGN.md).
