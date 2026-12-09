# Review log

Things for the founder to look at. Tick them off when reviewed.

- [ ] Decision 7: Claude-powered designer from the start, with the scripted engine as a fallback. Needs an API key and spending cap.
- [ ] Decision 6: Supabase for sign-in and storage. Needs a project set up (steps to follow).
- [ ] Revenue model: see the options in the 9 December chat. Not decided.
- [ ] The PRD still describes the 10-question quiz. It needs updating to the design session.
- [ ] Lead times (decide-by and book-by) still need a real, maintained table before launch. Costs were researched in December 2026 (docs/COSTS.md) and should be re-checked yearly.
- [ ] The place catalogue is now 108 places in 10 regions (decision 54). Check the places you know, and say which regions matter most for launch.
- [ ] The rules that rank worlds and generate this-or-that pairs (`src/domain/engine.ts`, `src/domain/tensions.ts`): read the wording.

## Slice 6 (accounts): for the founder

- **Huge decision: backend vendor and data location.** Default: Supabase (Postgres + auth + edge functions), behind one adapter. Not created; see docs/SETUP_SUPABASE.md. Pick the region deliberately: boards hold personal stories and names of children.
- **Huge decision: transactional email vendor** for sign-in links before launch (Supabase's built-in mailer is for testing only).
- Privacy policy and terms are needed before accounts go live (what we store is listed in SETUP_SUPABASE.md section 5).

## Slice 8 (designer): for the founder

- **Decided: AI model and cost.** `claude-sonnet-5-5` at effort low, chosen after the model test (about $0.004 per couple, about $1.30/day at the 300-call cap). Needs an Anthropic API key set as a function secret.
- **Huge decision: sending couples' stories to a model provider.** Only the motif text (280 characters) and non-identifying choices are sent; no names, ages, years or money. Needs a line in the privacy policy, and a check of the provider's retention terms.
- The prompt and schema were tested against the live API in the model test (60 calls, all valid), but the deployed function has not run yet. First run: deploy, set `DESIGNER_ENABLED=on` with a low cap, try a few sessions, read `designer_usage`.

## Slice 9 (polish): for the founder

- Plausible is a paid service: decide before setting `VITE_PLAUSIBLE_DOMAIN`.
- World "look" descriptions lead with a gown (from the PRD). Consider a second outfit line per world.
- Icons are a simple placeholder mark (two rings); replace with the real brand mark when there is one.
