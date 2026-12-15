-- CareerLink Backend Enhancements (Idempotent)
-- Adds message notifications, rating summary RPC, and extra RLS delete policies

-- ============================================================================
-- 1. Additional RLS Policies
-- ============================================================================

-- Allow notification owners to delete/clear their notifications
drop policy if exists "Users can delete their own notifications" on public.notifications;
create policy "Users can delete their own notifications"
  on public.notifications for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Allow request senders to withdraw pending requests
drop policy if exists "Senders can delete their pending requests" on public.exchange_requests;
create policy "Senders can delete their pending requests"
  on public.exchange_requests for delete
  to authenticated
  using ((select auth.uid()) = sender_id and status = 'pending');

-- ============================================================================
-- 2. Message Notification Trigger
-- ============================================================================

create or replace function public.notify_on_message_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_recipient_id uuid;
begin
  select
    case
      when r.sender_id = new.sender_id then r.receiver_id
      else r.sender_id
    end
  into v_recipient_id
  from public.exchange_requests r
  where r.id = new.request_id;

  if v_recipient_id is not null then
    insert into public.notifications (user_id, type, title, body, related_id)
    values (
      v_recipient_id,
      'message',
      'New Message',
      left(trim(new.content), 140),
      new.request_id
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_notify_message_created on public.messages;
create trigger trg_notify_message_created
  after insert on public.messages
  for each row
  execute function public.notify_on_message_created();

-- ============================================================================
-- 3. User Rating Summary RPC
-- ============================================================================

create or replace function public.get_user_rating_summary(target_user_id uuid)
returns table (
  reviewee_id uuid,
  average_rating numeric,
  total_reviews bigint
)
language sql
stable
security invoker
as $$
  select
    target_user_id as reviewee_id,
    coalesce(round(avg(sr.rating)::numeric, 2), 0) as average_rating,
    count(sr.id) as total_reviews
  from public.session_reviews sr
  where sr.reviewee_id = target_user_id;
$$;
