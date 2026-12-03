import React from 'react';

export interface LoadingProps {
  label?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  label = 'Loading...',
  fullScreen = false,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: '24px',
        minHeight: fullScreen ? '70vh' : '140px',
        color: '#475569',
        fontSize: '0.95rem',
      }}
    >
      <div
        style={{
          width: '32px',
          height: '32px',
          border: '3px solid #e2e8f0',
          borderTopColor: '#2563eb',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span>{label}</span>
    </div>
  );
};

export default Loading;
