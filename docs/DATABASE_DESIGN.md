# CareerLink — Database Design

CareerLink uses **Supabase (PostgreSQL)** with schema migrations in [0001_initial_schema.sql](../backend/supabase/migrations/0001_initial_schema.sql) and [0002_enhancements.sql](../backend/supabase/migrations/0002_enhancements.sql), plus starter catalog data in [seed.sql](../backend/supabase/seed/seed.sql).

## Entity Overview

```mermaid
erDiagram
  profiles ||--o{ user_skills : "offers / wants"
  skills ||--o{ user_skills : "categorized in"
  profiles ||--o{ exchange_requests : "sends / receives"
  exchange_requests ||--o{ messages : "contains"
  exchange_requests ||--o{ sessions : "schedules"
  profiles ||--o{ sessions : "participates as mentor / learner"
  sessions ||--o{ session_reviews : "rated via"
  profiles ||--o{ notifications : "receives"
```

## Tables

| Table | Purpose | Key Columns |
| :--- | :--- | :--- |
| `profiles` | Public user profile (1:1 with `auth.users`) | `id`, `full_name`, `username`, `avatar_url`, `bio`, `major`, `year_of_study`, `availability` |
| `skills` | Canonical skills catalog | `id`, `name`, `category` |
| `user_skills` | Many-to-many join between users and skills | `id`, `user_id`, `skill_id`, `skill_type` (`offered` / `wanted`), `proficiency` |
| `exchange_requests` | Peer skill-swap requests | `id`, `sender_id`, `receiver_id`, `offered_skill_id`, `requested_skill_id`, `message`, `status` |
| `messages` | Messages inside an exchange request | `id`, `request_id`, `sender_id`, `content`, `created_at` |
| `sessions` | Scheduled learning sessions | `id`, `request_id`, `mentor_id`, `learner_id`, `skill_id`, `title`, `scheduled_at`, `duration_minutes`, `meeting_link`, `status` |
| `session_reviews` | Post-session ratings (1–5) & feedback | `id`, `session_id`, `reviewer_id`, `reviewee_id`, `rating`, `feedback` |
| `notifications` | User notifications | `id`, `user_id`, `type`, `title`, `body`, `is_read`, `related_id` |

## Database Functions & Triggers

- **`handle_new_user()`**: Trigger on `auth.users` insert that automatically creates a matching row in `public.profiles`.
- **`get_skill_matches(target_user_id uuid)`**: RPC function that scores complementary peers based on `offered` vs `wanted` skills (bonus score for mutual two-way matches).
- **`get_user_rating_summary(target_user_id uuid)`**: RPC function returning `average_rating` and `total_reviews` for a user's profile.
- **Notification triggers**: Automatically insert notifications when exchange requests are created/accepted, messages are sent, sessions are scheduled/cancelled, or session reviews are submitted.

## Security (Row-Level Security)

RLS is enabled on all 8 tables:
- `profiles`, `skills`, `user_skills`, `session_reviews`: readable by authenticated users (`skills` also readable by `anon`); writes restricted to the owning user.
- `exchange_requests`, `messages`, `sessions`: accessible only to the two participants.
- `notifications`: readable and updatable only by `user_id = auth.uid()`.
