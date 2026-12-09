# Setting up accounts (Supabase)

The app works with no backend: boards save on the device. Accounts add sign-in by emailed
link and keep boards in the couple's account across devices. Nothing here costs money on
Supabase's free tier, but creating the project is a founder decision (vendor, region, data
location), so it has not been done.

## 1. Create the project

1. Create a project at supabase.com. Pick a region close to most couples (for example `us-east-1`).
2. In **Project Settings > API**, copy the **Project URL** and the **anon public** key.
3. Put them in `.env.local` (see `.env.example`):

   ```
   VITE_SUPABASE_URL=https://<project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   ```

   Both values are public by design. Row-level security is what protects the data.

## 2. Create the table and its rules

With the Supabase CLI (`npm i -g supabase`):

```
supabase link --project-ref <project>
supabase db push
```

or paste `supabase/migrations/20261209000000_boards.sql` into the SQL editor. It creates
`public.boards` with row-level security: each signed-in account can read and change only its
own rows; the anon key alone can do nothing.

Check it: in the SQL editor, `select * from boards` as the anon role returns nothing.

## 3. Sign-in links

1. **Authentication > Providers > Email**: on. Turn **Confirm email** on.
2. **Authentication > URL Configuration**: set **Site URL** to the app's address, and add
   it (plus `http://localhost:5173` for development) to **Redirect URLs**.
3. The built-in mailer is rate-limited and for testing only. Before launch, add your own SMTP
   (Postmark, Resend or similar) under **Authentication > SMTP**. This is a paid-vendor decision.
4. Edit the **Magic Link** email template so it sounds like Wedding Worlds.

The app uses the PKCE flow, so the link comes back with `?code=` and leaves the `#/` routes alone.

## 4. Account deletion

Deleting an account needs the service-role key, which must never reach the browser, so it runs
as an Edge Function:

```
supabase functions deploy delete-account
supabase secrets set APP_ORIGIN=https://<your app>
```

Deleting the user removes their boards too (`on delete cascade`).

## 5. What is stored

| Where | What |
| --- | --- |
| `auth.users` | Email address, sign-in timestamps (Supabase). |
| `public.boards.data` | The board answers, including the couple's story, names of their people and the month. |
| `public.boards.plan` | The planning canvas (from slice 7). |

Couples can download everything (Your boards > Download everything) and delete boards, or the
whole account, from the app.
