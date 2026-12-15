# CareerLink — User Requirements & UAT Documentation

**Project:** CareerLink (Peer-to-Peer Skill Exchange & Mentorship Platform)  
**Course:** SENG 330  
**Author:** Youssef Mahmoud (220208903) — Customer Representative  
**Last Updated:** December 2026

---

## 1. Purpose & Target Audience
CareerLink is a student-focused, community-driven platform designed to help university students exchange skills and mentor one another. Instead of relying solely on paid courses, students can offer skills they already know and learn skills they want from compatible peers.

**Primary Users:**
* University students seeking peer mentorship or practical skill exchange.
* Student mentors looking to practice teaching and expand their network.

---

## 2. User Stories

### Authentication & Account Management
* **US-01:** As a new student, I want to register using my email and password so that I can create a CareerLink account.
* **US-02:** As a registered user, I want to log in and reset my password if forgotten so that I can securely access my account.

### Profile & Skills
* **US-03:** As a student, I want to edit my profile (name, username, year of study, availability, and avatar) so that peers can learn about me.
* **US-04:** As a student, I want to add **Skills Offered** and **Skills Wanted** to my profile so that the platform can match me with relevant peers.

### Matching & Skill-Exchange Requests
* **US-05:** As a student, I want to view recommended peer matches based on complementary skills so that I can easily find learning partners.
* **US-06:** As a student, I want to send, accept, or decline skill-exchange requests so that I can control who I collaborate with.
* **US-07:** As a student, I want to exchange messages within a request thread so that I can discuss learning goals before scheduling a session.

### Sessions, Notifications & Feedback
* **US-08:** As a student, I want to schedule a skill-exchange session from an accepted request so that both peers agree on a time.
* **US-09:** As a student, I want to receive notifications for new requests, messages, and sessions (and mark them as read) so that I stay updated.
* **US-10:** As a student, I want to leave ratings and feedback after a session so that the community maintains high mentorship quality.

---

## 3. Functional Requirements
1. **User Authentication:** Secure sign-up, login, logout, and password recovery powered by Supabase Auth.
2. **Profile Management:** Users must be able to view their read-only email and update personal details and avatar previews.
3. **Skill Catalog & Tagging:** Users must be able to add, view, and remove skills under "Offered" and "Wanted" categories.
4. **Peer Matching:** The system must match users whose offered skills align with another user's wanted skills.
5. **Request Workflow & Access Control:** Users can send requests; **only the receiver** of a request is permitted to accept or decline it.
6. **Messaging & Sessions:** Accepted requests must allow direct messaging and provide a quick link to schedule a session.
7. **Notifications:** Real-time or database-backed notifications with a "Mark as Read" function.

---

## 4. Non-Functional Requirements
* **Usability:** Clean, responsive UI accessible on both desktop and mobile browsers.
* **Security:** Row-Level Security (RLS) enforced in Supabase PostgreSQL so users can only modify their own data and authorized requests.
* **Performance:** Fast page loads and smooth client-side navigation using React + Vite.
* **Reliability:** Automated CI checks (typecheck, lint, build) via GitHub Actions before merging any Pull Request to `main`.

---

## 5. User Acceptance Testing (UAT) & Customer Feedback

### Completed & Verified Flows
* **Home, Register & Login UI:** Clean layout, intuitive navigation, and responsive design verified.
* **Dashboard, Matching & Requests:** Core logic and UI components merged and functioning as expected.
* **Database & Auth Integration:** Supabase connection and initial schema verified.

### Identified Issues & Action Items (Tracked for Pre-Demo Fix)
1. **Request Permission Bug (Security):** Previously, a request sender could accept their own request via the API. *Action:* Enforce RLS policy (`0003_request_rls_fix.sql`) so only the receiver can accept or decline.
2. **Profile Fields:** Profile page needs read-only email display plus `username`, `year_of_study`, `availability`, and `avatar_url`.
3. **Test Data Cleanup:** Remove dummy accounts (`Test Alice`, `Test Bob`) from Supabase Auth before the final live presentation.
4. **End-to-End Flow Verification:** Final UAT pass required once `SkillsPage` and `NotificationsPage` are wired into `App.tsx` and deployed on Vercel.
