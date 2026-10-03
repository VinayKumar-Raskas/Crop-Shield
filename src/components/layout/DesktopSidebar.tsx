import React, { useState } from 'react';
import {
  Sprout,
  LayoutDashboard,
  Scan,
  ShieldAlert,
  MapPin,
  Bot,
  Users,
  Tractor,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  HelpCircle,
  Settings,
} from 'lucide-react';
import { ActiveTab } from './Navbar';
import { useI18n } from '../../services/i18n';
import { useAuth } from '../../services/authContext';
import { Badge } from '../common/Badge';

export interface DesktopSidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onLogout: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  activeTab,
  setActiveTab,
  onLogout,
}) => {
  const { t, farmerMode } = useI18n();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: t('nav_dashboard'), icon: <LayoutDashboard size={20} /> },
    { id: 'scanner', label: t('nav_scanner'), icon: <Scan size={20} />, badge: 'AI Vision' },
    { id: 'risk', label: t('nav_risk'), icon: <ShieldAlert size={20} />, badge: '73% Risk' },
    { id: 'map', label: t('nav_map'), icon: <MapPin size={20} />, badge: '3 Alerts' },
    { id: 'assistant', label: t('nav_assistant'), icon: <Bot size={20} /> },
    { id: 'community', label: t('nav_community'), icon: <Users size={20} /> },
    { id: 'farm', label: t('nav_farm'), icon: <Tractor size={20} /> },
  ];

  return (
    <aside
      className="desktop-sidebar"
      style={{
        width: collapsed ? '80px' : '260px',
        background: 'var(--bg-glass-heavy)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid var(--border-card)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'sticky',
        top: 0,
        height: '100vh',
        zIndex: 300,
        padding: '20px 12px',
      }}
    >
      <div>
        {/* Logo & Brand */}
        <div
          onClick={() => setActiveTab('landing')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            padding: '8px',
            marginBottom: '24px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              flexShrink: 0,
            }}
          >
            <Sprout size={20} />
          </div>

          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '1.0625rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                Crop<span style={{ color: 'var(--primary)' }}>Shield</span>
              </div>
              <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                AI Agri Intelligence
              </div>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={collapsed ? item.label : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: collapsed ? '12px 0' : '10px 14px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  borderRadius: 'var(--radius-lg)',
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  border: `1px solid ${isActive ? 'var(--border-highlight)' : 'transparent'}`,
                  cursor: 'pointer',
                  fontSize: farmerMode ? '1.0625rem' : '0.875rem',
                  fontWeight: isActive ? 700 : 500,
                  transition: 'all var(--transition-fast)',
                  width: '100%',
                  textAlign: 'left',
                  position: 'relative',
                }}
              >
                <span style={{ display: 'inline-flex', color: isActive ? 'var(--primary)' : 'inherit' }}>
                  {item.icon}
                </span>

                {!collapsed && (
                  <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{item.label}</span>
                )}

                {!collapsed && item.badge && (
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '999px',
                      background: item.id === 'risk' ? 'var(--risk-high-bg)' : 'var(--bg-surface-elevated)',
                      color: item.id === 'risk' ? 'var(--risk-high)' : 'var(--primary)',
                      border: `1px solid ${item.id === 'risk' ? 'var(--risk-high-border)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom User Profile & Collapse Switcher */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {/* User Card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: collapsed ? '8px 0' : '10px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <img
            src={(!user?.avatarUrl || user.avatarUrl.includes('photo-1507003211169') || user.avatarUrl.includes('unsplash')) ? '/dummy-avatar.svg?v=2' : user.avatarUrl}
            alt="User"
            style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
          />

          {!collapsed && (
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.name || 'Vinay Kumar'}
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--primary)', fontWeight: 600 }}>
                {user?.role || 'Farmer'} • 10 Acres
              </div>
            </div>
          )}

          {!collapsed && (
            <button
              onClick={onLogout}
              title="Sign Out"
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>

        {/* Collapse Sidebar Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '8px',
            borderRadius: 'var(--radius-md)',
            background: 'transparent',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-muted)',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> <span>Collapse</span></>}
        </button>
      </div>

      <style>{`
        @media (max-width: 991px) {
          .desktop-sidebar { display: none !important; }
        }
      `}</style>
    </aside>
  );
};
