# Decisions

Each entry: the decision, why, and whether the founder has confirmed it.

## 2026-12-09

1. **The quiz becomes a design session.** About 20 steps in 7 chapters (story, people, timing, where, the look, the moments, the day). The board builds live as couples answer. The 8 worlds become the starting look, not the final result. *Confirmed by the founder (mocks reviewed).*
2. **No budget filter up front.** Each world and the finished board show an estimated cost. Couples answer "Too high / About right / We can do more", and that answer becomes their budget. *Confirmed by the founder.*
3. **Accounts in Release 1.** Couples can save their board, so sign-in moves forward from Release 2. Account deletion and data export ship with it. *Confirmed by the founder.*
4. **Scripted session in Release 1, no AI.** A branching flow plus rules that generate the candidate worlds and the this-or-that pairs, all defined as data, so a Claude-powered version can replace it later. *Default; founder to confirm.*
5. **Stack:** Vite, React, TypeScript (strict), Vitest, Testing Library, oxlint, GitHub Actions CI. *Default.*
6. **Sign-in and database: Supabase** (email magic link, Postgres with row-level security). *Default from the PRD; needs the founder to create the project (paid-service check: the free tier is enough to start).*
