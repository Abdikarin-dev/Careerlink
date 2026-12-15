-- Fix exchange_requests UPDATE RLS so only the receiver can accept/decline
-- and only the sender can cancel a pending request.

drop policy if exists "Participants can update their exchange requests" on public.exchange_requests;
drop policy if exists "Receivers can accept or decline pending requests" on public.exchange_requests;
drop policy if exists "Senders can cancel their pending requests" on public.exchange_requests;

create policy "Receivers can accept or decline pending requests"
  on public.exchange_requests for update
  to authenticated
  using ((select auth.uid()) = receiver_id and status = 'pending')
  with check ((select auth.uid()) = receiver_id and status in ('accepted', 'declined'));

create policy "Senders can cancel their pending requests"
  on public.exchange_requests for update
  to authenticated
  using ((select auth.uid()) = sender_id and status = 'pending')
  with check ((select auth.uid()) = sender_id and status = 'cancelled');
