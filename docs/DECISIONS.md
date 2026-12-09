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

## Slice 3: the scripted engine and every session screen

12. **Worlds are ranked by simple, visible rules** (`src/domain/engine.ts`): landscape counts most (3 points), then the three words, the darkness of their palette and the season (1 point each). Deterministic, so it is testable and explainable. *Default.*
13. **Places come from a catalogue of 40 real places** (`src/domain/places.ts`), at least three per world, across all 8 home regions. Travel is worked out from the home region: same region is a drive, same country a short flight, otherwise passports. *Default.*
14. **Costs are estimated, never filtered.** `src/domain/estimate.ts` builds a range from the party size, place price level, nights and travel. The numbers are first guesses calibrated against the founder's own North Shore plan (a family of five lands at about $6.5k to $14k). *Default; the table needs real research before launch.*
15. **This-or-that pairs are generated from the situation** (cold and outdoors, a dark world, wind, a celebration, kids), always with a third "both" answer. Seasons flip in the southern hemisphere. *Default.*
16. **Safety notes for children are shown only when kids are coming** (e.g. Peggy's Cove rocks, Reynisfjara's sneaker waves). *Default.*
17. **Colour names under the swatches, not on them**, because some mid-tone swatches (e.g. Driftwood) cannot carry small text at 4.5:1 in either black or white. *Default.*

## Slice 4: the board

18. **The day is worked back from real sun times** (NOAA formulas plus the place's time zone), using the 15th of the Plan A month. Golden-hour vows sit about 110 minutes before sunset. No network call. *Default.*
19. **Estimate feedback is stored on the board** (`budget: {feedback, trims, accepted}`). "About right" saves the trimmed range as the couple's budget; "Too high" offers trims that update the range live; "We can do more" offers upgrades. *Default.*
20. **The world's palette takes over the board screen**; text colour is picked by contrast, and the hero title sits below the illustration so it never depends on the art for contrast. *Default.*
