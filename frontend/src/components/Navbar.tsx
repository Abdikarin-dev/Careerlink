import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';

export interface NavbarProps {
  brandName?: string;
  userName?: string;
  avatarUrl?: string | null;
  onToggleSidebar?: () => void;
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export const Navbar: React.FC<NavbarProps> = ({
  brandName = 'CareerLink',
  userName,
  avatarUrl,
  onToggleSidebar,
}) => {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 20px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
            style={{
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              padding: '6px 10px',
              cursor: 'pointer',
              fontSize: '1rem',
            }}
          >
            ☰
          </button>
        )}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: '#0f172a',
            fontWeight: 700,
            fontSize: '1.15rem',
          }}
        >
          <img src={logo} alt={brandName} width={28} height={28} />
          <span>{brandName}</span>
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <Link to="/skills" style={{ textDecoration: 'none', color: '#334155', fontWeight: 500 }}>
          Skills
        </Link>
        <Link to="/profile" style={{ textDecoration: 'none', color: '#334155', fontWeight: 500 }}>
          Profile
        </Link>
        {userName && (
          <Link
            to="/profile"
            title="Go to your profile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#eff6ff',
              color: '#1d4ed8',
              padding: '4px 12px 4px 4px',
              borderRadius: '999px',
              fontSize: '0.85rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                width={28}
                height={28}
                style={{ borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <span
                aria-hidden="true"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                }}
              >
                {getInitials(userName)}
              </span>
            )}
            <span>{userName}</span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
