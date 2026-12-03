import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';

export interface NavbarProps {
  brandName?: string;
  userName?: string;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  brandName = 'CareerLink',
  userName,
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
          <span
            style={{
              backgroundColor: '#eff6ff',
              color: '#1d4ed8',
              padding: '5px 10px',
              borderRadius: '999px',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            {userName}
          </span>
        )}
      </div>
    </header>
  );
};

export default Navbar;
