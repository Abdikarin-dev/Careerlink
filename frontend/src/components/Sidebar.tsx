import React from 'react';
import { NavLink } from 'react-router-dom';

export interface SidebarItem {
  label: string;
  to: string;
}

export interface SidebarProps {
  items?: SidebarItem[];
  isOpen?: boolean;
}

const DEFAULT_ITEMS: SidebarItem[] = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Profile', to: '/profile' },
  { label: 'Skills', to: '/skills' },
  { label: 'Matching', to: '/matching' },
  { label: 'Requests', to: '/requests' },
  { label: 'Sessions', to: '/sessions' },
  { label: 'Notifications', to: '/notifications' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  items = DEFAULT_ITEMS,
  isOpen = true,
}) => {
  if (!isOpen) return null;

  return (
    <aside
      aria-label="Sidebar navigation"
      style={{
        width: '230px',
        minHeight: 'calc(100vh - 58px)',
        backgroundColor: '#f8fafc',
        borderRight: '1px solid #e2e8f0',
        padding: '16px 12px',
      }}
    >
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'block',
              padding: '10px 14px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? '#2563eb' : '#334155',
              backgroundColor: isActive ? '#eff6ff' : 'transparent',
            })}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
