-- Wedding Worlds: saved boards.
-- Each row is one couple's board. Row-level security keeps every account to its own rows;
-- the anon key alone can read or write nothing.

create table if not exists public.boards (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  plan jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Boards are small; this stops the table being used as free storage.
  constraint boards_data_size check (octet_length(data::text) < 100000),
  constraint boards_plan_size check (plan is null or octet_length(plan::text) < 200000)
);

create index if not exists boards_user_updated on public.boards (user_id, updated_at desc);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.created_at := old.created_at;
  new.user_id := old.user_id;
  return new;
end;
$$;

drop trigger if exists boards_touch on public.boards;
create trigger boards_touch before update on public.boards
  for each row execute function public.touch_updated_at();

alter table public.boards enable row level security;
alter table public.boards force row level security;

revoke all on public.boards from anon;
grant select, insert, update, delete on public.boards to authenticated;

drop policy if exists "read own boards" on public.boards;
create policy "read own boards" on public.boards
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "add own boards" on public.boards;
create policy "add own boards" on public.boards
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "change own boards" on public.boards;
create policy "change own boards" on public.boards
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "delete own boards" on public.boards;
create policy "delete own boards" on public.boards
  for delete to authenticated using (user_id = auth.uid());
