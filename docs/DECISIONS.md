# Decisions

Each entry: the decision, why, and whether the founder has confirmed it.

## 2026-12-09

1. **The quiz becomes a design session.** About 20 steps in 7 chapters (story, people, timing, where, the look, the moments, the day). The board builds live as couples answer. The 8 worlds become the starting look, not the final result. *Confirmed by the founder (mocks reviewed).*
2. **No budget filter up front.** Each world and the finished board show an estimated cost. Couples answer "Too high / About right / We can do more", and that answer becomes their budget. *Confirmed by the founder.*
3. **Accounts in Release 1.** Couples can save their board, so sign-in moves forward from Release 2. Account deletion and data export ship with it. *Confirmed by the founder.*
4. ~~Scripted session in Release 1, no AI.~~ Replaced by decision 7.
5. **Stack:** Vite, React, TypeScript (strict), Vitest, Testing Library, oxlint, GitHub Actions CI. *Default.*
6. **Sign-in and database: Supabase** (email magic link, Postgres with row-level security). *Default from the PRD; needs the founder to create the project (paid-service check: the free tier is enough to start).*
7. **Build for the ideal state, not an MVP.** We design the architecture for the full product from the start: the design session, accounts, the planning canvas (dates, cards, costs, day-of schedule), sharing, and a Claude-powered designer that reads the couple's story. We still ship in small vertical slices, but no slice is a throwaway. *Confirmed by the founder.*
   - The designer runs on the server (a Supabase Edge Function calling the Claude API), so the API key never reaches the browser.
   - The scripted rules engine stays, as the fallback when the AI is slow, down or over its spending cap, and as the source of tested defaults (palettes, lead times, cost tables).
   - *Needs the founder:* an Anthropic API key and a monthly spending cap, set up as a server secret. Not in chat.

## Slice 2: session flow

8. **The session is 19 steps in 7 chapters**, defined as data in `src/domain/session.ts`. Optional steps (parts for people, this-or-that, rituals, your line, the day) never block Next. *Default.*
9. **Progress saves to the device automatically** (localStorage, versioned key `ww.session.v1`). Bad or old saved data starts a fresh session instead of crashing. Saving to an account comes in slice 6. *Default.*
10. **Hash routing** (`#/session`, `#/board`...) with no router library, so the app works on any static host without server rewrites. *Default, easy to change.*
11. **"Where's home?" is asked by region** (8 regions), not by address, so we can say what counts as close without collecting a location. *Default.*
