import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useI18n } from '../../services/i18n';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useI18n();

  return (
    <button
      onClick={toggleTheme}
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 38,
        height: 38,
        borderRadius: '50%',
        background: 'var(--bg-surface-elevated)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-card)',
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {theme === 'dark' ? <Sun size={17} color="#fbbf24" /> : <Moon size={17} color="#334e40" />}
    </button>
  );
};
