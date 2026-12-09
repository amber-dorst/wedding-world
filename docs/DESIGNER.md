# The designer (Claude)

The session works fully without it: the scripted engine (`src/domain/engine.ts`) ranks worlds
and places by visible rules. The designer is an optional layer on the "Three places" step that
re-picks from the same shortlist and writes one sentence per place about why it fits the couple.

## How it works

1. The app builds a shortlist of 8 places from **our own catalogue** (`shortlistFor`) and a
   minimal request (`designerRequest`): the couple's three words, palette names, guest groups
   (not names), home region, distance, landscape, month (no year), time of day, and their
   story text (up to 280 characters).
2. It calls the `designer` Edge Function, which calls Claude with structured outputs: the JSON
   schema only allows place ids from the shortlist.
3. The answer is validated twice (in the function and in `validateDesign`). Unknown ids,
   duplicates and empty reasons are dropped; markup is stripped.
4. If anything fails (off, timeout after 12 s, quota, refusal, bad output), the couple simply
   keeps the scripted three. A place they already picked never disappears.

## Settings

| Where | Name | Default | Purpose |
| --- | --- | --- | --- |
| Build | `VITE_DESIGNER` | unset (off) | `on` makes the app call the function |
| Function secret | `ANTHROPIC_API_KEY` | none | Server-side only |
| Function secret | `DESIGNER_ENABLED` | unset (off) | Kill switch: anything but `on` returns 503 |
| Function secret | `DESIGNER_DAILY_LIMIT` | 300 | Hard cap on calls per UTC day, all couples together |
| Function secret | `APP_ORIGIN` | `*` | CORS origin |

Deploy: `supabase db push` (creates `designer_usage`), then `supabase functions deploy designer`.

## Model and cost

- Model: `claude-sonnet-5-5`, effort `low`, structured outputs, at most 4,000 output tokens,
  10 s timeout with one retry. Server-side refusal fallbacks are on (`fallbacks: "default"`),
  so a safety decline is re-run on Anthropic's recommended fallback model.
- Price (Dec 2026 list): $2 per million input tokens, $10 per million output tokens. Measured
  in the model test (`npm run eval:designer`, 20 made-up couples, Dec 2026): about $0.004 per
  couple, so about $1.30 a day at the default cap of 300 calls. Measure real usage in
  `designer_usage` before raising the cap.
- Why Sonnet: in that test Haiku 5.5, Sonnet 5.5 and Opus 5.5 all returned 20/20 valid answers
  and mostly chose the same places. Sonnet's slowest answer took 3.5 s, against 9.6 s for Opus,
  which is close to the timeout. Haiku was about 20x cheaper but wrote 5 reasons over the
  30-word limit, against 1 for Sonnet, and has no refusal fallback. The founder chose Sonnet
  after reading the blind report.

## Privacy

- No names of people, ages, exact dates, years or budget leave the device.
- The function never logs or stores request or response content; it keeps only daily counts
  (calls, tokens). Upstream errors log the HTTP status only.
- Anthropic's API retains inputs and outputs under its own policy; check the current terms
  and whether zero data retention is available for your account before launch.
