-- Spend guard for the designer Edge Function: counts only, never content.
create table if not exists public.designer_usage (
  day date primary key,
  calls integer not null default 0,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0
);

alter table public.designer_usage enable row level security;
alter table public.designer_usage force row level security;
revoke all on public.designer_usage from anon, authenticated;
-- No policies: only the service role (inside the Edge Function) can read or write.

-- Takes one call from today's allowance. Returns false once the cap is reached.
create or replace function public.designer_take_quota(p_limit integer) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  used integer;
begin
  insert into designer_usage (day, calls) values (current_date, 1)
  on conflict (day) do update set calls = designer_usage.calls + 1
  returning calls into used;
  return used <= p_limit;
end;
$$;

create or replace function public.designer_record_usage(p_input integer, p_output integer) returns void
language sql security definer set search_path = public as $$
  update designer_usage
     set input_tokens = input_tokens + greatest(p_input, 0),
         output_tokens = output_tokens + greatest(p_output, 0)
   where day = current_date;
$$;

revoke all on function public.designer_take_quota(integer) from public, anon, authenticated;
revoke all on function public.designer_record_usage(integer, integer) from public, anon, authenticated;
