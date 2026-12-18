# CareerLink: Project Overview

## 1. Problem

Students often have skills that their peers need, such as coding, languages, or design, but no simple way to find each other, agree on an exchange, and keep track of it. Informal arrangements through group chats are hard to match, schedule, and follow up on. [Confirm or reword with the team's agreed problem statement.]

CareerLink is a peer-to-peer skill exchange platform where students list the skills they offer and want, find compatible peers, send exchange requests, schedule sessions, and receive notifications.

## 2. Objectives

- Let students create profiles with username, major, year of study, availability, bio, and avatar.
- Let students list the skills they offer and want.
- Match students whose offered skills meet another student's wanted skills.
- Let students send, accept, and decline exchange requests, and exchange messages.
- Let students schedule, complete, and cancel sessions, and rate each other.
- Notify users about requests and session updates, with mark as read.
- Support secure registration, login, and password reset.
- [Add any measurable targets the team agreed on.]

## 3. Scope

**In scope (MVP):**
- Registration, login, and password reset (US-01, US-02)
- User profile: name, username, major, year of study, availability, bio, avatar (US-03)
- Skills offered and wanted (US-04)
- Skill matching, exchange requests (send, accept, decline), and messages (US-05, US-06, US-07)
- Session scheduling, session completion and cancellation, and ratings (US-08, US-10)
- Notifications with mark as read (US-09)
- Deployment to a live Vercel URL with Supabase as the backend

**Out of scope:**
- [Payments or credits for sessions]
- [Video calls]
- [Mobile app]
- [Other items the team agreed to defer]

**Constraints:**
- Academic timeline: code freeze on December 19, live deployment and end-to-end testing on December 20, final report and presentation by December 22 and 23.
- Team of seven, working in sprints tracked in Jira.

## 4. Technology

- Frontend: React, TypeScript, Vite
- Backend and data: Supabase (PostgreSQL, authentication, row-level security)
- Hosting: Vercel
- Version control: GitHub

## 5. Related Work

[Add two or three existing platforms or apps that offer similar exchanges or skill matching. For each, write one sentence on what it does and one on how CareerLink differs.]

## 6. Success Criteria

- Every MVP user story in `docs/REQUIREMENTS.md` passes user acceptance testing on the live site.
- A full user flow works end to end: register, add skills, get matched, send a request, accept it, and receive a notification.
- All MVP Jira items are Done, or explicitly moved out of scope.