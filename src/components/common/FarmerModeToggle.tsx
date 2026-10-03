import React from 'react';
import { Sprout, Check } from 'lucide-react';
import { useI18n } from '../../services/i18n';

export const FarmerModeToggle: React.FC = () => {
  const { farmerMode, toggleFarmerMode, t } = useI18n();

  return (
    <button
      onClick={toggleFarmerMode}
      title={t('farmer_mode_desc')}
      className="farmer-mode-toggle desktop-auth-btn"
      style={{
        display: 'none',           /* shown only on desktop via media query */
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        borderRadius: 'var(--radius-full)',
        background: farmerMode ? 'var(--primary)' : 'var(--bg-surface-elevated)',
        color: farmerMode ? '#ffffff' : 'var(--text-primary)',
        border: `1.5px solid ${farmerMode ? 'var(--primary)' : 'var(--border-card)'}`,
        cursor: 'pointer',
        fontWeight: 700,
        fontSize: '0.75rem',
        boxShadow: farmerMode ? '0 4px 16px rgba(22, 163, 74, 0.4)' : 'var(--shadow-sm)',
        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        userSelect: 'none',
        whiteSpace: 'nowrap',
        lineHeight: 1,
        flexShrink: 0,
        fontFamily: "'Plus Jakarta Sans', 'Noto Sans Telugu', 'Noto Sans Devanagari', 'Noto Sans Tamil', sans-serif",
      }}
    >
      <Sprout size={15} style={{ flexShrink: 0 }} />
      <span className="farmer-mode-label">{t('farmer_mode')}</span>
      {farmerMode && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.3)',
            flexShrink: 0,
          }}
        >
          <Check size={10} strokeWidth={3} />
        </span>
      )}
    </button>
  );
};
