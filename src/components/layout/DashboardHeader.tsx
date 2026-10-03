import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Search,
  MapPin,
  Mic,
  Volume2,
  ChevronDown,
  User,
  LogOut,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
  Check,
} from 'lucide-react';
import { ActiveTab } from './Navbar';
import { LanguageSelector } from '../common/LanguageSelector';
import { FarmerModeToggle } from '../common/FarmerModeToggle';
import { ThemeToggle } from '../common/ThemeToggle';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { useI18n } from '../../services/i18n';
import { useAuth } from '../../services/authContext';
import { api, ApiNotification } from '../../services/api';

export interface DashboardHeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onLogout: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  activeTab,
  setActiveTab,
  onLogout,
}) => {
  const { t, farmerMode } = useI18n();
  const { user } = useAuth();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<ApiNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const loadNotifications = async () => {
    try {
      const res = await api.notifications.list();
      if (res.success) {
        setNotificationsList(res.notifications);
        setUnreadCount(res.unreadCount);
      }
    } catch (_) {
      // offline fallback
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotificationsList((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (_) {
      // offline
    }
  };

  const handleNotificationClick = async (notif: ApiNotification) => {
    try {
      await api.notifications.markRead(notif.id);
      setNotificationsList((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (_) {
      // offline
    }
    setNotificationsOpen(false);
    if (notif.type === 'PEST_RISK') {
      setActiveTab('risk');
    } else if (notif.type === 'DISEASE_DETECTION') {
      setActiveTab('scanner');
    } else {
      setActiveTab('dashboard');
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return t('nav_dashboard');
      case 'scanner':
        return t('nav_scanner');
      case 'risk':
        return t('nav_risk');
      case 'map':
        return t('nav_map');
      case 'assistant':
        return t('nav_assistant');
      case 'community':
        return t('nav_community');
      case 'farm':
        return t('nav_farm');
      default:
        return 'CropShield Intelligence';
    }
  };

  return (
    <header
      style={{
        height: '68px',
        padding: '0 24px',
        background: 'var(--bg-glass-heavy)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-card)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 250,
      }}
    >
      {/* Left Title & Location Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
          {getPageTitle()}
        </h2>

        <div
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.8125rem',
            color: 'var(--text-muted)',
            background: 'var(--bg-surface-elevated)',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-subtle)',
          }}
          className="header-location-badge"
        >
          <MapPin size={13} color="var(--primary)" />
          <span>{user?.location || 'Your Farm'}</span>
        </div>
      </div>

      {/* Right Controls & Utilities */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <FarmerModeToggle />
        <LanguageSelector />
        <ThemeToggle />

        {/* Quick Voice Assistant Button */}
        <button
          onClick={() => setActiveTab('assistant')}
          title="Open AI Voice Agronomist"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            border: '1px solid var(--border-highlight)',
            cursor: 'pointer',
          }}
        >
          <Mic size={17} />
        </button>

        {/* Notifications Bell Dropdown */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            title="Outbreak & Weather Notifications"
            style={{
              position: 'relative',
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
            }}
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  minWidth: 16,
                  height: 16,
                  padding: '0 4px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--risk-high)',
                  color: '#ffffff',
                  fontSize: '0.625rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '340px',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-xl)',
                boxShadow: 'var(--shadow-xl)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                zIndex: 400,
                backdropFilter: 'blur(20px)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 800 }}>Field Threat Alerts</span>
                  {unreadCount > 0 && (
                    <Badge variant="high" size="sm">
                      {unreadCount} New
                    </Badge>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primary)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Check size={12} /> Mark all read
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto' }}>
                {notificationsList.length === 0 ? (
                  <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                    No notifications yet.
                  </div>
                ) : (
                  notificationsList.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-md)',
                        background: n.isRead ? 'var(--bg-surface-subtle)' : 'var(--primary-light)',
                        borderLeft: `3px solid ${n.priority === 'HIGH' || n.priority === 'CRITICAL' ? 'var(--risk-high)' : n.priority === 'MEDIUM' ? 'var(--risk-medium)' : 'var(--primary)'}`,
                        cursor: 'pointer',
                        fontSize: '0.8125rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '3px',
                        transition: 'background var(--transition-fast)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: n.isRead ? 600 : 800, color: 'var(--text-primary)' }}>{n.title}</span>
                        {!n.isRead && (
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)' }} />
                        )}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>{n.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div ref={profileRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px 4px 4px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-card)',
              cursor: 'pointer',
            }}
          >
            <img
              src={(!user?.avatarUrl || user.avatarUrl.includes('photo-1507003211169') || user.avatarUrl.includes('unsplash')) ? '/dummy-avatar.svg?v=2' : user.avatarUrl}
              alt="Avatar"
              style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }}
            />
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)', maxWidth: '90px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'Vinay'}
            </span>
            <ChevronDown size={14} style={{ opacity: 0.6 }} />
          </button>

          {profileMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '200px',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-card)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-xl)',
                padding: '6px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                zIndex: 400,
              }}
            >
              <button
                onClick={() => {
                  setProfileMenuOpen(false);
                  setActiveTab('farm');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <User size={15} /> Farm Profile
              </button>

              <button
                onClick={() => {
                  setProfileMenuOpen(false);
                  onLogout();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--risk-high)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .header-location-badge { display: flex !important; }
        }
      `}</style>
    </header>
  );
};
