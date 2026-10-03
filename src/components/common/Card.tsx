import React, { type HTMLAttributes, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export interface CardProps extends HTMLMotionProps<'div'> {
  variant?: 'glass' | 'solid' | 'elevated' | 'outline' | 'glow-green' | 'glow-red';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  children?: ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = 'glass',
  padding = 'md',
  interactive = false,
  children,
  className = '',
  style,
  ...props
}) => {
  const paddingMap: Record<string, string> = {
    none: '0px',
    sm: '12px',
    md: '20px',
    lg: '28px',
    xl: '36px',
  };

  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case 'glass':
        return {
          background: 'var(--bg-glass-card)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid var(--border-card)',
        };
      case 'solid':
        return {
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-card)',
        };
      case 'elevated':
        return {
          background: 'var(--bg-surface-elevated)',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--border-subtle)',
        };
      case 'glow-green':
        return {
          background: 'var(--bg-glass-card)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(34, 197, 94, 0.4)',
          boxShadow: '0 8px 24px -4px rgba(34, 197, 94, 0.25)',
        };
      case 'glow-red':
        return {
          background: 'var(--bg-glass-card)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          boxShadow: '0 8px 24px -4px rgba(239, 68, 68, 0.25)',
        };
      case 'outline':
        return {
          background: 'transparent',
          border: '1px solid var(--border-card)',
        };
      default:
        return {};
    }
  };

  return (
    <motion.div
      whileHover={interactive ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={`card ${interactive ? 'card-interactive' : ''} ${className}`}
      style={{
        borderRadius: 'var(--radius-xl)',
        padding: paddingMap[padding],
        boxShadow: 'var(--shadow-sm)',
        transition: 'border-color var(--transition-normal), box-shadow var(--transition-normal)',
        ...getVariantStyles(),
        ...style,
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};
