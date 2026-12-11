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

## Slice 5: sharing

21. **Share links carry the board inside the link** (`#/b/<version><base64url JSON>`). No server, no account, nothing stored by us, and the hash never reaches a server log. Links are versioned (`1...`) and every field is validated on the way in (`src/domain/validate.ts`); a damaged link shows a friendly page. *Default; a short-link service would be a hosting decision later.*
22. **Privacy default for sharing:** only what the board shows travels. The couple's story (motif, words), home region, budget and plan B never travel. Names of their people and the month are off until switched on. *Default.* (Flagged as part of the privacy posture.)
23. **All untrusted data goes through one validator** (`sanitizeAnswers`): shared links, saved device data and, from slice 6, server rows. Bad fields are dropped one by one, never thrown. *Default.*
24. **Image cards are drawn on a canvas in the browser** from a pure, tested layout (`src/art/cards.ts`): Story 1080x1920, Pin 1000x1500, Square 1080x1080, and a stylist card 1080x1350 (colours with hex codes, look, flowers, light). The phone's share sheet is used when it accepts files, otherwise a download. *Default.*
25. **Fonts are self-hosted** through `@fontsource` (Cormorant Garamond, Work Sans), so cards render with the real type, and no third-party font host sees visitors. *Default.*

## Slice 6: accounts

26. **Boards save automatically once the session is finished**, a moment after each change, to the device or (when signed in) to the account. A status line says where. *Default.*
27. **The app talks to a `BoardRepository` interface** (`src/data/repository.ts`) with two adapters: device (localStorage) and account (Supabase). Supabase lives in one file (`src/data/supabase.ts`) loaded only when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set, so swapping vendors means replacing one adapter. *Default.* **Huge decision: backend vendor** (see REVIEW_LOG).
28. **Sign-in is by emailed link only** (no passwords), PKCE flow so the link does not disturb `#/` routes. *Default.*
29. **On first sign-in, boards made on the device move into the account** and are removed from the device only after the account has stored them. *Default.*
30. **Row-level security on `boards`**: each account sees and changes only its own rows; anon can do nothing; size limits on the JSON. Account deletion runs in an Edge Function so the service-role key never reaches the browser, and boards go with the account (`on delete cascade`). *Default.*
31. **Couples can download everything as JSON and delete a board, all boards, or the account**, with a second tap to confirm each delete. *Default.*

## Slice 7: the planning canvas

32. **Twelve elements from the PRD, with couple-inclusive names**: "Outfit one" and "Outfit two" instead of "The dress" and "Partner's look", with a hint to rename them (the dress, the suit, the jumpsuit). Music starts hidden for intimate weddings. *Default.*
33. **Each element's starting cost comes from the board's estimate**, split by line (outfits 50/35/15 across outfit one, outfit two and accessories; travel goes with Stay; rings start at $900). The plan total can differ from the board range because it adds rings and music. *Default.*
34. **Lead times are per element (decide-by and book-by, in months), editable on each card.** Without an exact day, dates work back from the 15th of the Plan A month. A date that has passed shows the element's "rush" advice. *Default.*
35. **Costs roll up as estimated / committed / paid.** Estimated uses the real price where there is one; committed counts booked and done. A running number, not a budgeting tool (PRD). *Default.*
36. **Calendar export is a downloaded .ics file** with all-day events, not a subscribed feed. A revocable private feed URL (PRD, later) needs a server. *Default.*
37. **The run of show merges the board's day (worked back from the light) with each element's day-of details**, printable for whoever is coordinating. *Default.*
38. **The plan is saved with the board** (`plan` column / field) and revived through its own validator; vendor links are kept only if they are http(s). *Default.*

## Slice 8: the Claude-powered designer

39. **The designer chooses, it does not invent.** It re-picks up to three places from a shortlist of eight from our own catalogue and writes one sentence each on why; structured outputs restrict ids to the shortlist, and the app validates again. Tensions, palette and the day stay scripted for now. *Default.*
40. **Off by default, twice**: the app needs `VITE_DESIGNER=on` and the function needs `DESIGNER_ENABLED=on`. With either off, or on any failure or a 12 s timeout, the scripted engine's places stay. *Default.*
41. **Spend guard**: a hard daily cap on calls across all couples (`DESIGNER_DAILY_LIMIT`, default 300), counted in Postgres and failing closed; one call per distinct request per page load; 8 KB request limit; 4,000 output tokens. *Default.*
42. **Minimum data and no content logging** (see docs/DESIGNER.md). *Default.*
43. **Model: `claude-sonnet-5-5`, effort low, with server-side refusal fallbacks.** *Founder decision, Dec 2026*, after a blind test of Haiku, Sonnet and Opus on 20 made-up couples. All three returned 20/20 valid answers. Sonnet matched Opus's choices at half the cost (about $0.004 per couple) without Opus's 9.6 s slowest answer; see docs/DESIGNER.md. (Was `claude-opus-5-5`.)
44. **Edge Functions are type-checked in CI** against the real SDK types through a small Deno shim (`supabase/functions/_types`). *Default.*

## Slice 9: polish

45. **Installable PWA with a small hand-written service worker**: pages network-first with an offline fallback, hashed assets cache-first, nothing from other origins cached (so no account data or designer replies sit in the cache). *Default.*
46. **Analytics: Plausible, off unless `VITE_PLAUSIBLE_DOMAIN` is set**, using the manual script so every address is reduced to its route name before sending; a shared board (which lives in the link) can never reach the analytics server. Eight named events, no personal data. *Default.* Plausible is a paid vendor: **founder decision** before it is switched on.
47. **Accessibility**: axe (WCAG 2.1 AA) runs in the Playwright smoke test on the home page, the session, the board, a shared board and the plan, failing on serious or critical issues. *Default.*
48. **Couple-inclusive copy pass**: "Order the outfits", "Show the outfit, or stay warm?". The world descriptions still describe a gown first, as in the PRD; worth a second look with real couples. *Default.*
49. **Share cards end with "Design yours at <address>"**, the PRD's invitation on every card. *Default.*

## Slice 10: researched costs and a wider catalogue

50. **Estimates come from a sourced cost table** (`COSTS` and `FARE_BANDS` in `src/domain/estimate.ts`), each line commented with its sources and documented with URLs and dates in docs/COSTS.md (checked 9 December 2026). Where sources disagree, the range covers them. The `estimate()` signature and the `Estimate` / `CostLine` shapes are unchanged. *Default; re-check yearly.*
51. **Flowers and venue scale with the size of the celebration**: an elopement pays permits and a licence (not scaled by local prices, since governments set them), up to 50 guests a small venue, over 50 a full venue. *Default.*
52. **Flights are priced by distance** from the home region's main hub to the place, in four fare bands, instead of one price for every international trip, so Chicago to Tulum no longer costs the same as Chicago to Kyoto. Within their own region we can't tell how far away a couple lives, so their own answer decides: "Somewhere we fly to" prices a mid-range flight, anything else a drive. *Default.*
53. **Ten home regions**: adds Mexico and the Caribbean, and Asia (Japan, Bali, Thailand, Singapore, India, the UAE). Replaces the "8 regions" in decision 11. *Default.*
54. **The catalogue grows from 40 to 108 real places**, at least two per world in every region where the world makes sense. Three pairs have no honest fit (a desert in the US Northeast or the UK and Ireland, a storm lighthouse in Asia) and three have only one place we could confirm takes weddings (a Canadian desert, a Caribbean lighthouse, an Asian stone chapel). Tests hold both lists. Venues that only marry members or alumni (e.g. Rockefeller Chapel, Rosslyn Chapel) were left out. Replaces the catalogue size in decision 13. *Default.*
55. **No cold-weather question in the tropics**: places within 23.5° of the equator never get "Show the outfit, or stay warm?". *Default.*

## Finishing: outfits for every couple

56. **The look is written for what each of them is wearing.** A new optional step, "What are you each wearing?", asks each of them: a dress, a suit or something else. Every world now has a line for each, and the board shows one line per kind ("Both of you: ..." when they match). With no answer it shows a dress and a suit, so nobody is assumed. The veil question is only asked when one of them wears a dress, or when they have not said. Replaces the gown-only `dress`/`veil` fields. *Default.*
57. **App mark: a world with the sun on its horizon**, in Black diamond, Storm white, Slate and a brighter burgundy (#B83A4B) that holds up at favicon size. It says what the app does: your world, planned around the light. A designer can replace it; the PNGs are rendered from `public/favicon.svg`. *Default.*

## Going live

58. **Hosting: GitHub Pages**, founder decision (Dec 2026). Free, no new account, deploys on every push to `main` (`.github/workflows/pages.yml`, after the tests pass). The build takes `BASE_PATH=/wedding-world/`; everywhere else the app serves from the root. Share cards print the real address. Boards save on the device until Supabase is set up.

## After the audit: make it listen

59. **The session answers what the couple said.** The first question asks for "one thing only you two would understand", with story-shaped chips ("The song we slow-dance to"). The next step asks a question for that kind of story, with an example that fits it, labelled "For example". No couple sees another couple's real story. The closing-line example follows the first word they chose. The board opens with "Built around" and their own words. *Default.* Audit: https://claude.ai/artifact/Vra9DkxSCMA6bLKsQL8kUo
60. **A live picture at the top of every step** replaces the strip of tiles. It redraws in their colours and place as they answer, with their story under it and "N of 6 on your board". *Default.*
61. **A missed "book by" date is not an alarm.** It reads "Do this now. The usual time was ..." in normal text. Only dates in the next 30 days are highlighted. *Default.*
62. **No unfinished plumbing on screen.** Until accounts are switched on, the account card says where boards live (this device, plus share links) instead of "not switched on". *Default.*
63. **The landing page shows the product before it asks for anything.** A picture cycles through four example worlds, each with its story, place and colours. The headline is "See your wedding before you plan it." Below it: "About 6 minutes · Free · No sign-up", the button, a three-step "How it works", and a row of example worlds. The examples are illustrations, not real couples. *Default.*
64. **Painted scenes, editorial type.** Founder direction (Dec 2026): her mock-ups, painted and inky with burgundy blossoms. Scenes are now layered ink washes: hills fading into mist, clouds, paper grain, ink-edged land, and a detailed landmark for each kind of place. Blossom branches in the accent colour frame the landing and the board. The ground is always dark ink, so pastel palettes never paint pink cliffs. The type is editorial: a letter-spaced "Wedding Worlds" between rules, italic serif headlines, and a result reveal on the board ("Your wedding world is" over the painted scene). There are no figures in the art: a painted bride would leave out half our couples, and drawn people are the next step up, best done by an illustrator. *Default.*
65. **The founder's paintings replace the drawn scenes.** There are 18 paintings, two for each kind of place plus the sun on the horizon. Each pair is painted in two worlds' colours, and a couple gets whichever sits closer to their own palette (`src/art/sceneImages.ts`). The live picture lays a soft wash of the couple's colours over the painting, so it still shifts as they choose. The paintings are bundled with the app, so they are cached and work offline. Share cards use them too. The drawn SVG scenes (`src/art/scene.ts`) stay only for the colour logic. **Open:** the paintings came as one grid, about 510×170 each, upscaled 2×. They are soft on large screens until full-size files replace them; each file in `src/art/scenes/` can be swapped one for one.
66. **Session length stays as it is (20 steps)**, founder decision (Dec 2026). Not cut to 10. The depth is part of the "active design" feel; shortening comes from better copy and merged screens only if testing shows people dropping off.
67. **The first full-size paintings are in** (six, 1536×1024): the storm lighthouse (cliffs, dark), the misty forest clearing (woods, dark), the desert night with an arch and firepit (desert, dark), the Chicago rooftop (city, dark), the greenhouse garden (garden, light) and the candlelit chapel (chapel, dark). They replace those slots; the city and garden pairs now follow the painting brief (city: City After Dark / Garden Romance; garden: Forest Witch / Garden Romance). The other slots keep the soft first-batch paintings until their full-size versions arrive. Each painting has its own focus point so tall crops keep the subject in view. The landing page now shows six example worlds. Note: the rooftop shows Chicago's skyline, so Nashville and New York rooftops also show Chicago for now.
