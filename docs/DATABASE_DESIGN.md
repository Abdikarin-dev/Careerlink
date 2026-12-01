# CareerLink — Database Design

CareerLink uses Supabase (PostgreSQL) with migrations stored under `backend/supabase/migrations/`.

## Planned Core Tables
- `profiles`: User public profile data linked to `auth.users`.
- `skills`: Canonical list of skills and categories.
- `user_skills`: Join table mapping users to offered/wanted skills and proficiency.
- `swap_requests`: Connection requests between a requester and recipient.
- `sessions`: Scheduled sessions derived from accepted requests.
- `notifications`: In-app notification events per user.

## Security
- Enable Row-Level Security (RLS) on all tables.
- Restrict writes to authenticated owners or authorized participants.
