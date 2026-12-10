# CareerLink — CI/CD & Deployment

## GitHub Actions CI
Workflow definition: [ci.yml](../.github/workflows/ci.yml)

Triggers on every `push` and `pull_request` targeting `main` or `develop`:
1. Checks out the repository.
2. Sets up Node.js 20.
3. Installs `frontend/` dependencies (`npm ci` when `package-lock.json` is present, otherwise `npm install`).
4. Runs `npm run typecheck` (`tsc -b --noEmit`).
5. Runs `npm run lint` (`eslint .`).
6. Runs `npm run build` (`tsc -b && vite build`).

Branch protection on `main` requires **Frontend Typecheck, Lint & Build** to pass before any PR can merge.

## Hosting & Deployment (Frontend)
Deploy `frontend/` as a static Vite SPA on **Vercel** or **Netlify**:
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_APP_NAME=CareerLink`
  - `VITE_APP_URL=https://your-deployed-domain`

After deploying, add the production URL and `https://your-deployed-domain/reset-password` to Supabase **Authentication → URL Configuration**.
