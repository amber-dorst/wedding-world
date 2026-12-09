# Review log

Things for the founder to look at. Tick them off when reviewed.

- [ ] Decision 7: Claude-powered designer from the start, with the scripted engine as a fallback. Needs an API key and spending cap.
- [ ] Decision 6: Supabase for sign-in and storage. Needs a project set up (steps to follow).
- [ ] Revenue model: see the options in the 9 December chat. Not decided.
- [ ] The PRD still describes the 10-question quiz. It needs updating to the design session.
- [ ] Estimates (costs, lead times) need a real, maintained data table before launch.
- [ ] The place catalogue (40 places) and the cost model are first guesses. Check the places you know and say which regions matter most for launch.
- [ ] The rules that rank worlds and generate this-or-that pairs (`src/domain/engine.ts`, `src/domain/tensions.ts`): read the wording.

## Slice 6 (accounts): for the founder

- **Huge decision: backend vendor and data location.** Default: Supabase (Postgres + auth + edge functions), behind one adapter. Not created; see docs/SETUP_SUPABASE.md. Pick the region deliberately: boards hold personal stories and names of children.
- **Huge decision: transactional email vendor** for sign-in links before launch (Supabase's built-in mailer is for testing only).
- Privacy policy and terms are needed before accounts go live (what we store is listed in SETUP_SUPABASE.md section 5).
