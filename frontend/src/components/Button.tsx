import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  style,
  type = 'button',
  ...rest
}) => {
  const variantStyles: Record<NonNullable<ButtonProps['variant']>, React.CSSProperties> = {
    primary: { backgroundColor: '#2563eb', color: '#ffffff', border: '1px solid #2563eb' },
    secondary: { backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1' },
    outline: { backgroundColor: 'transparent', color: '#2563eb', border: '1px solid #2563eb' },
    danger: { backgroundColor: '#dc2626', color: '#ffffff', border: '1px solid #dc2626' },
  };

  const sizeStyles: Record<NonNullable<ButtonProps['size']>, React.CSSProperties> = {
    sm: { padding: '6px 12px', fontSize: '0.85rem' },
    md: { padding: '10px 16px', fontSize: '0.95rem' },
    lg: { padding: '12px 22px', fontSize: '1rem' },
  };

  const isDisabled = Boolean(disabled || isLoading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        borderRadius: '8px',
        fontWeight: 600,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.65 : 1,
        transition: 'all 0.15s ease',
        ...sizeStyles[size],
        ...variantStyles[variant],
        ...style,
      }}
      {...rest}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
};

export default Button;
