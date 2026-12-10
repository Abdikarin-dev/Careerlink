# CareerLink — Local Setup Guide

## Prerequisites
- **Node.js 20+** and **npm**
- **Git**
- A **Supabase** project (shared team project URL + publishable/anon key)

## 1. Clone & Install Dependencies
```bash
git clone https://github.com/Abdikarin-dev/Careerlink.git
cd Careerlink/frontend
npm install
```

## 2. Configure Environment Variables
1. Create a file named `frontend/.env` (ignored by Git).
2. Copy the structure from [.env.example](../.env.example):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   VITE_APP_NAME=CareerLink
   VITE_APP_URL=http://localhost:5173
   ```
3. Never commit `frontend/.env` or share keys outside your team.

## 3. Supabase Database & Auth Setup (Admin / Backend)
1. In the Supabase **SQL Editor**, run in order:
   - [0001_initial_schema.sql](../backend/supabase/migrations/0001_initial_schema.sql)
   - [0002_enhancements.sql](../backend/supabase/migrations/0002_enhancements.sql)
   - [seed.sql](../backend/supabase/seed/seed.sql)
2. In Supabase **Authentication → Sign In / Providers → Email**:
   - Ensure **Email** provider is enabled.
   - Under **URL Configuration**, set **Site URL** to `http://localhost:5173` (and your production URL when deployed) and add `http://localhost:5173/reset-password` to **Redirect URLs** for password reset emails.

## 4. Run & Verify Locally
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173`.

To verify live Supabase connectivity and RPC functions:
```bash
node tests/integration/verify-supabase.mjs
```
