import { supabase } from '../../lib/supabase';

export type NotificationType =
  | 'request_received'
  | 'request_accepted'
  | 'session_scheduled'
  | 'session_cancelled'
  | 'review_received'
  | 'message';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  is_read: boolean;
  related_id: string | null;
  created_at: string;
}

const NOTIFICATION_COLUMNS =
  'id, user_id, type, title, body, is_read, related_id, created_at';

/**
 * Fetches all notifications for the given user, newest first.
 */
export async function getNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select(NOTIFICATION_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as Notification[];
}

/**
 * Marks a single notification as read for the given user.
 */
export async function markNotificationAsRead(
  notificationId: string,
  userId: string,
): Promise<Notification> {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('user_id', userId)
    .select(NOTIFICATION_COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  return data as Notification;
}

/**
 * Marks all unread notifications as read for the given user.
 */
export async function markAllNotificationsAsRead(userId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) {
    throw error;
  }
}

/**
 * Subscribes to newly inserted notifications for the given user via Supabase Realtime.
 */
export function subscribeToNotifications(
  userId: string,
  onInsert: (notification: Notification) => void,
): () => void {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        onInsert(payload.new as Notification);
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
