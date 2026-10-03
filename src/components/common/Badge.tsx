import React, { type ReactNode } from 'react';

export interface BadgeProps {
  variant?: 'safe' | 'medium' | 'high' | 'critical' | 'info' | 'neural' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  pulse?: boolean;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'md',
  dot = false,
  pulse = false,
  children,
  className = '',
  icon,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'safe':
        return {
          bg: 'var(--risk-safe-bg)',
          color: 'var(--risk-safe-text)',
          border: '1px solid var(--risk-safe-border)',
          dotColor: 'var(--risk-safe)',
        };
      case 'medium':
        return {
          bg: 'var(--risk-medium-bg)',
          color: 'var(--risk-medium-text)',
          border: '1px solid var(--risk-medium-border)',
          dotColor: 'var(--risk-medium)',
        };
      case 'high':
      case 'critical':
        return {
          bg: 'var(--risk-high-bg)',
          color: 'var(--risk-high-text)',
          border: '1px solid var(--risk-high-border)',
          dotColor: 'var(--risk-high)',
        };
      case 'info':
        return {
          bg: 'var(--risk-info-bg)',
          color: 'var(--risk-info-text)',
          border: '1px solid var(--risk-info-border)',
          dotColor: 'var(--risk-info)',
        };
      case 'neural':
        return {
          bg: 'var(--risk-neural-bg)',
          color: 'var(--risk-neural)',
          border: '1px solid var(--risk-neural-border)',
          dotColor: 'var(--risk-neural)',
        };
      case 'neutral':
      default:
        return {
          bg: 'var(--bg-surface-subtle)',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-card)',
          dotColor: 'var(--color-charcoal-400)',
        };
    }
  };

  const { bg, color, border, dotColor } = getVariantStyles();

  const sizeStyles = {
    sm: { padding: '2px 8px', fontSize: '0.75rem' },
    md: { padding: '4px 12px', fontSize: '0.8125rem' },
    lg: { padding: '6px 16px', fontSize: '0.9375rem' },
  };

  return (
    <span
      className={`badge ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        borderRadius: 'var(--radius-full)',
        fontWeight: 600,
        background: bg,
        color: color,
        border: border,
        ...sizeStyles[size],
      }}
    >
      {dot && (
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: dotColor,
            boxShadow: pulse ? `0 0 0 3px ${bg}` : 'none',
            display: 'inline-block',
          }}
          className={pulse ? 'pulse-radar-high' : ''}
        />
      )}
      {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
      {children}
    </span>
  );
};
