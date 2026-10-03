import React from 'react';
import { Home, LayoutDashboard, Scan, ShieldAlert, MapPin, Bot } from 'lucide-react';
import { ActiveTab } from './Navbar';
import { useI18n } from '../../services/i18n';

export interface MobileNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, setActiveTab }) => {
  const { t } = useI18n();

  return (
    <>
      <nav
        className="mobile-bottom-bar"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 400,
          background: 'var(--bg-glass-heavy)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid var(--border-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          height: '68px',
          padding: '0 8px',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
        }}
      >
        {/* Home */}
        <button
          onClick={() => setActiveTab('landing')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            background: 'none',
            border: 'none',
            color: activeTab === 'landing' ? 'var(--primary)' : 'var(--text-muted)',
            fontSize: '0.6875rem',
            fontWeight: activeTab === 'landing' ? 700 : 500,
            cursor: 'pointer',
            minWidth: '54px',
          }}
        >
          <Home size={20} />
          <span>Home</span>
        </button>

        {/* Dashboard */}
        <button
          onClick={() => setActiveTab('dashboard')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            background: 'none',
            border: 'none',
            color: activeTab === 'dashboard' ? 'var(--primary)' : 'var(--text-muted)',
            fontSize: '0.6875rem',
            fontWeight: activeTab === 'dashboard' ? 700 : 500,
            cursor: 'pointer',
            minWidth: '54px',
          }}
        >
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </button>

        {/* Large Prominent Floating Scan Button */}
        <div style={{ position: 'relative', top: '-14px' }}>
          <button
            onClick={() => setActiveTab('scanner')}
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #22c55e 0%, #0c3826 100%)',
              color: '#ffffff',
              border: '3px solid var(--bg-surface)',
              boxShadow: '0 8px 24px -4px rgba(22, 163, 74, 0.6)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s',
            }}
          >
            <Scan size={26} />
          </button>
          <span
            style={{
              position: 'absolute',
              bottom: '-16px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: activeTab === 'scanner' ? 'var(--primary)' : 'var(--text-primary)',
            }}
          >
            Scan
          </span>
        </div>

        {/* Risk Engine */}
        <button
          onClick={() => setActiveTab('risk')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            background: 'none',
            border: 'none',
            color: activeTab === 'risk' ? 'var(--primary)' : 'var(--text-muted)',
            fontSize: '0.6875rem',
            fontWeight: activeTab === 'risk' ? 700 : 500,
            cursor: 'pointer',
            minWidth: '54px',
          }}
        >
          <ShieldAlert size={20} />
          <span>Risk</span>
        </button>

        {/* AI Assistant / Map */}
        <button
          onClick={() => setActiveTab('assistant')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            background: 'none',
            border: 'none',
            color: activeTab === 'assistant' ? 'var(--primary)' : 'var(--text-muted)',
            fontSize: '0.6875rem',
            fontWeight: activeTab === 'assistant' ? 700 : 500,
            cursor: 'pointer',
            minWidth: '54px',
          }}
        >
          <Bot size={20} />
          <span>AI Chat</span>
        </button>
      </nav>

      <style>{`
        @media (min-width: 992px) {
          .mobile-bottom-bar { display: none !important; }
        }
      `}</style>
    </>
  );
};
