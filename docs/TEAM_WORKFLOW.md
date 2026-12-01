# CareerLink — Team Workflow

## Branching Strategy
- `main`: Production-ready branch.
- `develop`: Integration branch for completed features.
- `feature/<name>`: New features (branch from `develop`).
- `fix/<name>`: Bug fixes.

## Pull Request Process
1. Keep PRs focused on a single feature or fix.
2. Ensure `npm run typecheck` and `npm run build` pass in `frontend/`.
3. Fill out `.github/pull_request_template.md` and request review.
4. Squash and merge once approved and CI checks pass.
