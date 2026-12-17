import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Logo } from './Logo';
import { Icon } from './Icon';
import type { IconName } from './Icon';
import { Avatar } from './Avatar';
import { Button } from './Button';

export interface SidebarItem {
  label: string;
  to: string;
  icon: IconName;
}

export interface SidebarProps {
  items?: SidebarItem[];
  /** Mobile only: whether the drawer is open. On desktop the sidebar is always visible. */
  isOpen?: boolean;
  userName?: string;
  userEmail?: string;
  avatarUrl?: string | null;
  onLogout?: () => void;
  loggingOut?: boolean;
  /** Called after a link is clicked, used to close the mobile drawer */
  onNavigate?: () => void;
}

const DEFAULT_ITEMS: SidebarItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'Profile', to: '/profile', icon: 'user' },
  { label: 'Skills', to: '/skills', icon: 'sparkles' },
  { label: 'Matching', to: '/matching', icon: 'users' },
  { label: 'Requests', to: '/requests', icon: 'inbox' },
  { label: 'Sessions', to: '/sessions', icon: 'calendar' },
  { label: 'Notifications', to: '/notifications', icon: 'bell' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  items = DEFAULT_ITEMS,
  isOpen = false,
  userName,
  userEmail,
  avatarUrl,
  onLogout,
  loggingOut = false,
  onNavigate,
}) => {
  return (
    <aside
      id="app-sidebar"
      className={isOpen ? 'sidebar is-open' : 'sidebar'}
      aria-label="Sidebar navigation"
    >
      <div className="sidebar-header">
        <Logo to="/dashboard" />
      </div>

      <nav className="sidebar-nav">
        <p className="sidebar-section-label">Workspace</p>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <Link to="/profile" className="sidebar-user" onClick={onNavigate}>
          <Avatar name={userName} src={avatarUrl} size="md" />
          <span className="sidebar-user-text">
            <span className="sidebar-user-name">{userName ?? 'Your account'}</span>
            {userEmail && <span className="sidebar-user-email">{userEmail}</span>}
          </span>
        </Link>
        {onLogout && (
          <Button
            variant="ghost"
            size="sm"
            icon="logout"
            block
            className="sidebar-logout"
            onClick={onLogout}
            isLoading={loggingOut}
          >
            Log out
          </Button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
