-- ============================================================================
-- PROPOSAL ONLY. DO NOT RUN before the owner says yes.
-- Question 5: guests see the real status and ask to change or cancel online.
--
-- What it adds (nothing existing is changed):
--   1. my_booking_status()          - the status of ONE booking, for its owner.
--   2. booking_change_requests      - a list of "please change/cancel" asks.
--   3. ask_booking_change()         - lets the owner add one ask to that list.
--
-- Who is the owner? The same proof as for booking:
--   - a guest signed in with Google (guests.auth_user_id), or
--   - a guest who has just entered the 6-digit email code (token, 30 minutes).
-- A booking number alone is never enough, because numbers are easy to guess.
-- A wrong owner and a wrong number give the same answer.
--
-- An ask never cancels anything and never moves money. Staff still use
-- cancel_booking() and record_refund().
--
-- Undo:
--   drop function if exists public.ask_booking_change(text, text, text, text, text);
--   drop function if exists public.my_booking_status(text, text, text);
--   drop function if exists public.owned_booking_id(text, text, text);
--   drop table if exists public.booking_change_requests;
-- ============================================================================

create or replace function public.owned_booking_id(p_booking_number text, p_email text, p_verification_token text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select b.id
  from public.bookings b
  join public.guests g on g.id = b.guest_id
  where b.booking_number = upper(trim(p_booking_number))
    and (
      (auth.uid() is not null and g.auth_user_id = auth.uid())
      or (
        lower(trim(g.email)) = lower(trim(p_email))
        and exists (
          select 1 from public.email_otp_verifications o
          where o.email = lower(trim(p_email))
            and o.verification_token = p_verification_token
            and o.verified = true
            and o.verified_at > now() - interval '30 minutes'
        )
      )
    );
$$;
-- Only used inside the two functions below.
revoke all on function public.owned_booking_id(text, text, text) from public, anon, authenticated;

create or replace function public.my_booking_status(
  p_booking_number text,
  p_email text default null,
  p_verification_token text default null
)
returns table (booking_status text, total_amount numeric, paid numeric, balance numeric)
language sql
stable
security definer
set search_path = public
as $$
  select b.booking_status,
         b.total_amount,
         b.advance_paid,
         case when b.booking_status in ('cancelled', 'rejected', 'expired') then 0 else b.total_amount - b.advance_paid end
  from public.bookings b
  where b.id = public.owned_booking_id(p_booking_number, p_email, p_verification_token);
$$;
revoke all on function public.my_booking_status(text, text, text) from public;
grant execute on function public.my_booking_status(text, text, text) to anon, authenticated;

create table if not exists public.booking_change_requests (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings (id) on delete cascade,
  kind        text not null check (kind in ('change', 'cancel')),
  message     text check (message is null or length(message) <= 1000),
  status      text not null default 'new' check (status in ('new', 'done')),
  created_at  timestamptz not null default now()
);
-- One open ask for each booking, so nobody can flood the list.
create unique index if not exists idx_one_open_change_request
  on public.booking_change_requests (booking_id) where status = 'new';

alter table public.booking_change_requests enable row level security;
revoke all on public.booking_change_requests from anon, authenticated;
grant select, update on public.booking_change_requests to authenticated;
create policy "change_requests_staff_select" on public.booking_change_requests
  for select to authenticated using (public.is_active_staff());
create policy "change_requests_staff_update" on public.booking_change_requests
  for update to authenticated using (public.is_active_staff()) with check (public.is_active_staff());

create or replace function public.ask_booking_change(
  p_booking_number text,
  p_kind text,
  p_message text default null,
  p_email text default null,
  p_verification_token text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking_id uuid := public.owned_booking_id(p_booking_number, p_email, p_verification_token);
begin
  if v_booking_id is null then
    raise exception 'Booking not found';
  end if;
  insert into public.booking_change_requests (booking_id, kind, message)
  values (v_booking_id, p_kind, nullif(trim(coalesce(p_message, '')), ''))
  on conflict (booking_id) where status = 'new' do nothing;
end;
$$;
revoke all on function public.ask_booking_change(text, text, text, text, text) from public;
grant execute on function public.ask_booking_change(text, text, text, text, text) to anon, authenticated;
