import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { useAuth } from '../../hooks/useAuth';
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  subscribeToNotifications,
  type Notification,
  type NotificationType,
} from './notificationsService';

type FilterTab = 'all' | 'unread';

interface NotificationMeta {
  label: string;
  targetPath: string;
  targetLabel: string;
  badgeBg: string;
  badgeColor: string;
}

const NOTIFICATION_META: Record<NotificationType, NotificationMeta> = {
  request_received: {
    label: 'New Request',
    targetPath: '/requests',
    targetLabel: 'View requests',
    badgeBg: '#dbeafe',
    badgeColor: '#1d4ed8',
  },
  request_accepted: {
    label: 'Request Accepted',
    targetPath: '/requests',
    targetLabel: 'View requests',
    badgeBg: '#dcfce7',
    badgeColor: '#15803d',
  },
  session_scheduled: {
    label: 'Session Scheduled',
    targetPath: '/sessions',
    targetLabel: 'View sessions',
    badgeBg: '#e0e7ff',
    badgeColor: '#4338ca',
  },
  session_cancelled: {
    label: 'Session Cancelled',
    targetPath: '/sessions',
    targetLabel: 'View sessions',
    badgeBg: '#fee2e2',
    badgeColor: '#b91c1c',
  },
  review_received: {
    label: 'New Review',
    targetPath: '/sessions',
    targetLabel: 'View sessions',
    badgeBg: '#fef3c7',
    badgeColor: '#b45309',
  },
  message: {
    label: 'Message',
    targetPath: '/requests',
    targetLabel: 'Open messages',
    badgeBg: '#f3e8ff',
    badgeColor: '#7e22ce',
  },
};

function formatTimeAgo(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return '';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(isoDate).toLocaleDateString();
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

export function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(
    async (isRefresh = false) => {
      if (!userId) {
        setNotifications([]);
        setLoading(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const items = await getNotifications(userId);
        setNotifications(items);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load notifications.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [userId],
  );

  useEffect(() => {
    void loadNotifications(false);
  }, [loadNotifications]);

  useEffect(() => {
    if (!userId) return;

    return subscribeToNotifications(userId, (incoming) => {
      setNotifications((prev) => {
        if (prev.some((item) => item.id === incoming.id)) {
          return prev;
        }
        return [incoming, ...prev];
      });
    });
  }, [userId]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read).length,
    [notifications],
  );

  const visibleNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((item) => !item.is_read);
    }
    return notifications;
  }, [notifications, filter]);

  const handleMarkAsRead = async (notificationId: string) => {
    if (!userId) return;
    setMarkingId(notificationId);
    setError(null);

    try {
      const updated = await markNotificationAsRead(notificationId, userId);
      setNotifications((prev) =>
        prev.map((item) => (item.id === notificationId ? updated : item)),
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Could not mark notification as read.'));
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!userId || unreadCount === 0) return;
    setMarkingAll(true);
    setError(null);

    try {
      await markAllNotificationsAsRead(userId);
      setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not mark all notifications as read.'));
    } finally {
      setMarkingAll(false);
    }
  };

  if (loading) {
    return <Loading label="Loading notifications..." />;
  }

  return (
    <section style={{ maxWidth: '760px', margin: '0 auto', padding: '24px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.6rem', margin: 0, color: '#0f172a' }}>
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '999px',
                }}
              >
                {unreadCount} unread
              </span>
            )}
          </div>
          <p style={{ color: '#64748b', margin: '6px 0 0' }}>
            Updates on skill exchange requests, scheduled sessions, and feedback.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadNotifications(true)}
            isLoading={refreshing}
          >
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleMarkAllAsRead()}
            disabled={unreadCount === 0}
            isLoading={markingAll}
          >
            Mark all as read
          </Button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter notifications"
        style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}
      >
        {(['all', 'unread'] as const).map((tab) => {
          const active = filter === tab;
          const label =
            tab === 'all'
              ? `All (${notifications.length})`
              : `Unread (${unreadCount})`;

          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab)}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: active ? '1px solid #2563eb' : '1px solid #cbd5e1',
                backgroundColor: active ? '#eff6ff' : '#ffffff',
                color: active ? '#1d4ed8' : '#334155',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {visibleNotifications.length === 0 ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '36px 24px',
            textAlign: 'center',
            color: '#64748b',
          }}
        >
          <p style={{ margin: 0, fontWeight: 600, color: '#0f172a' }}>
            {filter === 'unread' ? 'You are all caught up!' : 'No notifications yet'}
          </p>
          <p style={{ margin: '6px 0 0', fontSize: '0.92rem' }}>
            {filter === 'unread'
              ? 'All of your notifications have been marked as read.'
              : 'When peers send exchange requests, schedule sessions, or leave reviews, they will appear here.'}
          </p>
        </div>
      ) : (
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {visibleNotifications.map((item) => {
            const meta = NOTIFICATION_META[item.type];
            const isUnread = !item.is_read;

            return (
              <li
                key={item.id}
                style={{
                  backgroundColor: isUnread ? '#eff6ff' : '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderLeft: isUnread
                    ? '4px solid #2563eb'
                    : '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isUnread && (
                      <span
                        aria-label="Unread"
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: '#2563eb',
                          display: 'inline-block',
                        }}
                      />
                    )}
                    <span
                      style={{
                        backgroundColor: meta.badgeBg,
                        color: meta.badgeColor,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <time
                    dateTime={item.created_at}
                    title={new Date(item.created_at).toLocaleString()}
                    style={{ fontSize: '0.82rem', color: '#64748b' }}
                  >
                    {formatTimeAgo(item.created_at)}
                  </time>
                </div>

                <div>
                  <h2
                    style={{
                      fontSize: '1rem',
                      margin: '0 0 4px',
                      color: '#0f172a',
                      fontWeight: isUnread ? 700 : 600,
                    }}
                  >
                    {item.title}
                  </h2>
                  {item.body && (
                    <p
                      style={{
                        margin: 0,
                        color: '#475569',
                        fontSize: '0.93rem',
                      }}
                    >
                      {item.body}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    marginTop: '4px',
                  }}
                >
                  <Link
                    to={meta.targetPath}
                    onClick={() => {
                      if (isUnread) {
                        void handleMarkAsRead(item.id);
                      }
                    }}
                    style={{ fontSize: '0.88rem', fontWeight: 600 }}
                  >
                    {meta.targetLabel} →
                  </Link>

                  {isUnread ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void handleMarkAsRead(item.id)}
                      isLoading={markingId === item.id}
                    >
                      Mark as read
                    </Button>
                  ) : (
                    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      Read
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default NotificationsPage;
