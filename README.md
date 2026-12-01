# CareerLink

CareerLink is a peer-to-peer skill-sharing and career mentorship platform connecting learners and mentors through structured skill matching, session scheduling, and collaborative requests.

## Project Structure

```text
careerlink/
├── .github/          # CI workflows, issue templates, and PR templates
├── frontend/         # React + TypeScript + Vite web application
├── backend/          # Supabase migrations, edge functions, and seed data
├── tests/            # Frontend and integration tests
└── docs/             # Architecture, setup, database, and workflow docs
```

## Quick Start

1. Copy environment variables:
   ```bash
   cp .env.example frontend/.env.local
   ```
2. Install frontend dependencies and start the development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

See [docs/SETUP.md](docs/SETUP.md) for full setup instructions.
