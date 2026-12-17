import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/Button';
import { PageSkeleton } from '../../components/Loading';
import { Icon, type IconName } from '../../components/Icon';
import { EmptyState } from '../../components/EmptyState';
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
  icon: IconName;
  tone: 'indigo' | 'green' | 'sky' | 'rose' | 'amber' | 'violet';
}

const NOTIFICATION_META: Record<NotificationType, NotificationMeta> = {
  request_received: {
    label: 'New request',
    targetPath: '/requests',
    targetLabel: 'View requests',
    icon: 'inbox',
    tone: 'indigo',
  },
  request_accepted: {
    label: 'Request accepted',
    targetPath: '/requests',
    targetLabel: 'View requests',
    icon: 'check',
    tone: 'green',
  },
  session_scheduled: {
    label: 'Session scheduled',
    targetPath: '/sessions',
    targetLabel: 'View sessions',
    icon: 'calendar',
    tone: 'sky',
  },
  session_cancelled: {
    label: 'Session cancelled',
    targetPath: '/sessions',
    targetLabel: 'View sessions',
    icon: 'x',
    tone: 'rose',
  },
  review_received: {
    label: 'New review',
    targetPath: '/sessions',
    targetLabel: 'View sessions',
    icon: 'star',
    tone: 'amber',
  },
  message: {
    label: 'Message',
    targetPath: '/requests',
    targetLabel: 'Open messages',
    icon: 'message',
    tone: 'violet',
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
    return (
      <PageSkeleton
        title="Notifications"
        subtitle="Updates on skill exchange requests, scheduled sessions, and feedback."
        count={4}
        label="Loading notifications..."
        narrow
      />
    );
  }

  return (
    <section className="page page-narrow">
      <div className="page-header">
        <div>
          <h1 className="title-with-badge">
            Notifications
            {unreadCount > 0 && (
              <span className="badge badge-primary" aria-label={`${unreadCount} unread`}>
                <span aria-hidden="true">{unreadCount}</span>
                <span aria-hidden="true">unread</span>
              </span>
            )}
          </h1>
          <p>Updates on skill exchange requests, scheduled sessions, and feedback.</p>
        </div>

        <div className="page-actions">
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
            icon="check"
            onClick={() => void handleMarkAllAsRead()}
            disabled={unreadCount === 0}
            isLoading={markingAll}
          >
            Mark all as read
          </Button>
        </div>
      </div>

      <div role="tablist" aria-label="Filter notifications" className="tabs">
        {(['all', 'unread'] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'tab active' : 'tab'}
              onClick={() => setFilter(tab)}
            >
              {tab === 'all' ? 'All' : 'Unread'}
              <span className="tab-count">
                {tab === 'all' ? notifications.length : unreadCount}
              </span>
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
        filter === 'unread' ? (
          <EmptyState
            icon="check"
            title="You are all caught up!"
            action={
              notifications.length > 0 && (
                <Button variant="secondary" onClick={() => setFilter('all')}>
                  Show all notifications
                </Button>
              )
            }
          >
            All of your notifications have been marked as read.
          </EmptyState>
        ) : (
          <EmptyState
            icon="bell"
            title="No notifications yet"
            action={
              <Link to="/matching" className="btn btn-primary">
                <Icon name="users" size={17} />
                Find a match
              </Link>
            }
          >
            When peers send exchange requests, schedule sessions, or leave reviews, they will appear
            here.
          </EmptyState>
        )
      ) : (
        <ul className="card card-flush notification-list">
          {visibleNotifications.map((item) => {
            const meta = NOTIFICATION_META[item.type];
            const isUnread = !item.is_read;

            return (
              <li key={item.id} className={isUnread ? 'notification is-unread' : 'notification'}>
                <span className={`icon-circle tone-${meta.tone}`}>
                  <Icon name={meta.icon} size={18} />
                </span>

                <div className="notification-body">
                  <div className="notification-top">
                    <span className="notification-label">{meta.label}</span>
                    <time
                      dateTime={item.created_at}
                      title={new Date(item.created_at).toLocaleString()}
                      className="notification-time"
                    >
                      {formatTimeAgo(item.created_at)}
                    </time>
                  </div>
                  <h2 className="notification-title">{item.title}</h2>
                  {item.body && <p className="notification-text">{item.body}</p>}

                  <div className="notification-actions">
                    <Link
                      to={meta.targetPath}
                      onClick={() => {
                        if (isUnread) {
                          void handleMarkAsRead(item.id);
                        }
                      }}
                      className="card-header-link"
                    >
                      {meta.targetLabel} <Icon name="arrow-right" size={14} />
                    </Link>

                    {isUnread ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        icon="check"
                        onClick={() => void handleMarkAsRead(item.id)}
                        isLoading={markingId === item.id}
                      >
                        Mark as read
                      </Button>
                    ) : (
                      <span className="notification-read">Read</span>
                    )}
                  </div>
                </div>

                {isUnread && <span className="unread-dot" aria-label="Unread" />}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default NotificationsPage;
