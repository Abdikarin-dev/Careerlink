# CareerLink — CI/CD

GitHub Actions workflows live in `.github/workflows/ci.yml`.

## Pipeline Checks
On every push or pull request to `main` and `develop`:
1. Checks out the repository.
2. Sets up Node.js 20 with npm caching (`frontend/package-lock.json`).
3. Installs dependencies with `npm ci`.
4. Runs `npm run typecheck`.
5. Runs `npm run build`.
