# Wedding Worlds

A mobile-first web app where a couple designs their wedding visually, then carries that design
all the way to the day.

1. **Design session**: 20 short steps in 7 chapters. The board builds live as they answer.
2. **The board**: their world, place and palette, the day worked back from real sunset times,
   and an estimate they can push back on (too high, about right, we can do more).
3. **Sharing**: a read-only link and image cards (story, pin, square, and one for a stylist).
   Names and the month stay off unless the couple turns them on.
4. **Accounts**: boards save on the device, or in an account with an emailed sign-in link.
   Download everything, delete anything.
5. **The plan**: twelve elements from dreaming to done, with dates, steps, vendors and costs,
   a timeline, a calendar file, and a run of show for the day.
6. **The designer** (optional): Claude re-picks places from our catalogue and says why.

## Run it

    npm install
    npm run dev

Everything works with no configuration: boards save in the browser and the scripted engine
does the designing. Copy `.env.example` to `.env.local` to switch on accounts, the designer
or analytics.

## Checks

    npm run check    # lint (oxlint), typecheck (app and Edge Functions), unit tests (Vitest)
    npm run build
    npm run e2e      # Playwright smoke test on a phone viewport, with axe accessibility checks

## Layout

| Path | What |
| --- | --- |
| `src/domain` | Pure logic, no React or I/O, fully unit-tested: session steps, worlds, places, estimates, sun times, the plan, sharing, validation |
| `src/session`, `src/board`, `src/share`, `src/plan`, `src/account` | Screens |
| `src/data` | `BoardRepository` with device and Supabase adapters |
| `src/designer` | Client for the designer Edge Function |
| `src/art` | SVG scenes and share-card layouts |
| `supabase/migrations` | Tables with row-level security |
| `supabase/functions` | `designer` (Claude) and `delete-account` |
| `e2e` | Playwright smoke test |

## Configuration

| Variable | Where | Effect |
| --- | --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | build | Accounts and cloud boards ([setup](docs/SETUP_SUPABASE.md)) |
| `VITE_DESIGNER=on` | build | Calls the designer ([details](docs/DESIGNER.md)) |
| `VITE_PLAUSIBLE_DOMAIN` | build | Cookieless analytics; shared-board links are never sent |
| `ANTHROPIC_API_KEY`, `DESIGNER_ENABLED`, `DESIGNER_DAILY_LIMIT`, `APP_ORIGIN` | Edge Function secrets | The designer, its kill switch and spend cap |

## Deploying

It is a static site (hash routes, no server rewrites needed) plus optional Supabase. Any static
host works: build with `npm run build` and serve `dist/`. It is live on GitHub Pages at
https://amber-dorst.github.io/wedding-world/, deployed by `.github/workflows/pages.yml` on every push to `main`.

## Decisions

Every default is logged in [docs/DECISIONS.md](docs/DECISIONS.md). Open questions for the founder,
including the big ones (vendors, AI model and cost, privacy), are in
[docs/REVIEW_LOG.md](docs/REVIEW_LOG.md).
