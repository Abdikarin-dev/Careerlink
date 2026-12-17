import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { Icon } from './Icon';
import { Avatar } from './Avatar';

export interface NavbarProps {
  /** Title of the current page, shown on the left */
  title?: string;
  userName?: string;
  avatarUrl?: string | null;
  /** Unread notifications, shown as a red count on the bell */
  unreadCount?: number;
  /** Opens the sidebar drawer on small screens */
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  title,
  userName,
  avatarUrl,
  unreadCount = 0,
  onToggleSidebar,
  sidebarOpen = false,
}) => {
  return (
    <header className="topbar">
      <div className="topbar-left">
        {onToggleSidebar && (
          <button
            type="button"
            className="icon-btn topbar-menu"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={sidebarOpen}
            aria-controls="app-sidebar"
          >
            <Icon name={sidebarOpen ? 'x' : 'menu'} size={20} />
          </button>
        )}
        <Logo to="/dashboard" size={26} showWordmark={false} className="topbar-logo" />
        {title && <span className="topbar-title">{title}</span>}
      </div>

      <div className="topbar-right">
        <Link
          to="/notifications"
          className="icon-btn topbar-bell"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          title={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
        >
          <Icon name="bell" size={19} />
          {unreadCount > 0 && (
            <span className="bell-count" aria-hidden="true">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
        <span className="topbar-divider" aria-hidden="true" />
        <Link to="/profile" className="topbar-avatar" title="Your profile">
          <Avatar name={userName} src={avatarUrl} size="sm" />
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
