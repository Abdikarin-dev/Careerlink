# CareerLink — Local Setup Guide

## Prerequisites
- Node.js 20+ and npm
- Git
- Supabase CLI (optional, for local backend development)

## Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Copy `.env.example` to `frontend/.env.local` and fill in your Supabase credentials:
   ```bash
   cp ../.env.example .env.local
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Available Scripts
- `npm run dev` — Start Vite dev server
- `npm run build` — Build production bundle
- `npm run preview` — Preview production build locally
- `npm run typecheck` — Run TypeScript compiler checks
